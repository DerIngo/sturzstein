# Lokale Speicherung (S08)

## Umfang und Ablage

`js/storage.js` speichert unter dem LocalStorage-Schlüssel `sturzstein.save` ein
UTF-8-JSON-Dokument mit `formatVersion: 3`. Format 1 (S08) und Format 2 (S11) werden verlustfrei eingelesen
und beim nächsten Schreibvorgang migriert. Es enthält ausschließlich lokale Spieldaten;
es gibt keinen Serverabgleich und keinen Upload. Browser, Browserprofil und Adresse bestimmen
den Speicherbereich. GitHub Pages, ein lokaler HTTP-Server und `file://` teilen ihn nicht automatisch.
Das Verhalten von LocalStorage bei `file://` ist browserabhängig; Einschränkungen werden angezeigt.

| Feld | Inhalt |
|---|---|
| `formatVersion` | Speicherformat 3; ältere Formate 1 und 2 werden migriert |
| `settings` | `{ "showHints": true, "volume": 0.35, "muted": false }`; Lautstärke 0–1 und Stummschaltung |
| `progress` | Einträge mit `packId`, `levelId`, `unlocked`, `solved` |
| `bests` | Einträge mit `packId`, `levelId`, `levelRevision`, `ruleVersion`, `seed`, `usedRewind`, `score`, `ticks` |
| `session` | `null` oder `{ state, replay }` für die zuletzt gespeicherte Partie |
| `importedPacks` | Liste normalisierter Zusatzpacks; bei alten Profilen ohne Feld wird eine leere Liste ergänzt |

Alle Felder sind verpflichtend, unbekannte Felder werden abgewiesen.
IDs folgen dem Levelpack-Format. Die Listen dürfen keine doppelten Identitäten enthalten.
Als Grenzen gelten 8 MiB UTF-8 für das Dokument und jeweils 10.000 Fortschritts-/Bestwerteinträge.
Der Browser kann bereits deutlich vorher seine eigene LocalStorage-Quote erreichen.
Ein solcher Fehler wird angezeigt; die vorherige Speicherung bleibt erhalten.
Das ist kein unbegrenztes Archiv und keine externe Datensicherung.

## Stabile Identitäten und Bestwerte

Fortschritt ist an Pack-ID und Level-ID gebunden, nicht an Listenposition oder Packrevision.
Gelöste Level bleiben gelöst, auch wenn sie in einer Pack-Aktualisierung verschoben werden.
Gelöste sowie die ersten drei ungelösten Kampagnenlevel werden freigeschaltet;
bereits gespeicherte Freischaltungen werden beim Umsortieren nicht zurückgenommen.
Seit S09 berücksichtigt ein vorläufiger zyklischer Höhlenwechsel diese Freigaben.
Seit S12 bietet die scrollbare Levelauswahl direkten Zugriff auf freigeschaltete Höhlen.

Bestwerte sind zusätzlich an Levelrevision, Regelversion, Anfangsseed und Rückspulklasse gebunden.
Ein Lauf ersetzt den passenden Bestwert nur bei höherer Punktzahl oder bei gleicher Punktzahl
und weniger Ticks. Ohne und mit Rückspulen sind zwei unabhängige Bestwerte.
Alte Revisionen und momentan nicht vorhandene Level bleiben im Profil erhalten, werden aber
nicht als aktuelle kompatible Bestwerte angezeigt. Die Packrevision allein entwertet nichts.

Ein Sieg markiert das Level als gelöst, aktualisiert den passenden Bestwert, schaltet weitere Level
frei und entfernt die laufende Partie aus `session`. Eine Niederlage markiert kein Level als gelöst.

## Vollständige Partie und Fortsetzen

`state` entspricht dem vollständigen JSON-Simulationszustand mit `stateVersion: 1`;
`replay` folgt dem [Replayformat](replay-format.md).
Der Rückspulmarker liegt in `replay.usedRewind`, außerhalb rückspulbarer Snapshots.
Eine Fortsetzung baut den Recorder aus der gesamten bisherigen Eingabefolge wieder auf,
damit weitere Eingaben und spätere Rückspul-Verzweigungen ein gültiges Replay ergeben.

