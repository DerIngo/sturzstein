(function (root) {
  "use strict";
  // Generiert mit node tools/level-history.cjs --update; alte Einträge nicht ändern.
  const entries = Object.freeze([
  {
    "packId": "sturzstein-einstieg",
    "levelId": "abzweigkammer",
    "revision": 1,
    "fingerprint": "0c5f09a0a5d90955",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#++++  *      #\",\"#@     . ++++ #\",\"#++++  . ++++ #\",\"#++++ ++ ++++ #\",\"#++++    ++++ #\",\"#++++ *  ++++ #\",\"#++++ . +++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1379,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "drei-schaechte",
    "revision": 2,
    "fingerprint": "3bd8f7bdc5ca4e60",
    "content": "{\"height\":9,\"map\":[\"##################\",\"#++++O+++*+++O+++#\",\"#@...............#\",\"#++++ +++ +++ ++.#\",\"#++++M+++M+++M++.#\",\"#.... ... ...+...#\",\"#.... ... ...+...#\",\"#.X..............#\",\"##################\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":35},\"quota\":1,\"ruleVersion\":1,\"seed\":811,\"timeLimit\":90,\"width\":18}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "erste-schritte",
    "revision": 1,
    "fingerprint": "68f42e702671b991",
    "content": "{\"height\":12,\"map\":[\"####################\",\"#@......#..........#\",\"#...*...#..O.......#\",\"#.......#..........#\",\"#..O....#.....*....#\",\"#.......#..........#\",\"#.......+..........#\",\"#..................#\",\"#..*.....O.........#\",\"#................X.#\",\"#..................#\",\"####################\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":3,\"ruleVersion\":1,\"seed\":137,\"timeLimit\":120,\"width\":20}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "erste-schritte",
    "revision": 2,
    "fingerprint": "68f42e702671b991",
    "content": "{\"height\":12,\"map\":[\"####################\",\"#@......#..........#\",\"#...*...#..O.......#\",\"#.......#..........#\",\"#..O....#.....*....#\",\"#.......#..........#\",\"#.......+..........#\",\"#..................#\",\"#..*.....O.........#\",\"#................X.#\",\"#..................#\",\"####################\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":3,\"ruleVersion\":1,\"seed\":137,\"timeLimit\":120,\"width\":20}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "funkensteg",
    "revision": 1,
    "fingerprint": "4bfe5d019741d99b",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@        * ++#\",\"#++++++++ . ++#\",\"#++           #\",\"#++ +++++++ + #\",\"#+   ++++++ + #\",\"#+ *    .   + #\",\"#+ . ++++++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1009,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "gegenlauf",
    "revision": 1,
    "fingerprint": "8ff4f89e8a25abf0",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@            #\",\"#++++++++++   #\",\"#+ .        * #\",\"#+ ++       . #\",\"#+    ++++ +++#\",\"#+  *      +++#\",\"#++ .        X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1416,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "glutkaefer-tor",
    "revision": 1,
    "fingerprint": "f8dd7ffdc00b674c",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@*...#O##r  ##\",\"#.......##   ##\",\"#.....+ +.....#\",\"#..... l ...X.#\",\"#..... + .....#\",\"#.....   .....#\",\"#.....###.....#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":1,\"ruleVersion\":1,\"seed\":241,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "glutkaefer-tor",
    "revision": 2,
    "fingerprint": "f8dd7ffdc00b674c",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@*...#O##r  ##\",\"#.......##   ##\",\"#.....+ +.....#\",\"#..... l ...X.#\",\"#..... + .....#\",\"#.....   .....#\",\"#.....###.....#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":1,\"ruleVersion\":1,\"seed\":241,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "gruene-kammer",
    "revision": 2,
    "fingerprint": "99da3ff7ce726e93",
    "content": "{\"height\":9,\"map\":[\"################\",\"#.....+........#\",\"#.....+++++#...#\",\"#.....+# . #...#\",\"#.@.... . A#...#\",\"#.....+####+...#\",\"#.....+........#\",\"#.............X#\",\"################\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":7,\"magicWallTicks\":200},\"quota\":3,\"ruleVersion\":1,\"seed\":537,\"timeLimit\":90,\"width\":16}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "hohlweg",
    "revision": 1,
    "fingerprint": "eeedf375efe8639d",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@+++++   ++++#\",\"# +++++ *     #\",\"# +++++ . +++ #\",\"# +++++ +++++ #\",\"#    ++.+++++ #\",\"#  *    +++++ #\",\"#+ . ++++++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1083,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "knickwerk",
    "revision": 1,
    "fingerprint": "ef4e67cfe33d197f",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#++++     *  +#\",\"#++++ +++ .  +#\",\"#+        ++ +#\",\"#+ ++ +++ ++ +#\",\"#@    +++ ++ +#\",\"# *       .  +#\",\"# . +++++    X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1046,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "kreuzgang",
    "revision": 1,
    "fingerprint": "c653b9fbc6940167",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@      ++++++#\",\"#+++    ++++++#\",\"#++  *       +#\",\"#++  .   +++ +#\",\"#++ .  * +++ +#\",\"#+++++ . +++ +#\",\"#+++++++++++X+#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1157,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "kristallkette",
    "revision": 1,
    "fingerprint": "f40b22ef2b935f1d",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@....#O##R  ##\",\"#.......##   ##\",\"#.....+ +.....#\",\"#..... R ...X.#\",\"#..... +D.....#\",\"#.....   .....#\",\"#.....###.....#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":3,\"ruleVersion\":1,\"seed\":389,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "kristallkette",
    "revision": 2,
    "fingerprint": "f40b22ef2b935f1d",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@....#O##R  ##\",\"#.......##   ##\",\"#.....+ +.....#\",\"#..... R ...X.#\",\"#..... +D.....#\",\"#.....   .....#\",\"#.....###.....#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":3,\"ruleVersion\":1,\"seed\":389,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "labyrinthkern",
    "revision": 1,
    "fingerprint": "87f9e900070f6d8f",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@   +++++++++#\",\"#+++ ++.    ++#\",\"#+++ ++ +++ ++#\",\"#+   ++ ++   +#\",\"#+         * +#\",\"#+  *   ++ . +#\",\"#++ .        X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1453,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "lange-runde",
    "revision": 1,
    "fingerprint": "c97cdeaf5b74fa2a",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#       *     #\",\"# +++++ .  ++ #\",\"# ++     * ++ #\",\"# ++ +++ . ++ #\",\"# ++     + ++.#\",\"# ++++++ +    #\",\"#@++++++     X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1490,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "schleifenring",
    "revision": 1,
    "fingerprint": "6a3e9a53cf644eb2",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@         * +#\",\"#+ *       . +#\",\"#+ . ++++ ++ +#\",\"#+ ++++++ ++ +#\",\"#+ ++++++ ++ +#\",\"#+     .     +#\",\"#++++++++    X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1231,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "stillwasser",
    "revision": 1,
    "fingerprint": "24ea35d34c763bfb",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#+++      * ++#\",\"#+   *  + . ++#\",\"#@   .  +++ ++#\",\"#+ ++++ +++ ++#\",\"#+ ++++.    ++#\",\"#+ +++++++++++#\",\"#+           X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1268,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "stufenpfad",
    "revision": 1,
    "fingerprint": "47b8d23fa2d1c64a",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#+++ *    ++++#\",\"#+++ . ++ ++++#\",\"#+++ +   .    #\",\"#    + ++ +++ #\",\"# +++   + +++ #\",\"# +++ *   +++ #\",\"#@+++ . +++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1194,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "tiefenplan",
    "revision": 1,
    "fingerprint": "27aa3aefa9c01f52",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#++++++O++++++#\",\"#++++++ ++++++#\",\"#++++++M++++++#\",\"#++++++ ++++++#\",\"#+++++  ++++++#\",\"#@     .     X#\",\"#+++++++++++++#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":60},\"quota\":1,\"ruleVersion\":1,\"seed\":1527,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "vier-ecken",
    "revision": 1,
    "fingerprint": "3cdcdc01a0c43f81",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@    +++++   #\",\"#+    +++++ + #\",\"#+ *  ++    + #\",\"#+ . +   *  + #\",\"#+ +++ + . ++ #\",\"#+   . ++++++ #\",\"#++++++++++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1342,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "wendeltreppe",
    "revision": 1,
    "fingerprint": "2ad6130c878c7743",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#@         +++#\",\"#+++++++   +++#\",\"#++      * +++#\",\"#++.++++ . +++#\",\"#++      *   +#\",\"#+++++++ . + +#\",\"#X           +#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1305,\"timeLimit\":90,\"width\":15}"
  },
  {
    "packId": "sturzstein-einstieg",
    "levelId": "zwei-kammern",
    "revision": 1,
    "fingerprint": "d23e473e0cb382c6",
    "content": "{\"height\":9,\"map\":[\"###############\",\"#++++++++++   #\",\"#@    +++++ + #\",\"#++++ +++   + #\",\"#+  .     * + #\",\"#+    +++ . + #\",\"#+  * +++++++ #\",\"#++ . +++++++X#\",\"###############\"],\"parameters\":{\"amoebaGrowthTicks\":10,\"amoebaMaxCells\":200,\"magicWallTicks\":200},\"quota\":2,\"ruleVersion\":1,\"seed\":1120,\"timeLimit\":90,\"width\":15}"
  }
].map(Object.freeze));
  (root.Sturzstein ??= {}).levelHistory = entries;
  if (typeof module !== "undefined" && module.exports) module.exports = entries;
})(globalThis);
