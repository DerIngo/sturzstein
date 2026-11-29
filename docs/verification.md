# Prüfstand und Veröffentlichung (S16)

## Versionsstand

Der bisherige Version-1-Zwischenstand heißt seit der Vereinheitlichung in S17 **1.0.0**
(auch in `package.json` und Lockdatei). Semver trennt inkompatible Änderungen (MAJOR),
kompatible Erweiterungen (MINOR) sowie kompatible Korrekturen/Refactorings (PATCH).
1.0.0 bleibt der Bezugsstand während der Review-Nacharbeit; erst nach deren gesamtem Abschluss
wird die nächste Version entsprechend dem Umfang festgelegt. Diese Benennung ist keine
Abnahme oder Releasefreigabe. Datenformatversionen und Level-/Packrevisionen bleiben unabhängig
und werden durch S17 nicht erhöht. Siehe auch [Versionierung](../README.md#versionierung).

## Automatisierte Prüfungen

Der Zwischenstand 1.0.0 wird mit Node.js 24 geprüft:

```sh
npm test
npm run check
npm run replay
npm run test:browser
```

Die DOM-unabhängigen Tests decken Simulation, Eingaben, Gegner, Amöbe, Umwandlungswand,
Rückspulen, Speicherung, Import, Audiosteuerung und Kampagnenmetadaten ab. `npm run replay`
spielt sämtliche 20 mitgelieferten Level bis zum Sieg; jedes lässt mindestens 30 Prozent und
10 Höhlensekunden des Zeitlimits übrig. Die Playwright-Suite startet Chromium und Firefox jeweils
über `file://` und HTTP. Sie prüft Tastatur, simulierte Gamepads beider Profile, Fokusverlust,
Canvas-Skalierung, Import, Fortsetzen, Replays und Audioeinstellungen. Der zusammenhängende
Zusatzlauf umfasst frischen Start, Rückspulen, Fortsetzen nach Neuladen und Packimport.

Erfasster Laufstand nach S17 am 29. November 2026: `npm test` mit 118 bestandenen Tests;
`npm run check` sauber; `npm run replay`
mit 20 Siegen; Playwright mit 84 bestandenen Tests. Node.js 24.13.1, Playwright 1.65.1,
Chromium 159.0.8154.6 und Firefox 159.0.
Umgebung: x86_64, WSL2/Linux, Intel Core i7-11850H, Geräte-Pixeldichte 1. Eine Installation
von Microsoft Edge ist in dieser Umgebung nicht vorhanden. Die Browsertests verwenden für
Gamepads simulierte Geräte; ein realer Competition Pro war hier nicht angeschlossen.
Der frühere Edge-/Competition-Pro-Test deckt die zuvor abgenommenen Eingabe-, Rückspul- und
Game-Over-Abläufe ab, aber nicht die neu hinzugefügten Audiotöne oder die gesamte 20-Level-Kampagne.

Die drei neuen Packvergleichstests schlugen vor der Korrektur erwartungsgemäß fehl und bestehen
mit der kanonischen Serialisierung. Sie prüfen umgeordnete Pack-/Levelschlüssel einschließlich
verschachtelter Parameter sowie weiterhin erkannte Inhalts- und Rasteränderungen.
Die bestehenden 84 Browserprüfungen wurden unverändert ausgeführt (2,9 Minuten);
Simulation, Leveldaten, Replaydateien und Speicherformat blieben bei S17 unverändert.

### Spieltempo seit S18

Am 29. November 2026 bestanden `npm test` mit **129 Tests**, `npm run check`
(JavaScript-Syntax und Bundleabgleich), `npm run replay` mit **20 Siegen** und
`npm run test:browser` mit **100 Tests** (3,5 Minuten).
Die Umgebung und Browserversionen entsprechen dem oben angegebenen S17-Laufstand.
Die 16 zusätzlichen Browserfälle prüfen jede Stufe in beiden Browsern über beide Protokolle:
Maus-/Tastatur-/simulierte Gamepadbedienung, Speicherung, Tickgrenzen, Interpolation,
Rückspulen und identische Siegzustände sowie angehaltenen Tempowechsel, frische
Akkumulatoren und die beständige langsamste Laufklasse beim Laden.
Der ergänzte Startnachweis nach Neuladen jeder gespeicherten Tempostufe bestand zusätzlich
in allen 16 gezielten Fällen.

Die Node-Prüfung steuert alle 20 Lösungsreplays in jeder der drei Stufen über `FixedClock`
und vergleicht **jeden vollständigen Tickzustand**, nicht nur Sieg/Punktzahl.
Weitere neue Fälle prüfen relative Sprunggrenzen, Audiohüllkurven und Aufräumzeiten,
Migration der Speicherformate 1–3 mit vollständiger Partie/Bestwerten/Zusatzpacks,
sechs getrennte Tempo-/Rückspulklassen und den Schutz vor ungültigen Tempoangaben.
Regeln, Level-/Replaydaten und Rückspulkapazität in Ticks wurden nicht geändert.
Eine menschliche Sicht-/Hör-/Tempoabnahme, ein neuer echter Controller-Test und Edge-Läufe
sind damit ausdrücklich nicht behauptet.

### Spielinhaltskompatibilität seit S19

Am 29. November 2026 bestanden `npm test` mit **140 Tests**, `npm run check`
(Syntax, 23 historische Inhalts-/Revisionsbelege und Bundleabgleich),
`npm run replay` mit **20 Siegen** und `npm run test:browser` mit **104 Tests**
(3,5 Minuten). Umgebung und Browserversionen entsprechen dem oben angegebenen Stand.
`npm run bundle` wurde ausgeführt; das Bundle bleibt unverändert, weil weder
Leveldefinitionen noch Revisionen zurückgesetzt oder geändert wurden.

Elf neue Node-Fälle prüfen kanonische Spielinhalte, Metadatenersetzung mit Profilerhalt,
Revisionspflicht für sämtliche spielrelevanten Felder, Historienergänzung und echte
Speicherformat-1-Profile sowie Replays aller drei Höhlen aus `b287998`.
Sie prüfen Fortsetzung bis zum Sieg, parallele Revision-1-/Revision-2-Bestwerte,
klassenrichtige Auswahl und Ablehnung geänderter Karten oder beschädigter Zustände.
Die vier zusätzlichen Browserfälle laden eine echte historische Gegnerpartie in
Chromium/Firefox über `file://`/HTTP, setzen sie fort, exportieren ein weiter
prüfbares Revision-1-Replay und laden erneut. Die Fingerabdrücke stimmen mit Node überein.
Eine menschliche Sicht-/Spielprüfung, Edge- oder echte Controllerprüfungen wurden
für S19 nicht ausgeführt; die gemeinsame Nutzerabnahme bleibt offen.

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
- Seit S18 stehen Schnell (100 ms), Normal (130 ms) und Ruhig (160 ms) zur Verfügung.
  Vorläufiger Standard bleibt Schnell, um das bisherige Verhalten nicht still zu ändern.
  Stufen, Standard und Spielgefühl müssen beim gemeinsamen Endtest noch menschlich
  beurteilt werden. Automatisierte Clock-/Replaytests sind keine solche Abnahme.

Der Stand wird über GitHub Pages aus `main` veröffentlicht. Ein GitHub-Release wurde nicht
angelegt; dafür wäre eine zusätzliche Freigabe erforderlich.