Geladen wird nach Pack-/Level-ID, nicht nach der aktuell ersten Höhle.
Levelrevision, Regelversion, Seed und Simulationszustandsversion müssen passen.
Die Prüfung umfasst Pflichtfelder, Typen, Rastermaße, Objekt-IDs, Zelltypen, Stahlrand,
Figur/Ausgang, Schubzustand, Mechanikparameter, Zufallszustand, Zähler und Punkte.
Restticks müssen zur Levelzeit und Tickzahl passen; die Replaylänge muss genau der Tickzahl entsprechen.
Neue Mechaniken müssen diesen Zustandsvalidator zusammen mit ihrer Speicher-/Versionsentscheidung erweitern.
Seit S09 sind `beetle`/`butterfly` mit einer gültigen `direction` und `explosion` mit ganzzahligem
`remainingTicks` von 0 bis 3 sowie `result: "empty"` oder `"gem"` zugelassen. Explosionen können nicht
bei Tick 0 vorkommen; nach Explosionstod darf die gespeicherte Spielerzelle eine Explosion enthalten.
Die zusätzlichen Zellvarianten ändern keine bisher gültigen Zustände, daher bleiben Speicherformat
und Simulationszustandsversion 1. Ketten werden vollständig innerhalb eines Ticks abgewickelt;
es gibt keine persistente, versteckte Explosionswarteschlange.

S10 nutzt für das Wachstum die `amoeba`-Zellen, `tick`, `rngState` und die Levelparameter.
Nur in Höhlen mit `M` ist `wallActivatedAt` Pflicht. Es enthält `null` bis zum ersten
fallenden Treffer, danach dessen Tick. Jedes Wandfeld behält Position und ID und enthält
`blockedAt` (anfangs `null`). Ein gespeicherter Blockadetreffer muss im aktiven Zeitfenster
liegen und darf dem gespeicherten Tick höchstens entsprechen. Abgelaufene Wände behalten diese
Werte für die eindeutige Wiederherstellung. Der Validator prüft auch Anfangsbestand und
Größengrenze der Amöbe an den Tickgrenzen.

Speicherformat, `stateVersion` und Regelversion bleiben auf 1. Die neuen Felder gehören
ausschließlich zu bisher abgewiesenen Karten mit `M`. Alle zuvor gültigen Level behalten
ihre Zustandsform. Ein fehlender Timer in einer Wandhöhle oder ein zusätzlicher Timer in einer
wandlosen Höhle löst den regulären Ladefehler mit Schreibsperre aus. Für das Replay genügen
weiterhin Anfangsidentität, Seed, Eingaben und Rückspulkennzeichnung.

Die gesamte Partie wird zum Laden nicht nochmals tickweise durchsimuliert: Das könnte bei einer großen,
langen Höhle die Oberfläche blockieren. Geprüft werden Struktur und Zustandsinvarianten.
Die separate Replayprüfung bleibt der Weg zum vollständigen Nachspielen. LocalStorage-Daten und
Bestwerte sind kein kryptografischer Manipulationsschutz.

Die Welt bleibt im Fortsetzen-Dialog angehalten. Erst „Gespeicherte Partie fortsetzen“ beginnt
die Uhr neu ab dem gespeicherten Tick; Offlinezeit wird nicht abgezogen.
„Neu beginnen …“ erfordert Bestätigung, bevor die gespeicherte Partie ersetzt wird.
Der temporäre Rückspulverlauf wird nicht gespeichert und beginnt beim geladenen Zustand neu.
`usedRewind` bleibt trotzdem erhalten. Ein bereits verlorener Versuch kann wieder angezeigt
und als Replay exportiert werden; ohne alten Rückspulverlauf muss er neu gestartet werden.

### Format 3 (S14)

Die gemeinsame Einstellung ergänzt `volume` (endliche Zahl von 0 bis 1) und `muted` (boolesch).
Bedienhinweise, Fortschritt, Bestwerte, Session und importierte Packs bleiben bei der Migration erhalten.
Alte Formate werden erst beim nächsten regulären Speichervorgang auf den Datenträger migriert.
Unbekannte Felder oder ungültige Werte sperren wie zuvor das Schreiben und bewahren den ursprünglichen Text,
bis der Nutzer ausdrücklich „Speicherdaten ersetzen“ wählt.

## Schreibzeitpunkte und Fehlerbehandlung

Während Vorwärts- und Rückwärtsspiel wird an jeder durch zehn teilbaren Tickgrenze gespeichert,
also normalerweise einmal je aktiver Spielsekunde. Hinzu kommen Start/Fortsetzen,
Loslassen nach Rückspulen, Pause, Sieg, Niederlage, Bestätigungsdialoge und `pagehide`.
Einstellungen werden direkt nach ihrer Änderung gespeichert.
Ein abrupter Browser-/Rechnerabsturz kann seit dem letzten erfolgreichen Schreibvorgang gespielte
Ticks verlieren; `pagehide` ist keine garantierte Absturzsicherung.

