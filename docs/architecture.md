# Technischer Entwurf: Sturzstein

## Stand und Verbindlichkeit

Dies ist der in S01 festgelegte Entwurf. Implementiert sind seit S02 Levelvalidator, native Beispieldaten,
Datenbundle-Werkzeug, Browser-Startgerüst und Testwerkzeuge. Seit S03 ist die DOM-unabhängige
Kernsimulation mit Grundelementen, Timer, Wertung und terminalen Zuständen implementiert.
Seit S04 sind Canvas-Darstellung, Tick-Akkumulator, Tastatureingabe und der vollständige kleine
Browser-Spielablauf implementiert.
S05 ergänzt Standard-Gamepads, ein Competition-Pro-Profil, Gerätewechsel und einheitliche Menü-/Spielaktionen.
S06 ergänzt tickgenaue Browseraufzeichnung, JSON-Export und eine DOM-unabhängige Replay-Lösungsprüfung.
S07 ergänzt begrenzten Rückspulverlauf, Wiederherstellung nach Niederlage und verzweigte Replays.
S08 ergänzt versionierte lokale Speicherung mit bewusster Wiederaufnahme, Fortschritt und getrennten Bestwerten.
S09 ergänzt Wandfolge-Gegner, Explosionsketten, eigene animierte Sprites und zwei weitere Beispielhöhlen.
S10 ergänzt die Amöbe und die zeitgesteuerte Umwandlungswand.
S11–S15 vervollständigen Packverwaltung, Menüs, Grafik, Audio und Kampagne.
S17–S21 ergänzen Modulaufteilung, Tempo, Inhaltsidentität, Kampagnenprüfung und Rendercache.
Der aktuelle technische Stand ist implementiert; ausstehende menschliche Abnahmen stehen
im [Prüfstand](verification.md) und in der [Nutzertest-Checkliste](nutzertest.md).
Die konkreten Regeln stehen in [rules.md](rules.md), die Datenverträge in [level-format.md](level-format.md).
Verifizierte Aufrufe stehen in der README und in den Projekt-Instructions.
Der aktuelle Bearbeitungsstatus gehört in die GitHub-Issues, nicht in eine zweite Aufgabenliste hier.

## Vorgegebene Architektur

| Bereich | Verantwortung |
|---|---|
| Simulation | Diskrete Rasterregeln, fester Tick, vollständiger expliziter Zustand; ohne DOM, Canvas und echte Uhr |
| Eingabe | Tastatur, Gamepad und Maus auf kontextabhängige Aktionen abbilden |
| Darstellung | Canvas, eigene PNG-Sprites, Animationen, Kamera und rein visuelle Interpolation |
| Audio | Eigene Sounds aus Spielereignissen; keine Rückwirkung auf die Simulation |
| Levelverwaltung | Native JSON-Packs, Validierung, stabile Identitäten und Versionen |
| Speicherung | Validierte Spielstände, Fortschritt, Bestwerte, Einstellungen und importierte Packs |
| Oberfläche | Bildschirme, HUD, Menüs, Hilfen und verständliche Fehlerrückmeldungen |

Ein gemeinsamer Simulationszustand muss Replays, Rückspulen und Speichern/Fortsetzen tragen.
Er enthält auch Zufallsgeneratorzustand, Objektzustände, Timer, Punkte und Zähler.
Neue Mechaniken dürfen keine versteckten Zustände außerhalb dieses Modells einführen.

## Start und Leveldaten

Das ausgelieferte Spiel startet ohne Installation oder Build durch Öffnen von `index.html`.
Ein lokaler Webserver ist eine Alternative, keine Voraussetzung.
Die mitgelieferten JSON-Quelldaten werden durch ein Entwicklungswerkzeug in ein klassisches
Skript-Datenbundle überführt. Das Bundle wird mitgeliefert und nicht separat von Hand gepflegt.
Zusätzliche Packs werden seit S11 als Daten über Dateiauswahl und Browser File API importiert.
`js/packs.js` prüft Sammlungsgrenzen und Revisionskompatibilität. `SaveStore` speichert
Zusatzpacks und zugehörige Profildaten gemeinsam. Die scrollbare Packverwaltung bietet direkten
Zugriff auf Zusatzhöhlen. Metadaten werden ausschließlich als Text angezeigt.
Es ist weder eine automatische Verzeichnissuche noch ein allgemeines Plugin-System vorgesehen.

## Module und Schnittstellen

Klassische Skripte registrieren ihre APIs unter `globalThis.Sturzstein`. Reine Module exportieren
zusätzlich dieselbe API per CommonJS für Node-Tests. Kein Bundler, keine transpilierten Quellen.

| Datei/Bereich | Vertrag |
|---|---|
| `js/levels.js` | `parsePack(text, source)`, `validatePack(value, source)` liefern ein normalisiertes Pack oder werfen einen beschreibenden Fehler |
| `js/level-content.js`, `js/level-history.js` | Kanonischer Spielinhalt, synchroner FNV-1a-64-Fingerabdruck und exakte historisch belegte Revisionsäquivalenz |
| `js/simulation.js` | `createState(pack, levelId)` erzeugt einen neuen Zustand; `step(state, {direction, grab}, onEvent?)` verändert ihn um genau einen Tick; optional rein additive Ereignisausgabe |
| `js/replay.js` | Versionierte Replayvalidierung, `Recorder.record(input)`, `truncate(tick)`, `Recorder.fromReplay(pack, replay)` und `play(pack, replay)` |
| `js/rewind.js` | `RewindHistory.push(state, input)` speichert Tickgrenzen; `back()` stellt den vorherigen Gesamtzustand wieder her |
| `js/storage.js` | `SaveStore` kapselt LocalStorage-Zugriff, Profilvalidierung, vollständiges Fortsetzen und Fehlerbehandlung |
| `js/tempo.js` | Unveränderliche Tempostufen, Echtzeitableitungen, Höhlenzeit-Konstante und Menüwiederholzeiten |
| `js/clock.js` | Akkumulator je Tempostufe; rendert beliebig oft, pausiert bei Unterbrechungen statt große Sprünge nachzuholen |
| `js/input.js` | `InputManager.update(now)` für Menüaktionen; `sample()` liefert Tick-Eingaben, `rewinding()` liest die Halteaktion ohne Eingabepuffer zu verbrauchen |
| `js/gamepad.js` | Standard-Mapping, Deadzone, Tastenkanten, Polling, Hotplugging und sichtbare API-Fehler |
| `js/renderer.js` | Zeichnet Zustand und vorherigen Zustand mit Interpolationsfaktor; verändert weder Simulation noch Zufall |
| `js/screens.js` | `show`, `menuButtons`, `renderPacks`, `updateHud`, `updateProfile`: DOM-Darstellung und Fokusziele, ohne Besitz des Partiezustands |
| `js/session.js` | `create`, `load`, `step`: neue/geladene Partie aus Zustand, Recorder und Verlauf; aufgezeichneter Vorwärtstick samt abgeleiteten Audioereignissen |
| `js/settings.js` | `SettingsController`: Audioinitialisierung, gespeicherte Lautstärke/Stummschaltung, Hinweise und Spieltempo |
| `js/main.js` | Browserstart und zentraler Anwendungszustand; koordiniert Menüaktionen, Bildschirmwechsel, Render-/Tickschleife und Speicherung |
| `levels/*.json`, `js/level-bundle.js` | Maßgebliche Textdaten und generiertes, mitgeliefertes Bundle |
| `tools/`, `tests/` | Bundle-/Asset-Erzeugung und automatisierte Prüfungen |
| `tools/campaign.cjs`, `tools/campaign-rules.cjs` | Reine Kampagnenanalyse, menschlich kalibrierte Zeitgrenzen, Dichte, Erkundung und Edelsteinwahl; CLI-Bericht oder strikte Pflichtprüfung ohne Zeitausnahmen |
| `tools/route.cjs` | Entwicklungswerkzeug: explizite Wegpunkte/Eingaben über sichere BFS-Schritte und dieselbe Simulation zu einem validierten Sieg-Replay |

