(() => {
  'use strict';

  // Known Sony PlayStation Buzz! USB IDs (wired SCEH-0005 & wireless PS3 dongle)
  const BUZZ_FILTERS = [
    { vendorId: 0x054c, productId: 0x0002 }, // Wired SCEH-0005 (Logitech/Sony Buzz! V1)
    { vendorId: 0x054c, productId: 0x1000 }, // Wireless Buzz! PS3 USB receiver
    { vendorId: 0x054c, productId: 0x0005 }, // Alternative Buzz! revision
  ];

  // =========================================================================
  // Internationalization (PL / EN / ES — defaults to EN for other locales)
  // =========================================================================
  const I18N = {
    en: {
      pageTitle: 'Buzz! Tester — SCEH-0005 Hardware Tester',
      metaDescription: 'Browser-based hardware tester for Sony PlayStation Buzz! (SCEH-0005) controllers via WebHID and Gamepad API with physical LED support.',
      subtitle: 'Button & LED tester for PlayStation Buzz! controllers (WebHID + Gamepad API)',
      statusDisconnected: 'Disconnected',
      statusHidConnected: 'WebHID Connected',
      statusGamepadConnected: 'Gamepad API (no LED)',
      btnConnectHid: 'Connect WebHID (LED + Buttons)',
      btnConnectAny: 'All HID…',
      btnConnectAnyTitle: 'Show all HID devices (e.g. third-party clones or alternate PIDs)',
      btnDisconnect: 'Disconnect',
      labelProgress: 'All buttons test progress',
      btnReset: 'Reset',
      labelLedControl: 'LED control',
      capRequiresHid: 'requires WebHID',
      capActiveHid: 'active (WebHID)',
      capPreviewOnly: 'preview only (connect WebHID for LED)',
      btnLedAllOn: 'All ON',
      btnLedAllOff: 'All OFF',
      btnLedChase: 'LED Chase',
      chkAutoLed: 'Auto-LED',
      autoLedTitle: "Automatically light up a controller's LED while its red BUZZ button is pressed",
      labelModes: 'Modes & options',
      chkQuizMode: 'First-In (Quiz)',
      quizModeTitle: 'Quiz show mode: detects who pressed the red BUZZ button first',
      chkSound: 'Sound',
      soundTitle: 'Play a short tone when a button is pressed',
      mapStandard: 'Map: Standard SCEH-0005 (Y-G-O-B)',
      mapSequential: 'Map: Reversed (B-O-G-Y)',
      quizBadge: 'QUIZ MODE',
      quizWaiting: 'Waiting for a red BUZZ button press…',
      quizWinner: (n) => `First: BUZZER ${n}!`,
      btnQuizReset: 'New round (Space)',
      hintHtml: '<strong>Plug in your SCEH-0005 USB set</strong> and click <em>Connect WebHID</em> (Chrome/Edge/Opera — full button &amp; LED support) or simply press any button on a controller to use <em>Gamepad API</em> mode. You can also click buttons with your mouse or press <kbd>1</kbd>–<kbd>4</kbd> to test the UI.',
      labelGamepad: 'Gamepad:',
      inspectorTitle: 'Hardware Inspector & Raw Data',
      metaModeLabel: 'Mode:',
      metaDeviceLabel: 'Device:',
      metaRateLabel: 'Reports:',
      modeNone: 'Simulation / None',
      cardRawHid: 'Raw HID Packet (Hex & Bits)',
      waitingInput: 'Waiting for input data…',
      cardMatrix: '20-Button Matrix (Indices B0–B19)',
      cardEventLog: 'Event Log',
      btnClear: 'Clear',
      footerShortcutsHtml: 'Shortcuts: <kbd>1</kbd>–<kbd>4</kbd> Buzzer 1–4 &middot; <kbd>L</kbd> LED Chase &middot; <kbd>R</kbd> Reset test &middot; <kbd>Space</kbd> New Quiz round',
      colors: {
        red: 'BUZZ',
        blue: 'BLUE',
        orange: 'ORANGE',
        green: 'GREEN',
        yellow: 'YELLOW',
      },
      ariaRed: (n) => `Buzzer ${n} Red BUZZ`,
      ariaColor: (n, label) => `Buzzer ${n} ${label}`,
      logReady: 'Ready. Connect a controller or click any button on screen.',
      logCleared: 'Log cleared.',
      logPressed: (n, label, count) => `Buzzer ${n} — ${label} pressed (#${count})`,
      logReset: 'Reset counters and test progress.',
      logLedError: (msg) => `LED send error: ${msg}`,
      logChaseStarted: 'Started LED chase test.',
      logHidConnected: (name, vidpid, outLen) => `WebHID connected: ${name} (${vidpid}, OUT=${outLen}B)`,
      logHidOpenError: (msg) => `Failed to open WebHID: ${msg}`,
      logHidNoSupport: 'This browser does not support WebHID. Use Chrome/Edge/Opera or test buttons via Gamepad API.',
      alertHidNoSupport: 'Your browser does not support WebHID (required for physical LED control). You can still test buttons via Gamepad API or open this page in Chrome/Edge.',
      logHidPickError: (msg) => `WebHID device picker error: ${msg}`,
      logHidDisconnected: 'WebHID device disconnected.',
      logHidUnplugged: 'USB controller unplugged (WebHID).',
      logLedAllOn: 'LED: all ON',
      logLedAllOff: 'LED: all OFF',
      logMappingChanged: (text) => `Mapping changed to: ${text}`,
      logGamepadConnected: (id) => `Gamepad API detected: ${id}`,
      logGamepadDisconnected: (id) => `Gamepad API disconnected: ${id}`,
    },
    pl: {
      pageTitle: 'Buzz! Tester — Tester sprzętowy SCEH-0005',
      metaDescription: 'Przeglądarkowy tester kontrolerów Sony PlayStation Buzz! (SCEH-0005) przez WebHID i Gamepad API z obsługą diod LED.',
      subtitle: 'Tester przycisków i diod LED dla kontrolerów PlayStation Buzz! (WebHID + Gamepad API)',
      statusDisconnected: 'Niepodłączono',
      statusHidConnected: 'WebHID Połączono',
      statusGamepadConnected: 'Gamepad API (bez LED)',
      btnConnectHid: 'Połącz WebHID (LED + Przyciski)',
      btnConnectAny: 'Wszystkie HID…',
      btnConnectAnyTitle: 'Pokaż wszystkie urządzenia HID (np. zamienniki lub inne PID)',
      btnDisconnect: 'Rozłącz',
      labelProgress: 'Postęp testu wszystkich przycisków',
      btnReset: 'Resetuj',
      labelLedControl: 'Sterowanie diodami LED',
      capRequiresHid: 'wymaga WebHID',
      capActiveHid: 'aktywne (WebHID)',
      capPreviewOnly: 'tylko podgląd (połącz WebHID dla LED)',
      btnLedAllOn: 'Wszystkie ON',
      btnLedAllOff: 'Wszystkie OFF',
      btnLedChase: 'Fala LED',
      chkAutoLed: 'Auto-LED',
      autoLedTitle: 'Automatycznie zapalaj diodę kontrolera po wciśnięciu czerwonego przycisku BUZZ',
      labelModes: 'Tryby i opcje',
      chkQuizMode: 'Kto pierwszy (Quiz)',
      quizModeTitle: 'Tryb teleturnieju: mierzy kto pierwszy wcisnął czerwony przycisk BUZZ',
      chkSound: 'Dźwięk',
      soundTitle: 'Odtwarzaj krótki dźwięk po wciśnięciu przycisku',
      mapStandard: 'Mapa: Standard SCEH-0005 (Y-G-O-B)',
      mapSequential: 'Mapa: Odwrócona (B-O-G-Y)',
      quizBadge: 'TRYB QUIZ',
      quizWaiting: 'Czekam na wciśnięcie czerwonego przycisku BUZZ…',
      quizWinner: (n) => `Pierwszy: BUZZER ${n}!`,
      btnQuizReset: 'Nowa runda (Spacja)',
      hintHtml: '<strong>Podłącz zestaw SCEH-0005 do USB</strong> i kliknij <em>Połącz WebHID</em> (Chrome/Edge/Opera — pełna obsługa przycisków i diod LED) lub po prostu wciśnij dowolny przycisk na kontrolerze, aby uruchomić tryb <em>Gamepad API</em>. Możesz też klikać przyciski myszką lub użyć klawiszy <kbd>1</kbd>–<kbd>4</kbd>, żeby przetestować interfejs.',
      labelGamepad: 'Gamepad:',
      inspectorTitle: 'Inspektor sprzętowy & Surowe dane',
      metaModeLabel: 'Tryb:',
      metaDeviceLabel: 'Urządzenie:',
      metaRateLabel: 'Raporty:',
      modeNone: 'Symulacja / Brak',
      cardRawHid: 'Surowy pakiet HID (Hex & Bity)',
      waitingInput: 'Oczekiwanie na dane wejściowe…',
      cardMatrix: 'Matryca 20 przycisków (Indeksy B0–B19)',
      cardEventLog: 'Dziennik zdarzeń',
      btnClear: 'Wyczyść',
      footerShortcutsHtml: 'Skróty: <kbd>1</kbd>–<kbd>4</kbd> Buzzer 1–4 &middot; <kbd>L</kbd> Fala LED &middot; <kbd>R</kbd> Reset testu &middot; <kbd>Spacja</kbd> Nowa runda Quiz',
      colors: {
        red: 'BUZZ',
        blue: 'NIEBIESKI',
        orange: 'POMARAŃCZOWY',
        green: 'ZIELONY',
        yellow: 'ŻÓŁTY',
      },
      ariaRed: (n) => `Buzzer ${n} Czerwony BUZZ`,
      ariaColor: (n, label) => `Buzzer ${n} ${label}`,
      logReady: 'Gotowy. Podłącz kontroler lub kliknij przycisk na ekranie.',
      logCleared: 'Dziennik wyczyszczony.',
      logPressed: (n, label, count) => `Buzzer ${n} — ${label} wciśnięty (#${count})`,
      logReset: 'Zresetowano liczniki i postęp testu.',
      logLedError: (msg) => `Błąd wysyłania LED: ${msg}`,
      logChaseStarted: 'Uruchomiono test fali LED.',
      logHidConnected: (name, vidpid, outLen) => `Połączono WebHID: ${name} (${vidpid}, OUT=${outLen}B)`,
      logHidOpenError: (msg) => `Nie udało się otworzyć WebHID: ${msg}`,
      logHidNoSupport: 'Ta przeglądarka nie obsługuje WebHID. Użyj Chrome/Edge/Opera lub przetestuj przyciski przez Gamepad API.',
      alertHidNoSupport: 'Twoja przeglądarka nie obsługuje WebHID (potrzebne do sterowania diodami LED). Możesz nadal testować przyciski przez Gamepad API lub otworzyć stronę w Chrome/Edge.',
      logHidPickError: (msg) => `Błąd wyboru urządzenia WebHID: ${msg}`,
      logHidDisconnected: 'Rozłączono urządzenie WebHID.',
      logHidUnplugged: 'Odłączono kontroler USB (WebHID).',
      logLedAllOn: 'LED: wszystkie ON',
      logLedAllOff: 'LED: wszystkie OFF',
      logMappingChanged: (text) => `Zmieniono mapowanie na: ${text}`,
      logGamepadConnected: (id) => `Wykryto Gamepad API: ${id}`,
      logGamepadDisconnected: (id) => `Odłączono Gamepad API: ${id}`,
    },
    es: {
      pageTitle: 'Buzz! Tester — Probador de hardware SCEH-0005',
      metaDescription: 'Probador web para mandos Sony PlayStation Buzz! (SCEH-0005) mediante WebHID y Gamepad API con control de LEDs físicos.',
      subtitle: 'Probador de botones y LEDs para mandos PlayStation Buzz! (WebHID + Gamepad API)',
      statusDisconnected: 'Desconectado',
      statusHidConnected: 'WebHID Conectado',
      statusGamepadConnected: 'Gamepad API (sin LED)',
      btnConnectHid: 'Conectar WebHID (LED + Botones)',
      btnConnectAny: 'Todos HID…',
      btnConnectAnyTitle: 'Mostrar todos los dispositivos HID (p. ej. clones o PID alternativos)',
      btnDisconnect: 'Desconectar',
      labelProgress: 'Progreso de prueba de todos los botones',
      btnReset: 'Reiniciar',
      labelLedControl: 'Control de LEDs',
      capRequiresHid: 'requiere WebHID',
      capActiveHid: 'activo (WebHID)',
      capPreviewOnly: 'solo vista previa (conecta WebHID para LED)',
      btnLedAllOn: 'Todos ON',
      btnLedAllOff: 'Todos OFF',
      btnLedChase: 'Ola LED',
      chkAutoLed: 'Auto-LED',
      autoLedTitle: 'Enciende automáticamente el LED del mando al pulsar el botón rojo BUZZ',
      labelModes: 'Modos y opciones',
      chkQuizMode: 'Quién pulsa primero (Quiz)',
      quizModeTitle: 'Modo concurso: detecta quién pulsó primero el botón rojo BUZZ',
      chkSound: 'Sonido',
      soundTitle: 'Reproducir un tono corto al pulsar un botón',
      mapStandard: 'Mapa: Estándar SCEH-0005 (Y-G-O-B)',
      mapSequential: 'Mapa: Invertido (B-O-G-Y)',
      quizBadge: 'MODO QUIZ',
      quizWaiting: 'Esperando a que se pulse un botón rojo BUZZ…',
      quizWinner: (n) => `¡Primero: BUZZER ${n}!`,
      btnQuizReset: 'Nueva ronda (Espacio)',
      hintHtml: '<strong>Conecta tu set USB SCEH-0005</strong> y haz clic en <em>Conectar WebHID</em> (Chrome/Edge/Opera — soporte completo de botones y LEDs) o simplemente pulsa cualquier botón del mando para usar <em>Gamepad API</em>. También puedes hacer clic con el ratón o pulsar <kbd>1</kbd>–<kbd>4</kbd> para probar la interfaz.',
      labelGamepad: 'Gamepad:',
      inspectorTitle: 'Inspector de hardware y datos sin procesar',
      metaModeLabel: 'Modo:',
      metaDeviceLabel: 'Dispositivo:',
      metaRateLabel: 'Informes:',
      modeNone: 'Simulación / Ninguno',
      cardRawHid: 'Paquete HID sin procesar (Hex y Bits)',
      waitingInput: 'Esperando datos de entrada…',
      cardMatrix: 'Matriz de 20 botones (Índices B0–B19)',
      cardEventLog: 'Registro de eventos',
      btnClear: 'Limpiar',
      footerShortcutsHtml: 'Atajos: <kbd>1</kbd>–<kbd>4</kbd> Buzzer 1–4 &middot; <kbd>L</kbd> Ola LED &middot; <kbd>R</kbd> Reiniciar &middot; <kbd>Espacio</kbd> Nueva ronda Quiz',
      colors: {
        red: 'BUZZ',
        blue: 'AZUL',
        orange: 'NARANJA',
        green: 'VERDE',
        yellow: 'AMARILLO',
      },
      ariaRed: (n) => `Buzzer ${n} Rojo BUZZ`,
      ariaColor: (n, label) => `Buzzer ${n} ${label}`,
      logReady: 'Listo. Conecta un mando o haz clic en cualquier botón en pantalla.',
      logCleared: 'Registro limpiado.',
      logPressed: (n, label, count) => `Buzzer ${n} — ${label} pulsado (#${count})`,
      logReset: 'Contadores y progreso de prueba reiniciados.',
      logLedError: (msg) => `Error al enviar LED: ${msg}`,
      logChaseStarted: 'Prueba de ola LED iniciada.',
      logHidConnected: (name, vidpid, outLen) => `WebHID conectado: ${name} (${vidpid}, OUT=${outLen}B)`,
      logHidOpenError: (msg) => `No se pudo abrir WebHID: ${msg}`,
      logHidNoSupport: 'Este navegador no soporta WebHID. Usa Chrome/Edge/Opera o prueba los botones con Gamepad API.',
      alertHidNoSupport: 'Tu navegador no soporta WebHID (necesario para controlar los LEDs físicos). Aún puedes probar los botones mediante Gamepad API o abrir esta página en Chrome/Edge.',
      logHidPickError: (msg) => `Error al seleccionar dispositivo WebHID: ${msg}`,
      logHidDisconnected: 'Dispositivo WebHID desconectado.',
      logHidUnplugged: 'Mando USB desconectado (WebHID).',
      logLedAllOn: 'LED: todos ON',
      logLedAllOff: 'LED: todos OFF',
      logMappingChanged: (text) => `Mapeo cambiado a: ${text}`,
      logGamepadConnected: (id) => `Gamepad API detectado: ${id}`,
      logGamepadDisconnected: (id) => `Gamepad API desconectado: ${id}`,
    },
  };

  function detectInitialLang() {
    try {
      const saved = localStorage.getItem('buzz_lang');
      if (saved && I18N[saved]) return saved;
    } catch {
      // Ignore storage errors
    }
    const langs = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language || 'en'];
    for (const raw of langs) {
      const code = String(raw || '').toLowerCase().split('-')[0];
      if (code === 'pl') return 'pl';
      if (code === 'es') return 'es';
      if (code === 'en') return 'en';
    }
    return 'en';
  }

  // Visual top-to-bottom order of buttons on each physical SCEH-0005 handset
  const BUTTON_DEFS = [
    { id: 'red', short: 'R', kind: 'red' },
    { id: 'blue', short: 'B', kind: 'color' },
    { id: 'orange', short: 'O', kind: 'color' },
    { id: 'green', short: 'G', kind: 'color' },
    { id: 'yellow', short: 'Y', kind: 'color' },
  ];

  // Bit / button index offsets within each controller's 5-button group
  // Standard SCEH-0005 HID descriptor bit order: bit 0=Red, 1=Yellow, 2=Green, 3=Orange, 4=Blue
  const MAPPINGS = {
    'hid-standard': ['red', 'yellow', 'green', 'orange', 'blue'],
    'sequential': ['red', 'blue', 'orange', 'green', 'yellow'],
  };

  // Application state
  const state = {
    lang: detectInitialLang(),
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

  const t = () => I18N[state.lang] || I18N.en;

  // DOM references
  const dom = {
    langButtons: Array.from(document.querySelectorAll('.lang-btn')),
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
    hintText: document.getElementById('hint-text'),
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
    footerShortcuts: document.getElementById('footer-shortcuts'),
  };

  // Cached element references per handset
  const handsetEls = [];
  const matrixCells = [];

  function applyLanguage(lang, persist = false) {
    if (!I18N[lang]) lang = 'en';
    state.lang = lang;
    if (persist) {
      try {
        localStorage.setItem('buzz_lang', lang);
      } catch {
        // Ignore storage errors
      }
    }

    const dict = t();
    document.documentElement.lang = lang;
    document.title = dict.pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', dict.metaDescription);

    for (const btn of dom.langButtons) {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (typeof dict[key] === 'string') {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.dataset.i18nTitle;
      if (typeof dict[key] === 'string') {
        el.title = dict[key];
      }
    });

    dom.hintText.innerHTML = dict.hintHtml;
    dom.footerShortcuts.innerHTML = dict.footerShortcutsHtml;

    // Update dynamic handset button labels
    for (let c = 0; c < handsetEls.length; c++) {
      const refs = handsetEls[c];
      refs.buttons.red.setAttribute('aria-label', dict.ariaRed(c + 1));
      for (const def of BUTTON_DEFS) {
        if (def.kind === 'color') {
          const label = dict.colors[def.id];
          refs.colorLabels[def.id].textContent = label;
          refs.buttons[def.id].setAttribute('aria-label', dict.ariaColor(c + 1, label));
        }
      }
    }

    // Update placeholder in event log if untouched
    if (dom.eventLog.children.length === 0 || (dom.eventLog.children.length === 1 && dom.eventLog.firstElementChild.classList.contains('muted'))) {
      dom.eventLog.innerHTML = `<li class="muted">${escapeHtml(dict.logReady)}</li>`;
    }

    updateConnectionUI();
    renderQuizOrder();
  }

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
    const dict = t();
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
            <button type="button" class="buzz-btn-red" data-btn="red" aria-label="${escapeHtml(dict.ariaRed(c + 1))}">
              <span>BUZZ</span>
              <span class="btn-count" data-count="red">0</span>
              <span class="tested-pip" aria-hidden="true">✓</span>
            </button>
          </div>

          <div class="handset-logo">BUZZ!</div>

          <div class="color-buttons">
            ${BUTTON_DEFS.filter((b) => b.kind === 'color').map((b) => {
              const label = dict.colors[b.id];
              return `
                <button type="button" class="buzz-btn-color" data-color="${b.id}" data-btn="${b.id}" aria-label="${escapeHtml(dict.ariaColor(c + 1, label))}">
                  <span data-label="${b.id}">${escapeHtml(label)}</span>
                  <span class="btn-meta">
                    <span data-count="${b.id}">0</span>
                    <span class="check-mark" aria-hidden="true">✓</span>
                  </span>
                </button>
              `;
            }).join('')}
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
        colorLabels: {},
      };

      for (const def of BUTTON_DEFS) {
        const btnEl = card.querySelector(`[data-btn="${def.id}"]`);
        refs.buttons[def.id] = btnEl;
        refs.counts[def.id] = btnEl.querySelector(`[data-count="${def.id}"]`);
        if (def.kind === 'color') {
          refs.colorLabels[def.id] = btnEl.querySelector(`[data-label="${def.id}"]`);
        }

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
          addLog(t().logPressed(c + 1, t().colors[id], state.counts[c][id]));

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
    addLog(t().logReset);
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
    }
    renderQuizOrder();
  }

  function renderQuizOrder() {
    if (state.quizOrder.length === 0) {
      dom.quizOrder.innerHTML = '';
      dom.quizStatus.textContent = t().quizWaiting;
      return;
    }
    const winner = state.quizOrder[0];
    dom.quizStatus.textContent = t().quizWinner(winner.controller + 1);
    const t0 = winner.time;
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
      try {
        await state.hidDevice.sendReport(state.hidOutputReportId, payload.slice(0, 6));
      } catch (err2) {
        addLog(t().logLedError(err2.message || err.message));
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
    addLog(t().logChaseStarted);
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

    if (bytes.length >= 5) {
      const bitfield = bytes[2] | (bytes[3] << 8) | (bytes[4] << 16);
      const bits20 = new Array(20);
      for (let i = 0; i < 20; i++) {
        bits20[i] = Boolean((bitfield >> i) & 1);
      }
      applyRawBits(bits20);
    } else if (bytes.length >= 3) {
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
      addLog(t().logHidConnected(
        device.productName || 'Buzz! Controller',
        `${hex4(device.vendorId)}:${hex4(device.productId)}`,
        state.hidOutputReportLength
      ));

      await sendLedReport();
    } catch (err) {
      addLog(t().logHidOpenError(err.message));
    }
  }

  async function requestHidConnection(showAll) {
    if (!('hid' in navigator)) {
      addLog(t().logHidNoSupport);
      alert(t().alertHidNoSupport);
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
        addLog(t().logHidPickError(err.message));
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
    addLog(t().logHidDisconnected);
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
    const dict = t();
    dom.statusPill.classList.remove('disconnected', 'connected-hid', 'connected-gamepad');

    if (state.mode === 'webhid' && state.hidDevice) {
      dom.statusPill.classList.add('connected-hid');
      dom.statusText.textContent = dict.statusHidConnected;
      dom.btnDisconnect.classList.remove('hidden');
      dom.connectHint.classList.add('hidden');
      dom.ledCapBadge.textContent = dict.capActiveHid;
      dom.ledCapBadge.classList.add('ready');

      dom.metaMode.textContent = 'WebHID';
      dom.metaDevice.textContent = state.hidDevice.productName || 'Sony Buzz! Controller';
      dom.metaVidPid.textContent = `${hex4(state.hidDevice.vendorId)}:${hex4(state.hidDevice.productId)}`;
    } else if (state.mode === 'gamepad' && state.gamepadIndex !== null) {
      const gp = navigator.getGamepads ? navigator.getGamepads()[state.gamepadIndex] : null;
      dom.statusPill.classList.add('connected-gamepad');
      dom.statusText.textContent = dict.statusGamepadConnected;
      dom.btnDisconnect.classList.add('hidden');
      dom.connectHint.classList.remove('hidden');
      dom.ledCapBadge.textContent = dict.capPreviewOnly;
      dom.ledCapBadge.classList.remove('ready');

      dom.metaMode.textContent = 'Gamepad API';
      dom.metaDevice.textContent = gp ? gp.id : 'Gamepad';
      dom.metaVidPid.textContent = '—';
    } else {
      dom.statusPill.classList.add('disconnected');
      dom.statusText.textContent = dict.statusDisconnected;
      dom.btnDisconnect.classList.add('hidden');
      dom.connectHint.classList.remove('hidden');
      dom.ledCapBadge.textContent = dict.capRequiresHid;
      dom.ledCapBadge.classList.remove('ready');

      dom.metaMode.textContent = dict.modeNone;
      dom.metaDevice.textContent = '—';
      dom.metaVidPid.textContent = '—';
      dom.metaRate.textContent = '0 Hz';
    }
  }

  // Event wiring
  function wireEvents() {
    for (const btn of dom.langButtons) {
      btn.addEventListener('click', () => {
        applyLanguage(btn.dataset.lang, true);
      });
    }

    dom.btnConnectHid.addEventListener('click', () => requestHidConnection(false));
    dom.btnConnectAny.addEventListener('click', () => requestHidConnection(true));
    dom.btnDisconnect.addEventListener('click', () => disconnectHid());
    dom.btnResetTest.addEventListener('click', resetTestProgress);

    dom.btnLedAllOn.addEventListener('click', () => {
      stopChase();
      setAllLeds([true, true, true, true]);
      addLog(t().logLedAllOn);
    });

    dom.btnLedAllOff.addEventListener('click', () => {
      stopChase();
      setAllLeds([false, false, false, false]);
      addLog(t().logLedAllOff);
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
      addLog(t().logMappingChanged(e.target.options[e.target.selectedIndex].text));
      applyRawBits(state.rawBits);
    });

    dom.btnQuizReset.addEventListener('click', resetQuizRound);
    dom.btnClearLog.addEventListener('click', () => {
      dom.eventLog.innerHTML = `<li class="muted">${escapeHtml(t().logCleared)}</li>`;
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
          addLog(t().logHidUnplugged);
        }
      });
    }

    window.addEventListener('gamepadconnected', (e) => {
      addLog(t().logGamepadConnected(e.gamepad.id));
      refreshGamepadList();
    });

    window.addEventListener('gamepaddisconnected', (e) => {
      addLog(t().logGamepadDisconnected(e.gamepad.id));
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
  applyLanguage(state.lang, false);
  updateLedUI();
  updateProgressUI();
  refreshGamepadList();
  autoReconnectHid();
  requestAnimationFrame(pollGamepadLoop);
})();
