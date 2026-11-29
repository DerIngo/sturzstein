# Natives Levelpack-Format, Version 1

Vertrag aus S01, Implementierung ab S02. JSON in UTF-8, keine ausführbaren Inhalte.
Alle Angaben sind erforderlich, außer dem Objekt `parameters` und dessen einzelnen Feldern.

## Struktur

Pack: `formatVersion: 1`, `id`, `title`, `author`, `revision`, `source`, `license`, `levels`.
`levels` ist eine geordnete Liste von 1 bis 100 Leveln.

Level: `id`, `revision`, `ruleVersion: 1`, `name`, `description`, `difficulty` (1–5),
`width`, `height`, `timeLimit` (Höhlensekunden à zehn Ticks), `quota`, `seed`, `map` und optional `parameters`.
In der Kampagne beginnt die Beschreibung mit einem Lernziel und begründet das Zeitbudget.
Eigene Level liegen vollständig in Packdaten; zum Hinzufügen und Bündeln ist keine Änderung am Spielcode nötig.
`map` enthält genau `height` gleich lange Zeichenketten mit je `width` Zeichen.
Genau ein Start und genau ein Ausgang sind erforderlich; der gesamte äußere Rand besteht aus Stahl.

IDs sind 1–64 ASCII-Zeichen aus Kleinbuchstaben, Ziffern und Bindestrich, beginnen mit Buchstabe/Ziffer.
Pack-IDs sind sammlungsweit, Level-IDs innerhalb eines Packs eindeutig.
Revisionen sind positive ganze Zahlen. Texte sind nicht leere Zeichenketten bis 500 Zeichen;
Titel/Name/Autor höchstens 100 Zeichen. Herkunft und Lizenz werden als Text, nicht als HTML behandelt.
`source` und `license` dokumentieren Herkunft bzw. Rechtehinweis; sie erteilen nicht automatisch Nutzungsrechte.
Unbekannte Felder werden abgewiesen, damit Schreibfehler nicht still andere Regeln ergeben.

## Symbole

| Zeichen | Element |
|---|---|
| Leerzeichen | Freier Raum |
| `.` | Erde |
| `#` | Unzerstörbarer Stahl |
| `+` | Zerstörbare Mauer |
| `@` | Spielerstart |
| `O` | Ruhender Fels |
| `*` | Ruhender Edelstein |
| `X` | Ausgang |
| `u`, `r`, `d`, `l` | Glutkäfer nach oben, rechts, unten, links |
| `U`, `R`, `D`, `L` | Kristallfalter nach oben, rechts, unten, links |
| `A` | Amöbe |
| `M` | Umwandlungswand |

Startzustände wie Explosion oder fallender Fels werden nicht im Kartenformat angeboten.
Sie entstehen durch die Simulation. Seit S09 werden alle acht Gegnersymbole einschließlich
Startorientierung unterstützt. Seit S10 teilen alle `A` eine Wachstumsfront und alle `M`
die Aktivierungszeit ihres Levels. Eine Umwandlungswand beginnt bereit für den ersten fallenden Treffer.

## Grenzen und Parameter

| Wert | Grenze/Standard |
|---|---|
| Datei | höchstens 1 MiB UTF-8 vor JSON-Parsing |
| Breite/Höhe | jeweils 5–128 Zellen |
| Gesamte Kartenflächen je Pack | höchstens 65.536 Zellen |
| Zeitlimit | 10–3.600 ganze Höhlensekunden |
| Edelsteinquote | 0–65.536, unabhängig von der Anzahl zu Beginn |
| Seed | ganze Zahl 0–4.294.967.295 |
| Revision | ganze Zahl 1–2.147.483.647 |
| `amoebaGrowthTicks` | 1–600, Standard 10 (eine Höhlensekunde) |
| `amoebaMaxCells` | 1–16.384, Standard 200 |
| `magicWallTicks` | 1–36.000, Standard 200 (20 Höhlensekunden) |

Grenzen halten Parsing, Rasterarbeit und Snapshots überschaubar. Gesamtzellengrenze und Dateilimit
verhindern, dass 100 maximale Höhlen ungebremst Speicher belegen. Die Zusatzpacksammlung ist seit S11 auf 20 Packs, 131.072 Zellen und 2 MiB
normalisierte UTF-8-Daten begrenzt, damit Platz für das Spielprofil bleibt.
Parameter werden normalisiert; explizite ungültige Werte werden niemals durch Standardwerte ersetzt.
Das Echtzeit-Spieltempo ändert weder diese Tickzahlen noch das Packformat.

## Identität und Kompatibilität

Formatversion bezeichnet die Datenstruktur, Regelversion die Simulationssemantik.
Pack-Revision bezeichnet eine Änderung der Sammlung; Fortschritt hängt nicht von der Listenposition ab.
Spielstände, Bestwerte und Replays sind an Pack-ID, Level-ID, Levelrevision und Regelversion gebunden.
**Spielrelevant** sind Karte, Maße, Zeitlimit, Quote, Seed, normalisierte Parameter und Regelversion.
Jede Änderung daran erfordert eine höhere Levelrevision und bleibt inkompatibel mit alten Daten.
Name, Beschreibung, Schwierigkeit und Packmetadaten ändern die Spielregeln dagegen nicht:
Für reine Metadatenpflege bleibt die Levelrevision gleich. Jede Packänderung einschließlich
Metadaten, Umsortieren oder Ergänzen verlangt weiterhin eine höhere Packrevision.
Beim bestätigten Ersetzen eines Zusatzpacks erhalten unveränderte Spielinhalte mit gleicher
Levelrevision ihre Partien und Profildaten. Spielinhaltänderungen ohne höhere Revision
und sinkende Pack-/Levelrevisionen werden abgewiesen.