Seit S17 ist die Browseranbindung in diese vier klassischen Skripte aufgeteilt.
`index.html` lädt zuerst `tempo.js`, dann `levels.js`, `level-history.js`, `level-content.js`
und die übrigen Daten-/Kernmodule, Eingabe, Audio und Renderer, danach
`screens.js`, `session.js`, `settings.js` und zuletzt `main.js`.
Die drei Hilfsmodule registrieren `Screens`, `Session` und `SettingsController` unter
`globalThis.Sturzstein`; nur `main.js` startet die Anwendung. Es gibt keine ES-Module,
zusätzlichen Laufzeitdownloads oder Änderungen an der Simulation.
Der veränderliche Anwendungszustand bleibt in `main.js`; Bildschirmfunktionen erhalten
die benötigten Werte und Menücallbacks ausdrücklich als Argumente. `Session.step`
liefert den Vorherzustand für die Darstellung und führt Simulation, Aufzeichnung, Audio
und Verlauf in der bisherigen Reihenfolge aus. Die Syntaxprüfung erfasst alle Dateien
unter `js/` automatisch; ihre Dateiliste muss nicht ergänzt werden.

Seit S19 nutzen Pack- und Levelvergleiche die kanonische Serialisierung aus `LevelContent`
mit rekursiv sortierten Objektschlüsseln und unveränderter Arrayreihenfolge.
Packrevisionen vergleichen weiterhin den vollständigen Inhalt, Levelrevisionen nur
Spielinhalt (Karte, Maße, Zeit, Quote, Seed, normalisierte Parameter und Regeln).
Metadatenpflege erhält bei gleicher Levelrevision Partien und Profildaten importierter Packs.
`tools/level-history.cjs --update` ergänzt die versionierte Historie; `npm run check`
erkennt unversionierte Spielinhaltänderungen und sinkende Revisionen mitgelieferter Level.
Die Historie hält Fingerabdruck und vollständiges kanonisches Inhaltsabbild je Identität.
Revisionsäquivalenz verlangt den exakten Gleichheitsbeleg beider Einträge und des aktuellen Levels,
nicht nur Hashgleichheit. So werden die historischen Revisionen 1 und 2 der ersten drei
Einführungen untereinander anerkannt, nicht jedoch deren nachgestaltete Revisionen 3/4.
Zustand und Recorder behalten die tatsächlich gespielte Revision, alle übrigen Speicherprüfungen bleiben.
Siehe [Entscheidung 0004](decisions/0004-spielinhalt-und-revisionshistorie.md).

Die dauerhafte Packverwaltung ist seit S11 integriert. Spielerische Pause gehört zur Anwendung,
nicht als Echtzeitquelle in die Simulation. Render-/Soundereignisse sind aus Zustandsänderungen ableitbar.

## Audio (S14)

`js/audio.js` erzeugt ausschließlich eigene prozedurale Web-Audio-Klänge nach der ersten
Nutzerinteraktion. Es gibt weder Samples fremder Herkunft noch Musikübernahmen, Audioassets
oder Downloads. Jeder Ton hat eine Hüllkurve: 8 % Attack (linear), bis 35 % Decay auf 40 %
des Spitzenpegels und bis 100 % Release (exponentiell bis 0,0001). Tonfolgen verwenden einen
Oszillator mit neu angesetzter Hüllkurve je Note; sie benötigen keine später ausgelösten
JavaScript-Timer. Notenlängen sind Tickanteile und folgen `Tempo.tickMs`; Tonhöhen bleiben gleich.
Sieg und Niederlage dauern vier Ticks, die Ausgangsmeldung 1,95 Ticks.

Beim Freigeben entsteht je Audiokontext einmal ein Mono-Rauschpuffer von einer halben Sekunde
(bei 48 kHz: 24.000 Float32-Werte, rund 94 KiB). Ein eigener fester Xorshift-Seed erzeugt ihn
deterministisch, ohne `Math.random` oder den Simulationszufall zu nutzen. Explosion und
Felsaufschlag mischen gefiltertes Rauschen und einen tiefen Ton mit getrennten Hüllkurven.
Die Gewichte beider Anteile summieren sich zum Ereignispegel; der Rauschanteil beträgt 85 %
bei Explosionen und 60 % beim Aufschlag. Tiefpassfilter dämpfen scharfe Oberwellen von
Schieben, Graben, Aufschlag und Explosion; die Umwandlungswand erhält einen Bandpass.

### Relative Pegel und Prioritäten

Die Tabelle beschreibt Spitzenamplituden vor dem gemeinsamen Ausgang: `volume × 0,18`.
Die gespeicherte Standardlautstärke ist 0,35. Die Werte sind bewusst gewählte technische
Mischverhältnisse, keine behauptete psychoakustische Lautheitsmessung oder Hörabnahme.

