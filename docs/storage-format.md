# Lokale Speicherung (S08)

## Umfang und Ablage

`js/storage.js` speichert unter dem LocalStorage-Schlüssel `sturzstein.save` ein
UTF-8-JSON-Dokument mit `formatVersion: 4`. Formate 1 (S08), 2 (S11) und 3 (S14) werden verlustfrei eingelesen
und beim nächsten Schreibvorgang migriert. Es enthält ausschließlich lokale Spieldaten;
es gibt keinen Serverabgleich und keinen Upload. Browser, Browserprofil und Adresse bestimmen
den Speicherbereich. GitHub Pages, ein lokaler HTTP-Server und `file://` teilen ihn nicht automatisch.
Das Verhalten von LocalStorage bei `file://` ist browserabhängig; Einschränkungen werden angezeigt.

| Feld | Inhalt |
|---|---|
| `formatVersion` | Speicherformat 4; ältere Formate 1–3 werden migriert |
| `settings` | `{ "showHints": true, "volume": 0.35, "muted": false, "tempo": "fast" }`; Lautstärke 0–1 und Stummschaltung |
| `progress` | Einträge mit `packId`, `levelId`, `unlocked`, `solved` |
| `bests` | Einträge mit `packId`, `levelId`, `levelRevision`, `ruleVersion`, `seed`, `usedRewind`, `tempo`, `score`, `ticks` |
| `session` | `null` oder `{ state, replay, tempo }` für die zuletzt gespeicherte Partie |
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
Seit der S15-Nacharbeit gibt jede inzwischen entfernte, früher freigeschaltete Kampagnen-ID
einen zusätzlichen Platz für neue Höhlen frei. Alte Siege bleiben erhalten, neue IDs werden
nicht als gelöst markiert. Wer alle 20 alten Höhlen geschafft hat, kann alle neuen anwählen.
Seit S09 berücksichtigt ein vorläufiger zyklischer Höhlenwechsel diese Freigaben.
Seit S12 bietet die scrollbare Levelauswahl direkten Zugriff auf freigeschaltete Höhlen.

