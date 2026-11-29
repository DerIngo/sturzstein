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
spielt sämtliche 21 mitgelieferten Level bis zum Sieg; bei Schwierigkeit 1–2 bleiben mindestens
65 Prozent, sonst mindestens 50 Prozent und immer zusätzlich 20 Höhlensekunden übrig.
Die Playwright-Suite startet Chromium und Firefox jeweils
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

### Kampagnenneugestaltung und Zeit-/Dichtenachkalibrierung seit S15

Am 29. November 2026 geprüft, Node.js **24.13.1**, Chromium **159.0.8154.6** und
Firefox **159.0**, gleiche Linux-/WSL2-Umgebung wie oben:

| Prüfung | Tatsächliches Ergebnis |
|---|---|
| `npm test` | **179/179** bestanden; einschließlich Zeit-/Dichtegrenzen, 30 neutraler Startticks aller 21 Höhlen, Ersatzfreigaben, historischer Partien und sicherer Routenwahl |
| `npm run check` | bestanden: Syntax, **65** historische Inhaltsbelege, Bundleabgleich und verpflichtende strikte Kampagnenprüfung |
| `npm run replay` | **21/21 Siege**, zusammen **5.477 Ticks / 547,7 Höhlensekunden**, ohne Rückspulen |
| `npm run campaign` / `-- --strict` | **0 Verstöße** gegen die ausdrücklich nachkalibrierten und erweiterten Regeln, keine Ausnahmen |
| `npm run test:browser` | **116/116** bestanden, Chromium/Firefox jeweils `file://` und HTTP, **4,1 Minuten** |
| `npm run perf` | erfolgreich gemessen; Messwerte unten |