| Ereignis | Relativer Pegel | Priorität | Klang und Begründung |
|---|---:|---:|---|
| Graben | 0,30 | 0 | Kurzer, dumpfer Dreieck-Abstieg; häufige Aktion bleibt im Hintergrund |
| Sammeln | 0,60 | 1 | Heller Sinus-Zweiklang; Fortschritt deutlich über Graben |
| Schieben | 0,45 | 1 | Tiefer, tiefpassgefilterter Rechteck-Anstieg; schwer und von Sammeln getrennt |
| Fall-/Abrollbewegung | 0,20 | 0 | Leiser Dreieck-Abstieg; viele bewegte Objekte sollen nicht dominieren |
| Felsaufschlag | 0,70 | 2 | Tiefer Rauschimpuls; Landung wichtiger als die laufende Bewegung |
| Explosion | 1,00 | 3 | Tieffrequenter Sägezahn-Abstieg mit Rauschen; unmittelbare Gefahr hat Vorrang |
| Amöbe | 0,30 | 0 | Weicher Sinus-Dreiklang auf/ab; wiederholtes Wachstum bleibt dezent |
| Umwandlungswand | 0,50 | 1 | Bandpass-Dreieck mit Grundton, Quinte und Oktave; technische Umwandlung von Amöbe getrennt |
| Blockierte Wandausgabe | 0,25 | 0 | Dumpfer Rechteck-Zweiklang abwärts; häufige Blockade überdeckt keine Gefahr |
| Ausgang geöffnet | 0,75 | 2 | Steigender Sinus-Dreiklang; einmalige Quotenrückmeldung |
| Zeitwarnung | 0,50 | 2 | Kurzer hoher Sinusimpuls; erkennbar, aber unter Explosion und Ergebnis |
| Sieg | 0,90 | 4 | Steigender Sinus-Vierklang; positives Ergebnis vor laufenden Effekten |
| Niederlage | 0,85 | 4 | Fallender Dreieck-Vierklang; deutlich, ohne die Explosion zu überhöhen |

Es laufen höchstens vier **Ereignisstimmen**, jede mit höchstens zwei Quellen (Ton/Rauschen).
Eine neue höher priorisierte Stimme stoppt die älteste Stimme der niedrigsten Priorität.
Gleich- oder niedriger priorisierte Ereignisse bei voller Belegung entfallen sofort; es gibt
keine Warteschlange. Je Ereignisart wird höchstens eine Stimme pro Simulationstick angefordert,
unabhängig von Zellzahl oder Explosionskette. Quellende und ein über `Tempo.audioTailMs`
abgeleiteter Reservetimer räumen alle Knoten auf. Der Lautstärkeregler wirkt auch auf laufende
Stimmen; Null und Stummschaltung stoppen sie sofort.

### Ereignisse, Zeitwarnung und Unterbrechungen

`Session.step` sammelt die seit S20 vorhandenen rein additiven Simulationsereignisse:
Schieben wird nicht mehr aus einer horizontalen Objektbewegung erraten; Amöbenumwandlung
und jede erfolgreiche Wandausgabe werden auch bei unveränderter Zellzahl beziehungsweise
bereits aktivierter Wand gemeldet. Die reine Funktion `Audio.eventsForStep` ergänzt anhand
des Vorher-/Nachherzustands Graben, Sammeln, tatsächliche Felslandung, blockierte Wandausgabe,
Quotenübergang und Ergebnis. Die Simulation selbst bleibt unverändert. Ausgangsöffnung
erklingt nur beim Übergang von unterhalb der Quote zu erfüllter Quote, nicht beim Start mit Quote null.

Die Zeitwarnung wird bei verbleibenden 10, 9, …, 1 Höhlensekunden angefordert. Nur ein
unmittelbarer Vorwärtstick mit genau einem abgezogenen Timer-Tick und neuem angezeigtem
Sekundenwert zählt. Es gibt keinen Echtzeit-Wecker und keinen nachzuholenden Warnzähler:
Pause und Rückspulrekonstruktion rufen den Audiopfad gar nicht auf. Nach Rückspulen erklingt
erst die nächste regulär vorwärts überschrittene Sekundengrenze wieder, niemals eine Serie
für die übersprungene Zeit. Beim Ablauf kommt nur die Niederlagenfolge, keine Null-Warnung.

Pause, Rückspulen, Fokusverlust, Neustart und Menüwechsel verwerfen aktive Quellen samt
bereits geplanter Noten. Fokusverlust suspendiert zusätzlich den Audiokontext. Es werden
keine Audioereignisse gespeichert oder in Replays aufgenommen. Die Ereignisauswertung liest
den Zustand nur; der komplette Simulations-, Recorder- und Rückspulpfad bleibt unabhängig.
Fehlendes oder blockiertes Web Audio wird deutsch gemeldet; das Spiel läuft weiter.

`tests/audio.test.cjs` prüft mit einem gemockten Audiokontext Freigabe, Hüllkurven,
Rauschpuffer, Tonfolgen, Filter, Pegel, Stimmenverdrängung, Aufräumen, Ereigniszuordnung,
Zeitwarnung und identische Simulations-/Replayzustände. Die Browsermatrix prüft die tatsächliche
Anbindung einschließlich Quote, Warnung, Pause, Rückspulen, Fokusverlust und Neustart.
Automatisierte Prüfungen ersetzen keinen echten Hörtest; Klangbalance und Erkennbarkeit
werden erst im gesammelten Nutzertest beurteilt.

## Vollständiger Simulationszustand

Ein JSON-serialisierbares Objekt enthält:

- `stateVersion`, Pack-ID, Level-ID/-Revision und Regelversion als Kompatibilitätsidentität;
- Breite/Höhe, `board` als flaches Zeilenraster mit Zellen `{type, id, ...Objektzustand}`;
  freie Felder haben `id: 0`, alle Objekte stabile positive IDs und `nextId` für spätere Erzeugung;
- `playerIndex`, `exitIndex`, `tick`, `remainingTicks`, `collected`, `quota`, `score`;
- `status` (`playing`, `won`, `lost`) und `reason`;
- `rngState` als 32-Bit-Zahl und Mechanikparameter;
- `push` mit Zielindex, Richtung und bisheriger Haltedauer;
- Gegner mit `direction`, Explosionen mit `remainingTicks` und `result`;
- Amöbenzellen als `amoeba`, in Höhlen mit Umwandlungswand außerdem `wallActivatedAt`
  und je `magicWall` der letzte blockierte Treffer `blockedAt`.

Felsen/Edelsteine tragen `falling`. Die Daten enthalten keine DOM-Referenzen, Funktionen, Maps oder Sets.
Kurzlebige Verarbeitungssätze innerhalb eines Ticks werden nicht gespeichert; Snapshots entstehen nur an Tickgrenzen.
Seit S07 hält die Anwendung außerhalb der Simulationssnapshots zusätzlich `recorder.replay.usedRewind`:
Dieses Kennzeichen bleibt nach dem ersten tatsächlich zurückgenommenen Tick gesetzt,
auch wenn vor die Nutzung zurückgespult wird, und wird seit S08 mit der Partie gespeichert.

