# Sturzstein

Eigenständiges Höhlen-Action-Puzzle für den Browser, inspiriert von klassischen Boulder-Dash-Spielen.
Eigene Level, Grafiken und Regeln; keine Originalassets oder kopierten Originallevel.

## Versionierung

Der aktuelle Stand nach der Review-Nacharbeit ist **1.1.0**. Es gilt Semver (`MAJOR.MINOR.PATCH`):
inkompatible Änderungen erhöhen MAJOR, kompatible Erweiterungen MINOR, kompatible Korrekturen
und Refactorings PATCH. Die Versionsnummer ist keine Nutzerabnahme.
Gegenüber dem Bezugsstand 1.0.0 rechtfertigen die wählbaren Tempostufen, die überarbeitete
21-Höhlen-Kampagne und die erweiterten Klänge eine MINOR-Anhebung. Die Formate bleiben kompatibel;
geänderte Höhlen sind ausdrücklich über ihre eigenen Revisionen abgegrenzt.
Level-/Packrevisionen sowie Regel-, Replay- und Speicherformatversionen werden davon unabhängig
geführt und durch die Vereinheitlichung nicht verändert.

## Aktueller Umfang

Der spielbare Stand enthält 21 eigene Höhlen mit Graben, Sammeln, Schieben,
Fall-/Abrollphysik, Zeitlimit, Sieg/Niederlage, Pause und Neustart.
Seit S05 sind Standard-Gamepads und der Competition Pro (040b:6533) sowie geräteabhängige Bedienhinweise integriert.
Seit S06 werden Partien als tickgenaue Replays aufgezeichnet und können heruntergeladen und geprüft werden.
Seit S07 lässt sich der vollständige Spielzustand mindestens zehn Sekunden zurückspulen, auch nach einer Niederlage.
Seit S08 bleiben Partie, Fortschritt, getrennte Bestwerte und Einstellungen lokal gespeichert.
Seit S09 sind Glutkäfer, Kristallfalter und verkettete 3×3-Explosionen integriert.
Seit S10 wachsen Amöben seedgesteuert, und Umwandlungswände tauschen fallende Felsen und Edelsteine.
S13 vervollständigt die Höhlengrafiken mit eigener Titelmarke, Spielerposen, funkelnden Edelsteinen,
animierten Gegnern/Explosionen und pulsierendem Ausgang sowie einer weich folgenden Kamera.
Die vollständigen Produktanforderungen stehen in `PROMPT.md`.
Arbeitspakete und Abhängigkeiten: `ISSUE_PLAN.md`, aktueller Stand: GitHub-Issues.
Seit S11 lassen sich native JSON-Levelpacks importieren, auswählen, ersetzen und entfernen.
Seit S14 begleiten eigene prozedurale Klänge wichtige Ereignisse, mit Hüllkurven, Rauschimpulsen,
Ergebnis-/Ausgangstonfolgen und Zeitwarnung in den letzten zehn Höhlensekunden.
Lautstärke und Stummschaltung lassen sich einstellen und werden gespeichert.
Audio beginnt erst nach einer Eingabe; Pause und Rückspulen verwerfen laufende Klänge.
[Klangkonzept, relative Pegel und Stimmenprioritäten](docs/architecture.md#audio-s14)
sind dokumentiert; der echte Hörtest bleibt Teil des gesammelten Nutzertests.
Die überarbeiteten 21 Höhlen führen über getrennte Einführungen für Felsfall, Abrollen
und Schieben zu Gegnern,
Explosionsketten, Amöbenernte und kurzen Wandfenstern. 13 Höhlen nutzen größere Karten,
das Finale misst 64×32 Felder. Später verlangen getrennte Werkstätten, Patrouillen und
Rückwege gemeinsame Planung. Die großen Höhlen haben 13,3–27,8 % Objektdichte:
Felsnester über Edelsteinen, Erdrippen, Mauerabsätze und verteilte Erntewege statt leerer
Verbindungsflächen. Ihre Lösungen besuchen alle vier Kartenquadranten.
Jede Höhle hat freie Edelsteinreserve, ein Lernziel und ein für Menschen bemessenes
Zeitbudget von mindestens 45 Höhlensekunden. Die geprüften Replays nutzen 10,2–29,1 %
davon; das Finale dauert 75,5 Höhlensekunden bei 260 Sekunden Limit.
Der gesammelte menschliche Spieltest zu Fairness, Schwierigkeit und Tempo bleibt offen:
[abhakbare Nutzertest-Checkliste](docs/nutzertest.md).

## Start

**Online spielen:** https://deringo.github.io/sturzstein/

`index.html` direkt im Browser öffnen. Es werden keine Pakete, kein Build und kein Server benötigt.
Alternativ im Projektordner `python3 -m http.server 8000 --bind 127.0.0.1` starten und
`http://127.0.0.1:8000` aufrufen. Zum Beenden des Servers Strg+C drücken.

GitHub Pages veröffentlicht den Repository-Stamm von `main` automatisch nach Pushes.
`.nojekyll` sorgt für unveränderte statische Dateien; ein eigener Build-Workflow ist nicht erforderlich.

## Menüs und Hilfe

Das Titelmenü bietet **Neues Spiel**, **Fortsetzen**, **Levelauswahl …**, **Hilfe …**
und **Einstellungen …**. Ohne gespeicherte oder angehaltene Partie ist Fortsetzen gesperrt.
Ein geladenes Spiel wartet zuerst im Fortsetzen-Dialog. Über **Startmenü** erreichst du dort
ebenfalls alle Menüpunkte. Neues Spiel beginnt in der ersten Kampagnenhöhle und bestätigt
das Ersetzen einer laufenden Partie. Fortschritt und Bestwerte bleiben erhalten.

Pause führt zur Levelauswahl und ins Startmenü. Nach einer Niederlage bleibt die
Höhle für eine kurze Todesanimation sichtbar (Enter überspringt sie); anschließend erscheint
**Game Over** mit **Nochmal versuchen** (vorausgewählt), **Startmenü** und **Replay herunterladen**,
jeweils mit einem Klick. Der Siegdialog bietet **Nächste Höhle** (vorausgewählt), **Nochmal**,
**Startmenü** und **Replay herunterladen**. R startet dieselbe Höhle sofort neu;
Rückspulen funktioniert während der Todesanimation und im Game-Over-Bildschirm.
Die Hilfe erklärt Steuerung, Mechaniken, Rückspulen und die aktuelle Höhle.
Die Levelauswahl kennzeichnet gelöste und gesperrte Kampagnenhöhlen. Lange Listen sind scrollbar,
auch wenn du mit Tastatur oder Gamepad navigierst. Vor dem Betreten erscheinen Lernziel,
Schwierigkeit, Quote und Zeitlimit.

Die Hilfe lässt sich mit oben/unten oder dem Mausrad scrollen.
Zurück oder Esc kehrt aus Hilfe und Einstellungen zum vorherigen Menü zurück.
Die Höhle bleibt dabei angehalten. Nach einer Unterbrechung oder Controllertrennung muss sie
bewusst fortgesetzt werden. Native Dateiauswahl und Importe halten die Simulation ebenfalls an.

Der Nutzer hat S11 mit „hat geklappt, mach weiter“ abgenommen.

### Spieltempo und Höhlenzeit

Unter **Einstellungen … → Spieltempo** schaltet jeder Klick bzw. jede Bestätigung weiter:
**Schnell (100 ms/Tick)** → **Normal (130 ms/Tick)** → **Ruhig (160 ms/Tick)**.
Per Tastatur mit Richtung/Tab auswählen und Enter/Leertaste bestätigen; am Gamepad
mit Stick/Steuerkreuz auswählen und A, am Competition Pro den großen linken Knopf drücken.
Die Einstellung wird lokal gespeichert. Das Einstellungsmenü pausiert die Höhle;
beim Fortsetzen beginnt eine volle neue Tickdauer, ohne aufgestaute Schritte.

Die Abstände geben 30 bzw. 60 Prozent mehr Reaktionszeit. **Standard bleibt vorläufig Schnell**,
damit bisheriges Spielgefühl und alte Installationen nicht still umgestellt werden.
Die Stufen und besonders der Standard stehen zur gemeinsamen Endabnahme; ein Originaltempo
wird damit nicht behauptet. Siehe [Entscheidung 0003](docs/decisions/0003-spieltempo-und-bestwerte.md).

Alle Zeitangaben im HUD und bei Bestwerten sind **Höhlensekunden à zehn Ticks**:
Eine angezeigte Sekunde dauert real 1,0/1,3/1,6 Sekunden. Zeitlimits, Punkte, Lösungen,
alte Partien und Replaydateien bleiben unverändert gültig. Rückspulkapazität bleibt in Ticks;
der angezeigte Vorrat ist ebenfalls Höhlenzeit, nicht eine Stoppuhrmessung.

Bestwerte werden **je Tempo und mit/ohne Rückspulen** getrennt geführt. Die Anzeige zeigt
die aktuell eingestellte Stufe; alte Bestwerte bleiben als Schnell erhalten und sind dort abrufbar.
Bei Tempowechseln zählt die langsamste während des gesamten Laufs gewählte Stufe,
auch nach Zurückwechseln, Rückspulen und Speichern/Laden. Die aktuelle Laufklasse steht
unter dem Spielfeld. Erst Neustart beginnt in der neu eingestellten Klasse.

## Erste Höhle spielen

„Neues Spiel“ wählen, drei türkisfarbene Edelsteine einsammeln und den anschließend grün
leuchtenden Ausgang betreten. Die Erde lässt sich weggraben; Felsen können nach Entfernen
ihrer Unterlage herunterfallen. Ein bereits fallender Fels oder Edelstein ist tödlich.
Die schmale Mittelwand endet unten: Der Weg in die rechte Höhlenhälfte führt daran vorbei.

| Aktion | Tastatur |
|---|---|
| Bewegen / Erde weggraben | Pfeiltasten oder WASD |
| Benachbart graben/sammeln ohne Bewegung | Leertaste oder Umschalt halten und Richtung drücken |
| Fels horizontal schieben | Richtung kurz halten; das Feld hinter dem Fels muss frei sein |
| Pause/Fortsetzen | Esc oder P |
| Neustart | R; bei laufender Partie mit Bestätigung |
| Start/erneuter Versuch | Enter auf dem jeweiligen Knopf |
| Rückspulen im Spiel und nach Niederlage | Z oder U halten |

Menüknöpfe sind auch per Maus und Tab bedienbar. Beim Fokus-/Tabverlust oder einer längeren
Unterbrechung wird automatisch pausiert; erst bewusste Bestätigung setzt das Spiel fort.
Es gibt keine begrenzten Leben. Eine lokal gespeicherte Partie lässt sich nach dem Öffnen bewusst fortsetzen.

## Gamepad und Eingabegeräte

Controller anschließen und eine Taste drücken, damit der Browser ihn freigibt. Unterstützt wird
das Browser-Standard-Mapping sowie ein gezieltes Profil für den Competition Pro
„USB 2A4K GamePad“ (Vendor 040b, Product 6533) ohne Standard-Mapping.
Andere unbekannte Mappings werden ausdrücklich gemeldet statt geraten.

| Aktion | Standard-Gamepad |
|---|---|
| Bewegen / Menüauswahl | Steuerkreuz oder linker Stick |
| Graben/Sammeln ohne Bewegung | A halten und Richtung |
| Menüknopf betätigen | A |
| Zurück / Neustartdialog abbrechen | B |
| Rückspulen im Spiel und nach Niederlage | B halten |
| Pause/Fortsetzen | Start |
| Neustart mit Bestätigung | Y |

Beim Competition Pro bewegt der digitale Joystick die Figur und die Menüauswahl.
Die Belegung basiert auf den vom Nutzer unter Windows 11 / Edge gemeldeten Achsen und Tasten:

| Knopf | Aktion |
|---|---|
| Links groß (B0) | Bestätigen; im Spiel halten und Richtung zum Graben |
| Rechts groß (B1) | Im Spiel/nach Niederlage halten: Rückspulen; sonst Zurück/Abbrechen |
| Links klein (B2) | Neustart mit Bestätigung |
| Rechts klein (B3) | Pause/Fortsetzen |

Nach einem Bildschirmwechsel gehaltene Tasten/Stick erst loslassen, bevor die nächste Aktion erfolgt.
Bei diagonaler Stickstellung gewinnt die stärkere Achse; die Deadzone verhindert kleine unbeabsichtigte
Bewegungen. Beim Trennen des aktiv benutzten Controllers pausiert das Spiel.
Nach dem Wiederanschließen zuerst alle Tasten und den Stick loslassen, dann bewusst fortsetzen.
Tastatur, Maus und Controller lassen sich ohne Neuladen wechseln; die Hinweise passen sich an.
Menüauswahl funktioniert auch per Pfeiltasten/WASD; gehaltene Richtungen wiederholen kontrolliert.

Bei fehlender/blockierter Gamepad-API erscheinen Hinweise unter dem Spielfeld. Insbesondere bei
Einschränkungen unter `file://` den lokalen Webserver oder die HTTPS-Seite verwenden.
Die Tastatur bleibt nutzbar. M schaltet den Ton um; die Lautstärke steht in den Einstellungen.

## Gegnerhöhlen ausprobieren

Im Start-, Fortsetzen-, Pause- oder Ergebnisdialog führt **„Nächste Höhle: …“** zyklisch durch
die freigeschalteten Höhlen. Ein Wechsel wird bestätigt, bevor er die aktuelle Partie ersetzt;
„Zurück“ erhält sie unverändert. Die ersten drei Höhlen sind anfangs freigeschaltet.
Die scrollbare **Levelauswahl …** bietet außerdem direkten Zugriff auf alle freigeschalteten Höhlen.

- **Das Glutkäfer-Tor:** Orange Käfer folgen der linken Wand. Ein fallender Fels auf einem Käfer
  löst eine Explosion aus, die Mauern zerstört und freien Raum hinterlässt.
- **Die Kristallkette:** Violette Falter mit breiten Flügeln folgen der rechten Wand. Ihre
  Explosionen hinterlassen Edelsteine; ein erfasster Gegner löst seine eigene Explosion aus.

Die Einführung beim Höhlenwechsel erklärt den Steinschlag. Vom Platz links neben der Erde
direkt unter dem Fels lässt sie sich mit Aktion + rechts entfernen. Dort bleibt die Figur sicher;
erst nach dem Ende einer erfolgreichen Explosion durch die geöffneten Mauern gehen.
Ein verfehlter Steinschlag kann zurückgespult werden. Es ist kein sofortiges Ausweichmanöver nötig.
Die beweglichen Figuren rechts oben zeigen die jeweilige Wandfolge zusätzlich.

Orthogonaler Gegnerkontakt ist tödlich. Explosionen erfassen auch diagonale Nachbarfelder,
aber weder Stahl noch Ausgang. Ihre Felder bleiben nach der Entstehung drei vollständige
Folgeticks gesperrt. Bei gemischten Ketten gewinnt freier Raum über Edelsteine.
Auch Gegnerrichtungen und laufende Explosionen werden zurückgespult und gespeichert.
Die aktuellen Lösungen benötigen 48 Ticks mit 40,2 Höhlensekunden Restzeit im Glutkäfer-Tor
und 51 Ticks mit 44,9 Höhlensekunden Restzeit in der Kristallkette.
Der Nutzer hat den S09-Zwischenstand unter Windows 11 / Edge mit dem Competition Pro am
27. November 2026 mit „hat funktioniert“ bestätigt. Damit ist S09 abgenommen.

## Amöbe und Umwandlungswand ausprobieren

Die Kampagne hält jeweils die ersten drei ungelösten Höhlen offen. **Die grüne Kammer** ist die
siebte, **Die drei Schächte** die achte Höhle: Bei einem frischen Profil werden sie nach vier
beziehungsweise fünf vorherigen Siegen erreichbar. Bereits gespeicherte Freigaben bleiben erhalten.
Wähle die freigeschaltete Höhle über die Levelauswahl oder „Nächste Höhle“ und bestätige den Wechsel.

- **Die grüne Kammer.** Gehe vom Start vier Felder nach rechts und bleibe zwischen den beiden Mauersteinen
  stehen. Die Amöbe wächst einmal pro Höhlensekunde. Nach sechs Wachstumsschritten füllt sie die Kammer und
  wird zu sieben Edelsteinen. Sammle drei und gehe durch den unteren Gang zum Ausgang. Lässt du den
  Zugang offen, versteinert die Masse mit der achten Zelle. Spule zurück, um beide Verwandlungen auszuprobieren.
- **Die drei Schächte.** Gehe im oberen Gang unter allen drei Steinen nach rechts. Beim ersten Treffer
  leuchten die Wände für 3,5 Höhlensekunden violett. Links fällt ein Edelstein heraus, in der Mitte ein Fels.
  Am verschlossenen rechten Auslass blinkt ein rotes Kreuz. Nach Ablauf zeigt die Wand einen grauen Strich.
  Steige ganz rechts hinab und sammle aus dem unteren Gang den Edelstein mit Aktion + oben.
  Der Ausgang liegt unten links.

Der Nutzer hat S10 mit „Das funktioniert soweit ich testen konnte. weiter“ abgenommen.

## Rückspulen

Z/U, am Standard-Gamepad B oder am Competition Pro den großen rechten Knopf halten.
Das funktioniert während des Spiels und nach Tod/Zeitablauf; nach dem Loslassen geht es am
wiederhergestellten Punkt weiter. Im Pause-/Neustart-/Siegmenü bleibt B die Zurück-Aktion.
Rückspulen läuft mit einem Rückschritt pro Tickdauer des eingestellten Tempos;
Richtungseingaben werden dabei nicht ausgeführt.

Das HUD zeigt den verfügbaren Verlauf in Höhlensekunden. Nach ausreichend Vorlauf sind mindestens
100 Ticks (zehn Höhlensekunden) verfügbar, bei gleichbleibendem Tempo also 10/13/16 reale Sekunden;
davor nur die bereits gespielten Ticks. Am ältesten verfügbaren Punkt bleibt die Welt
bis zum Loslassen stehen. Es gibt keinen Vorwärtssprung in die verworfene Zukunft.
Spielfeld, Zeit, Zähler, Punkte, Zufallszustand und alle Objektzustände werden gemeinsam wiederhergestellt.
Fokusverlust oder Controllertrennung pausiert auch während des Rückspulens.

Nach dem ersten tatsächlich rückgängig gemachten Tick bleibt der Lauf als **„Mit Rückspulen“**
gekennzeichnet – auch beim Rückspulen bis zum Anfang. Erst ein Neustart setzt Kennzeichnung und
Verlauf zurück. Die Replaydatei enthält nur die resultierende Eingabefolge und bewahrt die Kennzeichnung.
Spielstände und getrennte Bestwerte bewahren diese Kennzeichnung auch nach dem Laden.
Der Verlauf hält höchstens elf vollständige Zustände und 109 Eingaben; Details und Speichermessung
stehen in der [Architektur](docs/architecture.md#rückspulverlauf-s07).
Der Nutzer hat das Rückspulen unter Windows 11 / Edge mit dem Competition Pro am
27. November 2026 bestätigt und S07 freigegeben.

## Speichern und Fortsetzen

Die Partie wird automatisch ungefähr jede aktive Höhlensekunde (zehn Ticks) sowie beim Pausieren, Verlassen
der Seite und bei Spielende lokal gespeichert. Nach dem Öffnen erscheint bei vorhandenem Spielstand
„Partie fortsetzen?“. Die Höhle läuft erst nach deiner Bestätigung weiter; Offlinezeit kostet keine Levelzeit.
Ein Neustart statt Fortsetzen braucht eine Bestätigung.

Der Rückspulverlauf beginnt nach dem Laden neu, die Kennzeichnung „Mit Rückspulen“ bleibt jedoch erhalten.
Ein gespeicherter verlorener Versuch kann angezeigt/exportiert werden; ohne alten Verlauf muss er neu beginnen.
Fortschritt gilt tempoübergreifend, Bestwerte werden je Tempo mit/ohne Rückspulen getrennt angezeigt.
Unter **Einstellungen …** schalten „Spieltempo“, „Bedienhinweise: an/aus“, die Lautstärke und „Ton: an/aus“
die gespeicherten Optionen um. M schaltet den Ton jederzeit um. Bei blockierter oder fehlender
Web-Audio-Unterstützung bleibt das Spiel spielbar und zeigt einen Hinweis.

Die Speicherung gilt nur für den jeweiligen Browser und Speicherbereich – keine Synchronisation
zwischen GitHub Pages, lokalem Server und `file://`. Browserdaten löschen entfernt auch die Spieldaten.
Ein harter Absturz kann die letzten noch nicht gespeicherten Ticks verlieren.

Bei Speicherproblemen bleibt das Spiel nutzbar und zeigt eine Warnung. Beschädigte/inkompatible Daten
werden nicht still überschrieben. „Speicherdaten ersetzen …“ verlangt eine ausdrückliche Bestätigung;
Abbrechen bewahrt die vorhandenen Daten. Bei vollem/verweigertem Speicher bleibt der aktuelle Lauf
gegebenenfalls nur temporär. Einzelheiten: [Speicherformat und Fehlerbehandlung](docs/storage-format.md).
Der Nutzer hat am 27. November 2026 das Fortsetzen unter Windows 11 / Edge und die
korrigierte Gamepad-Menübedienung mit dem Competition Pro bestätigt. Damit ist S08 abgenommen.

## Entwicklung und Prüfungen

Node.js 24 LTS:

```sh
npm test
npm run check
npm run replay
npm run campaign
npm run bundle
node tools/sprites.cjs
```

`npm run bundle` wird nur nach Änderungen an `levels/*.json` benötigt.
Die JSON-Dateien sind maßgeblich; `js/level-bundle.js` wird generiert und mitgeliefert.
`npm run check` prüft JavaScript-Syntax, Revisionshistorie, Übereinstimmung von Bundle und
Quellen sowie alle strikten Kampagnenregeln.
`npm run campaign` berichtet Inhalte, Lösungsdauer, Zeitnutzung, Größe und tatsächliche
Replayereignisse der Einstiegskampagne sowie ihre Regelverstöße. Mit `npm run campaign -- --strict`
führen Verstöße zu Exitcode 1; diese Pflichtprüfung ist auch Teil von `npm run check`.
Regeln, Schwellen, Zeitausnahmen, eigene Packs und die vollständige Höhlentabelle:
[Kampagnenqualität](docs/campaign.md#automatische-kampagnenprüfung-s20).
`tools/sprites.cjs` erzeugt die eigenen 16×16-Pixel-Grafiken in `assets/tiles.png` ausschließlich
mit der Node-Standardbibliothek. Die fertige PNG liegt bei; keine Grafikwerkzeuge zum Spielen nötig.

Browserprüfungen benötigen ausschließlich zur Entwicklung zusätzliche Werkzeuge:

```sh
npm ci
npx playwright install chromium firefox
npm run test:browser
npm run perf
```

Diese Downloads sind nicht zum Spielen erforderlich. Automatisierte Browserprüfungen ersetzen
keine menschliche Beurteilung von Spielgefühl, Grafik oder Controllerhardware.

`npm run perf` misst die 128×128-Messkarte und die eigene 48×32-Pack-Testhöhle
`tests/fixtures/grosse-hoehle.json` bei 1080×576 und DPR 1 in beiden Browsern.
Die JSON-Ausgabe enthält Median, p95 und Maximum jedes Zeichen-, Rückspul- und Ladeblocks.
Ein Chromium-Zeichenblock mit p95 ab 16,7 ms (genau: 1000/60) führt zu Exitcode 1.
Optional: `npm run perf -- --output=messung.json --screenshot=grosse-hoehle.png`;
`--profile` ergänzt ein Chromium-CPU-Profil als Liste der häufigsten Aufrufstellen.
Methode, Vergleich mit dem alten Renderer, verbleibende Spitzen und Grenzen der
Headless-Messung: [Prüfstand](docs/verification.md#große-höhlen-seit-s21).
Diese Werkzeuge und Testpacks sind nicht zum Spielen erforderlich und ändern die Kampagne nicht.

Die Prüfungen in Node und Playwright-Chromium/Firefox decken beide Startarten, einen Sieg durch
Tastatureingaben und simulierte Controller, Tod, Neustart, Pause, Fokusereignisse, variable
Fenstergrößen/Pixeldichten und große Höhlen ab. Die Lösung liegt als getaktete Eingabefolge im
mitgelieferten Replay; Browserdownloads werden gegen denselben Simulationszustand geprüft.
S04 wurde nach lokaler Screenshot-Sichtprüfung und Nutzer-Spielabnahme freigegeben.
S05 wurde am 27. November 2026 vom Nutzer mit echtem Competition Pro (040b:6533)
unter Windows 11 / Edge freigegeben: Erkennung und Spielbetrieb sowie Pause beim Abziehen
und bewusstes Fortsetzen nach Wiederanschließen ohne Neuladen wurden bestätigt.
Diese Hardwareabnahme gilt für die genannte Kombination; simulierte Gamepad-API-Tests
ersetzen keine weiteren Hardwaretests. Edge wird nicht automatisiert geprüft.

## Replay aufzeichnen und prüfen

Jede Partie wird automatisch ab dem Start aufgezeichnet. Im Pause-, Sieg- oder Niederlagendialog
„Replay herunterladen“ wählen. Pausen zählen nicht als Spielzeit; ein Neustart beginnt eine neue
Aufzeichnung. Auch unvollständige/verlorene Verläufe sind exportierbar, aber keine Lösungsnachweise.

`npm run replay` prüft alle mitgelieferten Lösungen ohne Browser. Einen eigenen Download prüfst du mit:

```sh
node tools/replay.cjs levels/einstieg.json /pfad/zum/heruntergeladenen.replay.json
```

Der Prüfer meldet Sieg, benötigte Ticks und Restzeit; fehlerhafte, inkompatible oder erfolglose
Replays führen zu einem Fehlerstatus. Die erste Höhle ist mit dem mitgelieferten Replay in
50 Ticks mit 40,0 Höhlensekunden Restzeit lösbar. Format und Grenzen: [Replayformat](docs/replay-format.md).
Der Exportdialog ist in Chromium/Firefox automatisiert geprüft und wurde am 27. November 2026
vom Nutzer unter Windows 11 / Edge abgenommen. Der heruntergeladene Nutzerlauf wurde erfolgreich
bis zum Sieg abgespielt: 91 Ticks, 110,9 Sekunden Restzeit und 140 Punkte im damaligen
Levelstand. Das ist keine Abnahme der jetzt neu gestalteten Kampagne.
Visuelle Replay-Wiedergabe im Spiel ist nicht Teil dieses Schritts.

## Leveldaten und Architektur

`levels/einstieg.json` dient als eigene Formatvorlage.
Das native Format und die bewusst nicht implementierten Fremdformat-Importer sind in
[docs/level-format.md](docs/level-format.md) beschrieben.
Neue dauerhaft mitgelieferte JSON-Packs unter `levels/` ablegen, mit
`node tools/level-history.cjs --update` in die versionierte Inhalts-/Revisionshistorie
aufnehmen, dann `npm run bundle` und die Prüfungen ausführen.
Karte, Maße, Zeitlimit, Quote, Seed, normalisierte Parameter und Regelversion erfordern
bei Änderungen eine höhere Levelrevision; reine Text-/Schwierigkeitskorrekturen nicht.
Jede Packänderung verlangt weiterhin eine höhere Packrevision. `npm run check` erkennt
Spielinhaltänderungen ohne Revisionserhöhung; das Historienwerkzeug überschreibt keine
bestehenden Einträge. Revisionen niemals senken oder historische Inhaltsbelege löschen.
Die früheren Revisionen 1 und 2 der ersten drei Einführungen sind historisch gleichwertig,
die nachgestalteten Revisionen 3 und 4 wegen geänderter Inhalte ausdrücklich nicht. Alte Fortschritte
bleiben erhalten; entfernte, bereits erreichte Höhlen geben Plätze für die neuen IDs frei.
Eine gültige, historisch belegte alte Kampagnenpartie wird mit sichtbarer Erklärung nicht
fortgesetzt, ohne übrige Profildaten zu sperren. Details stehen im
[Levelformat](docs/level-format.md#identität-und-kompatibilität) und
[Kampagnenbericht](docs/campaign.md#fortschritt-und-revisionen).
Im Spiel öffnet **Levelauswahl …** die Sammlung. **Levelpack importieren …** liest eine lokale
JSON-Datei. Als kleine Vorlage dient [examples/meine-hoehlen.json](examples/meine-hoehlen.json).
Speichere sie als Datei und importiere sie. Der Probegang ist mit zwei Schritten rechts lösbar.
Zusatzhöhlen sind direkt anwählbar und als „Lösbarkeit ungeprüft“ gekennzeichnet.
Eine gleiche Pack-ID verlangt bestätigtes Ersetzen. Entfernen benennt die betroffenen lokalen Daten
und verlangt ebenfalls Bestätigung. Speicherfehler kennzeichnen Änderungen als temporär.

### Eigenes Pack Schritt für Schritt

1. [examples/meine-hoehlen.json](examples/meine-hoehlen.json) als UTF-8-JSON kopieren.
   Eine eigene stabile Pack-ID und Level-ID, Titel, Autor, Herkunft und einen geklärten Lizenzhinweis eintragen.
2. Karte und Metadaten bearbeiten: gleich lange Zeilen, passende Breite/Höhe (5–128),
   geschlossener `#`-Rand, genau ein `@` und ein `X`. Quote, Zeitlimit, Schwierigkeit,
   Lernziel und festen Seed angeben. Symbole, optionale Parameter und Grenzen stehen
   im [Levelformat](docs/level-format.md).
3. Im Spiel **Levelauswahl … → Levelpack importieren …**, Datei wählen und **Übernehmen**.
   Fehler zuerst korrigieren; ein strukturell gültiges Pack ist noch kein Lösbarkeitsnachweis.
   Die neue Höhle ist sofort auswählbar. Neuladen prüft die lokale Persistenz.
4. Höhle spielen und im Siegdialog **Replay herunterladen**. Mit
   `node tools/replay.cjs MEIN-PACK.json MEIN-REPLAY.json` die Lösung prüfen.
   Für ein nur lokal importiertes Pack ist kein Bundle oder Entwicklungswerkzeug nötig.
5. Zum dauerhaften Mitliefern die Packdatei unter `levels/` ablegen und für jedes Level
   die Lösung als `replays/<packId>/<levelId>.json` hinzufügen.
   Bei späteren Änderungen die oben beschriebenen Pack-/Levelrevisionen erhöhen.
   `node tools/level-history.cjs --update`, `npm run bundle`, `npm test`,
   `npm run check` und `npm run replay` ausführen; Quellen, Historie, Bundle und Replays
   gemeinsam versionieren. Die strikten Kampagnenregeln gelten für die Einstiegskampagne,
   nicht pauschal für kleine Zusatzpacks.

[Architektur](docs/architecture.md), [Regeln](docs/rules.md) und
[Entscheidungen](docs/decisions/) dokumentieren die technischen Verträge.
Historische Referenzen und deren Lizenzgrenzen stehen im Rechercheabschnitt von `PROMPT.md`.
Der technische Prüfstand, Browserumfang und ausstehende Nutzerprüfungen stehen in
[docs/verification.md](docs/verification.md); die Reihenfolge der 21 Höhlen steht in
[docs/campaign.md](docs/campaign.md).

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `index.html`, `css/` | Startseite, HUD, Dialoge und Layout |
| `js/levels.js`, `levels/` | Gemeinsamer Validator und maßgebliche JSON-Level |
| `js/level-bundle.js` | Generierte integrierte Leveldaten |
| `js/level-content.js`, `js/level-history.js` | Kanonischer Spielinhalt, Fingerabdruck und geprüfte Revisionsäquivalenzen |
| `js/simulation.js` | DOM-unabhängige deterministische Regeln |
| `js/replay.js`, `replays/` | Tick-Aufzeichnung, Replayformat/-prüfung und mitgelieferte Lösungen |
| `js/rewind.js` | Begrenzter Zustandsverlauf und tickgenaue Wiederherstellung |
| `js/storage.js` | Validierter LocalStorage, Fortsetzen, Fortschritt, Bestwerte und Einstellungen |
| `js/clock.js` | Tick-Akkumulator |
| `js/tempo.js` | Tempostufen, Echtzeitableitungen und unveränderte Höhlenzeit |
| `js/input.js`, `js/gamepad.js` | Einheitliche Aktionen, Tastatur-/Gamepadzustand und Gerätewechsel |
| `js/renderer.js`, `assets/` | Pixelgenaue Canvas-Darstellung und eigene PNG-Sprites |
| `js/audio.js` | Nach Nutzerinteraktion erzeugte, nicht simulierende Web-Audio-Effekte |
| `js/screens.js` | Dialoge, Menüfokusziele, Levelauswahl, HUD und Profilanzeige |
| `js/session.js` | Neue/geladene Partien, aufgezeichnete Simulationsticks und abgeleitete Audioereignisse |
| `js/settings.js` | Gespeicherte Einstellungen und Anbindung des Audiocontrollers |
| `js/main.js` | Start, Anwendungszustand, Menüaktionen und Zusammenschalten der Browsermodule |
| `tools/`, `tests/` | Erzeugungswerkzeuge, Logik- und Browsertests |
