// render.js — drawing LETTERFALL: the falling-letter tiles, the word tray,
// the HUD (score / hearts / level / combo / best word) and the feedback line.
// The sky is plain DOM tiles positioned each frame; overlays live in index.html.

export function renderSky(skyEl, rain) {
  const seen = new Set();
  for (const letter of rain.letters) {
    seen.add(letter.id);
    let tile = skyEl.querySelector(`[data-letter-id="${letter.id}"]`);
    if (!tile) {
      tile = document.createElement("div");
      tile.className = "fall" + (letter.golden ? " gold" : "");
      tile.dataset.letterId = String(letter.id);
      tile.textContent = letter.ch.toUpperCase();
      if (letter.golden) tile.title = "Golden — double value!";
      skyEl.appendChild(tile);
    }
    const wobble = Math.sin(letter.wobble) * 5;
    tile.style.transform = `translate(${letter.x + wobble}px, ${letter.y}px)`;
  }
  for (const tile of skyEl.querySelectorAll(".fall")) {
    if (!seen.has(Number(tile.dataset.letterId))) tile.remove();
  }
}

export function renderTray(trayEl, tray) {
  trayEl.innerHTML = "";
  if (tray.length === 0) {
    const empty = document.createElement("span");
    empty.id = "trayEmpty";
    empty.textContent = "Type a falling letter to catch it…";
    trayEl.appendChild(empty);
    return;
  }
  for (const caught of tray) {
    const tile = document.createElement("div");
    tile.className = "tray-letter" + (caught.golden ? " gold" : "");
    tile.textContent = caught.ch.toUpperCase();
    trayEl.appendChild(tile);
  }
}

export function renderHud(els, state) {
  els.score.textContent = String(state.score);
  els.hearts.textContent = "♥".repeat(state.hearts) + "♡".repeat(3 - state.hearts);
  els.level.textContent = String(state.level);
  els.combo.textContent = "×" + state.comboMultiplier;
  els.comboPill.classList.toggle("hot", state.comboMultiplier > 1);
  els.bestWord.textContent = state.bestWord || "—";
}

export function renderRunLine(els, state) {
  els.bestLine.innerHTML =
    `Best word: <b>${state.bestWord || "—"}</b><br>` +
    `Longest combo: <b>${state.longestCombo}</b><br>` +
    `Words forged: <b>${state.wordsForged}</b>`;
}

export function showMessage(msgEl, text, isBad) {
  msgEl.textContent = text;
  msgEl.classList.toggle("bad", Boolean(isBad));
}

export function showOverlay(overlayEl, endStatsEl, startBtn, againBtn, mode, state) {
  overlayEl.classList.add("show");
  if (mode === "start") {
    startBtn.style.display = "inline-block";
    againBtn.style.display = "none";
    endStatsEl.textContent = "";
  } else {
    startBtn.style.display = "none";
    againBtn.style.display = "inline-block";
    endStatsEl.innerHTML =
      `<div class="big">GAME OVER</div>` +
      `Score: <b>${state.score}</b> &nbsp;•&nbsp; Best word: <b>${state.bestWord || "—"}</b><br>` +
      `Words forged: <b>${state.wordsForged}</b> &nbsp;•&nbsp; Longest combo: <b>${state.longestCombo}</b> &nbsp;•&nbsp; Level reached: <b>${state.level}</b>`;
  }
}

export function hideOverlay(overlayEl) {
  overlayEl.classList.remove("show");
}