Das Starten erzeugt den Zustand immer neu aus unveränderten Leveldaten. Replays speichern Tick-Eingaben
und Versionsidentität, keine Browserereignisse oder Millisekunden. Rückspulen kombiniert begrenzte
vollständige JSON-Snapshots mit den dazwischenliegenden Eingaben (siehe S07 unten).

## Gegner und Explosionen (S09)

`beetle` folgt der linken, `butterfly` der rechten Wand. `direction` nutzt dieselben vier Richtungsnamen
wie die Eingabe. Startorientierungen stammen aus den Levelzeichen. Bewegung erfolgt nur in freie Zellen,
höchstens einmal pro Tick anhand einer Rastermomentaufnahme der Gegner-IDs nach der Fallphase.
Kontaktprüfung nach Spieleraktion und nach jeder Gegnerbewegung löst betroffene Gegner sofort aus.

Ketten werden innerhalb desselben Ticks über eine nach Rasterindex sortierte Warteschlange abgewickelt,
nicht rekursiv. Erfasste Gegner werden sofort durch Explosionszellen ersetzt; ihre vorgemerkten Zentren
und Ergebnisse bleiben bis zur Abarbeitung erhalten. IDs verhindern doppelte Auslösung.
Pro betroffenem Feld entstehen `type: "explosion"`, eine neue ID, `remainingTicks: 3` und
`result: "empty"` oder `"gem"`. Bestehende Explosionen behalten ID und Alter; nur das Ergebnis kann
zu `"empty"` wechseln. Stahl schützt ausschließlich sein eigenes Feld; das Ausgangsfeld bleibt auch
mit der gerade eintretenden Figur geschützt.

Die Alterung läuft vor der Spieleraktion. Nach drei vollständigen gesperrten Folgeticks (Zähler 2, 1, 0)
werden die Zellen im nächsten Tick aufgelöst. Neue Edelsteine erhalten neue IDs und `falling: false`;
ein temporärer Verarbeitungssatz schließt sie für diesen Tick von Fall-/Abrollbewegungen aus.
Alle dauerhaften Daten liegen im JSON-Raster; Replay und Rückspulverlauf brauchen keinen Sonderpfad.
Der Speicherprüfer kennt die zusätzlichen Zellvarianten und erkennt ungültige Richtungen, Timer und Ergebnisse.

Regelversion und `stateVersion` bleiben 1: Die neuen Mechaniken erfüllen den bereits festgelegten Vertrag
und betreffen zuvor abgewiesene Levelzeichen. Bestehende gültige Level, Zustände und Replays bleiben unverändert.
Das Einstiegspack erhält Revision 2 durch Ergänzung; die erste Höhle behält ihre ID, Revision und ihren Seed.

Ein vorläufiger zyklischer Höhlenwechsel bietet die freigeschalteten Beispiele in Pack-Reihenfolge an.
Vor Ersetzung der Partie steht ein Bestätigungsdialog; Abbrechen erhält auch eine noch nicht fortgesetzte
Speicherung. Fortschritt und Bestwerte bleiben ID-basiert. Seit S12 ergänzt eine scrollbare Levelauswahl den zyklischen Wechsel.
Zwei Spritephasen je Gegner, eine Drehung zur Blickrichtung und vier Explosionsphasen machen die Zustände
sichtbar, ohne Simulationsdaten oder Tickdauer zu verändern.

## Amöbe und Umwandlungswand (S10)

Nach der Gegnerphase sammelt die Simulation alle Amöbenzellen und ihre freien oder mit Erde
gefüllten orthogonalen Nachbarfelder. Ein Set zählt jedes Ziel einmal, auch zwischen getrennten
Amöben. Zum Wachstumstick wird die Front nach Rasterindex sortiert. Genau ein Aufruf von
`nextRandom` wählt das Ziel. Nach dem Wachstum entfällt dieses Feld aus der Front, seine
geeigneten Nachbarn kommen hinzu. Zellzahl und Front reichen für die sofortige gemeinsame
Umwandlung aus. Am Tickende tragen erzeugte Felsen und Edelsteine neue IDs und sind ruhend.

Beim ersten fallenden Treffer hält `wallActivatedAt` für die ganze Höhle den aktuellen Tick fest.
Die aktive Zeit endet zu Beginn von Tick `wallActivatedAt + magicWallTicks`. In der Fallphase
belegt eine erfolgreiche Ausgabe das freie Feld mit einer neuen Objekt-ID. Diese ID kommt erst
in der Fallliste des nächsten Ticks vor. Bei blockierter Ausgabe speichert das getroffene Wandfeld
den Tick in `blockedAt`. Der Renderer zeichnet dort kurz ein blinkendes rotes Kreuz. Die Pfeile
an der Wand wechseln bei Aktivierung von Kupfer zu laufendem Violett, nach Ablauf erscheint ein
grauer Strich. Auch der Puls der Amöbe folgt allein dem gespeicherten Zustand.

