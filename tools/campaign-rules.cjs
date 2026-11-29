"use strict";

// Skalierungsziel aus Renderer.draw: min(20, width) × min(12, height), siehe docs/campaign.md.
const STANDARD_VIEW = Object.freeze({ width: 20, height: 12 });
const RULES = Object.freeze({
  minLevels: 20,
  minSecondHalfMechanics: 2,
  minRockFraction: 0.8,
  minAmoebaLevels: 3,
  minMagicWallLevels: 3,
  minLargeLevels: 5,
  minLarge64Levels: 1,
  largeWidth: 64,
  largeHeight: 32,
  minDurationGrowth: 1.5,
  finalLongestFraction: 0.25,
  minTimeUsage: 0.25,
  maxTimeUsage: 0.7,
  minRemainingSeconds: 10,
});

// Nur begründete Unterschreitungen der Mindestnutzung; die Sicherheitsreserve bleibt Pflicht.
// Eintrag: { packId, levelId, revision, reason, minUsage } (siehe docs/campaign.md).
const TIME_EXCEPTIONS = Object.freeze([]);

module.exports = { STANDARD_VIEW, RULES, TIME_EXCEPTIONS };
