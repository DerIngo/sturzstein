# Prüfstand und Veröffentlichung (S16)

## Automatisierte Prüfungen

Der Version-1-Zwischenstand wird mit Node.js 24 geprüft:

```sh
npm test
npm run check
npm run replay
npm run test:browser
```

Die DOM-unabhängigen Tests decken Simulation, Eingaben, Gegner, Amöbe, Umwandlungswand,
Rückspulen, Speicherung, Import, Audiosteuerung und Kampagnenmetadaten ab. `npm run replay`
spielt sämtliche 20 mitgelieferten Level bis zum Sieg; jedes lässt mindestens 30 Prozent und
10 Sekunden des Zeitlimits übrig. Die Playwright-Suite startet Chromium und Firefox jeweils
über `file://` und HTTP. Die 80er-Vollmatrix plus vier gezielte Gesamtablaufprüfungen bestehen
alle 84 Tests. Sie prüfen Tastatur, simulierte Gamepads beider Profile, Fokusverlust,
Canvas-Skalierung, Import, Fortsetzen, Replays und Audioeinstellungen. Der zusammenhängende
Zusatzlauf umfasst frischen Start, Rückspulen, Fortsetzen nach Neuladen und Packimport.

Erfasster Laufstand: `npm test` mit 115 bestandenen Tests; `npm run check` sauber; `npm run replay`
mit 20 Siegen; Playwright mit 84 bestandenen Tests. Node.js 24.13.1, Playwright 1.65.1,
Chromium 159.0.8154.6 und Firefox 159.0.
Umgebung: x86_64, WSL2/Linux, Intel Core i7-11850H, Geräte-Pixeldichte 1. Eine Installation
von Microsoft Edge ist in dieser Umgebung nicht vorhanden. Die Browsertests verwenden für
Gamepads simulierte Geräte; ein realer Competition Pro war hier nicht angeschlossen.
Der frühere Edge-/Competition-Pro-Test deckt die zuvor abgenommenen Eingabe-, Rückspul- und
Game-Over-Abläufe ab, aber nicht die neu hinzugefügten Audiotöne oder die gesamte 20-Level-Kampagne.

## Große Höhle und Rückspulgrenze

Eine synthetische 128×128-Höhle mit 16.384 belegten Rasterfeldern und vielen beweglichen
Felsen/Edelsteinen wurde 130 Ticks lang in Chromium simuliert. Messung mit `performance.now()`:
median 0,6 ms pro Simulationstick, 95. Perzentil 2,0 ms, Maximum 6,1 ms.
Der Rückspulverlauf blieb bei 11 vollständigen Checkpoints und 100 Eingaben (zehn Sekunden)
begrenzt; die gespeicherten JSON-Snapshots belegten zusammen etwa 5,3 MiB.

Für die Canvasmessung lief ein 1080×576-Pixel-Canvas bei Pixeldichte 1 mit einer 25×14-Kachel-
Ansicht über derselben Höhle. Der Median eines `Renderer.draw`-Aufrufs lag bei 0,4–0,5 ms.
Fünf Messblöcke mit je 240 Aufrufen ergaben p95-Werte von 20,8, 20,6, 17,1, 16,1 und 17,0 ms;
Maxima lagen zwischen 17,3 und 24,9 ms. Damit lag der Median deutlich unter 16,7 ms, aber
einzelne p95-/Spitzenwerte überschritten das 60-FPS-Budget in dieser Headless-WSL2-Messung.
Das ist ein messbarer Grenzfall; eine flüssige 60-FPS-Darstellung auf anderen Geräten wird
damit nicht behauptet.

## Bewusst ausstehende Nutzerprüfung

- Die Web-Audio-Ausgabe wurde automatisiert auf erste Nutzerinteraktion, Ereigniserzeugung,
  Begrenzung gleichzeitig aktiver Töne, sofortiges Stillsetzen und gespeicherte Einstellungen
  geprüft. Ein Mensch muss die tatsächliche Lautstärke und Klangwirkung noch hören.
- Die 20 Level haben erfolgreiche Replays, eindeutige Seeds und dokumentierte Lernziele,
  Schwierigkeitswerte und Zeitbudgets. Verständlichkeit, Schwierigkeit und Fairness brauchen
  noch den angekündigten menschlichen Kampagnendurchgang.
- Edge-Datei-/HTTP-Läufe mit Tastatur und Competition Pro sowie die abschließende lokale
  Nutzerabnahme der Gesamtversion stehen noch aus.
- Die feste Simulationstaktung bleibt bei 100 ms. Eine spätere Feinabstimmung der Geschwindigkeit
  ist ausdrücklich für das Nutzerfeedback nach diesem Version-1-Zwischenstand vorgesehen.

Der Stand wird über GitHub Pages aus `main` veröffentlicht. Ein GitHub-Release wurde nicht
angelegt; dafür wäre eine zusätzliche Freigabe erforderlich.
