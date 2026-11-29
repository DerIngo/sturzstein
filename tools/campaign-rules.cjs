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
  minTimeUsage: 0.1,
  maxEasyTimeUsage: 0.35,
  maxTimeUsage: 0.5,
  minRemainingSeconds: 20,
  minTimeLimit: 45,
  minObjectDensity: 0.12,
  minVisitedQuadrants: 3,
  minFinalSeconds: 60,
});

module.exports = { STANDARD_VIEW, RULES };
