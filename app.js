(() => {
  'use strict';

  // Known Sony PlayStation Buzz! USB IDs (wired SCEH-0005 & wireless PS3 dongle)
  const BUZZ_FILTERS = [
    { vendorId: 0x054c, productId: 0x0002 }, // Wired SCEH-0005 (Logitech/Sony Buzz! V1)
    { vendorId: 0x054c, productId: 0x1000 }, // Wireless Buzz! PS3 USB receiver
    { vendorId: 0x054c, productId: 0x0005 }, // Alternative Buzz! revision
  ];

  // Visual top-to-bottom order of buttons on each physical SCEH-0005 handset
  const BUTTON_DEFS = [
    { id: 'red', label: 'BUZZ', short: 'R', kind: 'red' },
    { id: 'blue', label: 'NIEBIESKI', short: 'B', kind: 'color' },
    { id: 'orange', label: 'POMARAŃCZOWY', short: 'O', kind: 'color' },
    { id: 'green', label: 'ZIELONY', short: 'G', kind: 'color' },
    { id: 'yellow', label: 'ŻÓŁTY', short: 'Y', kind: 'color' },
  ];

  // Bit / button index offsets within each controller's 5-button group
  // Standard SCEH-0005 HID descriptor bit order: bit 0=Red, 1=Yellow, 2=Green, 3=Orange, 4=Blue
  const MAPPINGS = {
    'hid-standard': ['red', 'yellow', 'green', 'orange', 'blue'],
    'sequential': ['red', 'blue', 'orange', 'green', 'yellow'],
  };

  // Application state
  const state = {
    mode: 'none', // 'none' | 'webhid' | 'gamepad'
    hidDevice: null,
    hidOutputReportLength: 7,
    hidOutputReportId: 0,
    gamepadIndex: null,
    mappingKey: 'hid-standard',
    autoLed: true,
    quizMode: false,
    soundEnabled: false,
    chaseTimer: null,
    chaseStep: 0,

    // 4 controllers × 5 buttons
    pressed: Array.from({ length: 4 }, () => ({
      red: false, blue: false, orange: false, green: false, yellow: false,
    })),
    // Separate virtual press tracking (mouse / keyboard) so hardware polling doesn't overwrite it
    virtualPressed: Array.from({ length: 4 }, () => ({
      red: false, blue: false, orange: false, green: false, yellow: false,
    })),
    hwPressed: Array.from({ length: 4 }, () => ({
      red: false, blue: false, orange: false, green: false, yellow: false,
    })),
    tested: Array.from({ length: 4 }, () => ({
      red: false, blue: false, orange: false, green: false, yellow: false,
    })),
    counts: Array.from({ length: 4 }, () => ({
      red: 0, blue: 0, orange: 0, green: 0, yellow: 0,
    })),
    leds: [false, false, false, false],

    // Raw diagnostics
    rawBits: new Array(20).fill(false),
    lastRawBytes: [],
    reportTimestamps: [],

    // Quiz race state
    quizOrder: [], // [{ controller: 0..3, time: performance.now() }]
  };

  // DOM references
  const dom = {
    statusPill: document.getElementById('status-pill'),
    statusText: document.getElementById('status-text'),
    btnConnectHid: document.getElementById('btn-connect-hid'),
    btnConnectAny: document.getElementById('btn-connect-any'),
    btnDisconnect: document.getElementById('btn-disconnect'),
    progressFill: document.getElementById('progress-fill'),
    progressCount: document.getElementById('progress-count'),
    btnResetTest: document.getElementById('btn-reset-test'),
    ledCapBadge: document.getElementById('led-capability-badge'),
    btnLedAllOn: document.getElementById('btn-led-all-on'),
    btnLedAllOff: document.getElementById('btn-led-all-off'),
    btnLedChase: document.getElementById('btn-led-chase'),
    chkAutoLed: document.getElementById('chk-auto-led'),
    chkQuizMode: document.getElementById('chk-quiz-mode'),
    chkSound: document.getElementById('chk-sound'),
    selectMapping: document.getElementById('select-mapping'),
    quizBanner: document.getElementById('quiz-banner'),
    quizStatus: document.getElementById('quiz-status'),
    quizOrder: document.getElementById('quiz-order'),
    btnQuizReset: document.getElementById('btn-quiz-reset'),
    connectHint: document.getElementById('connect-hint'),
    gamepadPicker: document.getElementById('gamepad-picker'),
    selectGamepad: document.getElementById('select-gamepad'),
    buzzersGrid: document.getElementById('buzzers-grid'),
    metaMode: document.getElementById('meta-mode'),
    metaDevice: document.getElementById('meta-device'),
    metaVidPid: document.getElementById('meta-vidpid'),
    metaRate: document.getElementById('meta-rate'),
    rawBytes: document.getElementById('raw-bytes'),
    rawLedBytes: document.getElementById('raw-led-bytes'),
    rawMatrix: document.getElementById('raw-matrix'),
    eventLog: document.getElementById('event-log'),
    btnClearLog: document.getElementById('btn-clear-log'),
  };

  // Cached element references per handset
  const handsetEls = [];
  const matrixCells = [];

  // Web Audio synthesizer for buzzer feedback
  let audioCtx = null;
  function playTone(controllerIdx, btnId) {
    if (!state.soundEnabled) return;
    try {
      if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const baseFreqs = [330, 392, 440, 523.25];
      const offsets = { red: 1.5, blue: 1.0, orange: 1.12, green: 1.25, yellow: 1.33 };
      osc.type = btnId === 'red' ? 'sawtooth' : 'triangle';
      osc.frequency.value = baseFreqs[controllerIdx] * (offsets[btnId] || 1);
      gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + (btnId === 'red' ? 0.18 : 0.09));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (btnId === 'red' ? 0.19 : 0.1));
    } catch {
      // Ignore audio errors if blocked
    }
  }

  // Logging helper
  function addLog(message) {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8) + '.' + String(now.getMilliseconds()).padStart(3, '0');
    const li = document.createElement('li');
    li.innerHTML = `<span class="ts">${ts}</span>${escapeHtml(message)}`;
    if (dom.eventLog.firstElementChild?.classList.contains('muted')) {
      dom.eventLog.innerHTML = '';
    }
    dom.eventLog.prepend(li);
    while (dom.eventLog.children.length > 60) {
      dom.eventLog.lastElementChild.remove();
    }
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[ch]));
  }

  function hex2(n) {
    return (n & 0xff).toString(16).toUpperCase().padStart(2, '0');
  }

  function hex4(n) {
    return (n & 0xffff).toString(16).toUpperCase().padStart(4, '0');
  }

  // Build 4 Buzz! Handset cards & 20-button raw matrix
  function buildUI() {
    dom.buzzersGrid.innerHTML = '';
    for (let c = 0; c < 4; c++) {
      const card = document.createElement('article');
      card.className = 'handset-card';
      card.dataset.controller = String(c);

      card.innerHTML = `
        <div class="handset-header">
          <div class="handset-title">
            <span class="handset-num">${c + 1}</span>
            <span>BUZZER ${c + 1}</span>
          </div>
          <span class="handset-progress" data-role="progress">0/5</span>
        </div>

        <div class="handset-body">
          <div class="red-buzzer-wrap">
            <button type="button" class="buzz-btn-red" data-btn="red" aria-label="Buzzer ${c + 1} Czerwony BUZZ">
              <span>BUZZ</span>
              <span class="btn-count" data-count="red">0</span>
              <span class="tested-pip" aria-hidden="true">✓</span>
            </button>
          </div>

          <div class="handset-logo">BUZZ!</div>

          <div class="color-buttons">
            ${BUTTON_DEFS.filter((b) => b.kind === 'color').map((b) => `
              <button type="button" class="buzz-btn-color" data-color="${b.id}" data-btn="${b.id}" aria-label="Buzzer ${c + 1} ${b.label}">
                <span>${b.label}</span>
                <span class="btn-meta">
                  <span data-count="${b.id}">0</span>
                  <span class="check-mark" aria-hidden="true">✓</span>
                </span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="handset-footer">
          <button type="button" class="led-toggle-btn" data-role="led-toggle">
            <span class="led-indicator" aria-hidden="true"></span>
            <span data-role="led-label">LED ${c + 1}: OFF</span>
          </button>
        </div>
      `;

      dom.buzzersGrid.appendChild(card);

      const refs = {
        card,
        progress: card.querySelector('[data-role="progress"]'),
        ledToggle: card.querySelector('[data-role="led-toggle"]'),
        ledLabel: card.querySelector('[data-role="led-label"]'),
        buttons: {},
        counts: {},
      };

      for (const def of BUTTON_DEFS) {
        const btnEl = card.querySelector(`[data-btn="${def.id}"]`);
        refs.buttons[def.id] = btnEl;
        refs.counts[def.id] = btnEl.querySelector(`[data-count="${def.id}"]`);

        // Pointer simulation for testing UI without hardware
        const press = (e) => {
          e.preventDefault();
          setVirtualButton(c, def.id, true);
        };
        const release = () => {
          setVirtualButton(c, def.id, false);
        };
        btnEl.addEventListener('pointerdown', press);
        btnEl.addEventListener('pointerup', release);
        btnEl.addEventListener('pointerleave', release);
        btnEl.addEventListener('pointercancel', release);
      }

      refs.ledToggle.addEventListener('click', () => {
        stopChase();
        setLedState(c, !state.leds[c]);
      });

      handsetEls.push(refs);
    }

    // Build 20-button raw matrix
    dom.rawMatrix.innerHTML = '';
    for (let i = 0; i < 20; i++) {
      const cell = document.createElement('div');
      cell.className = 'matrix-cell';
      cell.textContent = `B${i}`;
      dom.rawMatrix.appendChild(cell);
      matrixCells.push(cell);
    }
  }

  // Merge hardware + virtual press state and trigger transitions
  function syncControllerButtons(c) {
    let anyPressed = false;
    for (const def of BUTTON_DEFS) {
      const id = def.id;
      const next = state.hwPressed[c][id] || state.virtualPressed[c][id];
      const prev = state.pressed[c][id];
      if (next) anyPressed = true;

      if (next !== prev) {
        state.pressed[c][id] = next;
        const btnEl = handsetEls[c].buttons[id];
        btnEl.classList.toggle('pressed', next);

        if (next) {
          state.counts[c][id] += 1;
          handsetEls[c].counts[id].textContent = String(state.counts[c][id]);

          if (!state.tested[c][id]) {
            state.tested[c][id] = true;
            btnEl.classList.add('tested');
            updateProgressUI();
          }

          playTone(c, id);
          addLog(`Buzzer ${c + 1} — ${def.label} wciśnięty (#${state.counts[c][id]})`);

          if (id === 'red') {
            if (state.quizMode) {
              handleQuizBuzz(c);
            } else if (state.autoLed) {
              stopChase();
              setLedState(c, true);
            }
          }
        } else {
          if (id === 'red' && !state.quizMode && state.autoLed) {
            setLedState(c, false);
          }
        }
      }
    }
    handsetEls[c].card.classList.toggle('any-pressed', anyPressed);
  }

  function setVirtualButton(c, btnId, isDown) {
    if (state.virtualPressed[c][btnId] === isDown) return;
    state.virtualPressed[c][btnId] = isDown;
    syncControllerButtons(c);
  }

  function applyRawBits(bits20) {
    const order = MAPPINGS[state.mappingKey];
    for (let i = 0; i < 20; i++) {
      const val = Boolean(bits20[i]);
      if (state.rawBits[i] !== val) {
        state.rawBits[i] = val;
        matrixCells[i].classList.toggle('active', val);
      }
    }
    for (let c = 0; c < 4; c++) {
      for (let slot = 0; slot < 5; slot++) {
        const btnId = order[slot];
        state.hwPressed[c][btnId] = Boolean(bits20[c * 5 + slot]);
      }
      syncControllerButtons(c);
    }
  }

  function updateProgressUI() {
    let total = 0;
    for (let c = 0; c < 4; c++) {
      let cCount = 0;
      for (const def of BUTTON_DEFS) {
        if (state.tested[c][def.id]) cCount++;
      }
      total += cCount;
      handsetEls[c].progress.textContent = `${cCount}/5`;
      handsetEls[c].progress.classList.toggle('complete', cCount === 5);
    }
    dom.progressCount.textContent = `${total} / 20`;
    dom.progressFill.style.width = `${(total / 20) * 100}%`;
  }

  function resetTestProgress() {
    for (let c = 0; c < 4; c++) {
      for (const def of BUTTON_DEFS) {
        state.tested[c][def.id] = false;
        state.counts[c][def.id] = 0;
        handsetEls[c].buttons[def.id].classList.remove('tested');
        handsetEls[c].counts[def.id].textContent = '0';
      }
    }
    updateProgressUI();
    addLog('Zresetowano liczniki i postęp testu.');
  }

  // Quiz / First-In Race Mode
  function handleQuizBuzz(c) {
    if (state.quizOrder.some((entry) => entry.controller === c)) return;
    const now = performance.now();
    state.quizOrder.push({ controller: c, time: now });

    if (state.quizOrder.length === 1) {
      stopChase();
      setAllLeds([c === 0, c === 1, c === 2, c === 3]);
      handsetEls[c].card.classList.add('winner-glow');
      dom.quizStatus.textContent = `Pierwszy: BUZZER ${c + 1}!`;
    }
    renderQuizOrder();
  }

  function renderQuizOrder() {
    if (state.quizOrder.length === 0) {
      dom.quizOrder.innerHTML = '';
      dom.quizStatus.textContent = 'Czekam na wciśnięcie czerwonego przycisku BUZZ…';
      return;
    }
    const t0 = state.quizOrder[0].time;
    dom.quizOrder.innerHTML = state.quizOrder.map((entry, idx) => {
      const delta = idx === 0 ? '1.' : `${idx + 1}. (+${Math.round(entry.time - t0)} ms)`;
      return `<span class="quiz-chip ${idx === 0 ? 'winner' : ''}">${delta} Buzzer ${entry.controller + 1}</span>`;
    }).join('');
  }

  function resetQuizRound() {
    state.quizOrder = [];
    for (let c = 0; c < 4; c++) {
      handsetEls[c].card.classList.remove('winner-glow');
    }
    setAllLeds([false, false, false, false]);
    renderQuizOrder();
  }

  // LED Control (UI + WebHID OUT Report)
  function updateLedUI() {
    for (let c = 0; c < 4; c++) {
      const isOn = state.leds[c];
      handsetEls[c].buttons.red.classList.toggle('led-on', isOn);
      handsetEls[c].ledToggle.classList.toggle('on', isOn);
      handsetEls[c].ledLabel.textContent = `LED ${c + 1}: ${isOn ? 'ON' : 'OFF'}`;
    }
    const payload = buildLedPayload();
    dom.rawLedBytes.textContent = Array.from(payload).map(hex2).join(' ');
  }

  function buildLedPayload() {
    // Standard Sony Buzz! output report (excluding reportId 0):
    // [0x00, LED1, LED2, LED3, LED4, 0x00, ...] where 0xFF = ON, 0x00 = OFF
    const len = Math.max(5, state.hidOutputReportLength || 7);
    const data = new Uint8Array(len);
    data[0] = 0x00;
    data[1] = state.leds[0] ? 0xff : 0x00;
    data[2] = state.leds[1] ? 0xff : 0x00;
    data[3] = state.leds[2] ? 0xff : 0x00;
    data[4] = state.leds[3] ? 0xff : 0x00;
    return data;
  }

  async function sendLedReport() {
    updateLedUI();
    if (!state.hidDevice || !state.hidDevice.opened) return;
    const payload = buildLedPayload();
    try {
      await state.hidDevice.sendReport(state.hidOutputReportId, payload);
    } catch (err) {
      // Fallback: some drivers expect 6-byte or 5-byte payload if descriptor reported differently
      try {
        await state.hidDevice.sendReport(state.hidOutputReportId, payload.slice(0, 6));
      } catch (err2) {
        addLog(`Błąd wysyłania LED: ${err2.message || err.message}`);
      }
    }
  }

  function setLedState(c, on) {
    if (state.leds[c] === on) return;
    state.leds[c] = on;
    sendLedReport();
  }

  function setAllLeds(arr) {
    state.leds = arr.slice(0, 4).map(Boolean);
    sendLedReport();
  }

  function toggleChase() {
    if (state.chaseTimer) {
      stopChase();
      setAllLeds([false, false, false, false]);
      return;
    }
    state.chaseStep = 0;
    dom.btnLedChase.classList.add('active');
    const tick = () => {
      const idx = state.chaseStep % 4;
      setAllLeds([idx === 0, idx === 1, idx === 2, idx === 3]);
      state.chaseStep++;
    };
    tick();
    state.chaseTimer = setInterval(tick, 180);
    addLog('Uruchomiono test fali LED.');
  }

  function stopChase() {
    if (state.chaseTimer) {
      clearInterval(state.chaseTimer);
      state.chaseTimer = null;
      dom.btnLedChase.classList.remove('active');
    }
  }

  // Raw Bytes Inspector Rendering
  function renderRawBytes(bytes) {
    const prev = state.lastRawBytes;
    dom.rawBytes.innerHTML = '';
    for (let i = 0; i < bytes.length; i++) {
      const b = bytes[i];
      const changed = prev.length === bytes.length && prev[i] !== b;
      const box = document.createElement('div');
      box.className = `byte-box${changed ? ' changed' : ''}`;
      box.innerHTML = `
        <span class="byte-idx">B${i}</span>
        <span class="byte-hex">0x${hex2(b)}</span>
        <span class="byte-bin">${b.toString(2).padStart(8, '0')}</span>
      `;
      dom.rawBytes.appendChild(box);
    }
    state.lastRawBytes = Array.from(bytes);
  }

  function recordReportTick() {
    const now = performance.now();
    state.reportTimestamps.push(now);
    const cutoff = now - 1000;
    while (state.reportTimestamps.length && state.reportTimestamps[0] < cutoff) {
      state.reportTimestamps.shift();
    }
    dom.metaRate.textContent = `${state.reportTimestamps.length} Hz`;
  }

  // =========================================================================
  // WebHID Driver
  // =========================================================================
  function detectOutputReportMeta(device) {
    state.hidOutputReportId = 0;
    state.hidOutputReportLength = 7;
    if (!device.collections) return;
    for (const col of device.collections) {
      if (col.outputReports && col.outputReports.length > 0) {
        const rep = col.outputReports[0];
        state.hidOutputReportId = rep.reportId || 0;
        let totalBits = 0;
        for (const item of rep.items || []) {
          totalBits += (item.reportSize || 0) * (item.reportCount || 0);
        }
        if (totalBits > 0) {
          state.hidOutputReportLength = Math.ceil(totalBits / 8);
        }
        return;
      }
    }
  }

  function handleHidInputReport(event) {
    const { data } = event;
    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    recordReportTick();
    renderRawBytes(bytes);

    // Sony Buzz! SCEH-0005 5-byte input report:
    // Byte 0, 1: header / padding (usually 0x7F, 0x7F or 0x00, 0x00)
    // Byte 2, 3, 4: 20 button bits packed starting at Byte 2 bit 0
    if (bytes.length >= 5) {
      const bitfield = bytes[2] | (bytes[3] << 8) | (bytes[4] << 16);
      const bits20 = new Array(20);
      for (let i = 0; i < 20; i++) {
        bits20[i] = Boolean((bitfield >> i) & 1);
      }
      applyRawBits(bits20);
    } else if (bytes.length >= 3) {
      // Fallback for compact 3-byte clone descriptors
      const bitfield = bytes[0] | (bytes[1] << 8) | (bytes[2] << 16);
      const bits20 = new Array(20);
      for (let i = 0; i < 20; i++) {
        bits20[i] = Boolean((bitfield >> i) & 1);
      }
      applyRawBits(bits20);
    }
  }

  async function openHidDevice(device) {
    try {
      if (state.hidDevice && state.hidDevice !== device) {
        await disconnectHid();
      }
      if (!device.opened) {
        await device.open();
      }
      detectOutputReportMeta(device);
      device.addEventListener('inputreport', handleHidInputReport);
      state.hidDevice = device;
      state.mode = 'webhid';

      updateConnectionUI();
      addLog(`Połączono WebHID: ${device.productName || 'Buzz! Controller'} (${hex4(device.vendorId)}:${hex4(device.productId)}, OUT=${state.hidOutputReportLength}B)`);

      // Flash LEDs briefly on connect to confirm hardware link
      await sendLedReport();
    } catch (err) {
      addLog(`Nie udało się otworzyć WebHID: ${err.message}`);
    }
  }

  async function requestHidConnection(showAll) {
    if (!('hid' in navigator)) {
      addLog('Ta przeglądarka nie obsługuje WebHID. Użyj Chrome/Edge/Opera lub przetestuj przyciski przez Gamepad API.');
      alert('Twoja przeglądarka nie obsługuje WebHID (potrzebne do sterowania diodami LED). Możesz nadal testować przyciski przez Gamepad API lub otworzyć stronę w Chrome/Edge.');
      return;
    }
    try {
      const devices = await navigator.hid.requestDevice({
        filters: showAll ? [] : BUZZ_FILTERS,
      });
      if (devices && devices.length > 0) {
        await openHidDevice(devices[0]);
      }
    } catch (err) {
      if (err.name !== 'NotAllowedError') {
        addLog(`Błąd wyboru urządzenia WebHID: ${err.message}`);
      }
    }
  }

  async function disconnectHid() {
    stopChase();
    if (state.hidDevice) {
      try {
        state.hidDevice.removeEventListener('inputreport', handleHidInputReport);
        if (state.hidDevice.opened) {
          state.leds = [false, false, false, false];
          await sendLedReport();
          await state.hidDevice.close();
        }
      } catch {
        // Ignore close errors
      }
      state.hidDevice = null;
    }
    state.mode = state.gamepadIndex !== null ? 'gamepad' : 'none';
    updateConnectionUI();
    addLog('Rozłączono urządzenie WebHID.');
  }

  async function autoReconnectHid() {
    if (!('hid' in navigator)) return;
    try {
      const devices = await navigator.hid.getDevices();
      const buzz = devices.find((d) =>
        BUZZ_FILTERS.some((f) => f.vendorId === d.vendorId && f.productId === d.productId)
      ) || devices[0];
      if (buzz) {
        await openHidDevice(buzz);
      }
    } catch {
      // Silent
    }
  }

  // =========================================================================
  // Gamepad API Fallback / Parallel Support
  // =========================================================================
  function refreshGamepadList() {
    const pads = (navigator.getGamepads ? navigator.getGamepads() : []).filter(Boolean);
    dom.selectGamepad.innerHTML = '';

    if (pads.length === 0) {
      dom.gamepadPicker.classList.add('hidden');
      state.gamepadIndex = null;
      if (state.mode === 'gamepad') {
        state.mode = 'none';
        updateConnectionUI();
      }
      return;
    }

    dom.gamepadPicker.classList.remove('hidden');
    for (const gp of pads) {
      const opt = document.createElement('option');
      opt.value = String(gp.index);
      opt.textContent = `[#${gp.index}] ${gp.id} (${gp.buttons.length} btn)`;
      dom.selectGamepad.appendChild(opt);
    }

    // Prefer Buzz! controller if present
    if (state.gamepadIndex === null || !pads.some((p) => p.index === state.gamepadIndex)) {
      const buzzPad = pads.find((p) => /buzz|054c/i.test(p.id)) || pads[0];
      state.gamepadIndex = buzzPad.index;
    }
    dom.selectGamepad.value = String(state.gamepadIndex);

    if (state.mode === 'none') {
      state.mode = 'gamepad';
      updateConnectionUI();
    }
  }

  let lastGamepadSnapshot = '';
  function pollGamepadLoop() {
    if (state.mode === 'gamepad' && state.gamepadIndex !== null && navigator.getGamepads) {
      const gp = navigator.getGamepads()[state.gamepadIndex];
      if (gp) {
        const bits20 = new Array(20).fill(false);
        for (let i = 0; i < Math.min(20, gp.buttons.length); i++) {
          bits20[i] = Boolean(gp.buttons[i].pressed);
        }
        const snap = bits20.map((b) => (b ? '1' : '0')).join('');
        if (snap !== lastGamepadSnapshot) {
          lastGamepadSnapshot = snap;
          recordReportTick();
          // Synthesize pseudo-bytes for raw inspector visibility
          let bitfield = 0;
          for (let i = 0; i < 20; i++) {
            if (bits20[i]) bitfield |= (1 << i);
          }
          renderRawBytes(new Uint8Array([0x00, 0x00, bitfield & 0xff, (bitfield >> 8) & 0xff, (bitfield >> 16) & 0xff]));
          applyRawBits(bits20);
        }
      }
    }
    requestAnimationFrame(pollGamepadLoop);
  }

  // Connection UI sync
  function updateConnectionUI() {
    dom.statusPill.classList.remove('disconnected', 'connected-hid', 'connected-gamepad');

    if (state.mode === 'webhid' && state.hidDevice) {
      dom.statusPill.classList.add('connected-hid');
      dom.statusText.textContent = 'WebHID Połączono';
      dom.btnDisconnect.classList.remove('hidden');
      dom.connectHint.classList.add('hidden');
      dom.ledCapBadge.textContent = 'aktywne (WebHID)';
      dom.ledCapBadge.classList.add('ready');

      dom.metaMode.textContent = 'WebHID';
      dom.metaDevice.textContent = state.hidDevice.productName || 'Sony Buzz! Controller';
      dom.metaVidPid.textContent = `${hex4(state.hidDevice.vendorId)}:${hex4(state.hidDevice.productId)}`;
    } else if (state.mode === 'gamepad' && state.gamepadIndex !== null) {
      const gp = navigator.getGamepads ? navigator.getGamepads()[state.gamepadIndex] : null;
      dom.statusPill.classList.add('connected-gamepad');
      dom.statusText.textContent = 'Gamepad API (bez LED)';
      dom.btnDisconnect.classList.add('hidden');
      dom.connectHint.classList.remove('hidden');
      dom.ledCapBadge.textContent = 'tylko podgląd (połącz WebHID dla LED)';
      dom.ledCapBadge.classList.remove('ready');

      dom.metaMode.textContent = 'Gamepad API';
      dom.metaDevice.textContent = gp ? gp.id : 'Gamepad';
      dom.metaVidPid.textContent = '—';
    } else {
      dom.statusPill.classList.add('disconnected');
      dom.statusText.textContent = 'Niepodłączono';
      dom.btnDisconnect.classList.add('hidden');
      dom.connectHint.classList.remove('hidden');
      dom.ledCapBadge.textContent = 'wymaga WebHID';
      dom.ledCapBadge.classList.remove('ready');

      dom.metaMode.textContent = 'Symulacja / Brak';
      dom.metaDevice.textContent = '—';
      dom.metaVidPid.textContent = '—';
      dom.metaRate.textContent = '0 Hz';
    }
  }

  // Event wiring
  function wireEvents() {
    dom.btnConnectHid.addEventListener('click', () => requestHidConnection(false));
    dom.btnConnectAny.addEventListener('click', () => requestHidConnection(true));
    dom.btnDisconnect.addEventListener('click', () => disconnectHid());
    dom.btnResetTest.addEventListener('click', resetTestProgress);

    dom.btnLedAllOn.addEventListener('click', () => {
      stopChase();
      setAllLeds([true, true, true, true]);
      addLog('LED: wszystkie ON');
    });

    dom.btnLedAllOff.addEventListener('click', () => {
      stopChase();
      setAllLeds([false, false, false, false]);
      addLog('LED: wszystkie OFF');
    });

    dom.btnLedChase.addEventListener('click', toggleChase);

    dom.chkAutoLed.addEventListener('change', (e) => {
      state.autoLed = e.target.checked;
    });

    dom.chkQuizMode.addEventListener('change', (e) => {
      state.quizMode = e.target.checked;
      dom.quizBanner.classList.toggle('hidden', !state.quizMode);
      resetQuizRound();
    });

    dom.chkSound.addEventListener('change', (e) => {
      state.soundEnabled = e.target.checked;
    });

    dom.selectMapping.addEventListener('change', (e) => {
      state.mappingKey = e.target.value;
      addLog(`Zmieniono mapowanie na: ${e.target.options[e.target.selectedIndex].text}`);
      applyRawBits(state.rawBits);
    });

    dom.btnQuizReset.addEventListener('click', resetQuizRound);
    dom.btnClearLog.addEventListener('click', () => {
      dom.eventLog.innerHTML = '<li class="muted">Dziennik wyczyszczony.</li>';
    });

    dom.selectGamepad.addEventListener('change', (e) => {
      state.gamepadIndex = Number(e.target.value);
      updateConnectionUI();
    });

    if ('hid' in navigator) {
      navigator.hid.addEventListener('disconnect', (event) => {
        if (event.device === state.hidDevice) {
          state.hidDevice = null;
          stopChase();
          state.mode = state.gamepadIndex !== null ? 'gamepad' : 'none';
          updateConnectionUI();
          addLog('Odłączono kontroler USB (WebHID).');
        }
      });
    }

    window.addEventListener('gamepadconnected', (e) => {
      addLog(`Wykryto Gamepad API: ${e.gamepad.id}`);
      refreshGamepadList();
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      addLog(`Odłączono Gamepad API: ${e.gamepad.id}`);
      refreshGamepadList();
    });

    // Keyboard shortcuts for quick testing
    window.addEventListener('keydown', (e) => {
      if (e.repeat || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.key >= '1' && e.key <= '4') {
        setVirtualButton(Number(e.key) - 1, 'red', true);
      } else if (e.key === ' ' && state.quizMode) {
        e.preventDefault();
        resetQuizRound();
      } else if (e.key.toLowerCase() === 'l') {
        toggleChase();
      } else if (e.key.toLowerCase() === 'r') {
        resetTestProgress();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (e.key >= '1' && e.key <= '4') {
        setVirtualButton(Number(e.key) - 1, 'red', false);
      }
    });
  }

  // Initialize
  buildUI();
  wireEvents();
  updateLedUI();
  updateProgressUI();
  updateConnectionUI();
  refreshGamepadList();
  autoReconnectHid();
  requestAnimationFrame(pollGamepadLoop);
})();
