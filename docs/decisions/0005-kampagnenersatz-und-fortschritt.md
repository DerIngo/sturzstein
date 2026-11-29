# 0005: Kampagnenersatz ohne Fortschrittsverlust

Datum: 2026-11-29
Status: umgesetzt; menschliche Kampagnenabnahme ausstehend

## Kontext

Die Nacharbeit zu #15 ersetzt 15 Höhlen durch neue IDs und ordnet die behaltenen
Einführungen neu. Deren Zeitlimits/Karten/Quoten ändern sich ebenfalls. Würden nur
noch Siege aktuell vorhandener IDs Freigaben erzeugen, hätten Spieler einer bereits
vollständig geschafften Kampagne plötzlich wieder gesperrte Höhlen. Eine gespeicherte
alte Partie darf zugleich nicht in einen anderen Spielinhalt umgedeutet werden.

## Entscheidung

Fortschritt bleibt ID-basiert. Alte Einträge werden weder gelöscht noch auf neue
Höhlen umbenannt. Jede freigeschaltete, inzwischen entfernte ID eines Kampagnenpacks
gibt einen zusätzlichen Freigabeplatz neben den drei regulären Plätzen. Bestehende
Freigaben und Siege bleiben erhalten; neue IDs erhalten keine erfundenen Siege.
Zusatzpacks bleiben vollständig offen.

Spielrelevante Änderungen behalten die strikte S19-Grenze. Fünf behaltene IDs
erhalten Revision 3, 16 neue IDs beginnen bei 1; Packrevision wird 5. Die zusätzliche
Abrollhöhle trennt Felsfall, Abrollen und Schieben didaktisch in drei Schritte. Alle bisherigen
Inhaltsbelege bleiben unverändert. Historische Bestwerte bleiben gespeichert, gelten
aber nicht für geänderte Inhalte. Die historische Gleichwertigkeit von Revision 1/2
wird weiterhin gegen das damalige Pack getestet.

Die folgende Zeit-/Dichtenachkalibrierung verwendet Packrevision 6, Levelrevision 4
für die fünf behaltenen und 2 für die 16 neuen IDs. Die gleiche Aussonderung gilt
auch für gültige Partien aus dem unmittelbar vorherigen 21-Höhlen-Stand.

Eine alte Partie einer integrierten Höhle darf das übrige Profil nicht dauerhaft
sperren, wenn ihre Aussonderung nachweisbar sicher ist: Die frühere Identität muss
in der vertrauenswürdigen Historie existieren, der gesamte gespeicherte Zustand muss
gegen diesen Inhalt gültig sein, und das aktuelle Level muss entfernt oder mit
höherer, ebenfalls belegter Revision geändert sein. Dann wird die Partie **nicht**
geladen und dies ausdrücklich angezeigt. Kein einzelnes Zustandsfeld wird repariert.
Unbekannte Revisionen, beschädigte historische Zustände und Zusatzpacks behalten
den bisherigen Schreibschutz.

Wie beim regulären Laden prüft `restoreSession` Schema, Replayidentität sowie
Tick-, Parameter- und Zellinvarianten. Die Aktionshistorie wird beim Laden nicht
erneut simuliert; daraus wird kein neuer Replay-Nachweis abgeleitet.

## Konsequenzen

Ein Profil mit 20 alten Siegen kann alle neuen Höhlen anwählen, muss deren neue IDs
aber selbst lösen. Teilfortschritt öffnet entsprechend zusätzliche Plätze; es gibt
keine positionsabhängige Migration. Speicherformat 4 bleibt unverändert.

Lesen überschreibt keinen Speichertext. Erst reguläres Speichern schreibt das Profil
ohne die ausgesonderte, ohnehin nicht mehr fortsetzbare Partie; Fortschritt,
Einstellungen und frühere Bestwerte bleiben erhalten. Die ursprüngliche Nachricht
erklärt den nötigen Neustart. Dies ist eine begrenzte Behandlung bekannter
Kampagnenaktualisierungen, keine allgemeine Fehlertoleranz für defekte Spielstände.
