# Kampagne „Die erste Tiefe“

Die Kampagne führt vom sicheren Umgang mit Erde, Edelsteinen und fallenden Objekten über
Wandfolge-Gegner und Explosionen zu Amöbenwachstum und Umwandlungswänden. Anschließend
werden Orientierung, Sammelrouten und Rückwege in immer umfangreicheren Höhlen geübt.
Die letzte Höhle verbindet einen sicheren Weg zum Ausgang mit der Umwandlungswand:
Ein fallender Fels erzeugt den Edelstein, der unterwegs einzusammeln ist.
Die Schwierigkeitszahl steigt monoton; die Levelbeschreibungen nennen das jeweilige Lernziel
und begründen das Zeitbudget. Die 90/120 Höhlensekunden bleiben je zehn Ticks lang.
Schnell/Normal/Ruhig geben dafür 100/130/160 ms Echtzeit pro Tick; die folgenden
Zeit- und Restzeitangaben sind Höhlenzeit, unabhängig von der Tempoeinstellung.

| # | Höhle | Schwierigkeit | Quote | Zeit | Lösungsreplay |
|---:|---|---:|---:|---:|---:|
| 1 | Ein Funkeln im Dunkeln | 1 | 3 | 120 s | 38 Ticks, 116,2 s Rest |
| 2 | Das Glutkäfer-Tor | 2 | 1 | 90 s | 21 Ticks, 87,9 s Rest |
| 3 | Die Kristallkette | 2 | 3 | 90 s | 21 Ticks, 87,9 s Rest |
| 4 | Die grüne Kammer | 2 | 3 | 90 s | 79 Ticks, 82,1 s Rest |
| 5 | Die drei Schächte | 2 | 1 | 90 s | 62 Ticks, 83,8 s Rest |
| 6 | Der Funkensteg | 2 | 2 | 90 s | 40 Ticks, 86,0 s Rest |
| 7 | Das Knickwerk | 2 | 2 | 90 s | 48 Ticks, 85,2 s Rest |
| 8 | Der Hohlweg | 2 | 2 | 90 s | 26 Ticks, 87,4 s Rest |
| 9 | Zwei Kammern | 3 | 2 | 90 s | 33 Ticks, 86,7 s Rest |
| 10 | Der Kreuzgang | 3 | 2 | 90 s | 29 Ticks, 87,1 s Rest |
| 11 | Stufenpfad | 3 | 2 | 90 s | 36 Ticks, 86,4 s Rest |
| 12 | Der Schleifenring | 3 | 2 | 90 s | 46 Ticks, 85,4 s Rest |
| 13 | Stillwasser | 3 | 2 | 90 s | 44 Ticks, 85,6 s Rest |
| 14 | Die Wendeltreppe | 4 | 2 | 90 s | 42 Ticks, 85,8 s Rest |
| 15 | Vier Ecken | 4 | 2 | 90 s | 34 Ticks, 86,6 s Rest |
| 16 | Die Abzweigkammer | 4 | 2 | 90 s | 33 Ticks, 86,7 s Rest |
| 17 | Gegenlauf | 4 | 2 | 90 s | 54 Ticks, 84,6 s Rest |
| 18 | Der Labyrinthkern | 4 | 2 | 90 s | 42 Ticks, 85,8 s Rest |
| 19 | Die lange Runde | 5 | 2 | 90 s | 48 Ticks, 85,2 s Rest |
| 20 | Plan der Tiefen | 5 | 1 | 90 s | 16 Ticks, 88,4 s Rest |

Alle Seeds sind fest und in diesem Pack eindeutig. Replays sind an Level-ID, Levelrevision,
Regelversion und Seed gebunden. S15 erhöhte die fünf vorhandenen Level allein wegen
geschärfter Lernziel- und Zeiterläuterungen auf Revision 2; nach der seit S19 geltenden
[Revisionsregel](decisions/0004-spielinhalt-und-revisionshistorie.md) war das nicht erforderlich.
Revisionen werden dennoch nicht zurückgesetzt. Für Höhlen 1–3 belegt die Inhaltsvergleichshistorie
die Gleichwertigkeit mit Revision 1 aus `b287998`; deren alte Bestwerte, Partien und Replays
werden wieder anerkannt. Für Höhlen 4–5 ist keine frühere Revision in dieser Historie freigegeben.
Die 15 neuen Level starten mit Revision 1.
Der gemeinsame automatische Check spielt jedes Replay aus dem JSON-Pack und verlangt mindestens
10 Sekunden sowie 30 Prozent des Levelzeitlimits Restzeit.

Automatische Lösbarkeit ist kein Spielgefühltest. Ein menschlicher Durchgang bewertet nach der
technischen Veröffentlichung noch Verständlichkeit, Schwierigkeit, Fairness und die großzügige
Zeitreserve. Dieses Protokoll wird nach der lokalen Nutzerprüfung ergänzt.
