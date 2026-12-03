// input.js — keyboard + mouse input for LETTERFALL.
// Keys A–Z catch the lowest matching falling letter, Backspace drops the
// last caught letter, Enter forges the tray, Space/Enter starts the game.

export function bindInput(handlers) {
  const onKey = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === "Enter" || key === " ") {
      event.preventDefault();
      handlers.onConfirm();
      return;
    }
    if (key === "Backspace") {
      event.preventDefault();
      handlers.onDropLast();
      return;
    }
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onCatchLetter(key.toLowerCase());
    }
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
}

// Clicking a falling letter tile catches it. `skyEl` is the sky container;
// tiles carry data-letter-id, so a delegated listener is enough.
export function bindSkyClicks(skyEl, onCatchId) {
  const onClick = (event) => {
    const tile = event.target.closest(".fall");
    if (!tile) return;
    onCatchId(Number(tile.dataset.letterId));
  };
  skyEl.addEventListener("click", onClick);
  return () => skyEl.removeEventListener("click", onClick);
}
