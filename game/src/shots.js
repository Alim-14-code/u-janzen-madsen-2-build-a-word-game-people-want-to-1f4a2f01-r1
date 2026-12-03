// shots.js — deterministic ?shot= states so screenshots are reproducible.
// ?shot=start&seed=1 → the start / how-to-play screen.
// ?shot=play&seed=1  → a mid-round scene: letters mid-fall, a tray spelling
//                       "RAIN", score 120, combo ×2, one heart lost.
// ?shot=end&seed=1   → the game-over screen with final stats.
// The seeded RNG makes the falling letters identical on every load.

import { createLetterRain, makeRng, spawnLetter } from "./letters.js";

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    shot: params.get("shot"),
    seed: Number(params.get("seed") || "1"),
  };
}

// Build a lively mid-play scene: seed the sky with letters at staggered
// heights and pre-fill the tray, without starting the live loop.
export function buildPlayShot(rain, rng) {
  for (let i = 0; i < 9; i++) {
    const letter = spawnLetter(rain, rng, 2);
    letter.y = 40 + i * 52 + Math.floor(rng() * 30);
  }
  // Guarantee the letters of RAIN are visible mid-fall for the shot.
  const wanted = ["r", "a", "i", "n"];
  wanted.forEach((ch, i) => {
    const letter = spawnLetter(rain, rng, 2);
    letter.ch = ch;
    letter.y = 90 + i * 95;
  });
  return [
    { ch: "r", golden: false, value: 1 },
    { ch: "a", golden: false, value: 1 },
    { ch: "i", golden: true, value: 1 },
    { ch: "n", golden: false, value: 1 },
  ];
}

export function seededRain(seed) {
  return { rain: createLetterRain(), rng: makeRng(seed) };
}
