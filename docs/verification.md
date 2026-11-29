# Prüfstand und Veröffentlichung (S16)

## Versionsstand

**1.1.0**, geprüft am **29. November 2026** nach der zusammenhängenden Review-Nacharbeit.
Die kompatiblen Erweiterungen gegenüber 1.0.0 (wählbares Tempo, neue Kampagne und
ausgebautes Klangbild) begründen MINOR gemäß Semver; keine bloße PATCH-Korrektur.
`package.json`, Lockdatei und sichtbare Versionsangabe stimmen überein.
Dies ist weder Nutzerabnahme noch GitHub-Releasefreigabe.

Packrevision **6**, fünf behaltene Levelrevisionen **4**, 16 neue Levelrevisionen **2**;
**65** historische Inhaltsbelege. Regel-/Simulationszustandsversion **1**,
Replayformat **2**, Speicherformat **4** bleiben unabhängig von der Programmversion.
Alte Speicherformate 1–3 werden gelesen; geänderte Höhlen werden nicht als gleichwertig
ausgegeben. Siehe [Levelformat](level-format.md#identität-und-kompatibilität).

## Umgebung und tatsächlich ausgeführte Prüfungen

Linux **5.15.153.1-microsoft-standard-WSL2**, x86_64, Intel Core i7-11850H @ 2,50 GHz,
Node.js **24.13.1**, npm **11.19.0**, Playwright **1.65.1**.
Headless-Browser mit frischen Testkontexten, ein Playwright-Worker.
Browser-/Leistungsprüfungen laufen nicht parallel zueinander.

| Prüfung | Aktueller vollständiger Lauf |
|---|---|
| `npm test` | **187/187 bestanden**, 0 Fehler/übersprungen, 16,4 s |
| `npm run check` | bestanden: JavaScript-Syntax, 65 Inhaltsbelege, kanonischer Bundleabgleich und strikte Kampagnenregeln |
| `npm run replay` | **21/21 Siege**, ohne Rückspulen, insgesamt **5.477 Ticks / 547,7 Höhlensekunden** |
| `npm run campaign` | **0 Regelverstöße**, keine Ausnahmen |
| `npm run test:browser` | **120/120 bestanden**, Chromium/Firefox jeweils `file://` und HTTP, **4,4 Minuten** |
| `npm run perf` | bestanden; größtes Render-p95 Chromium **0,7 ms**, Firefox **2 ms**; Einzelwerte unten |

Nach der letzten Korrektur der statischen Oberflächentexte bestanden zusätzlich
die **vier gezielten Startfälle** (beide Browser/Protokolle) und nochmals `npm run check`.
Keine automatisierte Prüfung schlug fehl; es waren keine Mechanikkorrekturen nötig.

Die aktuelle Kampagne hat **21 Höhlen**, davon **13 größer als 20×12**, bis **64×32**.
20 Startkarten enthalten Felsen, sechs Amöbe, sieben Umwandlungswände.
Zeitlimits **45–260 Höhlensekunden**, Replaynutzung **10,2–29,1 %**, kleinste Restreserve
**40,0 s**; große Karten **13,3–27,8 % Objektdichte** und vier besuchte Quadranten.
Finale: **755 Ticks / 75,5 Höhlensekunden**, Quote **169**.
Alle Quoten, Limits und Metrikdefinitionen: [Kampagnenbericht](campaign.md).
Die alten 20-Level-Prüfläufe und überholten Renderzahlen sind kein aktueller Nachweis mehr.

### Browsermatrix und Grenzen

| Browser | Lokale `index.html` (`file://`) | Lokaler HTTP-Server | Echte Hardware / menschliches Spiel |
|---|---|---|---|
| Playwright-Chromium **159.0.8154.6** | automatisierte Suite | automatisierte Suite | nicht geprüft |
| Playwright-Firefox **159.0** | automatisierte Suite | automatisierte Suite | nicht geprüft |
| Google Chrome (Markenbrowser) | nicht geprüft | nicht geprüft | offen |
| Microsoft Edge | nicht verfügbar / offen | nicht verfügbar / offen | offen |

Die Suite prüft Start ohne externe Anfragen, Tastatursieg/Tod/Neustart,
Pause/Fokusverlust, beide simulierten Gamepadprofile, zehn Sekunden Rückspulen
einschließlich Niederlage und Replayverzweigung, zustandsgleiches Fortsetzen ohne
Offlinezeitabzug, Packimport/Ersetzen/Entfernen und Persistenz über Neuladen.
Hinzu kommen Fehler-/Größenfälle, 200 Zusatzhöhlen, Fenstergrößen/Pixeldichten,
echte Finalroute und Kameraränder, alle Tempostufen sowie Audioereignisse.
Der zusammenhängende Ablauf vom frischen Start über Rückspulen und Fortsetzen
bis zum Import wird durch diese Browserfälle abgedeckt.

Eine historische Revision-1-Partie aus `b287998` wird gegen den damaligen
inhaltlich gleichen Revision-2-Stand fortgesetzt und wieder exportiert, **nicht**
gegen die heute geänderte Revision 4. Speicherprüfungen erhalten alte Freigaben
und Bestwerte, sondern gültige inkompatible Kampagnenpartien mit Hinweis aus und
sperren weiterhin beschädigte/unbekannte Daten. Das ist keine Garantie, dass alte
Bestwerte in einem geänderten Level angezeigt oder alte Partien dort geladen werden.

Kein neuer Edge-/Competition-Pro-Lauf und kein echter Hör- oder menschlicher
Kampagnentest wurden hier durchgeführt. Die früheren Nutzerabnahmen unter
Windows 11 / Edge mit echtem Competition Pro vom 27. November betreffen frühere
Zwischenstände, nicht pauschal 1.1.0. API-Simulation ist kein Hardwaretest.
Die [Nutzertest-Checkliste](nutzertest.md) enthält die vollständige manuelle Matrix
mit Chrome/Edge/Firefox jeweils `file://` und Pages.

## Große Höhlen seit S21

Reproduzierbarer Aufruf:

```sh
npm run perf
# Optional nur lokale Messartefakte erzeugen:
npm run perf -- --output=messung.json --screenshot=grosse-hoehle.png
# Separater Chromium-Profillauf, beeinflusst die Zeitmessung:
npm run perf -- --profile
```

Gemessen wird mit dem echten Atlas, Renderer, Simulation, Rückspul- und Speichermodul
per `file://`, bei angehaltener rAF-Anwendungsschleife, DPR **1**, Canvas **1080×576**.
Ganzzahlige Skalierung: 48-Pixel-Kacheln, **22,5×12 sichtbare Kacheln** plus Zeichenrand.
Prüfkarten sind die fest erzeugte synthetische **128×128**-Messkarte und die eigene
**48×32**-Ringhöhle aus `tests/fixtures/grosse-hoehle.json`, keine Zusatzkampagne.

Pro Karte ein Aufwärmblock, danach **fünf Blöcke à 240** synchrone Zeichenaufrufe.
Alle sechs Bilder erfolgt ein echter Vorwärtstick samt Vorherkopie außerhalb des
Zeichenzeitfensters. Jeder Block startet frisch. p95 ist Rang `ceil(0,95 × n)`;
Firefox liefert hier ganzzahlige Millisekunden. Das Skript meldet Median/p95/Maximum
je Block und schlägt bei einem Chromium-Zeichen-p95 **≥1000/60 ms** fehl.

Zusätzlich je ein Aufwärmblock und **drei Blöcke mit 130 Vorwärtsticks und
100 einzeln gemessenen Rückschritten** bis Tick 30 sowie jeweils **20 Ladevorgängen**
aus echtem LocalStorage: Profil-/Pack-/Zustandsvalidierung, Recorder,
initialer Verlauf und Vorherkopie. Der Verlauf bleibt bei **elf Checkpoints**;
die Node-Suite prüft zusätzlich dauerhaft höchstens 109 Eingaben und mindestens
100 verfügbare Ticks nach genügend Vorlauf. Die Begrenzung wächst nicht mit der Partiedauer.

### Aktuelle Zeichenzeiten

Je Zelle **Median / p95 / Maximum**, Millisekunden:

| Block | Chromium 128×128 | Chromium 48×32 | Firefox 128×128 | Firefox 48×32 |
|---|---:|---:|---:|---:|
| 1 | 0,2 / 0,7 / 21,1 | 0,2 / 0,5 / 24,5 | 1 / 2 / 3 | 1 / 2 / 2 |
| 2 | 0,2 / 0,5 / 27,6 | 0,2 / 0,6 / 26,9 | 1 / 2 / 3 | 1 / 2 / 2 |
| 3 | 0,2 / 0,5 / 21,4 | 0,2 / 0,5 / 20,7 | 1 / 2 / 3 | 1 / 2 / 2 |
| 4 | 0,2 / 0,6 / 21,0 | 0,2 / 0,6 / 20,1 | 1 / 2 / 3 | 1 / 2 / 2 |
| 5 | 0,2 / 0,5 / 20,5 | 0,2 / 0,5 / 20,0 | 1 / 2 / 2 | 1 / 2 / 3 |

Alle Chromium-p95-Blöcke erfüllen das 16,7-ms-Ziel. Einzelspitzen bis **27,6 ms**
überschreiten weiterhin das Budget eines 60-Hz-Bildes; keine allgemeine FPS-Garantie.

### Aktuelle Rückspul- und Ladezeiten

Je Zelle **Median / p95 / Maximum**, Millisekunden:

| Browser / Karte | Block | Rückschritt | Laden |
|---|---:|---:|---:|
| Chromium 128×128 | 1 | 3,5 / 6,7 / 16,0 | 26,4 / 29,4 / 30,4 |
| | 2 | 3,5 / 6,5 / 7,6 | 26,9 / 28,6 / 29,1 |
| | 3 | 3,5 / 6,3 / 7,5 | 26,1 / 30,0 / 31,0 |
| Chromium 48×32 | 1 | 0,3 / 0,5 / 1,5 | 2,5 / 3,3 / 4,6 |
| | 2 | 0,3 / 0,5 / 1,9 | 2,3 / 3,2 / 3,2 |
| | 3 | 0,3 / 0,6 / 1,8 | 2,2 / 2,8 / 2,9 |
| Firefox 128×128 | 1 | 7 / 12 / 13 | 32 / 35 / 37 |
| | 2 | 8 / 14 / 22 | 33 / 35 / 40 |
| | 3 | 7 / 12 / 16 | 34 / 37 / 38 |
| Firefox 48×32 | 1 | 1 / 2 / 2 | 3 / 4 / 4 |
| | 2 | 1 / 1 / 2 | 3 / 4 / 4 |
| | 3 | 1 / 1 / 2 | 4 / 5 / 5 |

Größtes Rückschritt-p95 **14 ms**, größter einzelner Rückschritt **22 ms**,
also unter der kürzesten Tickdauer von 100 ms. Größtes Lade-p95 **37 ms**,
größtes einzelnes Laden **40 ms**, einmalig und nicht je Tick.
Gespeicherte Profiltexte einschließlich Pack: **985.182 / 88.150 Bytes**
UTF-16-Nutzdaten (128×128 / 48×32), in beiden Browsern gleich.

**Messgrenzen:** CPU-/Canvas-Aufrufzeiten im synchronen Burst sind keine gemessenen
Bildpräsentations-FPS. Simulation, HUD, Audio und periodisches Speichern sind nicht
im Zeichenzeitfenster enthalten. Ladezeiten betreffen warmen Browserspeicher ohne
Navigation, Bilddekodierung oder ersten Frame. Speichertextgrößen sind UTF-16-Nutzdaten,
nicht gesamter Heap oder Rückspularchiv. Messschwankungen belegen keine Optimierung
unveränderter Speicher-/Rückspulpfade. Keine 60-FPS-Garantie für jedes Bild, andere
Treiber/Hardware oder beliebige importierte Maximalkarten; menschlicher Kameratest bleibt offen.

## Erneuter vollständiger PROMPT-Abgleich

Grundlage: `PROMPT.md` vollständig, aktueller Code, Dokumente, Tests und Issues
#14–#21 am 29. November 2026. **Erfüllt** bedeutet mit den genannten technischen
Nachweisen umgesetzt, nicht pauschal menschlich abgenommen. **Teilweise** benennt
ausstehende Nachweise ausdrücklich. Kein Pflichtumfang wird still reduziert.

| Abschnitt / Anforderungsgruppe aus PROMPT.md | Status | Nachweis und verbleibende Grenze |
|---|---|---|
| Projektauftrag: eigenes vollständiges Echtzeit-Höhlenspiel, Name/Figur | Erfüllt | `index.html`, `js/simulation.js`, `assets/tiles.png`, 21 Lösungen; kein Originalnachbau |
| Rahmenbedingungen: offline, HTML/CSS/JS, kein Spiel-Build, keine Laufzeitdienste/-downloads, keine lokalen Module/Fetch | Erfüllt | klassische Skripte in `index.html`, `js/level-bundle.js`; Browserstart über beide Protokolle ohne externe Anfragen |
| Rahmenbedingungen: aktuelle Chrome/Chromium-, Edge-, Firefox-Zielmatrix, Deutsch | Teilweise | Chromium/Firefox automatisiert, deutsche Oberfläche/Doku; Marken-Chrome/Edge und menschliche Matrix offen in [#16](https://github.com/DerIngo/sturzstein/issues/16) |
| Eigenständigkeit und Quellen: eigene Umsetzung/Kampagne/PNG/Klänge, keine Original-ROMs/-musik/-level, Rechte und Referenzen | Erfüllt | `tools/sprites.cjs`, `js/audio.js`, `levels/einstieg.json` (Herkunft/Lizenz), Recherchelinks in `PROMPT.md`, Regeln/ADRs; keine fremden Inhalte übernommen |
| Grafik und Atmosphäre: PNG-Erzeugung, unterscheidbare Formen, geforderte Animationen, pixelgenaue Skalierung | Teilweise | `assets/tiles.png`, `tools/sprites.cjs`, `js/renderer.js`, DPR-/Animations-Browserfälle; menschliches Urteil zu Atmosphäre/Lesbarkeit und Effekten offen in [#16](https://github.com/DerIngo/sturzstein/issues/16) |
| Grafik: große Höhlen, ruhige begrenzte Kamera, sichtbare Gefahrenzone | Teilweise | echte 64×32-Finalroute, S21-Kameratests, `npm run perf`; menschlicher Blick auf Gefahren und Kameragefühl offen in [#21](https://github.com/DerIngo/sturzstein/issues/21) |
| Gameplay: Echtzeit, vier Richtungen, Erde/Edelsteine, Quote/Ausgang, Limit, unbegrenzte Neustarts | Erfüllt | `js/simulation.js`, `tests/simulation.test.cjs`, Browser-Sieg/Tod/Neustart; Welt tickt ohne Eingabe |
| Gameplay: Fallen/Abrollen, ruhend/fallend, feste horizontale Schubverzögerung, benachbarte Aktion | Erfüllt | Rasterfälle in `tests/simulation.test.cjs`, keine Mehrfachverarbeitung; `docs/rules.md` |
| Gameplay: zwei Wandfolgen, Kontakt, 3×3-Explosionen, Mauern/Stahl, Ketten und Ergebnisse | Erfüllt | `js/simulation.js`, Gegner-/Ketten-/Grenz-/Prioritätstests, passende Kampagnenreplays |
| Gameplay: Amöbenwachstum/Einschließung/Übergröße, zeitliche Umwandlungswand/Blockade | Erfüllt | Simulationstests und `tests/storage.test.cjs` mit Zustandsvergleichen an Tickgrenzen, Replaylösungen |
| Gameplay: Regeln vor Implementierung, Tick-/Kollisions-/Abroll-/Abschlussprioritäten | Erfüllt | `docs/rules.md`, ADR 0002/0003, explizite Scanfolgen- und Gleichzeitigkeitstests |
| Komfort: Neustart/Pause/Auswahl, Einführung, mindestens zehn Sekunden Rückspulen inkl. Niederlage und vollständigem Zustand | Erfüllt | `js/screens.js`, `js/rewind.js`, `tests/rewind.test.cjs`, Browserfälle; begrenzte Snapshots, Zukunft verworfen, Rückspulklasse bleibt |
| Komfort: versionierter LocalStorage, Fortsetzen ohne Offlinezeit, getrennte Bestwerte, sichtbare Fehler, Fokusverlust | Erfüllt | `js/storage.js`, `tests/storage.test.cjs`, `tests/legacy-compatibility.test.cjs`, Browser-Neuladen/neuer Tab/Fehler/Fokus; Formatspezifikation |
| Leveldesign: ≥20 eigene handgestaltete Höhlen, Mechanikfolge/Kombinationen, Lernziele, Schwierigkeit, Seed, Zeitreserve, Lösungsreplay | Erfüllt | 21 Quelldefinitionen und passende Replays, `npm run campaign` strikt ohne Verstöße, `docs/campaign.md`, 30 neutrale Startticks je Höhle |
| Leveldesign: abwechslungsreiche Planungs-/Geschicklichkeitsaufgaben, faire Kurve, kein Auswendiglernen/Grind | Teilweise | automatische Lösbarkeit, Startschutz und Metriken vorhanden; menschlicher Gesamtdurchgang offen in [#15](https://github.com/DerIngo/sturzstein/issues/15); Wiederholungsmuster und Quoten 128/169 ausdrücklich prüfen |
| Erweiterbares Levelsystem / natives Textformat: Metadaten, IDs/Revisionen, Regeln, Symbolrichtungen, Parameter/Einheiten/Standards, Formatvorlage | Erfüllt | `js/levels.js`, `docs/level-format.md`, `examples/meine-hoehlen.json`, `tests/levels.test.cjs` |
| Laden: Skriptbundle aus JSON, Werkzeug und Gleichheitsprüfung, File-API, nur Daten ohne Code/HTML/Netzwerk | Erfüllt | `tools/bundle.cjs`, `js/main.js`, `js/screens.js` (`textContent`), vollständige Packvalidierung; Browser-Importtests |
| Laden: Fehlerkontext, Versions-/ID-/Raster-/Rand-/Parameter-/Größenprüfung, hohe Quoten nicht pauschal ablehnen | Erfüllt | `js/levels.js`, `tests/levels.test.cjs`, `tests/packs.test.cjs`; dokumentierte Datei-/Sammlungsgrenzen |
| Laden: ungeprüfte Packs spielbar, Persistenz/temporärer Import, Ersetzen/Entfernen mit Bestätigung, integrierter Schutz, scrollbare variable Auswahl | Erfüllt | `js/packs.js`, `js/main.js`, `tests/packs.test.cjs`, Browserfälle inkl. 200 Höhlen, Neuladen unter `file://` und HTTP |
| Laden: ID-basierter Fortschritt, revisions-/regelgebundene Partien/Replays/Bestwerte, Ergänzung/Umsortierung/Änderungen | Erfüllt | Inhaltsabbild und Historie, `tests/level-content.test.cjs`, `tests/legacy-compatibility.test.cjs`, Speicher-/Packtests; ADR 0004/0005, keine behauptete Äquivalenz geänderter Level |
| Externe Formate und Kompatibilität | Erfüllt | `docs/level-format.md` grenzt C-Text/BDCFF, Wasser/Verfolger und Konstruktionsanweisungen ab; keine Fremdformatunterstützung oder Nutzungsrechte behauptet |
| Steuerung: gesamte Tastaturbelegung, Maus, Standard-/Competition-Pro-Profil, Hotplugging/Deadzone/Richtungen, Gerätehinweise/API-Grenzen, Scrollschutz | Teilweise | `js/input.js`, `js/gamepad.js`, Eingabe-/Gamepadtests und simulierte Browserprofile; aktueller echter Competition-Pro-/Browserlauf offen in [#16](https://github.com/DerIngo/sturzstein/issues/16) |
| Technik: Canvas/60-FPS-Ziel, Modultrennung, fester deterministischer Tick, expliziter RNG, Interpolation, Sprungschutz, DOM-freie Tests | Erfüllt | `js/renderer.js`, `js/clock.js`, `js/tempo.js`, `js/simulation.js`; vollständige Tickvergleiche aller Lösungen in drei Tempostufen, Render-/Kameratests; Messgrenzen oben |
| Technik: eigene WebAudio-Effekte, Freigabe erst nach Eingabe, Lautstärke/Stumm | Teilweise | `js/audio.js`, elf Audiotests und Browseranbindung inkl. Zeitwarnung; echter Klang-/Balance-Hörtest offen in [#14](https://github.com/DerIngo/sturzstein/issues/14) |
| Benutzeroberfläche: Titelmenü, Fortsetzen/Auswahl/Hilfe/Einstellungen, HUD/Quote/Ausgang, Pause/Sieg/Niederlage/Ursache, Rückspulfeedback | Erfüllt | `index.html`, `js/screens.js`, `js/main.js`, Menü-/HUD-/Niederlagen-Browserfälle; keine Sokoban-Zähler |
| Qualität und Abnahme: Mechanik-/Zustands-/Import-/Bundle-/Replaytests, wartbare Struktur, deutsche Start-/Pack-/Architekturdoku, Quellen, keine Pflicht-TODOs | Erfüllt | oben genannte vollständige Prüfungen; README samt Pack-Schrittfolge, `docs/`, klassische modulare Skripte; keine neuen Pflichtfunktionslücken gefunden |
| Qualität und Abnahme: ehrliche Browser-/Hardware-/menschliche Gesamtprüfung | Teilweise | technische Nachweise vorhanden; Edge, aktueller echter Controller, Hör-/Spiel-/Kameraurteil und Tempo-Standardwahl offen, [Checkliste](nutzertest.md), [#16](https://github.com/DerIngo/sturzstein/issues/16), [#18](https://github.com/DerIngo/sturzstein/issues/18) |
| Recherchehinweis zur Vorlage: Referenzen und Lizenzgrenzen beachten | Erfüllt | `PROMPT.md`, `docs/rules.md`, `docs/level-format.md`; keine Übernahme aus den genannten Repositories oder Kartensammlungen |

**Ergebnis:** 28 Gruppen abgeglichen, davon **21 erfüllt / 7 teilweise / 0 ungeprüft**.
„0 ungeprüft“ heißt nicht „vollständig abgenommen“: Die sieben teilweisen Gruppen
bleiben durch die verlinkten offenen Issues abgedeckt. Es wurde keine zusätzliche
unabgedeckte Pflichtfunktionslücke festgestellt, daher **kein neues Issue** angelegt.
Bei späteren Nutzertest-Mängeln sind Korrektur oder eigene verlinkte Issues erforderlich.

Bei diesem Abgleich korrigiert: veraltete Freischaltungshinweise in Oberfläche/README,
alte Gegner-Replayzahlen, Replay-Beispielrevision, widersprüchliche historische
Speicherformat-/Planungsformulierungen und Versionsangaben. Die README enthält jetzt
eine ausdrückliche Schrittfolge zum Erstellen, Importieren und dauerhaften Mitliefern
eigener Packs. Keine Simulationsregeln, Levelinhalte oder Datenformatversionen geändert.

## Veröffentlichung und ausstehende Abnahme

GitHub Pages veröffentlicht `main` aus `/` unter https://deringo.github.io/sturzstein/.
Deployment und frischer öffentlicher Playwright-Kurztest werden nach dem Push im
[#16-Kommentar](https://github.com/DerIngo/sturzstein/issues/16) mit Commit/Run nachgewiesen:
Laden, 21 Höhlen, Tempoeinstellung und startbare Höhle.
Keine eigenen Workflows, Releases oder zusätzlichen Repository-Einstellungen.

**Noch offen:** vollständige manuelle Browsermatrix (insbesondere Edge), echter
Competition Pro, Hörtest, menschlicher Kampagnendurchgang mit Fairness-/Schwierigkeits-/
Zeitlimit-/Grindurteil, Kameragefühl und Entscheidung über das Standardtempo.
Die [abhakbare Nutzertest-Checkliste](nutzertest.md) enthält erwartete Ergebnisse und
Issue-Zuordnung. #14–#21 bleiben bis zur jeweiligen Nutzerabnahme offen;
#16 bleibt ausdrücklich **needs-feedback**, das Browsermatrix-Kriterium unabgehakt.
