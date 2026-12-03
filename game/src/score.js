// score.js — scoring, combo, levels and hearts for LETTERFALL.
// A forged word scores (length squared + letter values) x combo multiplier.
// Golden letters count double. Consecutive valid words grow the combo;
// any miss (invalid word or a letter hitting the floor) resets it.

export const MAX_HEARTS = 3;
export const LEVEL_EVERY_WORDS = 4;

export function createScoreState() {
  return {
    score: 0,
    hearts: MAX_HEARTS,
    level: 1,
    combo: 0,
    comboMultiplier: 1,
    wordsForged: 0,
    bestWord: "",
    bestWordScore: 0,
    longestCombo: 0,
  };
}

// Score one valid word. `tray` holds the caught letters (with golden flags).
// Returns the points awarded.
export function scoreValidWord(state, tray, word) {
  const lengthBonus = word.length * word.length;
  let letterSum = 0;
  for (const caught of tray) {
    const base = caught.value || 1;
    letterSum += caught.golden ? base * 2 : base;
  }
  const points = (lengthBonus + letterSum) * state.comboMultiplier;
  state.score += points;
  state.wordsForged += 1;
  state.combo += 1;
  if (state.combo > state.longestCombo) state.longestCombo = state.combo;
  state.comboMultiplier = 1 + Math.min(state.combo, 8);
  if (points > state.bestWordScore) {
    state.bestWordScore = points;
    state.bestWord = word.toUpperCase();
  }
  if (state.wordsForged % LEVEL_EVERY_WORDS === 0) state.level += 1;
  return points;
}

// A miss costs one heart and resets the combo. Returns hearts left.
export function loseHeart(state) {
  state.hearts = Math.max(0, state.hearts - 1);
  state.combo = 0;
  state.comboMultiplier = 1;
  return state.hearts;
}

export function isGameOver(state) {
  return state.hearts <= 0;
}

export function heartsDisplay(state) {
  return "♥".repeat(state.hearts) + "♡".repeat(MAX_HEARTS - state.hearts);
}
