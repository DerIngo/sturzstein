# Kampagne „Die erste Tiefe“

Stand: Nacharbeit zu #15 vom 29. November 2026, Packrevision **5**.
21 eigene, handgesetzte Höhlen; keine übernommenen oder nachgezeichneten Fremdlevel.
Die fünf bisherigen Mechanikeinführungen bleiben über ihre IDs erhalten, bekommen wegen
geänderter Spielinhalte Revision **3**. Drei neue Grundlagenhöhlen rücken davor:
Felsfall → Abrollen → Schieben → Glutkäfer ohne Explosion → kontrollierte Explosion →
Kristallfalter/Kette → Amöbe → Umwandlungswand. Die alten 15 Labyrinth-/Schlusslevel
samt aktuellen Lösungsdateien sind durch 16 neue IDs ersetzt, nicht umetikettiert.
Die zusätzliche Abrollnische trennt auch Felsfall, Abrollen und Schieben in eigene Höhlen.
Ihre historischen Inhaltsbelege bleiben unverändert erhalten.

## Aufbau und Spielziele

Höhlen 1–8 lehren jeweils ein neues Konzept in überschaubaren Situationen.
Höhlen 9–11 üben Gegenrichtungen, Übergröße und die Vorbereitung eines Wandtimers.
Höhlen 12–16 verbinden Sammelentscheidungen mit Patrouillen, Erntehöhen und Felsverschlüssen.
Höhlen 17–21 sind Expeditionen mit mehreren Arbeitsplätzen, Rückwegen und Ressourcenplanung.
Die Schwierigkeitszahlen sind eine Designhypothese, keine menschlich bestätigte Bewertung.
Nicht jede folgende Höhle muss länger oder hektischer sein.

Alle Zeitangaben sind **Höhlensekunden à zehn Ticks**, nicht reale Sekunden bei jedem Tempo.
Schnell/Normal/Ruhig benötigen 100/130/160 ms je Tick; die Regeln und Lösungen bleiben gleich.
Die Replays sind nachvollziehbare Sammelrouten, keine Optimalitätsbeweise. Gewartet wird
auf Wachstum, Steinschlag, Explosion oder ein sichtbares Patrouillenfenster, nicht zum
künstlichen Verlängern der Zeitnutzung. Unterwegs bleiben bewusst zusätzliche Edelsteine
und alternative Erntewege verfügbar.

### Höhlen und Messwerte

Mechaniken: **F** Felsfall/Stützen, **R** Abrollen, **S** Schieben, **G** Glutkäfer,
**K** Kristallfalter, **E** Explosion/Kette, **A→E/F** Amöbe zu Edelsteinen/Felsen,
**W** Umwandlungswand. Graben/Sammeln sind überall vorhanden.
„Verfügbar“ zählt die auf der nachgewiesenen Route gesammelten **plus am Sieg noch
liegenden** Edelsteine, einschließlich erzeugter, aber ohne bereits in Felsen
umgewandelte Steine. Es ist eine belegte Vorratszahl, kein theoretisches Maximum
weiterer möglicher Sprengungen. Die Quote liegt in jeder Höhle darunter.

