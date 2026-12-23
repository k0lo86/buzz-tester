**English** | [Polski](README.pl.md)

# Buzz! Tester (SCEH-0005)

A browser-based hardware tester for **Sony PlayStation Buzz! (SCEH-0005)** controllers, modeled after classic gamepad testers. Built with pure HTML/CSS/JS and zero external dependencies, with built-in **English / Polish / Spanish** UI auto-detection.

**Live demo:** [https://buzz.k0lo.pl](https://buzz.k0lo.pl)

![Testing all 20 buttons on a real Logitech Buzz(tm) Controller V1 via WebHID](img/webhid-full-test.png)

## Screenshots

### Live test on real SCEH-0005 hardware (WebHID `054C:0002`)
All 4 handsets verified (`20 / 20`), with per-button press counters, `✓` checkmarks, and live raw HID bytes:

![Close-up of all 4 tested Buzz! SCEH-0005 handsets](img/webhid-buzzers-closeup.jpg)

### LED test mode & event log
Control the physical red LEDs inside the BUZZ domes (individually, *All ON/OFF*, *LED Chase*, *Auto-LED*) with a live `OUT LED` packet readout:

![All 4 red buzzer LEDs turned ON](img/led-test-mode.png)

### Quiz ("First-In") mode
Measures who pressed the red **BUZZ** button first with millisecond deltas (`+ms`) and automatically lights up the winner's physical LED:

![Quiz mode — Buzzer 3 wins the round](img/quiz-race-mode.png)

---

## How to Use

### 1. Connect your controllers
1. Plug your **Sony PlayStation Buzz! (SCEH-0005)** USB set into your computer.
2. Open **[https://buzz.k0lo.pl](https://buzz.k0lo.pl)** (recommended browser: **Chrome / Edge / Opera**).
3. Choose a connection mode:
   - **WebHID (recommended — buttons + LEDs):** click **Connect WebHID (LED + Buttons)** and select `Logitech Buzz(tm) Controller V1` (`054C:0002`) or the PS3 wireless receiver (`054C:1000`). For third-party clones with a different VID/PID, use **All HID…**.
   - **Gamepad API (fallback — buttons only):** works automatically in any modern browser — just press any button on a handset.
   - **UI Simulation (no hardware):** click buttons on screen with your mouse or press keys `1`–`4`.

### 2. Test all 20 buttons
- Press the big red **BUZZ** button and all 4 colored buttons (**Blue, Orange, Green, Yellow**) on each of the 4 handsets.
- Each tested button gets a green `✓` badge and increments its press counter (handy for spotting double-clicks or sticky contacts).
- The top progress bar tracks coverage up to `20 / 20`. Click **Reset** (or press `R`) to start a fresh test.

### 3. Test the physical LEDs (requires WebHID)
- **Auto-LED:** enabled by default — pressing a handset's red BUZZ button lights up its LED.
- **All ON / All OFF:** turn all 4 LEDs on or off simultaneously.
- **LED Chase** (`L` key): sequential chase animation `1 → 2 → 3 → 4`.
- **`LED 1..4` buttons** below each handset toggle individual LEDs manually.

### 4. Quiz ("First-In") mode
- Enable **First-In (Quiz)** in the top toolbar.
- The first player to hit their red **BUZZ** button is highlighted in green and their physical LED turns on; subsequent buzzers appear with `+ms` reaction deltas.
- Click **New round (Space)** or press `Space` to clear the round and turn off the LEDs.

### 5. Hardware inspector & button mapping
At the bottom of the page you'll find a live diagnostics panel:
- **Raw HID Packet (Hex & Bits):** live `B0–B4` input bytes plus the outgoing `OUT LED` payload.
- **`B0–B19` Matrix:** raw state of all 20 button bits/indices.
- **Color Mapping:** if a clone or OS driver reverses the colored buttons, switch between `Standard SCEH-0005 (Y-G-O-B)` and `Reversed (B-O-G-Y)`.

### 6. Interface language
The web app automatically detects your browser language (**Polish**, **Spanish**, or **English** as the default fallback) and includes a manual **`PL | EN | ES`** switcher in the top-right corner.

### Keyboard shortcuts

| Key | Action |
| :--- | :--- |
| `1` – `4` | Simulate pressing Red BUZZ button 1–4 |
| `L` | Toggle **LED Chase** test |
| `R` | Reset counters and test progress (`0 / 20`) |
| `Space` | Start a new round in **Quiz** mode |

---

## Running Locally

WebHID requires a secure context (`https://` or `http://localhost`):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080` in your browser.

## Linux — WebHID permissions (`udev`)

If Chrome/Edge on Linux sees the controller in the WebHID picker but fails to open it (no permission to `/dev/hidraw*`), add a `udev` rule:

```bash
sudo tee /etc/udev/rules.d/99-playstation-buzz.rules <<'EOF'
# Sony PlayStation Buzz! (wired SCEH-0005 & wireless PS3 receiver)
KERNEL=="hidraw*", ATTRS{idVendor}=="054c", ATTRS{idProduct}=="0002", MODE="0666", TAG+="uaccess"
KERNEL=="hidraw*", ATTRS{idVendor}=="054c", ATTRS{idProduct}=="1000", MODE="0666", TAG+="uaccess"
EOF

sudo udevadm control --reload-rules
sudo udevadm trigger
```

Unplug and replug the USB cable after reloading the rules.
