# Kampagne „Die erste Tiefe“

**Stand nach dem Review vom 29. November 2026:** Die vorhandenen 20 Höhlen sind lösbar,
erfüllen aber noch nicht die unten festgelegten Qualitätsregeln. Insbesondere sind Höhlen
6–19 reine kleine Labyrinthe; eine ansteigende spielerische Schwierigkeit ist nicht belegt.
Die Neugestaltung gehört zu #15, nicht zur Werkzeugaufgabe #20. Die ersten fünf Höhlen
enthalten Beispiele für Schwerkraft, Gegner, Explosionen, Amöbe und Umwandlungswand.
Die letzte Höhle verbindet einen sicheren Weg zum Ausgang mit der Umwandlungswand:
Ein fallender Fels erzeugt den Edelstein, der unterwegs einzusammeln ist.
Die Schwierigkeitszahl steigt monoton; die Levelbeschreibungen nennen das jeweilige Lernziel
und erläutern das bisher viel zu großzügige Zeitbudget. Die 90/120 Höhlensekunden bleiben je zehn Ticks lang.
Schnell/Normal/Ruhig geben dafür 100/130/160 ms Echtzeit pro Tick; die folgenden
Zeit- und Restzeitangaben sind Höhlenzeit, unabhängig von der Tempoeinstellung.

## Automatische Kampagnenprüfung (S20)

```sh
npm run campaign
npm run campaign -- --strict
node tools/campaign.cjs levels/einstieg.json --json
node tools/campaign.cjs PFAD/ZUM/PACK.json --strict
```

`tools/campaign.cjs` exportiert die DOM-unabhängige Funktion
`analyzePack(pack, loadReplay, { timeExceptions })`. Sie verändert weder Pack noch Replays.
Der Loader liefert je Level das Replay als JSON-Text oder Objekt. Die CLI lädt
`replays/<packId>/<levelId>.json` relativ zum Repository; auch eigene Packs verwenden diese
Zuordnung. Ohne Packargument wird `levels/einstieg.json` geprüft. Es erfolgt kein Netzwerkzugriff.

Der deutsche Markdownbericht enthält je Höhle Maße, Startzellzahlen für Felsen, Edelsteine,
Glutkäfer, Kristallfalter, Amöbe, Umwandlungswand und Erde, Lösungsticks, Zeitnutzung,
Größenvergleich sowie Ereigniszahlen. `--json` liefert dieselben Messwerte einschließlich
Mechanikfamilien, Restzeit und maschinenlesbaren Regelkennungen. Ein fehlendes, beschädigtes,
inkompatibles, erfolgloses oder überlanges Replay ist ein Regelverstoß; unbekannte Messwerte
bleiben `null`, nicht null Ticks. Ohne vollständige Lösungen werden keine Dauertrends behauptet.

Ohne `--strict` sind Regelverstöße ein Bericht mit Exitcode 0, mit `--strict` Exitcode 1.
Aufruf-, Packformat- und Lesefehler der Packdatei scheitern in beiden Modi.
**`npm run check` bleibt während der Neugestaltung unverändert. Spätestens #15 muss in
`package.json` an dessen bestehende Befehlskette `&& node tools/campaign.cjs --strict`
anhängen und alle Regeln erfüllen.** Nur die Auswertung ohne strikten Schalter einzubinden
erfüllt diese Verpflichtung nicht. Der Schalter und seine Exitcodes werden bereits getestet.

### Standardansicht und Ereignismessung

