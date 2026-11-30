# Gesammelter Nutzertest zu 1.1.0

Noch **nicht durchgeführt**. Erst nach tatsächlicher Prüfung abhaken.
Automatisierte Chromium-/Firefox-Tests ersetzen weder diesen Durchgang noch Edge,
einen echten Competition Pro, Hörtest oder menschliches Spielgefühl.

Datum: __________ · Betriebssystem: __________ · getesteter Commit: __________
Browser/Versionen: __________ · Controller: __________ · Audioausgabe: __________

Vorhandene Browserdaten nicht löschen. Alte Daten im bisherigen Browserprofil und
unter derselben Adresse prüfen; ein frisches Profil nur für den frischen Start verwenden.
Pages, lokaler Server und `file://` besitzen getrennte Speicherbereiche.

## Browsermatrix (#16)

Je Zeile Titelmenü, neue Höhle, einige Schritte, Pause/Fortsetzen und Levelauswahl prüfen.
**Erwartung:** ohne Installation/Build spielbar, keine fehlenden Grafiken, 21 Kampagnenhöhlen
in der Auswahl (anfangs drei freigeschaltet), verständliche Hinweise und kein Seiten-Scrollen
durch Spieltasten. Unter `file://` zusätzlich ohne Netzverbindung prüfen.

- [ ] Edge: lokale `index.html` (`file://`).
- [ ] Edge: https://deringo.github.io/sturzstein/
- [ ] Chrome: lokale `index.html` (`file://`).
- [ ] Chrome: https://deringo.github.io/sturzstein/
- [ ] Firefox: lokale `index.html` (`file://`).
- [ ] Firefox: https://deringo.github.io/sturzstein/

## Bedienung und Unterbrechungen (#16, #17)

- [ ] Tastatur: Pfeile/WASD in Menüs und Spiel; Leertaste/Umschalt + Richtung gräbt/sammelt
  ohne Bewegung; Z/U halten spult auch nach Niederlage zurück; R fragt bei laufender Partie
  vor Neustart; Esc/P pausiert; Enter bestätigt; M schaltet Ton. **Erwartung:** keine
  klemmenden Tasten, begrenzter Rückspulverlauf sichtbar, verlassene Zukunft bleibt verworfen.
- [ ] Maus/Tab: Hilfe scrollen, Einstellungen und Levelauswahl öffnen/zurück.
  **Erwartung:** sichtbarer Fokus, keine versehentliche neue Partie oder verlorene Pause.
- [ ] Anderen Tab/anderes Fenster öffnen und zurückkehren. **Erwartung:** Pause ohne
  Zeitverlust oder nachgeholte Physik; erst bewusstes Fortsetzen startet wieder.

## Spielende (#22)

- [ ] Absichtlich verlieren (Maus, Tastatur, Gamepad/Competition Pro): **Game Over**
  zeigt nur **Nochmal versuchen** (vorausgewählt), **Startmenü**, **Replay herunterladen**.
  **Erwartung:** jede Aktion mit einem Klick/Knopfdruck, ohne Rückfrage; Enter in der
  Todesanimation zeigt den Dialog sofort; Z/U oder Rückspultaste spult weiterhin zurück.
- [ ] Höhle lösen. **Erwartung:** Siegdialog mit **Nächste Höhle** (vorausgewählt, falls
  vorhanden), **Nochmal**, **Startmenü**, **Replay herunterladen**; alle wirken sofort.

## Echter Competition Pro 040b:6533 (#16)

In allen verfügbaren Browser-/Startkombinationen probieren; jede Einschränkung notieren.

- [ ] Anschließen, eine Taste drücken, Menü mit Joystick bedienen.
  **Erwartung:** Competition-Pro-Hinweise; links groß bestätigt, rechts groß geht zurück,
  gehaltene Knöpfe lösen nach Menüwechsel nicht sofort erneut aus.
- [ ] Spielen: Joystick bewegt; links groß + Richtung gräbt ohne Bewegung;
  rechts groß gehalten spult zurück, auch nach Tod; links klein fragt vor Neustart;
  rechts klein pausiert/setzt fort. **Erwartung:** jede Aktion eindeutig, keine Diagonalschritte.
- [ ] Aktiv verwendeten Controller im Spiel abziehen und wieder anstecken, auch mit
  zunächst gehaltenem Knopf. **Erwartung:** sofortige Pause, kein Neuladen nötig;
  erst Stick/Knöpfe loslassen und bewusst fortsetzen. Tastatur bleibt nutzbar.
- [ ] Falls API unter `file://` gesperrt ist: Hinweis prüfen, alternativ lokalen Server
  laut README verwenden. **Erwartung:** Einschränkung sichtbar, keine geratene Belegung.

## Tempo und Klang (#18, #14)

- [ ] Dieselbe Höhle in **Schnell 100 / Normal 130 / Ruhig 160 ms** spielen; Einstellung mit
  Maus, Tastatur und Controller wechseln, neu laden. **Erwartung:** gespeichert, Wechsel
  nur angehalten und ohne Tickstau; Regeln gleich, Reaktionszeit unterschiedlich.
  Höhlensekunden dauern real 1,0/1,3/1,6 Sekunden. Laufklasse zählt die langsamste Stufe.