| Stabile ID (Packreihenfolge) | Höhle und Lernziel | Mechaniken | Größe | Quote/verfügbar | Zeitbudget und Begründung | Lösungsticks / Nutzung | Schwierigkeit |
|---|---|---|---|---|---|---|---|
| `erste-schritte` | **Ein Funkeln im Dunkeln:** Stütze entfernen, seitlich weggehen, anschließend sammeln | F | 20×12 | 3/4 | 16 s: kurzer Fallversuch und Sammelrunde, 11 s Reserve | 50 / 31,3 % | 1 |
| `abrollnische` | **Die Abrollnische:** erst Seitenfeld und Diagonale öffnen, den Fangplatz beobachten und von der Seite sammeln | F, R | 18×12 | 2/3 | 16 s: zwei Stützen, Fallwartezeit und untere Sammelrunde | 40 / 25,0 % | 1 |
| `rollsteg` | **Der rollende Steg:** zwei Halte-Ticks; bekannte Abrollsteine können den oberen Weg sperren | F, R, S | 20×12 | 3/4 | 18 s: Schub, Landestelle umgehen und untere Alternativroute | 69 / 38,3 % | 1 |
| `kaeferbogen` | **Am Käferbogen:** linke Wandfolge lesen, Erdsaum nicht unnötig öffnen | F, G | 20×12 | 3/4 | 20 s: Beobachtung und Außenrunde um die Patrouille | 59 / 29,5 % | 2 |
| `glutkaefer-tor` | **Das Glutkäfer-Tor:** Fels seitlich auslösen, Abstand zur 3×3-Zone halten | F, G, E | 15×9 | 3/4 | 15 s: Auslösung, Abklingen, linke Ernte und Durchbruch; 10,2 s Reserve | 48 / 32,0 % | 2 |
| `kristallkette` | **Die Kristallkette:** rechte Wandfolge, Kettenergebnis ernten und links zurückkehren | F, K, E | 15×9 | 3/14 | 14 s: Zündfenster, freie Sammelspur und Rückweg | 35 / 25,0 % | 2 |
| `gruene-kammer` | **Die grüne Kammer:** Zugang mit der Figur schließen statt Wachstum hinterherzulaufen | A→E | 16×9 | 3/7 | 25 s: sechs notwendige Wachstumsphasen, Ernte und Außengang | 79 / 31,6 % | 2 |
| `drei-schaechte` | **Die drei Schächte:** beide Wandlungsrichtungen, gemeinsame Laufzeit und blockierter Auslass | F, W | 18×9 | 1/2 | 14 s: obere Auslöser, Abstieg und Wahl zwischen Natur-/Wandstein | 35 / 25,0 % | 2 |
| `doppelschub` | **Die versetzten Pfropfen:** zwei Fallgruben, entgegengesetzte Schubrichtungen | F, S | 24×14 | 4/6 | 25 s: beide Etagen und Rückweg unter geräumten Stützen | 83 / 33,2 % | 2 |
| `felsgarten` | **Der versteinerte Garten:** Übergröße vor Einschließung, Ernte am offenen Beckenfuß | F, S, A→F | 24×14 | 4/7 | 24 s: Schub vor dem Becken, sechs wählbare Fundstellen | 66 / 27,5 % | 3 |
| `kurze-schicht` | **Die kurze Schicht:** Vorbereitung vor dem ersten Treffer, zwei Schachtauslöser | F, S, W | 24×14 | 2/3 | 23 s: Auslösefolge und Untergeschoss; Wand läuft nur 24 Ticks | 81 / 35,2 % | 3 |
| `funkenfenster` | **Die Funkenfenster:** Schub, Innenfenster der Patrouille oder sicherer Erdsaum | F, S, G | 30×16 | 5/7 | 26 s: Anmarsch, kurzes Patrouillenfenster, fünf von sieben Fundstellen | 72 / 27,7 % | 3 |
| `zweite-ernte` | **Die zweite Ernte:** Edelsteinverschluss erst nach Umwandlung öffnen, zwei Höhen abernten | F, S, A→E | 32×18 | 13/20 | 38 s: Außenrunde während des Wachstums, Innenraum und Rückwegverschluss | 112 / 29,5 % | 3 |
| `wechselkurs` | **Der Wechselkurs:** drei Schachtplätze in derselben Laufzeit bedienen oder Naturstein wählen | F, S, W | 28×18 | 3/4 | 32 s: drei Auslöser und untere Ernte; gemeinsamer Timer 32 Ticks | 101 / 31,6 % | 4 |
| `glutfurt` | **Die Glutfurt:** Erdsaum und Gegenlauf, Abstand in der breiten Lichtung halten | F, S, G | 30×20 | 6/8 | 38 s: wechselnde Sammelseiten, Patrouillenkreuzung und unterer Verschluss | 97 / 25,5 % | 4 |
| `kippkammer` | **Die drei Kippböden:** rechts–links–rechts schieben; Stützen über den Seitenfunden erhalten | F, S | 26×20 | 6/9 | 34 s: drei Fallhöhen und beide Verbindungsschächte | 88 / 25,9 % | 4 |
| `zeitader` | **Die Zeitader:** Wand zuerst speisen, später den versteinerten Garten von unten lesen | F, S, A→F, W | 40×24 | 5/8 | 50 s: weit getrennter Wand-/Gartenbereich, Wandfenster 22 Ticks | 165 / 33,0 % | 4 |
| `zwillingsbruch` | **Der Zwillingsbruch:** zwei kontrollierte Kristallketten statt einer einzigen reichen Beute | F, K, E | 44×26 | 16/28 | 38 s: beide Zündfenster, je zwei Erntehöhen und Ortswechsel | 106 / 27,9 % | 5 |
| `dreiklang` | **Der Dreiklang:** Wandernte, südöstlicher Amöbenverschluss und Patrouillenabkürzung | F, S, G, A→E, W | 48×28 | 22/28 | 75 s: drei Arbeitsgebiete, wählbare Rückroute; Wandfenster 26 Ticks | 235 / 31,3 % | 5 |
| `gegenlicht` | **Das Gegenlicht:** Kristallbruch vor der Reise, Wandtimer erst im Osten aktivieren | F, S, G, K, E, W | 56×30 | 11/20 | 60 s: zwei Werkstätten und unterer Rückweg; Wandfenster 22 Ticks | 166 / 27,7 % | 5 |
| `tiefenakkord` | **Der Tiefenakkord:** Ressourcen und sichere Rückwege über vier Flügel planen | F, S, G, K, E, A→E, W | 64×32 | 38/50 | 110 s: alle drei Erzeugungsmechaniken, lange Querverbindungen; Wandfenster 24 Ticks | 303 / 27,5 % | 5 |