Ein vollständiges Dokument wird durch einen einzigen `setItem`-Aufruf ersetzt.
„Lokal gespeichert“ erscheint erst nach erfolgreichem Schreiben.
Verweigerter Zugriff, erschöpfte Quote, defektes JSON, unbekannte Versionen und inkompatible
Partien werden sichtbar gemeldet und in der Konsole protokolliert.
Das Spiel bleibt mit Daten im Arbeitsspeicher nutzbar.

Nach einem Lesefehler oder inkompatiblen Spielstand sind automatische Schreibvorgänge gesperrt:
Die ursprünglichen Browserdaten werden weder gelöscht noch durch Standardwerte ersetzt.
Soweit das Profil lesbar war, bleiben Einstellungen und Fortschritt in der Sitzung verfügbar.
Bei einem reinen Schreibfehler wird an den folgenden Speicherzeitpunkten erneut versucht.
Vor jedem gewöhnlichen Schreiben wird außerdem geprüft, ob der Schlüssel gegenüber dem zuletzt
gelesenen/geschriebenen Stand geändert wurde, etwa durch eine andere Registerkarte.
Dann wird nicht überschrieben; die Anzeige fordert zum Neuladen auf.
Das ist keine tabübergreifende Transaktions- oder Zusammenführungsfunktion.

Bei gesperrtem Speicher bietet das Menü „Speicherdaten ersetzen …“ mit eigenem Bestätigungsdialog.
Abbrechen lässt die Browserdaten unverändert. Bestätigen ersetzt sie durch die Daten dieser Sitzung:
lesbare Fortschritte/Bestwerte bleiben erhalten, unlesbare Daten sind nicht rekonstruierbar.
Die inkompatible alte Partie wird verworfen; eine inzwischen gespielte temporäre Partie wird
anschließend erneut gespeichert. Schlägt das Schreiben fehl, wird kein Erfolg behauptet.

## Prüfgrenzen

Node-Tests prüfen Rundlauf und Weiterführung vollständiger Zustände, getrennte Bestwerte,
Freischaltungen, Umsortieren, Revisionen, beschädigte Daten, fremde Änderungen, verweigerten Zugriff
und Quotenfehler. Browserprüfungen decken `file://` und HTTP, Neuladen, einen neu geöffneten Tab,
bewusste Wiederaufnahme ohne Offlinezeitabzug, Replayfortsetzung, Einstellungen und Fehlerdialoge ab.
Speichern/Fortsetzen wurde für S08 vom Nutzer unter Windows 11 / Edge bestätigt.
Die Erweiterung um laufende Explosionen ist automatisiert geprüft; der S09-Zwischenstand wurde
am 27. November 2026 vom Nutzer abgenommen.


## Zusatzpacks seit S11

Profile ohne Zusatzpackverwaltung werden weiterhin als Format 1 gelesen und geschrieben.
Der erste Import wechselt zu Format 2 mit dem Pflichtfeld `importedPacks`.
Entfernen des letzten Zusatzpacks behält Version 2 und eine leere Liste.
Diese Erweiterung ist für alte Programme inkompatibel und wird dort als unbekannte Version
sichtbar abgewiesen. Der neue Leser unterstützt beide Versionen ohne Verlust alter Einträge.

Die normalisierten Packs und das Profil werden unter demselben Schlüssel in einem Schreibvorgang
gesichert. Alle Packs werden vor Wiederaufnahme einer Partie vollständig validiert. Doppelte IDs,
integrierte Pack-IDs und überschrittene Sammlungsgrenzen sperren automatisches Überschreiben.
Die Sammlung darf höchstens 20 Zusatzpacks, 131.072 Zellen und 2 MiB UTF-8 enthalten.
Das lässt innerhalb der bestehenden Profilgrenze Raum für Partie, Replay und Bestwerte.
Die tatsächliche Browserquote kann geringer sein.

Ersetzen verlangt eine Bestätigung, sinkende Revisionen werden abgewiesen.
Inhaltsänderungen bei gleicher Levelrevision sind ungültig. Unveränderte Level behalten Fortschritt,
Bestwerte und Partie, geänderte oder entfernte Level verlieren ihre zugehörigen Profildaten.
Entfernen eines Packs entfernt nach Bestätigung alle zugehörigen Profildaten.
Bei Schreibfehlern bleibt die neue Sammlung temporär nutzbar, die vorherigen Browserdaten bleiben erhalten.
