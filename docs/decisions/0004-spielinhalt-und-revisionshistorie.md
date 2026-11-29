# 0004: Spielinhalt statt Metadaten als Kompatibilitätsgrenze

Datum: 2026-11-29
Status: angenommen; gemeinsame Nutzerabnahme ausstehend

## Kontext

S15 erhöhte die Revision der ersten Höhlen allein wegen Beschreibungstexten.
Dadurch wurden unveränderte Lösungen, Bestwerte und Partien ausgeschlossen. Revisionen
zurückzusetzen würde inzwischen vorhandene Revision-2-Daten gefährden. Alte Profile und
Replays enthalten keinen Inhaltsfingerabdruck und dürfen nicht pauschal umetikettiert werden.

## Entscheidung

Spielrelevant sind ausschließlich Karte (einschließlich Zeilenfolge), Breite/Höhe,
Zeitlimit, Quote, Seed, normalisierte Mechanikparameter und Regelversion.
Name, Beschreibung, Schwierigkeit und Packmetadaten sind nicht spielrelevant.
Stabile Pack-/Level-IDs bleiben die Zuordnung; die Packrevision versioniert weiterhin
jede Änderung der Sammlung einschließlich Metadaten.

Die PROMPT-Anforderung „Eine geänderte Leveldefinition darf keine alten Bestwerte oder
Spielstände als kompatibel ausgeben“ bezieht sich damit auf die spielrelevante Definition:
Jede Änderung daran verlangt eine höhere Levelrevision und bleibt inkompatibel.
Reine Textpflege ändert keine Simulationsdefinition und benötigt keine neue Levelrevision.

`js/level-content.js` serialisiert die spielrelevanten Felder kanonisch (rekursiv nach
Schlüsseln sortiertes JSON; Arrayreihenfolge bleibt erhalten). Fehlende Parameter erhalten
die Standards aus dem gemeinsamen Validator. Der Fingerabdruck ist FNV-1a-64 über die
UTF-8-Bytes dieses JSON: Start `cbf29ce484222325`, je Byte XOR und Multiplikation mit
`100000001b3` modulo 2⁶⁴, Ausgabe als 16 kleine Hexziffern. Node und Browser verwenden
denselben synchronen Code ohne Bibliotheken oder Netz-/Crypto-API.

Die versionierte, ausschließlich ergänzte Datei `js/level-history.js` hält je
`(packId, levelId, revision)` Fingerabdruck **und vollständiges kanonisches Inhaltsabbild**.
`npm run check` verlangt einen passenden Eintrag für jedes mitgelieferte Level,
prüft historische Einträge und verbietet sinkende Revisionen. Das Aktualisierungswerkzeug
ergänzt neue Revisionen, überschreibt aber niemals bestehenden Spielinhalt.
Auch beim Versionsvergleich wird der vollständige Inhalt verglichen, nicht nur der Hash:
Eine Hashkollision erzeugt keine Kompatibilität.

Abweichende ältere Revisionen werden nur anerkannt, wenn **beide** Revisionen in dieser
vertrauenswürdigen Historie existieren, ihre Inhaltsabbilder exakt übereinstimmen und
auch die tatsächlich geladene Leveldefinition damit übereinstimmt. Die Revisionen 1
der Höhlen `erste-schritte`, `glutkaefer-tor` und `kristallkette` stammen nachweislich
aus `b287998:levels/einstieg.json`; ihr Spielinhalt entspricht Revision 2.
Die übrigen Einträge bilden den Stand bei Einführung dieser Prüfung ab.
Es gibt keine pauschale Gleichsetzung „1 = 2“, keine Revisionssenkung und kein neues
Packfeld `compatibleRevisions`: Importierte Daten dürfen ihre frühere Gleichwertigkeit
nicht selbst behaupten. Zusatzpacks erhalten keine automatische Anerkennung abweichender Revisionen.

## Konsequenzen

Metadatenersetzung importierter Packs erhält bei gleicher Levelrevision und identischem
Spielinhalt Fortschritt, Bestwerte und Partie; eine höhere Packrevision bleibt erforderlich.
Die bisherige strikte Ablehnung spielrelevanter Änderungen bei gleicher Revision bleibt.

Speicherformat 4, Replayformat 2 und Simulationszustandsversion 1 bleiben unverändert.
Gespeicherte Zustände und Recorder behalten ihre tatsächlich gespielte Revision;
auch Zustand und Replay müssen weiterhin dieselbe Revision nennen. Keine Zustandsfelder
werden verworfen oder nachträglich repariert. Seed-, Regel-, Raster- und sämtliche
weiteren Validierungen bleiben wirksam. Fortschritt bleibt wie bisher ID-basiert.
Bestwerte beider gleichwertiger Revisionen bleiben getrennt gespeichert; angezeigt
wird das beste Ergebnis innerhalb derselben Rückspul-/Tempoklasse.

Anleitung zur bewussten Ergänzung: [Levelformat](../level-format.md#identität-und-kompatibilität).
Mit `node tools/legacy-fixtures.cjs` lassen sich die drei historischen Profile und
Replays reproduzierbar erzeugen: Das Werkzeug lädt Validator, Simulation, Recorder
und Speicherklasse direkt aus Git-Stand `b287998`, speichert jeweils einen Sieg
und danach eine laufende Partie mit fünf Ticks in dessen echtem Speicherformat 1.
Tests laden diese unveränderten Daten mit dem heutigen Code, führen sie weiter
und weisen veränderte Karten sowie beschädigte Zustände weiterhin ab.