Das Einstiegspack erhält durch Anhängen der beiden Beispielhöhlen Revision 3. Die drei vorhandenen
Level behalten Inhalt, Revision und Seed. Für ihre Zustandsform sowie die Speicher- und Replayversionen
gilt die [Kompatibilitätsentscheidung im Speicherformat](storage-format.md#vollständige-partie-und-fortsetzen).

## Entwicklungswerkzeuge und Prüfungen

Node.js 24 LTS ist die Entwicklungsbasis; `node:test` und `node:assert/strict` benötigen keine Pakete.
Node-Werkzeuge erzeugen Bundle und PNG-Assets, Letztere mit Standardbibliotheken statt Grafikdownloads.
JavaScript bleibt bewusst untranspiliert. Syntax-, Bundle-, Historien- und strikte Kampagnenprüfung
sind über `npm run check` eingerichtet. Playwright ist ausschließlich Entwicklungsabhängigkeit
für tatsächliche `file://`-/HTTP-Prüfungen in Chromium und Firefox; keine Auswirkung auf
die ausgelieferten Laufzeitdateien.

Die Simulation wird mit kleinen Rasterfällen geprüft. Die Anwendung wird über tatsächliche Browserstarts
geprüft, nicht allein über eine HTTP-Antwort. Browser-/Controllerstände und Einschränkungen werden
im [Prüfstand](verification.md) und im zugehörigen Issue festgehalten.

## Browserdarstellung und Zeitquelle (S04)

`FixedClock` verwendet den monotonen Wert von `performance.now()` sowohl beim bewussten Start
als auch beim Frame-Aufruf. Der rAF-Zeitstempel wird nicht mit diesem Wert vermischt:
Firefox kann einen vor dem Startklick liegenden Frame-Zeitstempel liefern.
Unterbrechungen über 2,5 Tickdauern pausieren statt mehrere Physikschritte unbemerkt nachzuholen
(250/325/400 ms je Stufe).
Fokus-/Sichtbarkeitswechsel pausieren unabhängig davon sofort. Beim Fortsetzen werden
Zeitakkumulator und Eingabepuffer zurückgesetzt.

Canvas-Backing-Store entspricht CSS-Größe mal Geräte-Pixeldichte. Sprites werden nur mit
ganzzahligen Geräte-Pixel-Faktoren gezeichnet, Kameraversatz und interpolierte Positionen
auf Geräte-Pixel gerundet. Die Kamera bleibt innerhalb der Weltgrenzen; kleine Höhlen sind zentriert.
Overlay-Menüs und HUD sind DOM-Elemente, die Simulation bleibt davon unabhängig.
Fokussierte Schaltflächen zeigen unabhängig von der Eingabeart einen sichtbaren Rahmen.
Dieser nutzt `:focus`, nicht nur `:focus-visible`: Nach einem Mausklick erkennen Browser
eine anschließende Gamepad-Navigation nicht zuverlässig als Wechsel zur Tastaturnavigation.

## Einheitliche Eingabe (S05)

Tastatur und Gamepad liefern dieselben diskreten Richtungen und Aktionsflags; Menübefehle sind
von Simulationseingaben getrennt. Rückspulen und Ton laufen ausschließlich über Anwendung und
Darstellung; weder wird als Simulationseingabe aufgezeichnet.

Die Gamepad-API wird pro Renderframe gelesen, auch im Menü. Standard-Mapping hat Vorrang.
Zusätzlich wird der Competition Pro (USB-ID 040b:6533) bei leerem Mapping akzeptiert:
Chromium/Edge-ID mit `Vendor: 040b Product: 6533` oder Firefox-ID mit Präfix `040b-6533-`,
mindestens zwei Achsen und vier Buttons. Kein allgemeines Raten für andere Geräte.
Die vom Nutzer unter Windows 11 / Edge bestätigten digitalen Achsen 0/1 liefern links/oben
mit -1 und rechts/unten mit +1. B0 ist Graben/Bestätigen, B1 Rückspulen/Zurück,
B2 Neustart und B3 Pause. Profile ändern nur die Eingabeübersetzung, nicht die Simulation.
Bedienhinweise folgen dem aktiven Profil auch beim Wechsel zwischen zwei Gamepads.
Stick-Einschaltung ab 0,35, Rückkehr zur Neutralstellung unter 0,25; eine um mindestens 0,15
stärkere Achse gewinnt. Bei Gleichstand bzw. im Grenzbereich (digitale Diagonale, S23) gewinnt die
**neu hinzugekommene** Achse: unten → unten+rechts ergibt rechts, links → links+oben ergibt oben.
Eine gehaltene Diagonale bleibt dabei stabil (kein Pendeln, im Menü kein doppelter Sprung); aus
Neutral wird die vertikale Richtung gewählt. Hintergrund: Nach einem Schritt nach unten bleibt
unter einem Fels genau ein Takt zum Ausweichen; ein digitaler Joystick passiert beim Wechsel
unten → rechts die Diagonale. Die Entscheidung liegt nur in `decode()` und ändert Simulation,
`ruleVersion` und Replays nicht. Ein Richtungswechsel zwischen zwei Takten wird gepuffert
(letzter Wechsel gewinnt, auch bei kurzem Antippen) und im nächsten Takt abgetastet; die Tastatur
verhält sich ebenso (zuletzt gedrückte Taste gewinnt).
Steuerkreuz hat Vorrang vor Analogstick; entgegengesetzte Steuerkreuzrichtungen heben sich auf.
Menübewegung erfolgt sofort, nach 350 ms erneut und danach alle 150 ms. Die Spielbewegung
bleibt an genau einen Schritt je Simulationstick gebunden; Betriebssystem-Tastenwiederholung
führt keine zusätzlichen Spielschritte aus.

Bestätigen, Zurück, Pause und Neustart werden nur beim Drücken ausgelöst, nicht in jedem Frame.
Bildschirmwechsel sperren noch gehaltene Controlleraktionen bis zur Neutralstellung. Kurze
Richtungseingaben werden bis zum nächsten Simulationstick gepuffert.
Das zuletzt aktiv verwendete Gerät steuert; ein nur weiter gehaltener Stick übernimmt nicht
ungefragt nach einer Tastatur-/Mausaktion. Bei mehreren Controllern wählt eine neue relevante
Eingabe das Gerät; bei gleichzeitig neuen Eingaben gilt die Reihenfolge der API-Liste.

Controllertrennung wird über Ereignisse und Polling erkannt. Nur der zuletzt aktiv verwendete
Controller löst bei Trennung die Pause aus. Während Fokusverlust/unsichtbarem Tab werden
Controlleraktionen nicht verarbeitet. Nach Rückkehr müssen zunächst alle Controlleraktionen
losgelassen werden; kein unbewusstes Fortsetzen durch eine außerhalb des Fensters gedrückte Taste.
Nach aktiver Controllertrennung bleibt die Neutralstellungssperre auch ohne angeschlossenen Controller
und über Bildschirmwechsel bestehen. Beim Wiederanschließen darf ein gehaltenes B nicht als neue
Zurück-/Fortsetzen-Aktion die Trennungspause beenden.
Fehlende API, verweigerter Zugriff und unbekanntes Mapping erhalten deutsche Hinweise.
Browser-API-Tests verwenden simulierte Controller; der echte Hardwaretest bleibt gesonderte Abnahme.

## Replayaufzeichnung und Prüfung (S06)

`Replay.Recorder` bindet eine neue Partie an Pack-/Level-ID, Levelrevision, Regelversion und
Anfangsseed. `record(input)` normalisiert die Simulationseingabe, komprimiert gleiche aufeinanderfolgende
Ticks und liefert genau die Richtung/Grabeaktion zurück, die `Session.step` an `Simulation.step` übergibt.
Menü-/Pausenaktionen und Renderzeit gelangen nicht in den Verlauf. Ein Neustart ersetzt ihn.

`parseReplay`, `validateReplay` und `stringifyReplay` liefern strikt validierte Daten bzw. JSON.
`play` erzeugt einen frischen Zustand aus dem passenden Level, prüft Identität und Seed,
führt jeden Tick aus und liefert Endzustand, Tickzahl und Restzeit. Optional kann `onTick(state)`
für Prüfungen den vollständigen aktuellen Zustand lesen; der Callback darf ihn nicht verändern.
Seit S20 erhält ein optionaler `onEvent({type, count})` rein additive, deterministische
Ereignisse direkt aus der Simulation, auch bei Wachstum und Umwandlung im selben Tick.
Diese Ausgabe liegt außerhalb des Zustands und wird weder gespeichert noch aufgezeichnet.
Ohne Beobachter werden keine Ereignisobjekte erzeugt. Die Kampagnenanalyse zählt sie,
verändert aber weder Zustände noch Replays. Ereignisvertrag, Referenzansicht und
prüfbare Regeln stehen in [campaign.md](campaign.md#automatische-kampagnenprüfung-s20).
Ein Sieg ist standardmäßig erforderlich; nur Zustandsanalysen können `requireWin: false` verwenden.
Eingaben hinter einem terminalen Zustand bleiben auch dabei ein Fehler.

Die Anwendung bietet Downloads in Pause, Sieg und Niederlage an; der Download verändert den
Simulationszustand nicht. `tools/replay.cjs` prüft alle mitgelieferten Level oder ein angegebenes Dateipaar
ohne Browser. Format, Ressourcengrenzen, Kompatibilität und Aufrufe stehen in
[replay-format.md](replay-format.md).

## Rückspulverlauf (S07)

`RewindHistory` speichert den Anfangszustand und alle zehn Ticks einen vollständigen JSON-Snapshot.
Höchstens elf Snapshots und 109 Eingaben bleiben erhalten. Bei einem neuen zwölften Snapshot
entfallen der älteste Snapshot und die ersten zehn Eingaben. Nach genügend Vorlauf sind dadurch
immer 100 bis 109 vergangene Ticks verfügbar, also mindestens zehn Höhlensekunden und
bei jeder Tempostufe mindestens zehn reale Sekunden.
Nach Rückspulen steht entsprechend weniger Vergangenheit zur Verfügung, bis neue Ticks hinzukommen.

`back()` rekonstruiert den unmittelbar vorherigen Tick aus dem nächstgelegenen Snapshot und
höchstens neun Aufrufen derselben Simulation. Die gespeicherten Zustände werden dabei nie mutiert.
JSON-Snapshots enthalten sämtliche Zustandsfelder einschließlich Zufallszustand und Schubfortschritt;
es gibt keine pflegebedürftige Liste einzelner zurückzuspulender Mechanikfelder.
Neue Mechaniken müssen weiter ausschließlich im JSON-Zustand und in `Simulation.step` leben.
Rekonstruktion führt keine Browser-, Audio- oder Speichernebenwirkungen aus.

Das Rückspulen entfernt sofort die verworfenen Eingaben und späteren Snapshots.
`Recorder.truncate(state.tick)` kürzt auch einen teilweise verworfenen Eingabeblock und setzt
`usedRewind` dauerhaft außerhalb der Snapshots. Die resultierende Eingabefolge bleibt von Levelbeginn
an reproduzierbar. Format 2 transportiert die Laufkennzeichnung; Format 1 wird weiterhin gelesen.
Ein Neustart erzeugt Recorder und Verlauf neu. S08 speichert Zustand, Replay und Laufkennzeichnung
gemeinsam, jedoch nicht den temporären Rückspulverlauf.

`main.js` unterscheidet den UI-Zustand `rewinding` von `playing`: Der gewählte Echtzeittakt
führt entweder einen Vorwärts- oder einen Rückwärtsschritt aus. Während Rückspulen und am leeren
Verlaufsrand läuft die Simulation nicht vorwärts. Loslassen setzt erst ab dem nächsten vollständigen
Tick bewusst fort. Das Bild zeigt den wiederhergestellten Zustand ohne Vorwärtsinterpolation.
`usedRewind` ändert sich erst bei tatsächlicher Wiederherstellung, nicht beim Drücken an leerem Verlauf.

Der Eingabekontext `lost` erhält Menüauswahl/Bestätigung, interpretiert B jedoch als Rückspulen.
Beim Wechsel ins Rückspulen bleibt nur bewusst der gehaltene Eingabezustand erhalten; sonst gelten
weiterhin die Loslasssperren. Fokusverlust, Zeitunterbrechung und Controllertrennung unterbrechen auch
das Rückspulen. Nach Wiederkehr wird nicht automatisch fortgesetzt.

### Speicherentscheidung und Messung

Hundert vollständige Rasterkopien wurden zugunsten von elf Snapshots plus Eingaben vermieden.
Der Verlauf ist durch Anzahl und die maximalen Levelabmessungen begrenzt; er wächst nicht mit der
Partiedauer. Der Recorder für die gesamte Partie bleibt separat auf maximal 36.000 Ticks begrenzt.

`npm run perf` prüft die Grenze von elf Checkpoints sowie 100 erfolgreiche Rückschritte
auf einer reproduzierbaren 128×128-Messkarte und einer eigenen 48×32-Packhöhle.
Die aktuellen Browserzeiten und Messgrenzen stehen ausschließlich im
[Prüfstand](verification.md#große-höhlen-seit-s21). Anzahlbegrenzung und Kartenlimits
begrenzen die Nutzdaten, nicht den gesamten JavaScript-Heap: Parser, Verwaltung und
kurzlebige Rekonstruktionszustände kommen hinzu. Es gibt keine 60-FPS-Zusicherung
für jede Karte oder Hardware.

## Lokale Speicherung (S08)

`SaveStore` erhält den Speicherzugriff als Funktion; auch ein bereits beim Lesen von `localStorage`
ausgelöster Browserfehler wird dadurch abgefangen und sichtbar gemeldet.
Das versionierte Dokument verbindet Einstellungen, ID-basierten Fortschritt, revisions-/regelgebundene
Bestwerte je Rückspulklasse und maximal eine Partie aus vollständigem Zustand plus Replay.
Bekannte und aktuell unbekannte Fortschritts-/Bestwerteinträge bleiben erhalten.
Die initial drei ungelösten Kampagnenfreigaben werden ergänzt, bestehende Freigaben nicht zurückgenommen.
Seit der S15-Neugestaltung geben früher freigeschaltete, entfernte IDs zusätzliche
Freigabeplätze für Ersatzhöhlen, ohne deren Sieg vorzutäuschen. Die fünf behaltenen
Einführungen erhalten Revision 3, 16 neue IDs ersetzen die bisherigen Labyrinth-/Schlusslevel
und trennen Felsfall, Abrollen und Schieben in eigene Einführungen.
`check` enthält die strikte Kampagnenprüfung. Die folgende Nachkalibrierung in Packrevision 6
erhöht alle Levelrevisionen erneut und prüft zusätzlich Mindestzeitlimit, abgestufte
Zeitobergrenzen, Innenzellendichte, Edelsteinreserve, Quadrantenbesuche und 60 Sekunden Finaldauer.
Routen-/Vorratsmetriken verwenden den bestehenden `Replay.play`-Beobachter `onTick`;
Simulation, Browserlaufzeit und Datenformate bleiben unverändert.
Das Pack bleibt reine Datenquelle, ohne neue Engine-/Renderer-/Menü-Sonderfälle.

Eine inkompatible integrierte Partie wird nur dann ohne Profilschreibsperre ausgesondert,
wenn ihr gesamter Zustand gegen einen vertrauenswürdigen historischen Inhalt gültig ist
und die aktuelle Revision nachweislich geändert oder die ID entfernt wurde. Die Oberfläche
meldet den Verlust der Fortsetzbarkeit ausdrücklich; Fortschritt und Bestwerte bleiben erhalten,
Lesen überschreibt keine Daten. Defekte/unbekannte Partien und Zusatzpacks bleiben geschützt.

`restoreSession` validiert Identität, Struktur und Zustandsinvarianten gegen die passende Leveldefinition.
`Recorder.fromReplay` stellt Eingabeverlauf, Tickzähler, Seedbindung und Laufkennzeichnung wieder her.
Zum Schutz vor langen Ladeblockaden wird nicht die ganze Partie erneut simuliert; der Replayprüfer
bleibt separat verfügbar. Der Rückspulverlauf startet mit dem geladenen Snapshot und ist anfangs leer.
Die Anwendung zeigt zuerst einen Fortsetzen-Dialog und setzt den Zeitakkumulator erst bei Bestätigung zurück.

Schreibvorgänge erfolgen etwa einmal pro Höhlensekunde (zehn Ticks) und zusätzlich an Bildschirm-/Lebenszyklusgrenzen.
Ein Ladefehler sperrt Schreiben, bis der Nutzer das Ersetzen bestätigt. Quoten-/Zugriffsfehler beim
Schreiben lassen das Spiel weiterlaufen, ohne erfolgreiche Speicherung vorzutäuschen.
Ein Vergleich mit dem zuletzt gelesenen/geschriebenen Dokument erkennt zwischenzeitliche Änderungen
vor dem nächsten Schreiben und schützt sie vor automatischem Überschreiben.
Format, Grenzen, Validierung, Wiederherstellung und bewusstes Ersetzen:
[storage-format.md](storage-format.md).

## Menüs und Spielrückmeldungen (S12)

`main.js` hält den Bildschirmzustand außerhalb der Simulation. Ausschließlich `playing`
und `rewinding` aktivieren den Tick-Akkumulator. Titelmenü, Fortsetzen-Dialog, Pause,
Ergebnisse, Levelauswahl, Hilfe, Einstellungen und Bestätigungen verwenden denselben
Eingabekontext für Menüs. Zurück aus Hilfe und Einstellungen stellt das vorherige Menü und
den auslösenden Fokus wieder her. Jeder Bildschirmwechsel sperrt gehaltene Gamepadaktionen
bis zur Neutralstellung.

Neues Spiel startet die erste Kampagnenhöhle. Eine laufende oder geladene Partie wird erst
nach Bestätigung ersetzt. Fortsetzen nutzt den vorhandenen Zustand und Recorder.
Die vorhandenen Speicherformate 1/2 sowie Simulation und Replays benötigen keine Erweiterung.

Die Levelauswahl erzeugt Einträge aus der gesamten validierten Sammlung und zeigt gelöste,
gesperrte und ungeprüfte Höhlen an. Native Fokussierung scrollt den gewählten Knopf in Sicht.
Abbrechen einer Bestätigung stellt den auslösenden Menüfokus wieder her.
Lange Titel umbrechen innerhalb des Panels. Alle Inhalte aus Packs bleiben Text.
Eine Generation pro Ansicht und Dateiauswahl verhindert, dass ein verspätetes Dateilesen
eine inzwischen verlassene oder neu geöffnete Ansicht verändert.

Hilfe und Einstellungen pausieren die Welt. Gerätehinweise in Hilfe und Fußzeile stammen aus
demselben Eingabeprofil. Die Hilfe zeigt außerdem die Beschreibung der aktuellen Höhle.
Oben/unten scrollt ihren Inhalt,
sodass längere Texte auch per Gamepad erreichbar sind.
Der HUD-Status nennt bei Sieg oder Niederlage das Ergebnis beziehungsweise die Todesursache.
Bei Niederlage hält die Simulation sofort an. Der Bildschirmzustand `death` lässt die Höhle
8,5 Tickdauern sichtbar (bei Schnell 850 ms), bevor `gameover` die Ursache anbietet; Bestätigen (Enter, Gamepad-Bestätigung) überspringt die Wartezeit.
`gameover` zeigt genau drei Aktionen, jeweils mit einem Klick und ohne Bestätigungsdialog:
**Nochmal versuchen** (vorausgewählt, `restart()`), **Startmenü** und **Replay herunterladen**.
Der frühere Zustand `lost` wird auf `gameover` abgebildet. Der Siegdialog (`won`) zeigt
**Nächste Höhle: …** (vorausgewählt, startet direkt, falls freigeschaltet), **Nochmal**,
**Startmenü** und **Replay herunterladen**; `Screens.arrangeEnding` stellt dafür Reihenfolge und Fokus her.
Hilfe, Einstellungen und Levelauswahl gehören nur noch zu Start-, Fortsetzen- und Pausenmenü.
„Neues Spiel“ fragt nur nach, wenn die Partie noch läuft.
Neustart (R, Gamepad-Neustart) und Rückspulen bleiben in `death` und `gameover` verfügbar.
Eine geladene verlorene Partie öffnet Game Over direkt, ohne die Todesanimation zu wiederholen.

## Darstellung, Animation und Kamera (S13)

`tools/sprites.cjs` erzeugt das vollständige horizontale PNG-Atlas aus eigenen 16×16-Pixel-Kacheln.
Renderer und Titelgestaltung verwenden dasselbe Atlas; CSS skaliert das Titelzeichen auf ganzzahlige
Pixelgrößen. Figur, Gegner, Edelsteine und Explosionen wählen ihre Pose zeit-/tickabhängig nur beim
Zeichnen. Edelsteine erhalten kurze Lichtreflexe, und der offene Ausgang pulsiert; beides ist
dezent und tickgebunden. Die Simulation kennt keine Animationsphase und wird dadurch nicht verändert.

Die Figur zeigt nach einem Schritt kurz eine Geh- oder Grabpose und fällt danach in die Ruhepose.
Die Pose bleibt bis zu 3,2 Tickdauern sichtbar; Gegner, Höhlenmasse und Umwandlungswand wechseln
langsamer zwischen ihren Bildern. Der offene Ausgang verändert nur einzelne Lichtpunkte im
Zwei-Höhlensekunden-Takt. Explosionsbilder wechseln nach jeweils 2,2 Tickdauern Renderzeit, sodass auch
bei angehaltener Simulation nach dem Tod die Explosion ausklingen kann. Während laufender
Simulation bestimmt weiterhin die Lebensdauer des Explosionsfelds, wie lange es sichtbar bleibt.
Rücksetzen des Renderers bei Start, Neustart und Wiederherstellung setzt Animation und Kamera zurück.
Die Kamera folgt dem Spieler mit zeitbasierter, begrenzter Glättung und wird an Kartenrändern
geklemmt. Bewegte Rasterobjekte werden nur interpoliert, wenn ihr Pixelpfad keine Gefahren oder
beweglichen Hindernisse schneidet; die aktuelle Simulation bleibt dabei maßgeblich. Der Ausgang
wird zuletzt gezeichnet, damit sein Zustand sichtbar bleibt, auch wenn die Figur sein Feld erreicht.

Darstellungstests prüfen Pixeldichte, große Karten, unveränderten Simulationszustand und die
Spielerposen. Sie ersetzen keine lokale Sichtprüfung von Lesbarkeit, Effekten und Spielgefühl.

### Sichtbarer Ausschnitt und Rendercache (S21)

Die Zeichenschleife besucht nur den sichtbaren Ausschnitt plus je ein Nachbarfeld als Rand.
Auch der Ausgang wird außerhalb dieses Bereichs nicht mehr gezeichnet. Der vorherige Zustand
wird nicht mehr per `flatMap` und `Map` über das gesamte Raster indexiert: Nur bewegliche,
sichtbare Objekte suchen ihre stabile ID im eigenen Feld und höchstens acht Nachbarfeldern.
Das folgt aus der maximalen Bewegung um ein Feld pro Simulationstick, einschließlich Abrollen.
Interpolation setzt genau aufeinanderfolgende Ticks voraus; das eigene belegte Zielfeld gilt
nicht als Hindernis, ein inzwischen belegter Ausgangspunkt dagegen schon. Die Darstellung
verändert weder Raster noch Simulation; Objekt- und Pfadzwischenobjekte entfallen.

Das CPU-Profil zeigte vor allem Kosten in wiederholten skalierten `drawImage`-Aufrufen.
Der Renderer erzeugt deshalb pro ganzzahligem Geräte-Pixel-Faktor einmal ein abgetrenntes,
gewöhnliches HTML-Canvas mit vorbereiteten Sprites und den vier Gegnerorientierungen.
Pro Bild werden daraus unskalierte, pixelgerundete Ausschnitte kopiert, ohne Dreh-/Save-/Restore-
Zustandswechsel je Gegner. Der leere Kachelhintergrund wird mit einem gekachelten `CanvasPattern`
in einem Füllaufruf gezeichnet. Glättung bleibt deaktiviert. Sichtbare Explosionen verwenden
einen wiederverwendeten ID-Satz. Es gibt keinen weltgroßen Raster-/Bitmapcache und keinen
Cache spielrelevanter Zustände: Der Speicherbedarf des Atlas hängt von Pixeldichte/Skalierung,
nicht von der Höhlengröße ab. Ein Skalierungswechsel ersetzt ihn; Kamera- und Animationsresets
verwenden ihn weiter. Weder `OffscreenCanvas`, ES-Module noch lokale Netzwerkzugriffe sind nötig.

Die Kamera glättet normale Vorwärtsbewegung weiterhin exponentiell mit `Tempo.cameraMs`.
Auch zwei durch einen ausgelassenen Renderframe zusammengefasste Vorwärtsticks bleiben weich.
Ihr Versatz bleibt innerhalb der Weltgrenzen; eine kleinere Welt wird auf beiden Achsen zentriert.
Neustart, Levelwechsel und jeder tatsächliche Rückspulschritt rufen in der Anwendung `reset`
auf; eine geladene Partie erhält beim Start einen neuen Renderer. Der erste Zeichenaufruf
setzt die Kamera dadurch sofort auf das geklemmte Ziel, ohne von der alten Position zu wischen.
Zusätzlich erkennt der Renderer rückläufige Ticks, andere Pack-/Levelidentitäten, andere
Kartenmaße und geänderte Canvasmaße selbst und setzt die Kameraposition direkt.

`tests/fixtures/grosse-hoehle.json` enthält eine eigene 48×32-Ringhöhle mit abgeschirmten
Mechanikkammern und eine kleine Gegenprobe. Browserprüfungen importieren und spielen das Pack
in der vollständigen Datei-/HTTP-Matrix; die Kampagne und ihre Revisionshistorie bleiben unverändert.
`tools/perf-render.cjs` misst dieses Pack sowie eine fest erzeugte 128×128-Prüfkarte mit denselben
Kernmodulen. Messverfahren, Zahlen und Einschränkungen stehen in [verification.md](verification.md#große-höhlen-seit-s21).

## Spieltempo (S18)

`Tempo.get(id)` liefert eine unveränderliche Stufe mit `tickMs` und abgeleiteten Dauern
für Sprungschutz, Spielerpose, Kameraglättung (2,4 Ticks), Explosionsbilder, Todesanimation
und Audio-Aufräumreserve. Audiohüllkurven sind in Tickanteilen angegeben; Tonhöhen bleiben gleich.
Der Renderer begrenzt Frame-Delta auf eine Tickdauer; Interpolation stammt aus dem
entsprechenden Clock-Akkumulator. Menüwiederholung ist mit 350/150 ms zentral benannt,
aber absichtlich nicht tempoabhängig.

`Tempo.CAVE_TICKS_PER_SECOND = 10` und `caveSeconds(ticks)` definieren die unveränderte
Höhlenzeit für Simulation, HUD, Rückspulvorrat, Bestwertanzeige und Replayprüfung.
`Simulation.TICK_MS` bleibt ausschließlich als historischer 100-ms-Kompatibilitätsalias
exportiert; kein Laufzeitverbraucher nutzt ihn mehr für die Zeitberechnung.
Regel-/Zustandsversion 1, Replayformat 2, Leveldaten und Snapshotkapazitäten bleiben unverändert.

Die gespeicherte Einstellung ist Schnell/100 ms (vorläufiger Standard), Normal/130 ms
oder Ruhig/160 ms. Standard und Spielgefühl werden erst im gemeinsamen Endtest abgenommen.
Die Begründung und Bestwertfairness stehen in [Entscheidung 0003](decisions/0003-spieltempo-und-bestwerte.md).
`main.js` hält die langsamste gewählte Laufstufe außerhalb rückspulbarer Zustände.
`SaveStore` speichert sie im Partieumschlag und verwendet sie als zusätzliche Bestwertidentität.
Ein Tempowechsel erfolgt nur im angehaltenen Menü, setzt Clock und Eingaben zurück und
verwirft visuelle Zwischenzustände. Beim Fortsetzen wird die Uhr nochmals frisch gestartet.
