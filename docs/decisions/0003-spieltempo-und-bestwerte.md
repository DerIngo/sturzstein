# 0003: Echtzeittempo unabhängig von Höhlenzeit und Bestwertklassen

Datum: 2026-11-29
Status: angenommen; Standardtempo zur gemeinsamen Endabnahme vorgelegt

## Kontext

100 ms pro Tick können sich zu schnell anfühlen. Eine Änderung der Tickregeln oder
Zeitlimits würde bestehende Lösungen, Partien und Bestwerte entwerten. Langsameres
Echtzeittempo gibt mehr Reaktionszeit und darf keinen bisherigen Schnell-Bestwert verdrängen.
Diese Entscheidung ergänzt und ersetzt die feste Echtzeitbindung aus Entscheidung 0002.

## Entscheidung

`js/tempo.js` ist die zentrale Quelle: Schnell = 100 ms, Normal = 130 ms, Ruhig = 160 ms.
Die Abstände geben 30 bzw. 60 Prozent mehr Echtzeit pro Entscheidung, ohne neue
Mechanikparameter einzuführen. Sie sind bewusst eigene Abstufungen, keine behauptete
Messung oder Emulation eines Originals.

**Standard bleibt vorläufig Schnell.** Das bewahrt das bisher abgenommene Verhalten
und vermeidet einen stillen Tempowechsel bestehender Installationen. Alle drei Stufen
und besonders die Standardwahl werden dem Nutzer beim gemeinsamen Endtest vorgelegt;
eine menschliche Tempoabnahme ist noch nicht erfolgt.

Eine Höhlensekunde bleibt unabhängig davon zehn Ticks. Simulation, Punkte, Levelzeit,
Replayformat 2 und Rückspulkapazität in Ticks ändern sich nicht. Interpolation,
Rückspulen (ein Rückschritt pro Tickdauer), Kamera-/Animationsdauer, Audiohüllkurven und
Sprungschutz (2,5 Tickdauern) folgen dem Tempo. Spielbewegung wiederholt ausschließlich
pro Tick; die Menüwiederholung bleibt bewusst bei 350/150 ms, zentral benannt.

Tempo wird ausschließlich im angehaltenen Einstellungsmenü gewechselt.
Akkumulator, Eingabepuffer und visuelle Zwischenzustände werden verworfen. Beim Fortsetzen
beginnt eine vollständige neue Tickdauer, ohne Tickstau.

Bestwerte werden zusätzlich zur Rückspulklasse nach Tempo getrennt. Es zählt die
**langsamste während des gesamten Laufs gewählte Stufe**, auch nach Zurückwechseln,
Rückspulen und Speichern/Laden. Das Metadatum liegt außerhalb von Simulation und Replay
in der gespeicherten Partie. Erst Neustart setzt es auf die aktuelle Einstellung zurück.
Das Profil zeigt Bestwerte der eingestellten Stufe; die Laufklasse wird zusätzlich sichtbar genannt.

## Konsequenzen

Speicherformat 4 enthält die Tempoeinstellung sowie Tempo an Bestwerten und Partie.
Formate 1–3 werden verlustfrei gelesen; alle alten Bestwerte und Partien zählen als
Schnell, die Einstellung ebenso. Die Migration schreibt erst am regulären Speicherzeitpunkt.
Unbekannte Werte/Felder sowie Fremdänderungen sperren weiterhin automatisches Überschreiben.
Alte Bestwerte bleiben unverändert in ihrer Klasse erhalten; Fortschritt ist tempoübergreifend.

HUD, Bestwertzeit und Rückspulvorrat nennen Höhlenzeit, nicht Stoppuhrzeit.
100 verfügbare Ticks reichen bei jeder Stufe mindestens zehn reale Sekunden zurück
(bei gleichbleibendem Normal 13, bei Ruhig 16). Ein Tempowechsel rechnet keine Historie um.
Replays enthalten bewusst kein Tempo: Sie belegen Lösungen, aber keine Echtzeit-Reaktion
und sind wie lokale Bestwerte kein kryptografischer Manipulationsschutz.
