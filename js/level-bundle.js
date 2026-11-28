"use strict";
// Generiert mit npm run bundle; Quelldaten: levels/*.json.
(globalThis.Sturzstein ??= {}).packs = [
  {
    "formatVersion": 1,
    "id": "sturzstein-einstieg",
    "title": "Die erste Tiefe",
    "author": "Sturzstein-Projekt",
    "revision": 4,
    "source": "Eigene, für Sturzstein entworfene Höhlen.",
    "license": "Eigener Projektinhalt; keine Fremdlevel oder Originalassets.",
    "levels": [
      {
        "id": "erste-schritte",
        "revision": 2,
        "ruleVersion": 1,
        "name": "Ein Funkeln im Dunkeln",
        "description": "Lernziel: Erde abgraben, Edelsteine sammeln und den Ausgang erst nach der Quote betreten. Grabe zum Funkeln und achte auf Felsen. Zeitbudget: 120 Sekunden geben viel Reserve zum Lesen der Fallwege und zum Planen.",
        "difficulty": 1,
        "width": 20,
        "height": 12,
        "timeLimit": 120,
        "quota": 3,
        "seed": 137,
        "map": [
          "####################",
          "#@......#..........#",
          "#...*...#..O.......#",
          "#.......#..........#",
          "#..O....#.....*....#",
          "#.......#..........#",
          "#.......+..........#",
          "#..................#",
          "#..*.....O.........#",
          "#................X.#",
          "#..................#",
          "####################"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "glutkaefer-tor",
        "revision": 2,
        "ruleVersion": 1,
        "name": "Das Glutkäfer-Tor",
        "description": "Lernziel: Wandfolge-Gegner, Schwerkraft und gezielte Explosion beobachten. Glutkäfer folgen der linken Wand. Sammle den Edelstein. Grabe links die Erde unter dem Fels (Aktion + rechts), warte dort sicher auf den Steinschlag und gehe erst nach Ende der 3×3-Explosion durch die Mauer. Zeitbudget: 90 Sekunden lassen Reserve für Warten und Rückweg.",
        "difficulty": 2,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 1,
        "seed": 241,
        "map": [
          "###############",
          "#@*...#O##r  ##",
          "#.......##   ##",
          "#.....+ +.....#",
          "#..... l ...X.#",
          "#..... + .....#",
          "#.....   .....#",
          "#.....###.....#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "kristallkette",
        "revision": 2,
        "ruleVersion": 1,
        "name": "Die Kristallkette",
        "description": "Lernziel: Kettenexplosion auslösen und ihre Edelsteine sammeln. Kristallfalter folgen der rechten Wand. Grabe links die Erde unter dem Fels (Aktion + rechts), warte sicher auf die Kette, sammle oben mindestens drei Edelsteine und gehe zum Ausgang. Zeitbudget: 90 Sekunden lassen Reserve für Beobachtung und Rückweg; Fehlschläge lassen sich zurückspulen.",
        "difficulty": 2,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 3,
        "seed": 389,
        "map": [
          "###############",
          "#@....#O##R  ##",
          "#.......##   ##",
          "#.....+ +.....#",
          "#..... R ...X.#",
          "#..... +D.....#",
          "#.....   .....#",
          "#.....###.....#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "gruene-kammer",
        "revision": 2,
        "ruleVersion": 1,
        "name": "Die grüne Kammer",
        "description": "Lernziel: Den Amöbenzugang kontrollieren und die Masse in Edelsteine verwandeln. Stelle dich im Startgang vier Schritte rechts zwischen die Mauersteine, damit dein Körper den Zugang verschließt. Warte auf die volle Kammer, sammle drei Edelsteine und nimm den unteren Gang zum Ausgang. Zeitbudget: 90 Sekunden berücksichtigen die nötige Wachstumswartezeit.",
        "difficulty": 2,
        "width": 16,
        "height": 9,
        "timeLimit": 90,
        "quota": 3,
        "seed": 537,
        "map": [
          "################",
          "#.....+........#",
          "#.....+++++#...#",
          "#.....+# . #...#",
          "#.@.... . A#...#",
          "#.....+####+...#",
          "#.....+........#",
          "#.............X#",
          "################"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 7,
          "magicWallTicks": 200
        }
      },
      {
        "id": "drei-schaechte",
        "revision": 2,
        "ruleVersion": 1,
        "name": "Die drei Schächte",
        "description": "Lernziel: Beide Umwandlungsrichtungen, blockierte Ausgabe und Wandlaufzeit erkennen. Gehe oben unter den drei Steinen nach rechts: Schacht eins wandelt Fels zu Edelstein, Schacht zwei während der Laufzeit umgekehrt; Schacht drei blinkt bei blockierter Ausgabe. Steige rechts hinab, sammle unten den Edelstein aus Schacht eins und gehe links zum Ausgang. Zeitbudget: 90 Sekunden lassen Reserve zum Beobachten.",
        "difficulty": 2,
        "width": 18,
        "height": 9,
        "timeLimit": 90,
        "quota": 1,
        "seed": 811,
        "map": [
          "##################",
          "#++++O+++*+++O+++#",
          "#@...............#",
          "#++++ +++ +++ ++.#",
          "#++++M+++M+++M++.#",
          "#.... ... ...+...#",
          "#.... ... ...+...#",
          "#.X..............#",
          "##################"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 35
        }
      },
      {
        "id": "funkensteg",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Der Funkensteg",
        "description": "Lernziel: Einen langen Seitenarm ablaufen und am Ende rechtzeitig umkehren. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 2,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1009,
        "map": [
          "###############",
          "#@        * ++#",
          "#++++++++ . ++#",
          "#++           #",
          "#++ +++++++ + #",
          "#+   ++++++ + #",
          "#+ *    .   + #",
          "#+ . ++++++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "knickwerk",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Das Knickwerk",
        "description": "Lernziel: Mehrere enge Kehren lesen; die Erde im Korridor kostet keinen Umweg. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 2,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1046,
        "map": [
          "###############",
          "#++++     *  +#",
          "#++++ +++ .  +#",
          "#+        ++ +#",
          "#+ ++ +++ ++ +#",
          "#@    +++ ++ +#",
          "# *       .  +#",
          "# . +++++    X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "hohlweg",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Der Hohlweg",
        "description": "Lernziel: Eine schmale Schleife ohne Zeitdruck erkunden und den Rückweg merken. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 2,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1083,
        "map": [
          "###############",
          "#@+++++   ++++#",
          "# +++++ *     #",
          "# +++++ . +++ #",
          "# +++++ +++++ #",
          "#    ++.+++++ #",
          "#  *    +++++ #",
          "#+ . ++++++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "zwei-kammern",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Zwei Kammern",
        "description": "Lernziel: Zwischen zwei Sammelräumen den einzigen Durchgang erkennen. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 3,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1120,
        "map": [
          "###############",
          "#++++++++++   #",
          "#@    +++++ + #",
          "#++++ +++   + #",
          "#+  .     * + #",
          "#+    +++ . + #",
          "#+  * +++++++ #",
          "#++ . +++++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "kreuzgang",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Der Kreuzgang",
        "description": "Lernziel: An einer Kreuzung den langen Sammelarm wählen, bevor es zum Ausgang geht. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 3,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1157,
        "map": [
          "###############",
          "#@      ++++++#",
          "#+++    ++++++#",
          "#++  *       +#",
          "#++  .   +++ +#",
          "#++ .  * +++ +#",
          "#+++++ . +++ +#",
          "#+++++++++++X+#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "stufenpfad",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Stufenpfad",
        "description": "Lernziel: Stufenweise nach oben und unten navigieren, ohne einen Edelstein zu übersehen. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 3,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1194,
        "map": [
          "###############",
          "#+++ *    ++++#",
          "#+++ . ++ ++++#",
          "#+++ +   .    #",
          "#    + ++ +++ #",
          "# +++   + +++ #",
          "# +++ *   +++ #",
          "#@+++ . +++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "schleifenring",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Der Schleifenring",
        "description": "Lernziel: Eine große Runde abschließen und die Mitte als Abkürzung nutzen. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 3,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1231,
        "map": [
          "###############",
          "#@         * +#",
          "#+ *       . +#",
          "#+ . ++++ ++ +#",
          "#+ ++++++ ++ +#",
          "#+ ++++++ ++ +#",
          "#+     .     +#",
          "#++++++++    X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "stillwasser",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Stillwasser",
        "description": "Lernziel: Durch versetzte Gänge gehen und auf der letzten Ebene die Richtung wechseln. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 3,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1268,
        "map": [
          "###############",
          "#+++      * ++#",
          "#+   *  + . ++#",
          "#@   .  +++ ++#",
          "#+ ++++ +++ ++#",
          "#+ ++++.    ++#",
          "#+ +++++++++++#",
          "#+           X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "wendeltreppe",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Die Wendeltreppe",
        "description": "Lernziel: Eine gewundene Route mit wiederholten Richtungswechseln im Kopf behalten. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 4,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1305,
        "map": [
          "###############",
          "#@         +++#",
          "#+++++++   +++#",
          "#++      * +++#",
          "#++.++++ . +++#",
          "#++      *   +#",
          "#+++++++ . + +#",
          "#X           +#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "vier-ecken",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Vier Ecken",
        "description": "Lernziel: Die vier Flügel der Höhle nacheinander absuchen und die Mitte queren. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 4,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1342,
        "map": [
          "###############",
          "#@    +++++   #",
          "#+    +++++ + #",
          "#+ *  ++    + #",
          "#+ . +   *  + #",
          "#+ +++ + . ++ #",
          "#+   . ++++++ #",
          "#++++++++++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "abzweigkammer",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Die Abzweigkammer",
        "description": "Lernziel: In einen Seitenarm hinabsteigen, den Edelstein holen und wieder aufsteigen. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 4,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1379,
        "map": [
          "###############",
          "#++++  *      #",
          "#@     . ++++ #",
          "#++++  . ++++ #",
          "#++++ ++ ++++ #",
          "#++++    ++++ #",
          "#++++ *  ++++ #",
          "#++++ . +++++X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "gegenlauf",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Gegenlauf",
        "description": "Lernziel: Zwei lange Gänge in entgegengesetzter Richtung ablaufen und den zentralen Schacht finden. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 4,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1416,
        "map": [
          "###############",
          "#@            #",
          "#++++++++++   #",
          "#+ .        * #",
          "#+ ++       . #",
          "#+    ++++ +++#",
          "#+  *      +++#",
          "#++ .        X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "labyrinthkern",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Der Labyrinthkern",
        "description": "Lernziel: Mehrere Rückwege einplanen; die Edelsteine liegen in getrennten Kammern. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 4,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1453,
        "map": [
          "###############",
          "#@   +++++++++#",
          "#+++ ++.    ++#",
          "#+++ ++ +++ ++#",
          "#+   ++ ++   +#",
          "#+         * +#",
          "#+  *   ++ . +#",
          "#++ .        X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "lange-runde",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Die lange Runde",
        "description": "Lernziel: Eine lange Außenrunde mit zwei Innenquerungen vollständig ablaufen. Zeitbudget: 90 Sekunden; der Lösungsweg ist deutlich kürzer und lässt Zeit für Planung und Korrekturen.",
        "difficulty": 5,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 2,
        "seed": 1490,
        "map": [
          "###############",
          "#       *     #",
          "# +++++ .  ++ #",
          "# ++     * ++ #",
          "# ++ +++ . ++ #",
          "# ++     + ++.#",
          "# ++++++ +    #",
          "#@++++++     X#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 200
        }
      },
      {
        "id": "tiefenplan",
        "revision": 1,
        "ruleVersion": 1,
        "name": "Plan der Tiefen",
        "description": "Lernziel: Die Umwandlungswand durch einen fallenden Fels aktivieren, den entstandenen Edelstein während der Laufzeit einsammeln und über den seitlichen Gang zum Ausgang zurückkehren. Zeitbudget: 90 Sekunden geben Reserve, um erst den sicheren Sammelplatz zu erreichen.",
        "difficulty": 5,
        "width": 15,
        "height": 9,
        "timeLimit": 90,
        "quota": 1,
        "seed": 1527,
        "map": [
          "###############",
          "#++++++O++++++#",
          "#++++++ ++++++#",
          "#++++++M++++++#",
          "#++++++ ++++++#",
          "#+++++  ++++++#",
          "#@     .     X#",
          "#+++++++++++++#",
          "###############"
        ],
        "parameters": {
          "amoebaGrowthTicks": 10,
          "amoebaMaxCells": 200,
          "magicWallTicks": 60
        }
      }
    ]
  }
];