Gesamt: **2.090 Ticks / 209,0 Höhlensekunden** für die gespeicherten Lösungen.
Erste/zweite Hälfte durchschnittlich **56,4 / 138,7 Ticks**, Faktor **2,46**.
Das Finale ist mit 303 Ticks die längste Lösung; das längste Viertel beginnt bei 106.
Zeitnutzung **25,0–38,3 %**, kleinste Restzeit **10,2 s**.
**20** Startkarten mit Felsen, **6** mit Amöbe, **7** mit Wand, **13** über 20×12,
darunter das Finale mit 64×32. Keine Zeitausnahme verwendet.

## Fairness und Grenzen der Nachweise

- Alle 21 Startzustände überleben **30 neutrale Simulationsticks** (drei Höhlensekunden).
  Gefährliche Fallstützen und Durchgänge werden erst durch bewusste Eingaben geöffnet.
- Größere Karten verteilen Ziele über mehrere Bildausschnitte. Fallauslöser und
  lokale Schutzposition stehen nahe beieinander; kein nötiger Fernschalter trifft die Figur.
  Erdsaum und offene Flächen erlauben Umwege statt einer einzigen pixelgenauen Flucht.
- Die kleine Amöbeneinführung wird mit dem Körper versiegelt; spätere Ernten liegen
  in stahlbegrenzten Kammern mit einem Edelstein als Verschluss. **Nicht vorzeitig öffnen.**
  Die gefüllte Kammer und die notwendige Wachstumszahl hängen nicht von einer günstigen
  LCG-Auswahl ab. Die beiden Übergrößenbecken haben breite Zugänge, zusätzliche Funde
  und eine Quote, die nicht einen einzigen zufälligen Wachstumsplatz verlangt.
- Fallobjekte bleiben gefährlich; Aktion und Abstand, das Abwarten der Explosion sowie
  Patrouillentiming gehören zur Aufgabe. Rückspulen erleichtert Korrekturen, ersetzt
  aber keine faire Erstbegegnung.
- Neun PNG-Ansichten von sieben echten Höhlen wurden lokal per `file://` erzeugt und
  angesehen: `erste-schritte`, `abrollnische`, `rollsteg`, `kristallkette`, `gruene-kammer`, `zeitader`
  und `tiefenakkord`, die großen jeweils am Anfang und unterwegs. Figur, Stützen,
  Explosionsabstand und eingeschlossene Masse waren klar unterscheidbar; die großen
  Ausschnitte zeigten das Folgen der Kamera. Die lokalen Bilddateien wurden entfernt.