Bestwerte sind zusätzlich an Levelrevision, Regelversion, Anfangsseed, Rückspulklasse und Tempo gebunden.
Ein Lauf ersetzt den passenden Bestwert nur bei höherer Punktzahl oder bei gleicher Punktzahl
und weniger Ticks. Ohne und mit Rückspulen sind je Tempostufe zwei unabhängige Bestwerte.
Die Anzeige folgt der eingestellten Stufe; andere Klassen bleiben erhalten.
Inkompatible Revisionen und momentan nicht vorhandene Level bleiben im Profil erhalten, werden aber
nicht als aktuelle kompatible Bestwerte angezeigt. Die Packrevision allein entwertet nichts.
Seit S19 erkennt die geprüfte [Revisionshistorie](level-format.md#identität-und-kompatibilität)
exakt gleiche Spielinhalte älterer Revisionen an. Das gilt für die damaligen Revisionen 1
und 2 der ersten drei Einführungen, nicht für ihre spielinhaltlich geänderten Revisionen 3/4.
Beide historischen Bestwerteinträge bleiben unverändert vorhanden; die Anzeige
wählt innerhalb gleicher Seed-/Regel-/Rückspul-/Tempoklasse die höchste Punktzahl,
bei Gleichstand die wenigsten Ticks. Neue Ergebnisse aktualisieren nur ihre tatsächlich
gespielte Revisionsidentität. Fortschritt bleibt ohnehin über stabile IDs erhalten.

Ein Sieg markiert das Level als gelöst, aktualisiert den passenden Bestwert, schaltet weitere Level
frei und entfernt die laufende Partie aus `session`. Eine Niederlage markiert kein Level als gelöst.

## Vollständige Partie und Fortsetzen

`state` entspricht dem vollständigen JSON-Simulationszustand mit `stateVersion: 1`;
`replay` folgt dem [Replayformat](replay-format.md).
Der Rückspulmarker liegt in `replay.usedRewind`, außerhalb rückspulbarer Snapshots.
Eine Fortsetzung baut den Recorder aus der gesamten bisherigen Eingabefolge wieder auf,
damit weitere Eingaben und spätere Rückspul-Verzweigungen ein gültiges Replay ergeben.

Geladen wird nach Pack-/Level-ID, nicht nach der aktuell ersten Höhle.
Levelrevision (gegebenenfalls historisch belegte Äquivalenz), Regelversion, Seed und
Simulationszustandsversion müssen passen. Bei Äquivalenz behalten Zustand und Recorder
die tatsächlich gespielte Revision; Zustand und Replay müssen weiterhin exakt dieselbe
Revision nennen. Die gespeicherten Zustandsdaten werden nicht repariert oder umetikettiert.
Die Prüfung umfasst Pflichtfelder, Typen, Rastermaße, Objekt-IDs, Zelltypen, Stahlrand,
Figur/Ausgang, Schubzustand, Mechanikparameter, Zufallszustand, Zähler und Punkte.
Restticks müssen zur Levelzeit und Tickzahl passen; die Replaylänge muss genau der Tickzahl entsprechen.
Neue Mechaniken müssen diesen Zustandsvalidator zusammen mit ihrer Speicher-/Versionsentscheidung erweitern.
Seit S09 sind `beetle`/`butterfly` mit einer gültigen `direction` und `explosion` mit ganzzahligem
`remainingTicks` von 0 bis 3 sowie `result: "empty"` oder `"gem"` zugelassen. Explosionen können nicht
bei Tick 0 vorkommen; nach Explosionstod darf die gespeicherte Spielerzelle eine Explosion enthalten.
Bei Einführung von S09 änderten die zusätzlichen Zellvarianten keine bisher gültigen Zustände;
Speicherformat und Simulationszustandsversion blieben damals 1.
Ketten werden vollständig innerhalb eines Ticks abgewickelt;
es gibt keine persistente, versteckte Explosionswarteschlange.

S10 nutzt für das Wachstum die `amoeba`-Zellen, `tick`, `rngState` und die Levelparameter.
Nur in Höhlen mit `M` ist `wallActivatedAt` Pflicht. Es enthält `null` bis zum ersten
fallenden Treffer, danach dessen Tick. Jedes Wandfeld behält Position und ID und enthält
`blockedAt` (anfangs `null`). Ein gespeicherter Blockadetreffer muss im aktiven Zeitfenster
liegen und darf dem gespeicherten Tick höchstens entsprechen. Abgelaufene Wände behalten diese
Werte für die eindeutige Wiederherstellung. Der Validator prüft auch Anfangsbestand und
Größengrenze der Amöbe an den Tickgrenzen.

Bei Einführung von S10 blieben Speicherformat, `stateVersion` und Regelversion auf 1.
Das aktuelle Speicherformat ist 4 (siehe oben); `stateVersion` und Regelversion sind weiterhin 1.
Die neuen Felder gehören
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

### Format 4 (S18)

`settings.tempo`, `bests[].tempo` und `session.tempo` sind Pflichtfelder mit genau einem der
Werte `"fast"` (Schnell, 100 ms), `"normal"` (Normal, 130 ms), `"calm"` (Ruhig, 160 ms).
Die Partie speichert die langsamste jemals in diesem Lauf gewählte Stufe, nicht zwingend
die aktuelle Einstellung. Dieses Metadatum wird nicht zurückgespult und bleibt nach Laden erhalten.
Ein Neustart beginnt in der eingestellten Klasse. Punkte und Bestwertzeiten bleiben in Höhlenzeit;
Fortschritt ist nicht nach Tempo getrennt. Siehe [Entscheidung 0003](decisions/0003-spieltempo-und-bestwerte.md).

Formate 1–3 erhalten für Einstellung, Bestwerte und Partie jeweils `"fast"`, weil sie
ausschließlich mit 100 ms spielbar waren. Zustände, Replayeingaben, Fortschritt, alte Bestwertzahlen,
Hinweise, Audioeinstellungen und Zusatzpacks bleiben erhalten. Die Migration schreibt erst beim
nächsten regulären Speichern; vorher wird unverändert auf fremde Speicheränderungen geprüft.
Unbekannte oder fehlende Tempoangaben in Format 4 sowie doppelte Bestwertidentitäten werden
abgewiesen; der ursprüngliche Text bleibt bei einem Ladefehler schreibgeschützt.
Das Replayformat bleibt 2, die Simulationszustands-/Regelversion bleibt 1.
Ältere Programme erkennen Format 4 als inkompatibel, statt seine neuen Daten still zu verlieren.

## Schreibzeitpunkte und Fehlerbehandlung

Während Vorwärts- und Rückwärtsspiel wird an jeder durch zehn teilbaren Tickgrenze gespeichert,
also normalerweise einmal je aktiver Höhlensekunde (1/1,3/1,6 reale Sekunden je Tempo). Hinzu kommen Start/Fortsetzen,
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
Eine eng begrenzte Ausnahme sind nachweislich ersetzte/entfernte **integrierte** Höhlen:
Eine solche Partie wird vollständig gegen ihren alten Inhalt in `level-history.js` geprüft.
Nur bei gültigem Zustand und vertrauenswürdig belegter Änderung wird die Partie mit
sichtbarem Hinweis nicht übernommen, statt das übrige Profil zu sperren. Kein einzelnes
Zustandsfeld wird repariert und keine alte Partie in ein neues Level geladen.
Lesen verändert den ursprünglichen Speichertext nicht; reguläres Speichern schreibt
später das weiterhin gültige Profil ohne die ausgesonderte Partie. Unbekannte Revisionen,
defekte historische Zustände und Zusatzpacks unterliegen unverändert dem Schreibschutz.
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

Historisch verwendete S11 Format 1 ohne Zusatzpacks; der erste Import wechselte zu
Format 2 mit dem Pflichtfeld `importedPacks`. Entfernen des letzten Zusatzpacks behielt
Version 2 und eine leere Liste. Seit S18 wird stets Format 4 geschrieben.
Diese Erweiterung ist für alte Programme inkompatibel und wird dort als unbekannte Version
sichtbar abgewiesen. Der aktuelle Leser unterstützt Formate 1–4 ohne Verlust alter Einträge.

Die normalisierten Packs und das Profil werden unter demselben Schlüssel in einem Schreibvorgang
gesichert. Alle Packs werden vor Wiederaufnahme einer Partie vollständig validiert. Doppelte IDs,
integrierte Pack-IDs und überschrittene Sammlungsgrenzen sperren automatisches Überschreiben.
Die Sammlung darf höchstens 20 Zusatzpacks, 131.072 Zellen und 2 MiB UTF-8 enthalten.
Das lässt innerhalb der bestehenden Profilgrenze Raum für Partie, Replay und Bestwerte.
Die tatsächliche Browserquote kann geringer sein.

Ersetzen verlangt eine Bestätigung, sinkende Revisionen werden abgewiesen.
Spielrelevante Inhaltsänderungen bei gleicher Levelrevision sind ungültig. Reine
Metadatenpflege darf bei höherer Packrevision dieselbe Levelrevision behalten.
Spielinhaltlich unveränderte Level derselben Revision behalten Fortschritt, Bestwerte und Partie;
geänderte Revisionen oder entfernte Level verlieren ihre zugehörigen Profildaten.
Importierte Packs können keine Gleichwertigkeit anderer Revisionen selbst deklarieren.
Entfernen eines Packs entfernt nach Bestätigung alle zugehörigen Profildaten.
Bei Schreibfehlern bleibt die neue Sammlung temporär nutzbar, die vorherigen Browserdaten bleiben erhalten.
