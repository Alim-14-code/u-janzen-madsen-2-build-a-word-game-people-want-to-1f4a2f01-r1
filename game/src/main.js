// main.js — LETTERFALL game loop + state machine (start / play / end)
// and the ?shot= handling for reproducible screenshots.
// Flow: catch falling letters into the tray, ENTER forges a word, valid
// words score and grow the combo, misses cost hearts, 0 hearts ends the run.

import { isValidWord, LETTER_VALUES } from "./words.js";
import {
  createLetterRain, makeRng, lowestMatchingLetter, removeLetter,
  scatterTrayBack, updateRain,
} from "./letters.js";
import { createScoreState, scoreValidWord, loseHeart, isGameOver } from "./score.js";
import { bindInput, bindSkyClicks } from "./input.js";
import {
  renderSky, renderTray, renderHud, renderRunLine,
  showMessage, showOverlay, hideOverlay,
} from "./render.js";
import { shotFromUrl, buildPlayShot, seededRain } from "./shots.js";

const els = {
  sky: document.getElementById("sky"),
  tray: document.getElementById("tray"),
  msg: document.getElementById("msg"),
  score: document.getElementById("score"),
  hearts: document.getElementById("hearts"),
  level: document.getElementById("level"),
  combo: document.getElementById("combo"),
  comboPill: document.getElementById("comboPill"),
  bestWord: document.getElementById("bestWord"),
  bestLine: document.getElementById("bestLine"),
  overlay: document.getElementById("overlay"),
  startBtn: document.getElementById("startBtn"),
  againBtn: document.getElementById("againBtn"),
  endStats: document.getElementById("endStats"),
};

let mode = "start"; // "start" | "play" | "end"
let state = createScoreState();
let rain = createLetterRain();
let rng = makeRng((Math.random() * 1e9) | 0);
let tray = [];
let lastTime = 0;

function trayWord() {
  return tray.map((c) => c.ch).join("");
}

function catchLetterObject(letter) {
  if (!letter || mode !== "play") return;
  removeLetter(rain, letter.id);
  tray.push({ ch: letter.ch, golden: letter.golden, value: LETTER_VALUES[letter.ch] || 1 });
  renderTray(els.tray, tray);
  showMessage(els.msg, `Caught “${letter.ch.toUpperCase()}” — ${trayWord().toUpperCase()} — press ENTER to forge!`, false);
}

function catchByKey(ch) {
  if (mode !== "play") return;
  const letter = lowestMatchingLetter(rain, ch);
  if (letter) catchLetterObject(letter);
  else showMessage(els.msg, `No “${ch.toUpperCase()}” falling right now — watch the rain!`, true);
}

function catchById(id) {
  if (mode !== "play") return;
  const letter = rain.letters.find((l) => l.id === id);
  if (letter) catchLetterObject(letter);
}

function dropLast() {
  if (mode !== "play" || tray.length === 0) return;
  const dropped = tray.pop();
  scatterTrayBack(rain, [dropped], rng);
  renderTray(els.tray, tray);
  showMessage(els.msg, `Dropped “${dropped.ch.toUpperCase()}” back into the rain.`, false);
}

function forgeWord() {
  if (mode !== "play") return;
  const word = trayWord();
  if (word.length < 3) {
    showMessage(els.msg, "Need at least 3 letters to forge a word!", true);
    return;
  }
  if (isValidWord(word)) {
    const points = scoreValidWord(state, tray, word);
    const goldenNote = tray.some((c) => c.golden) ? " (golden bonus!)" : "";
    showMessage(els.msg, `✓ “${word.toUpperCase()}” forged! +${points} points — combo ×${state.comboMultiplier}${goldenNote}`, false);
    tray = [];
  } else {
    loseHeart(state);
    showMessage(els.msg, `✗ “${word.toUpperCase()}” is not a word — −1 heart, letters scatter back!`, true);
    scatterTrayBack(rain, tray, rng);
    tray = [];
  }
  renderTray(els.tray, tray);
  renderHud(els, state);
  renderRunLine(els, state);
  if (isGameOver(state)) endGame();
}

function startGame() {
  state = createScoreState();
  rain = createLetterRain();
  tray = [];
  mode = "play";
  hideOverlay(els.overlay);
  renderTray(els.tray, tray);
  renderHud(els, state);
  renderRunLine(els, state);
  showMessage(els.msg, "Catch letters, then forge a word!", false);
  lastTime = performance.now();
}

function endGame() {
  mode = "end";
  showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "end", state);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0);
  lastTime = now;
  if (mode === "play") {
    const landed = updateRain(rain, dt, rng, state.level);
    for (const letter of landed) {
      loseHeart(state);
      showMessage(els.msg, `“${letter.ch.toUpperCase()}” hit the floor — −1 heart!`, true);
      renderHud(els, state);
      renderRunLine(els, state);
      if (isGameOver(state)) { endGame(); break; }
    }
    renderSky(els.sky, rain);
  }
  requestAnimationFrame(frame);
}

// ---- deterministic screenshot states (?shot=start|play|end&seed=1) ----
function applyShot() {
  const { shot, seed } = shotFromUrl();
  if (!shot) return false;
  if (shot === "start") {
    showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "start", state);
    return true;
  }
  if (shot === "play") {
    const seeded = seededRain(seed);
    rain = seeded.rain;
    rng = seeded.rng;
    tray = buildPlayShot(rain, rng);
    state.score = 120;
    state.hearts = 2;
    state.level = 2;
    state.combo = 1;
    state.comboMultiplier = 2;
    state.bestWord = "RAIN";
    state.bestWordScore = 40;
    state.wordsForged = 3;
    state.longestCombo = 1;
    mode = "play";
    hideOverlay(els.overlay);
    renderSky(els.sky, rain);
    renderTray(els.tray, tray);
    renderHud(els, state);
    renderRunLine(els, state);
    showMessage(els.msg, `“RAIN” is ready — press ENTER to forge it for +40!`, false);
    return true;
  }
  if (shot === "end") {
    state.score = 486;
    state.hearts = 0;
    state.level = 4;
    state.wordsForged = 9;
    state.bestWord = "GOLDEN";
    state.bestWordScore = 96;
    state.longestCombo = 4;
    mode = "end";
    renderHud(els, state);
    renderRunLine(els, state);
    showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "end", state);
    return true;
  }
  return false;
}

bindInput({
  onConfirm: () => {
    if (mode === "start" || mode === "end") startGame();
    else forgeWord();
  },
  onDropLast: dropLast,
  onCatchLetter: catchByKey,
});
bindSkyClicks(els.sky, catchById);
els.startBtn.addEventListener("click", startGame);
els.againBtn.addEventListener("click", startGame);

renderHud(els, state);
renderRunLine(els, state);
const isShot = applyShot();
if (!isShot) showOverlay(els.overlay, els.endStats, els.startBtn, els.againBtn, "start", state);
requestAnimationFrame(frame);