`STANDARD_VIEW` in `tools/campaign-rules.cjs` ist **20×12 Kacheln**. Grundlage ist das
Skalierungsziel in `Renderer.draw`: `min(20, state.width)` und `min(12, state.height)`.
Bei einer Referenzfläche von 640×384 Geräte-Pixeln sind das exakt 20×12 Kacheln à 32 Pixel.
„Größer“ bedeutet Breite **oder** Höhe über diesem Wert, nicht bloß mehr Fläche.
Die Standardansicht ist ein vergleichbarer Designmaßstab, keine feste Browserfenstergröße.
Tatsächliche Ausschnitte hängen von Canvas, Pixeldichte und ganzzahliger Skalierung ab.
Die in `docs/verification.md` genannte 25×14-Ansicht ist kein fester Renderer-Vertrag:
1080×576 Pixel bei DPR 1 ergeben nach der aktuellen Skalierungsformel sogar 22,5×12
Kacheln. Deshalb wird diese historische Größenangabe hier nicht ungeprüft als Norm übernommen.
#21 muss eine geänderte Referenz ggf. mit dieser Konstante und Dokumentation abstimmen.

`Simulation.step(state, input, onEvent)` und `Replay.play(pack, replay, { onEvent })`
bieten einen optionalen, synchronen Beobachter für rein additive Ereignisdaten `{ type, count }`.
Der Beobachter erhält keinen Zustand und darf keinen äußeren Simulationszustand verändern.
Zustands-, Speicher-, Regel- und Replayformate bleiben gleich; Spiel und Rückspulen nutzen
keinen Beobachter. Das vermeidet unzuverlässige Rückschlüsse aus Tick-Endzuständen:
Amöbenwachstum und anschließende Umwandlung können im selben Tick auftreten.

| Ereignis | Zählung |
|---|---|
| `rockFall`, `gemFall` | Je bewegtem Objekt und Tick; einschließlich diagonalem Abrollen und tödlichem Fall, nicht bloß ruhendem `falling`-Flag |
| `push` | Erfolgreicher Schub, nicht dessen erster Lade-/Haltetick |
| `explosion` | Explodiertes Gegnerzentrum, nicht die Zahl der 3×3-Explosionszellen oder deren Alterung |
| `enemyDestroyed` | Tatsächlich zerstörte Gegner, einschließlich Ketten, je ID einmal |
| `amoebaGrowth` | Neu gewachsene Zellen, auch bei sofortiger anschließender Umwandlung |
| `amoebaToGems`, `amoebaToRocks` | Zahl der umgewandelten Amöbenzellen, nicht bloß ein Gruppenereignis |
| `magicWallConversion` | Erfolgreiche Objektausgabe; blockierte Ausgabe und abgelaufene Wand zählen nicht |

### Verbindliche Regeln und Begründung

Die zentrale Konfiguration steht in `tools/campaign-rules.cjs`; alle folgenden Regeln
werden schon jetzt ausgewertet, nur ihr verpflichtender Einsatz in `check` wartet auf #15.

| Regel | Schwelle und Begründung |
|---|---|
| Umfang und Lösbarkeit | Mindestens 20 Level, jedes mit validiertem Sieg-Replay über dieselbe Simulation; bloße Dateien oder Edelsteinzählung reichen nicht |
| Schwierigkeit | Die Zahl 1–5 darf in Packreihenfolge nicht sinken; Gleichstand erlaubt Lernplateaus |
| Einführung | Jede der sieben Einführungen Felsen, Schieben, Glutkäfer, Kristallfalter, Explosion, Amöbe, Wand muss vorkommen. Pro Höhle höchstens eine bisher unbekannte Mechanik; bekannte unterstützende Mechaniken dürfen vorkommen. Damit werden z. B. erst Felsen und dann Schieben mit Felsen eingeführt, nicht zwei neue Konzepte gleichzeitig |
| Zweite Hälfte | Ab Index `floor(Levelzahl / 2)` mindestens zwei Mechanikfamilien je Höhle. Felsen, Schieben, Gegner, Explosion, Amöbe und Wand zählen; beide Gegnerarten zusammen nur einmal. Erde und Edelsteine zählen nicht |
| Felsen | In mindestens `ceil(0,8 × Levelzahl)` Startkarten: Schwerkraft bleibt der Kern des Spiels, statt nach der Einführung zu verschwinden |
| Amöbe / Wand | Je mindestens drei Startkarten: Einführung plus wiederholte Anwendung statt einmaliger Demonstration |
| Kameragrößen | Mindestens fünf Karten größer als 20×12, davon mindestens eine mit Breite ≥64 **und** Höhe ≥32: Orientierung und Rückwege sollen einen substanziellen Kampagnenanteil bilden |
| Dauertrend | Zweite Hälfte im Mittel mindestens 1,5-mal so viele Lösungsticks wie erste Hälfte; 50 % Unterschied statt zufälliger Schwankung, ohne jedes Einzelpaar monoton erzwingen zu müssen |
| Schlusslevel | Unter den längsten `ceil(Levelzahl × 0,25)` Lösungen, Gleichstände zugelassen; ein kurzer Abschluss darf den Dauertrend nicht unterlaufen |
| Zeitbudget | Lösung nutzt einschließlich der Grenzen 25–70 % des Limits. Mehr als viermal so lange Budgets erfordern eine Ausnahmebegründung; mindestens 30 % und zusätzlich mindestens 10 Höhlensekunden Reserve bleiben immer Pflicht |