**Offen bleibt der gesammelte menschliche Spieltest** zu Verständlichkeit, realem
Schwierigkeitsanstieg, Patrouillen-/Wanddruck und Tempo. Automatische Siege, diese
Bildprüfung und Schwellenwerte sind ausdrücklich keine Abnahme des Spielgefühls.

## Fortschritt und Revisionen

Fortschritt bleibt ID-basiert, nicht positions- oder revisionsbasiert. Bereits gelöste
der fünf behaltenen IDs bleiben gelöst; neue IDs erhalten keine erfundenen Siege.
Jede früher freigeschaltete, inzwischen entfernte ID gibt zusätzlich einen Freigabeplatz
für die neue Reihenfolge. Bestehende Freigaben werden nie zurückgenommen. Ein Profil
mit allen 20 alten Siegen kann alle neuen Höhlen anwählen; frische Profile starten
weiterhin mit den ersten drei ungelösten Höhlen. Zusatzpacks bleiben vollständig offen.

Alte Bestwerte bleiben im Profil, gelten aber nicht für geänderte Inhalte. Alte
Revision-1-/Revision-2-Replays passen nicht zur jetzigen Revision 3, auch nicht allein
wegen gleicher ID. Die S19-Historie belegt weiterhin ihre damalige Gleichwertigkeit
untereinander; Tests prüfen diese ausdrücklich gegen das historische Pack.