`js/level-content.js` verwendet kanonisches JSON mit rekursiv sortierten Objektschlüsseln;
Arrayreihenfolge (insbesondere Rasterzeilen) bleibt bedeutsam. Fehlende und ausdrücklich
angegebene Standardparameter sind gleichwertig. Der synchrone FNV-1a-64-Fingerabdruck über
UTF-8 ist in [Entscheidung 0004](decisions/0004-spielinhalt-und-revisionshistorie.md) definiert.
Die versionierte Datei `js/level-history.js` enthält je Pack-ID, Level-ID und Revision
Fingerabdruck **und vollständiges kanonisches Inhaltsabbild**.
`npm run check` prüft alle mitgelieferten Level dagegen und erkennt Änderungen ohne Revisionserhöhung.

Bewusstes Aktualisieren beim Mitliefern:

1. Bei Spielinhaltänderungen Levelrevision erhöhen, nie senken; Packrevision bei jeder Packänderung erhöhen.
2. `node tools/level-history.cjs --update` ergänzt neue Level/Revisionen. Bestehende
   Einträge werden nicht überschrieben; ein Fehler verlangt die korrekte Revision, kein Löschen alter Einträge.
3. `npm run bundle` erzeugt das Datenbundle; danach Tests, Check und Lösungsreplays prüfen.
4. Quelldaten, ergänzte Historie, Bundle und passende Replays gemeinsam einchecken.

Nur exakt belegte, spielinhaltlich gleiche ältere Revisionen werden zusätzlich anerkannt:
Die Historie muss beide Revisionen enthalten, beide Inhaltsabbilder und das aktuelle Level
müssen vollständig gleich sein. Verglichen wird nicht allein der kollisionsfähige Hash.
Für die damaligen ersten drei Kampagnenhöhlen ist so Revision 1 aus Git-Stand `b287998`
gleichwertig mit der allein wegen Texten erhöhten Revision 2. Die S15-Nacharbeit erhöht
die fünf behaltenen Einführungen wegen geänderter Zeitlimits/Karten/Quoten auf Revision 3;
diese ist ausdrücklich nicht mit 1/2 gleichwertig. Packrevision 5 enthält außerdem 16 neue IDs.
Die Nachkalibrierung der Zeitlimits und Verdichtung erhöht die Packrevision auf **6**,
die fünf behaltenen Einführungen auf **4** und die 16 neuen Höhlen auf **2**.
Alle 21 Lösungen sind neu aufgezeichnet; die Historie enthält nun **65** Inhaltsbelege.
Die bisherigen Inhaltsbelege bleiben unverändert in der Historie. Tests der damaligen
Äquivalenz verwenden das historische Pack, nicht die spielinhaltlich veränderte aktuelle Kampagne.
Keine Revisionssenkung, keine Umbenennung alter gespeicherter Identitäten und kein
selbst behauptbares Kompatibilitätsfeld in importierten Packs.
Kein Laden einer inkompatiblen Partie durch stilles Zurücksetzen einzelner Felder.
Ein gültiger historischer Zustand einer ersetzten integrierten Höhle wird nicht geladen,
sondern nach der bestehenden Struktur-/Invariantenprüfung gegen seinen historischen
Inhalt (ohne erneutes Durchspielen des Replays) mit sichtbarer Meldung
ausgesondert. Das übrige Profil bleibt nutzbar; beim Lesen bleibt der alte Speichertext
unverändert. Unbekannte oder beschädigte Partien behalten den Schreibschutz.
Freigabeplätze entfernter erreichter IDs bleiben für neue Höhlen verfügbar; neue IDs
gelten dadurch nicht als gelöst. Details: [Kampagnenfortschritt](campaign.md#fortschritt-und-revisionen).

Speicherformat und Replayformat erhalten bei ihrer Implementierung eigene Versionsnummern.
Ihr Kernvertrag ist bereits fest: kompletter Zustand bzw. Anfangsidentität/Seed und diskrete Tick-Aktionen.
Unbekannte Versionen erfordern eine ausdrückliche Fehlermeldung, nicht eine bestmögliche Interpretation.

## Fremdformate

Die C-Implementierung verwendet Kopfzeilen und Zeichenraster. Größe, Zeit und Quote lassen sich
prinzipiell zuordnen, ihre Wasser-/Verfolgermechaniken und ihr dynamisch entstehender Ausgang aber nicht.
Ein späterer Konverter muss diese Abweichungen melden, nicht still Ersatzobjekte einsetzen.
BDCFF enthält auch Parameter, Varianten und Konstruktionsanweisungen; ein Rasterleser wäre keine
vollständige BDCFF-Unterstützung. Nur native Packs sind Pflichtumfang.
Links und Hinweise zu Nutzungsrechten stehen im Rechercheabschnitt von `PROMPT.md`.
