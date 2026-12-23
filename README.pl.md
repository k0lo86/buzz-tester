[English](README.md) | **Polski**

# Buzz! Tester (SCEH-0005)

Przeglądarkowy tester kontrolerów **Sony PlayStation Buzz! (SCEH-0005)** na wzór klasycznych gamepad testerów, napisany w czystym HTML/CSS/JS bez żadnych zewnętrznych zależności. Obsługuje automatyczne wykrywanie języka (**PL / EN / ES**).

**Wersja online:** [https://buzz.k0lo.pl](https://buzz.k0lo.pl)

![Test wszystkich 20 przycisków na prawdziwym zestawie Logitech Buzz(tm) Controller V1 przez WebHID](img/webhid-full-test.png)

## Zrzuty ekranu

### Test na żywym zestawie SCEH-0005 (WebHID `054C:0002`)
Wszystkie 4 kontrolery przetestowane (`20 / 20`), widoczne liczniki wciśnięć, znaczniki `✓` oraz odczyt surowych bajtów HID:

![Zbliżenie na 4 przetestowane kontrolery Buzz! SCEH-0005](img/webhid-buzzers-closeup.jpg)

### Test podświetlenia diod LED i dziennik zdarzeń
Sterowanie fizycznymi diodami w czerwonych kopułkach BUZZ (pojedynczo, *Wszystkie ON/OFF*, *Fala LED*, *Auto-LED*) z podglądem wysyłanej ramki `OUT LED`:

![Test podświetlenia wszystkich 4 diod LED](img/led-test-mode.png)

### Tryb „Kto pierwszy (Quiz)”
Pomiar kolejności wciśnięcia czerwonego przycisku **BUZZ** z dokładnością do milisekund (`+ms`) i automatycznym zapaleniem diody zwycięzcy:

![Tryb Quiz — Buzzer 3 jako zwycięzca rundy](img/quiz-race-mode.png)

---

## Jak używać

### 1. Podłączenie kontrolerów
1. Podłącz zestaw **Sony PlayStation Buzz! (SCEH-0005)** do portu USB komputera.
2. Otwórz **[https://buzz.k0lo.pl](https://buzz.k0lo.pl)** (zalecana przeglądarka: **Chrome / Edge / Opera**).
3. Wybierz jeden z trybów połączenia:
   - **WebHID (zalecany — przyciski + LED):** kliknij **Połącz WebHID (LED + Przyciski)** i wybierz z listy `Logitech Buzz(tm) Controller V1` (`054C:0002`) lub odbiornik bezprzewodowy PS3 (`054C:1000`). Jeśli używasz zamiennika o innym ID, użyj przycisku **Wszystkie HID…**.
   - **Gamepad API (fallback — tylko przyciski):** działa automatycznie w każdej nowoczesnej przeglądarce — po prostu wciśnij dowolny przycisk na kontrolerze.
   - **Tryb podglądu (bez sprzętu):** możesz klikać przyciski myszką na ekranie lub używać klawiszy `1`–`4`.

### 2. Test wszystkich 20 przycisków
- Wciskaj po kolei czerwony przycisk **BUZZ** oraz 4 kolorowe przyciski (**Niebieski, Pomarańczowy, Zielony, Żółty**) na każdym z 4 kontrolerów.
- Każdy sprawdzony przycisk otrzymuje zielony znacznik `✓` i zlicza liczbę wciśnięć (ułatwia wykrycie dwukliku lub niesprawnego styku).
- Pasek postępu w górnym panelu zlicza przetestowane przyciski aż do `20 / 20`. Kliknij **Resetuj** (lub klawisz `R`), aby zacząć test od nowa.

### 3. Test diod LED (wymaga WebHID)
- **Auto-LED:** domyślnie włączone — wciśnięcie czerwonego przycisku BUZZ zapala jego fizyczną diodę.
- **Wszystkie ON / Wszystkie OFF:** jednoczesne zapalenie lub zgaszenie wszystkich 4 diod.
- **Fala LED** (klawisz `L`): sekwencyjny test diod 1 → 2 → 3 → 4.
- **Przyciski `LED 1..4`** pod każdym kontrolerem pozwalają ręcznie przełączać pojedyncze diody.

### 4. Tryb „Kto pierwszy (Quiz)”
- Zaznacz **Kto pierwszy (Quiz)** w górnym pasku.
- Pierwszy gracz, który wciśnie czerwony przycisk **BUZZ**, zostaje wyróżniony zieloną ramką i zapala się jego dioda LED; kolejni gracze wyświetlają się na pasku wyników z różnicą czasu w `+ms`.
- Wciśnij **Nowa runda** lub `Spację`, aby wyczyścić rundę i zgasić diody.

### 5. Inspektor sprzętowy i mapowanie kolorów
Na dole strony znajduje się panel diagnostyczny:
- **Surowy pakiet HID (Hex & Bity):** podgląd bajtów `B0–B4` na żywo oraz ramki wyjściowej `OUT LED`.
- **Matryca `B0–B19`:** stany wszystkich 20 surowych bitów/indeksów przycisków.
- **Mapa kolorów:** jeśli na nietypowym sterowniku lub zamienniku kolorowe przyciski są zamienione miejscami, przełącz listę z `Standard SCEH-0005 (Y-G-O-B)` na `Odwrócona (B-O-G-Y)`.

### 6. Język interfejsu
Strona automatycznie rozpoznaje język przeglądarki (**polski**, **hiszpański** lub domyślnie **angielski**) oraz udostępnia ręczny przełącznik **`PL | EN | ES`** w prawym górnym rogu.

### Skróty klawiszowe

| Klawisz | Działanie |
| :--- | :--- |
| `1` – `4` | Symulacja wciśnięcia czerwonego przycisku BUZZ 1–4 |
| `L` | Włącz / wyłącz test **Fala LED** |
| `R` | Resetuj liczniki i postęp testu (`0 / 20`) |
| `Spacja` | Nowa runda w trybie **Quiz** |

---

## Uruchomienie lokalne

WebHID wymaga bezpiecznego kontekstu (`https://` lub `http://localhost`):

```bash
python3 -m http.server 8080
```

Następnie otwórz w przeglądarce: `http://localhost:8080`

## Linux — uprawnienia WebHID (`udev`)

Jeśli w Chrome/Edge na Linuksie przeglądarka widzi kontroler, ale nie może go otworzyć przez WebHID (brak uprawnień do `/dev/hidraw*`), dodaj regułę `udev`:

```bash
sudo tee /etc/udev/rules.d/99-playstation-buzz.rules <<'EOF'
# Sony PlayStation Buzz! (wired SCEH-0005 & wireless PS3 receiver)
KERNEL=="hidraw*", ATTRS{idVendor}=="054c", ATTRS{idProduct}=="0002", MODE="0666", TAG+="uaccess"
KERNEL=="hidraw*", ATTRS{idVendor}=="054c", ATTRS{idProduct}=="1000", MODE="0666", TAG+="uaccess"
EOF

sudo udevadm control --reload-rules
sudo udevadm trigger
```

Po dodaniu reguły odłącz i podłącz ponownie kabel USB kontrolerów.