Eine gültige Partie einer nachweislich ersetzten/entfernten integrierten Höhle wird
nicht in einen neuen Zustand umgedeutet. Der Speicher prüft sie vollständig gegen
ihren vertrauenswürdigen historischen Inhalt mit derselben Struktur-/Invariantenprüfung
wie beim regulären Laden, ohne das Replay erneut durchzuspielen. Er meldet sichtbar, dass
sie nicht fortgesetzt werden kann. Fortschritt, Einstellungen und Bestwerte bleiben
nutzbar; das alte Dokument wird beim Lesen nicht überschrieben. Erst ein reguläres
Speichern schreibt das Profil ohne diese Partie. Unbekannte Revisionen, beschädigte
Zustände und inkompatible Zusatzpacks behalten den bisherigen Schreibschutz.
Siehe [Levelformat](level-format.md#identität-und-kompatibilität).

## Automatische Kampagnenprüfung (S20)

```sh
npm run check                 # Syntax, Historie, Bundle UND strikte Kampagnenprüfung
npm run campaign              # deutscher Markdownbericht
npm run campaign -- --strict  # Verstöße ergeben Exitcode 1
node tools/campaign.cjs levels/einstieg.json --json
node tools/campaign.cjs PFAD/ZUM/PACK.json --strict
```

`analyzePack(pack, loadReplay, { timeExceptions })` in `tools/campaign.cjs` ist eine
reine DOM-unabhängige Analyse. Der Loader liefert Replaytext oder ein Objekt je Level.
Die CLI lädt `replays/<packId>/<levelId>.json`, ohne Netzwerk. Fehlende, beschädigte,
inkompatible, erfolglose oder überlange Replays sind Verstöße; unbekannte Metriken
bleiben `null`. Ohne vollständige Lösungen wird kein Dauertrend behauptet.
Ohne `--strict` hat ein lesbarer Bericht auch bei Verstößen Exitcode 0; Pack-/Aufruffehler
scheitern immer. `npm run check` verwendet ausdrücklich die strikte Variante.

Die **unveränderten** Schwellen stehen in `tools/campaign-rules.cjs`:

| Regel | Pflicht |
|---|---|
| Umfang/Lösbarkeit | ≥20 Höhlen, jede mit erfolgreichem Replay über dieselbe Simulation |
| Schwierigkeit | Zahlen 1–5 dürfen in Packreihenfolge nicht sinken |
| Einführung | Felsen, Schieben, beide Gegnerarten, Explosion, Amöbe und Wand kommen vor; höchstens eine bisher unbekannte Mechanik pro Höhle |
| Kombination | Ab der zweiten Hälfte ≥2 Familien je Höhle; beide Gegnerarten zählen gemeinsam als eine |
| Verbreitung | Felsen in ≥80 % der Startkarten, Amöbe und Wand jeweils in ≥3 |
| Kamera | ≥5 Karten größer als 20×12 (Breite **oder** Höhe); ≥1 mit Breite ≥64 **und** Höhe ≥32 |
| Dauertrend | Zweite Hälfte im Mittel ≥1,5-mal erste Hälfte |
| Finale | Lösung im längsten Viertel, Gleichstand erlaubt |
| Zeit | 25–70 % Nutzung einschließlich, immer zusätzlich ≥10 s Restzeit |

Die Standardansicht 20×12 folgt dem Renderer-Skalierungsziel, z. B. 640×384 Pixel
bei 32-Pixel-Kacheln. Sie ist kein fester Fenstervertrag. Bei 1080×576 Pixeln sind es
22,5×12 Kacheln à 48 Pixel; tatsächlicher Ausschnitt und Kamera hängen von DPR und Canvas ab.
Der Browserfall für das echte 64×32-Finale spielt die vollständige Kampagnenlösung,
prüft Bewegung in beiden Kameraachsen und Kartenrandgrenzen über `file://` und HTTP.
Die weiterbestehenden S21-Fälle prüfen zusätzlich Glättung, Rückspulen und Wiederherstellung.

### Ereignisse und Zeitausnahmen

Der optionale synchrone Beobachter `Simulation.step(state, input, onEvent)` bzw.
`Replay.play(pack, replay, { onEvent })` erhält additive `{ type, count }`-Ereignisse,
keinen Zustand. Er darf die Simulation nicht verändern; Zustand, RNG und Formate bleiben gleich.
Fels-/Edelsteinfall zählt Bewegungen einschließlich Abrollen und tödlichem Treffer;
Schieben erfolgreiche Schübe; Explosion und Gegnerzerstörung Zentren/IDs je einmal.
Amöbenwachstum zählt neue Zellen, die beiden Umwandlungen betroffene Zellen.
Wandumwandlung zählt nur erfolgreiche Ausgabe, nicht blockierte/abgelaufene Treffer.
Dadurch wird auch Wachstum mit anschließender Umwandlung im selben Tick korrekt erfasst.

Felsen zählen für die Einführung bei Startvorkommen oder nachgewiesenem Felsfall/
Amöben-Felsergebnis. Gegner, Amöbe und Wand zählen bei Startvorkommen; Schieben und
Explosion erfordern tatsächliche Replayereignisse. Verbreitung zählt nur Startkarten.
Das ist eine maschinelle Näherung, kein Beweis gegen dekorative oder umgehbare Mechaniken.

`TIME_EXCEPTIONS` bleibt **leer**. Ein begründeter Sonderfall müsste Pack-ID, Level-ID,
aktuelle Revision, `reason` und `minUsage` (≥0, <0,25) nennen. Doppelte/veraltete/unbegründete
Einträge scheitern; weder 70-%-Obergrenze noch Zehn-Sekunden-Reserve dürfen sinken.
Eine neue Ausnahme braucht eine konkrete Begründung im Issue, keine pauschale Reparatur.

## Entwicklungswerkzeug für Routen

```sh
node tools/route.cjs PACK.json LEVEL-ID WEGPUNKTE.json REPLAY.json
npm run replay
```

Die Wegpunktdatei enthält ein Array aus `[x, y]` (nullbasiert) und expliziten Eingaben,
z. B. `{"direction":"right","ticks":2,"grab":false}` oder
`{"direction":null,"ticks":1,"grab":false}`. BFS sucht durch aktuelle begehbare Felder,
meidet angrenzende Gegner und betritt den Ausgang nur als Ziel mit erfüllter Quote.
Vor jedem Wegschritt wird derselbe Simulationstick auf einer Kopie auf Sicherheit geprüft.
Schübe, Zündfenster, Graben und nötiges Warten müssen bewusst vorgegeben werden.
Keine automatische Rätsellösung, keine Zufallssuche und keine Veränderung der Simulation.
Erst nach einem vollständigen Sieg schreibt die CLI das Replay; der reguläre Replayprüfer
validiert anschließend dieselbe Datei unabhängig vom Routenwerkzeug.