Die Kampagne enthält 20 Startkarten mit Felsen, sechs mit Amöbe, sieben mit Umwandlungswand
und 13 größer als 20×12. Alle großen Lösungen besuchen vier Quadranten; die
Startobjektdichte beträgt dort 13,3–27,8 % der Innenzellen. Das 64×32-Finale enthält
168 Felsen und 171 Anfangsedelsteine und hat die längste Lösung: **755 Ticks / 75,5 s**.
Die zweite Hälfte benötigt im Mittel 425,8 statt 79,3 Ticks, Faktor 5,37.
Zeitlimits 45–260 Höhlensekunden, Nutzung 10,2–29,1 %, kleinste Restzeit 40,0 s.
Die erste Höhle gewinnt nach 50 Ticks mit 40,0 s Rest und 70 Punkten.
Alle Einzelwerte, Quoten, Definitionen und Kalibrierungsgründe stehen
in [campaign.md](campaign.md#höhlen-und-messwerte).

Die zusätzlichen vier Browserfälle spielen das **echte Kampagnenfinale** über die
Oberfläche bis zum Sieg, vergleichen den vollständigen Zustand mit dem Replay und
prüfen Folgen in beiden Kameraachsen sowie Kartenrandgrenzen. Vorhandene S21-Fälle
prüfen weiterhin Glättung, Rückspulen, Laden, Neustart und kleine Höhlen.
Bestehende Gegner-/Amöben-/Tempoabläufe wurden für die neue Reihenfolge und Route angepasst.
Die S19-Äquivalenztests benutzen ausdrücklich das historische Pack; neue Inhalte sind
nicht mit alten Revisionen gleichgesetzt.

Der Migrationsfall umfasst ein Profil mit allen 20 alten Siegen sowie gültige alte
Partien der ersetzten/behaltenen Höhlen. Alle neuen IDs bleiben anwählbar, erhalten
aber keine erfundenen Siege; inkompatible Bestwerte werden nicht angezeigt.
Defekte historische Zustände und unbekannte Revisionen bleiben schreibgeschützt.
Zusätzlich wurden gültige Partien der ersten und letzten Höhle aus dem unmittelbar
vorherigen 21-Höhlen-Stand geprüft: keine Profilsperre, alle erreichten IDs erhalten,
sichtbarer Hinweis und keine Änderung des ursprünglichen Speichertextes beim Lesen.

**Bildprüfung dieser Nachkalibrierung:** Sechs lokale Canvas-PNGs von fünf Höhlen wurden
unter Chromium über `file://` erzeugt und angesehen: Abrollnische (Tick 12), Felsgarten (80),
Zwillingsbruch (130), Gegenlicht (330) und Tiefenakkord (0/430).
Damit vier große Höhlen einschließlich Finale. Fels-/Edelsteinpaare, Erdrippen,
Mauerabsätze, Figur und Gegner waren unterscheidbar; die dicht gesetzten Terrassen
und freien Patrouillenräume sind sichtbar. Das Startbild wurde nach dem ersten
Zeichenbild statt vor dem Rendern aufgenommen. Die lokalen Bilder und
Hilfsdateien wurden vor dem Commit gelöscht.

**Leistungsnachprüfung**, unverändertes reproduzierbares S21-Verfahren, Headless/DPR 1:

| Browser / Karte | Render-p95 je Block (ms) | größtes Rückspul-p95 (ms) | größtes Lade-p95 (ms) |
|---|---|---:|---:|
| Chromium / 128×128 | 0,7 / 0,7 / 0,5 / 0,5 / 0,6 | 6,6 | 32,9 |
| Chromium / 48×32 | 0,6 / 0,4 / 0,6 / 0,6 / 0,6 | 0,9 | 3,1 |
| Firefox / 128×128 | 2 / 2 / 2 / 2 / 2 | 13 | 46 |
| Firefox / 48×32 | 2 / 2 / 2 / 2 / 2 | 2 | 4 |

Das ist eine CPU-/Canvas-Aufrufmessung synthetischer Prüfkarten, keine garantierte
60-FPS-Präsentation der Kampagne auf beliebiger Hardware. Keine neue Prüfung in Edge,
kein echter Controller-/Hardwaretest und **kein menschlicher Kampagnendurchgang**.
Die gemeinsame Nutzerabnahme zu Schwierigkeit, Fairness, Tempo und Spielgefühl bleibt offen.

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

### Große Höhlen seit S21

Am 29. November 2026 bestanden `npm test` mit **167 Tests**, `npm run check`
(Syntax, Inhalts-/Revisionshistorie und Bundleabgleich), `npm run replay` mit **20 Siegen**
und `npm run test:browser` mit **112 Tests** (2,8 Minuten). Acht neue Browserfälle
prüfen eine importierte, eigene 48×32-Packhöhle und den Renderer in Chromium und Firefox,
jeweils über `file://` und HTTP:

- ruhiges Folgen gemäß `Tempo.cameraMs`, alle drei Tempostufen einschließlich ausgelassenem
  Renderframe, Klemmung oben/links und rechts/unten;
- sofortige Zielkamera beim ersten Bild nach Neustart, Rückspulschritt, Neuladen/Fortsetzen
  und Levelwechsel; zusätzlich Rücksprung über 72 Ticks im Renderer;
- tatsächliche zentrierte Zeichenkoordinaten der kleinen 10×8-Gegenhöhle;
- begrenzte Rasterzugriffe/Zeichenaufrufe, kein unsichtbarer Ausgang, unveränderte Zustände
  und Interpolation nur bei freiem Ausgangspunkt.

Der große Ausschnitt wurde als PNG erzeugt und angesehen: pixelgenaue, scharfe Kacheln,
lesbare Figur und getrennte Kammern. Die PNG und übrigen lokalen Messartefakte wurden danach
entfernt. Dies ist keine menschliche Sicht-/Spielabnahme.
Bei S21 blieb die Kampagne unverändert; die echten großen Kampagnenhöhlen sind nun
mit der oben dokumentierten S15-Nacharbeit enthalten.

#### Reproduzierbares Messverfahren

```sh
npm run perf
# Optionaler lokaler Messbericht und Screenshot:
npm run perf -- --output=messung.json --screenshot=grosse-hoehle.png
# Separater CPU-Profillauf (Chromium; verändert die Zeitmessung):
npm run perf -- --profile
```

Umgebung wie zuvor: Node.js 24.13.1, Playwright 1.65.1, Chromium 159.0.8154.6,
Firefox 159.0, Intel Core i7-11850H, WSL2/Linux 5.15.153.1, Headless, DPR 1,
Canvas **1080×576**. Bei der aktuellen ganzzahligen Skalierungsformel ergibt das
48-Pixel-Kacheln, also **22,5×12 sichtbare Kacheln plus Zeichenrand**.
Die ältere Angabe „25×14“ oben beschreibt nicht diesen aktuellen Ausschnitt.

Das Skript lädt das Spiel per `file://`, hält dessen rAF-Schleife für die isolierte Messung an
und benutzt den echten Atlas und dieselben Renderer-/Simulations-/Speichermodule.
Es erzeugt eine fest definierte 128×128-Karte mit Stahlrand und regelmäßigen Fall-/Erdreihen.
Die ursprüngliche S16-Messkarte war nicht als Fixture gespeichert; die neue Karte ist deshalb
kein behaupteter bitidentischer Nachbau. Hinzu kommt `tests/fixtures/grosse-hoehle.json`
mit 48×32 Feldern, Erd-Ringgang und getrennten Fall-, Gegner-, Amöben- und Wandkammern.
Beide sind ausschließlich Prüfdaten, nicht zusätzliche Kampagnenlevel.

Pro Karte: ein Aufwärmblock, danach fünf Blöcke mit je 240 synchron aufeinanderfolgenden
`Renderer.draw`-Aufrufen; alle sechs Bilder wird ein echter Vorwärtstick samt Vorherkopie
**außerhalb** des Zeichenzeitfensters ausgeführt. Jeder Block beginnt am Levelstart.
Gemessen wird mit `performance.now()`, p95 als nächster Rang `ceil(0,95 × n)`.
Firefox liefert hier ganzzahlige Millisekunden. Das Skript meldet Median, p95 und Maximum
für **jeden** Block und schlägt fehl, sobald ein Chromium-Zeichenblock p95 ≥ 1000/60 ms hat.
Es misst CPU-Aufrufzeiten einschließlich gelegentlichen Canvas-Rückstaus, nicht vollständige
Bildpräsentation oder garantierte 60 FPS. Es gibt keine künstliche GPU-Synchronisation.

Für den fairen Altvergleich wurde nur der Renderer aus `1a2684e` zusätzlich geladen:

```sh
git show 1a2684e:js/renderer.js > perf-renderer-before.js
npm run perf -- --renderer=perf-renderer-before.js
# Exitcode 1 ist beim alten Renderer wegen des p95-Budgets erwartet.
rm perf-renderer-before.js
```

Beide Vergleichsläufe waren ohne CPU-Profiler. Ein separater ursprünglicher Profillauf
zeigte `drawImage` mit rund 7,17 s kumulierter Stichproben-Selbstzeit als größten Kostenblock;
der Renderer selbst lag bei rund 0,22 s. Die Zeichenschleife war schon ausschnittsbegrenzt.
Wichtigste Änderung ist deshalb der einmal vorab pixelgenau skalierte Atlas samt
Gegnerorientierungen und der Hintergrund als gekachelte Fläche statt vieler skalierter
Einzelbilder. Der zusätzliche rasterweite Positionsindex entfällt ebenfalls.

#### Zeichenzeit vorher/nachher

Vorheriger Renderer mit neuem Messskript; Spannweiten über fünf Blöcke, jeweils Millisekunden:

| Browser / Karte | Median | p95 | Maximum |
|---|---:|---:|---:|
| Chromium, 128×128 | 0,3 | 16,8–17,7 | 18,5–23,6 |
| Chromium, Ringhöhle | 0,3 | 16,7–16,9 | 18,3–25,5 |
| Firefox, 128×128 | 2 | 3–4 | 5–7 |
| Firefox, Ringhöhle | 2 | 3 | 4–8 |

Bestätigter Abschlusslauf nach Optimierung, **Median / p95 / Maximum** in ms je Block:

| Block | Chromium 128×128 | Chromium Ringhöhle | Firefox 128×128 | Firefox Ringhöhle |
|---|---:|---:|---:|---:|
| 1 | 0,2 / 0,4 / 18,6 | 0,2 / 0,3 / 21,4 | 1 / 2 / 4 | 1 / 2 / 3 |
| 2 | 0,2 / 0,3 / 23,6 | 0,2 / 0,3 / 19,3 | 1 / 2 / 3 | 1 / 2 / 3 |
| 3 | 0,2 / 0,5 / 29,5 | 0,2 / 0,3 / 18,4 | 1 / 1 / 2 | 1 / 2 / 2 |
| 4 | 0,2 / 0,3 / 22,5 | 0,2 / 0,4 / 18,3 | 1 / 1 / 2 | 1 / 1 / 2 |
| 5 | 0,2 / 0,3 / 22,0 | 0,2 / 0,4 / 19,8 | 1 / 1 / 2 | 1 / 2 / 3 |

Damit ist das **p95-Ziel** in dieser Umgebung erfüllt; der historische S16-Befund
lag bei 16,1–20,8 ms. Ein erster optimierter Lauf lag bei Chromium-p95 0,4–0,7 ms
(128×128) bzw. 0,5–0,6 ms (Ringhöhle), Maximum 24,7 ms.
Seltene Chromium-Spitzen bis **29,5 ms** im Abschlusslauf bestehen im synchronen
Zeichen-Burst weiterhin. Das ist ausdrücklich keine Garantie für jedes Einzelbild,
vollständige Spiel-Frames oder andere Rechner/Grafiktreiber.

#### Rückspulen und Laden

Je Karte ein Aufwärmblock und danach drei Blöcke: 130 echte Vorwärtsticks, dann
100 einzeln gemessene `RewindHistory.back()`-Aufrufe; Tick 30 muss wiederhergestellt werden.
Je Block außerdem 20 vollständige Ladevorgänge der bei Tick 130 gespeicherten Partie aus
dem echten LocalStorage eines frischen Browserprofils: Profil parsen/validieren,
Importpack validieren, Zustand und Recorder wiederherstellen, initialen Verlauf und
Vorherkopie anlegen. Nicht enthalten sind Browserstart, Seitennavigation, Bilddekodierung
und erster Zeichenaufruf; es ist warmer LocalStorage, keine Messung kalter Datenträger.
Die Speichertexte enthalten auch das Pack und belegen als UTF-16-Nutzdaten rund
962 KiB bzw. 86 KiB. Der Verlauf bleibt bei elf Checkpoints.

Werte jeweils **Median / p95 / Maximum** in ms:

| Browser / Karte | Block | Rückschritt | Laden |
|---|---:|---:|---:|
| Chromium, 128×128 | 1 | 3,5 / 6,7 / 10,4 | 26,0 / 29,1 / 30,2 |
| | 2 | 3,5 / 6,2 / 7,7 | 25,7 / 28,5 / 29,0 |
| | 3 | 3,4 / 6,1 / 7,8 | 26,3 / 30,7 / 36,7 |
| Chromium, Ringhöhle | 1 | 0,3 / 0,5 / 1,1 | 2,4 / 2,9 / 3,1 |
| | 2 | 0,3 / 0,5 / 0,9 | 2,2 / 2,5 / 3,4 |
| | 3 | 0,3 / 0,5 / 2,3 | 2,2 / 2,4 / 2,7 |
| Firefox, 128×128 | 1 | 7 / 12 / 13 | 31 / 32 / 33 |
| | 2 | 7 / 13 / 20 | 31 / 33 / 34 |
| | 3 | 7 / 12 / 18 | 32 / 34 / 34 |
| Firefox, Ringhöhle | 1 | 1 / 1 / 2 | 3 / 4 / 5 |
| | 2 | 1 / 1 / 2 | 3 / 4 / 4 |
| | 3 | 1 / 1 / 2 | 3 / 4 / 6 |

Alle gemessenen Rückschritte liegen unter einer Tickdauer (mindestens 100 ms).
Das größte Laden benötigt hier 36,7 ms einmalig; es ist keine Arbeit je Tick.
Die vollständige Datei-/HTTP-Browsermatrix prüft Fortsetzen zusätzlich im echten UI-Ablauf.
Simulation, Rückspulalgorithmus und Speicherformat wurden nicht geändert; aus den
geringfügigen Zeitunterschieden dieser Pfade wird keine Optimierung behauptet.
Ein spürbarer Stau wurde damit nicht durch Menschen ausgeschlossen. Messungen zu
CPU-Zeichenzeit, Rekonstruktion und Laden sind kein End-to-End-Profil aller
Tick-/Audio-/HUD-/Speicherarbeit auf beliebigen importierten Maximalkarten.
Edge, echte Controllerhardware und menschliche Spiel-/Kameraabnahme wurden in S21 nicht geprüft.

## Bewusst ausstehende Nutzerprüfung

- Die Web-Audio-Ausgabe wurde automatisiert auf erste Nutzerinteraktion, Ereigniserzeugung,
  Begrenzung gleichzeitig aktiver Töne, sofortiges Stillsetzen und gespeicherte Einstellungen
  geprüft. Ein Mensch muss die tatsächliche Lautstärke und Klangwirkung noch hören.
- Die 21 Level haben erfolgreiche Replays, eindeutige Seeds und dokumentierte Lernziele,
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