Für Einführungen und Kombinationen wird Karteninhalt mit Replaynachweis verbunden:
Felsen zählen bei Startvorkommen oder nachgewiesenem Felsfall/Amöben-Felsergebnis;
Gegnerarten, Amöbe und Wand bei Startvorkommen; Schieben und Explosion nur bei einem
tatsächlichen entsprechenden Ereignis im gültigen Lösungsreplay. Die Verbreitungsregeln
für Felsen/Amöbe/Wand beziehen sich dagegen ausdrücklich auf Startkarten.
Einführungen werden nach einer fehlerhaften gemeinsamen Einführung zur weiteren Diagnose
als gesehen geführt; der ursprüngliche Verstoß bleibt bestehen.

Das ist eine maschinelle Näherung an Lernreihenfolge, kein Nachweis verständlicher Lehre:
Dekorative Objekte, unnötiges Warten im Replay, blinde Fallen, Reflexdruck und nur scheinbar
begründete Zeitbudgets brauchen weiterhin menschliche Prüfung. Replays messen eine Route,
nicht optimale Lösungen oder Echtzeitgeschicklichkeit. Die Schwellen dürfen nicht durch
Warteticks oder bedeutungslose Mechanikdekoration „erfüllt“ werden.

### Begründete Zeitausnahmen

Das native Levelformat und die S19-Inhaltsfingerabdrücke bleiben unverändert. Statt neuer
Packfelder enthält `TIME_EXCEPTIONS` in `tools/campaign-rules.cjs` eine derzeit **leere**
Ausnahmeliste. Eine kurze, gefahrlose Einführung mit zusätzlicher Lesezeit könnte z. B.
einen Eintrag dieser Form rechtfertigen (Beispiel, keine Freigabe):

```js
{ packId: "mein-pack", levelId: "einfuehrung", revision: 1,
  reason: "Zusätzliche Lesezeit für die erstmalige Steuerungserklärung.", minUsage: 0.1 }
```

Pack-ID, Level-ID und aktuelle Levelrevision müssen passen; doppelte, veraltete oder
unbegründete Einträge scheitern. `minUsage` muss endlich und ≥0 sowie <0,25 sein.
Die Ausnahme senkt nur die Mindestnutzung; sie lockert niemals die 70-%-Obergrenze oder
die 10-Sekunden-Reserve. Der Bericht nennt jede angewandte Begründung und Schwelle.
Änderungen an Zeitlimits sind weiterhin spielrelevant und brauchen eine höhere Levelrevision;
eine Ausnahme gilt dann bewusst nicht automatisch weiter. Textpflege allein verlangt
weiterhin keine höhere Levelrevision. Neue Ausnahmen sind jeweils im Issue und Review
inhaltlich zu begründen, nicht als pauschale Reparatur der aktuellen Kampagne einzutragen.

## Vorhandene Lösungen vor der Neugestaltung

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
