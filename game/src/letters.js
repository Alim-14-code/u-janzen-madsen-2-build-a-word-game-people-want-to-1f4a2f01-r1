// letters.js — the falling-letter rain: spawning, movement, golden letters.
// Letters fall in fixed columns across the sky; the lowest matching letter
// is the one a keypress catches. Speed grows with the level.

export const SKY_WIDTH = 800;
export const SKY_HEIGHT = 560;
export const LETTER_SIZE = 52;
export const COLUMNS = 10;
export const COLUMN_WIDTH = SKY_WIDTH / COLUMNS;

// Weighted letter frequencies so common letters rain more often.
const FREQUENCY = "aaaaaaaaabbccddeeeeeeeeeeeeefggghhiiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz";
const VOWELS = "aeiou";

export function makeRng(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function randomLetter(rng) {
  return FREQUENCY[Math.floor(rng() * FREQUENCY.length)];
}

export function createLetterRain() {
  return { letters: [], nextId: 1, spawnTimer: 0 };
}

// Spawn one letter at the top of a random column. Every 5th letter is
// guaranteed a vowel so words stay spellable; ~1 in 9 is golden (double value).
export function spawnLetter(rain, rng, level) {
  const col = Math.floor(rng() * COLUMNS);
  const isVowelTurn = rain.nextId % 5 === 0;
  const ch = isVowelTurn
    ? VOWELS[Math.floor(rng() * VOWELS.length)]
    : randomLetter(rng);
  const golden = rng() < 0.11;
  const letter = {
    id: rain.nextId++,
    ch,
    golden,
    col,
    x: col * COLUMN_WIDTH + (COLUMN_WIDTH - LETTER_SIZE) / 2,
    y: -LETTER_SIZE,
    speed: 42 + level * 9 + rng() * 18,
    wobble: rng() * Math.PI * 2,
  };
  rain.letters.push(letter);
  return letter;
}

// Advance the rain one frame. Returns the letters that hit the floor.
export function updateRain(rain, dt, rng, level) {
  rain.spawnTimer -= dt;
  const interval = Math.max(0.55, 1.15 - level * 0.07);
  if (rain.spawnTimer <= 0 && rain.letters.length < 9 + level) {
    spawnLetter(rain, rng, level);
    rain.spawnTimer = interval * (0.7 + rng() * 0.6);
  }
  const landed = [];
  for (const letter of rain.letters) {
    letter.y += letter.speed * dt;
    letter.wobble += dt * 2;
  }
  rain.letters = rain.letters.filter((letter) => {
    if (letter.y + LETTER_SIZE >= SKY_HEIGHT - 14) {
      landed.push(letter);
      return false;
    }
    return true;
  });
  return landed;
}

// The lowest falling letter matching a key, or null when none is falling.
export function lowestMatchingLetter(rain, ch) {
  let best = null;
  for (const letter of rain.letters) {
    if (letter.ch === ch && (!best || letter.y > best.y)) best = letter;
  }
  return best;
}

export function removeLetter(rain, id) {
  rain.letters = rain.letters.filter((letter) => letter.id !== id);
}

// Scatter caught letters back into the fall (invalid word penalty).
export function scatterTrayBack(rain, tray, rng) {
  for (const caught of tray) {
    const col = Math.floor(rng() * COLUMNS);
    rain.letters.push({
      id: rain.nextId++,
      ch: caught.ch,
      golden: caught.golden,
      col,
      x: col * COLUMN_WIDTH + (COLUMN_WIDTH - LETTER_SIZE) / 2,
      y: 30 + rng() * 120,
      speed: 42 + rng() * 18,
      wobble: rng() * Math.PI * 2,
    });
  }
}