- [ ] Standardtempo nach Spielgefühl festlegen (#18).
  **Erwartung:** ausdrückliches Urteil statt stiller Abnahme des vorläufigen „Schnell“.
  Gewünschter Standard: __________ · Begründung: __________
- [ ] Hörtest: Graben, Sammeln, Schieben, Aufschlag, Explosion, Amöbe, Umwandlungswand,
  geöffneter Ausgang, Sieg und Niederlage anhören. **Erwartung:** unterscheidbar,
  angenehm, Gefahren nicht von häufigen Hintergrundklängen überdeckt.
- [ ] Lautstärke einschließlich null, Ton-Schalter und M testen, neu laden.
  **Erwartung:** sofort wirksam und gespeichert; ohne erste Benutzereingabe kein Ton.
- [ ] Ein Level bis in die letzten zehn Höhlensekunden laufen lassen; dort pausieren,
  zurückspulen, wieder vorwärts spielen und Neustart auslösen.
  **Erwartung:** regelmäßige erkennbare Zeitwarnung bei 10 bis 1, kein Tonstau nach
  Pause/Fokuswechsel/Rückspulen, Warnung nur an neu vorwärts überschrittenen Grenzen.

## Kampagnendurchgang und Kamera (#15, #20, #21)

- [ ] Alle **21 Höhlen** durchspielen. **Erwartung:** Lernziele/Hinweise verständlich,
  neue Mechaniken einzeln erlernbar und später sinnvoll kombiniert; Planen und
  Geschicklichkeit statt blindem Auswendiglernen. Problemhöhle und Stelle notieren.
- [ ] Schwierigkeit, Fairness, Startplätze, Gegner-/Wandfenster und Zeitlimits beurteilen.
  **Erwartung:** keine unvermeidbaren Treffer/unsichtbaren Fallen, genügend Zeit zum
  Lesen, Erkunden und Korrigieren. Replays beweisen nur Lösbarkeit, nicht diese Qualität.
- [ ] Große Höhlen auf schematische/wiederholte Muster prüfen.
  **Erwartung:** Terrassen, Felsnester und Erntewege bieten abwechslungsreiche Entscheidungen
  statt sich wiederholender Routine. Urteil und Beispiele: __________
- [ ] Hohe Quoten ausdrücklich bewerten: **Zwillingsbruch 128**, **Tiefenakkord 169**
  (auch Gegenlicht 160). **Erwartung:** Sammeln bleibt unterhaltsam, kein Grind.
  Urteil/gewünschte Kürzungen: __________
- [ ] Große Höhlen bis zum **64×32-Finale** spielen, Fenstergröße/Zoom ändern;
  Kameraränder, Rückspulen, Neustart und Fortsetzen beobachten.
  **Erwartung:** scharfe, lesbare Grafik, ruhige Kamera ohne Randüberschreitung;
  unmittelbare Gefahren sichtbar, keine störenden Ruckler oder falschen Zwischenbilder.

## Speicherung, Packs und Replay (#19, #16)

- [ ] Bisheriges Browserprofil öffnen: alte Freigaben/Bestwerte prüfen.
  **Erwartung:** Fortschritt bleibt erhalten, alte Bestwerte bleiben gespeichert und
  werden nur bei kompatiblem Inhalt und passender Tempo-/Rückspulklasse angezeigt.
  Eine Partie in inzwischen geändertem Kampagneninhalt wird mit Erklärung nicht
  fortgesetzt, statt sie in die neue Höhle umzudeuten oder das Profil zu sperren.
- [ ] Aktuelle Partie spielen, pausieren, Seite schließen/neu laden und fortsetzen.
  **Erwartung:** gleicher Ort, Zeit, Edelsteine/Punkte und Laufklasse; kein
  Offlinezeitabzug, bewusste Bestätigung; Rückspulverlauf beginnt nach Laden leer.
- [ ] **Levelauswahl → Levelpack importieren** mit `examples/meine-hoehlen.json`.
  **Erwartung:** nach Bestätigung separat anwählbar, „Lösbarkeit ungeprüft“;
  Probegang durch zwei Schritte rechts lösbar und Pack nach Neuladen noch vorhanden,
  auch unter `file://`, sofern der Browser LocalStorage zulässt.
- [ ] Dieselbe Pack-ID nochmals importieren und abbrechen; danach bestätigt ersetzen;
  Entfernen zunächst abbrechen. **Erwartung:** kein stilles Überschreiben/Löschen,
  Hauptkampagne unverändert; Datenverlusthinweis bei bestätigtem Entfernen.
- [ ] Einen Sieg aufzeichnen und **Replay herunterladen** wählen.
  **Erwartung:** JSON-Datei mit Pack-/Level-ID, passender Revision und Tickeingaben.
  Optional mit `node tools/replay.cjs levels/einstieg.json DATEI.replay.json` prüfen:
  Sieg, passende Tickzahl und Restzeit; pausierte Zeit ist nicht enthalten.

## Ergebnisse und Mängel

Gesamturteil / Freigabe oder noch nicht abgenommen: __________

| Browser/Startart, Höhle, Eingabegerät | Schritte / erwartet / tatsächlich | Häufigkeit | Betroffenes Issue / neuer Mangel |
|---|---|---|---|
| | | | |
| | | | |
| | | | |

Klangurteil (#14): __________ · Kampagnenurteil (#15): __________
Tempoentscheidung (#18): __________ · Kamera/Leistung (#21): __________

Ergebnisse in #16 dokumentieren; Mängel im betroffenen Issue oder als verlinktes
neues Issue erfassen. Offene Kriterien nicht ohne tatsächlichen Nachweis abhaken.
