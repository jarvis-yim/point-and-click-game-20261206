// dialogue.js — one job: the dialogue line, choice buttons and narration log.

export const DIALOGUE_BOX = { x: 150, y: 596, w: 980, h: 100 };

export function say(state, speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
  state.log.push(`${speaker}: ${text}`);
  if (state.log.length > 40) state.log.shift();
}

export function narrate(state, text) {
  say(state, "Mira", text);
}

export function choiceRects(state) {
  if (!state.dialogue || state.dialogue.choices.length === 0) return [];
  const n = state.dialogue.choices.length;
  const w = Math.min(430, (DIALOGUE_BOX.w - 40 - (n - 1) * 14) / n);
  const total = w * n + (n - 1) * 14;
  const x0 = DIALOGUE_BOX.x + (DIALOGUE_BOX.w - total) / 2;
  return state.dialogue.choices.map((choice, i) => ({
    choice, x: x0 + i * (w + 14), y: DIALOGUE_BOX.y - 52, w, h: 42,
  }));
}

export function choiceAtPoint(state, x, y) {
  for (const r of choiceRects(state)) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r.choice;
  }
  return null;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && line) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const { x, y, w, h } = DIALOGUE_BOX;
  ctx.save();
  // choice buttons float just above the dialogue box
  for (const r of choiceRects(state)) {
    const hot = state.cursor.x >= r.x && state.cursor.x <= r.x + r.w &&
                state.cursor.y >= r.y && state.cursor.y <= r.y + r.h;
    ctx.fillStyle = hot ? "#3d5a43" : "rgba(22,38,48,0.95)";
    ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 18px Georgia, serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(r.choice.label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }
  ctx.fillStyle = "rgba(12,22,30,0.93)";
  ctx.strokeStyle = "rgba(240,214,150,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  const isPip = state.dialogue.speaker === "Pip";
  ctx.fillStyle = isPip ? "#b8ffe0" : "#ffd98a";
  ctx.font = "bold 21px Georgia, serif"; ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillText(state.dialogue.speaker === "Mira" ? "MIRA (you)" : "PIP, clockwork gardener", x + 24, y + 32);
  ctx.fillStyle = "#f4f7f5"; ctx.font = "23px Georgia, serif";
  const lines = wrapText(ctx, `“${state.dialogue.text}”`, w - 48);
  lines.forEach((line, i) => ctx.fillText(line, x + 24, y + 64 + i * 27));
  ctx.restore();
}

// The last three log lines, small in the corner, so the story can be re-read.
export function drawLog(ctx, state) {
  if (!state.showLog) return;
  ctx.save();
  ctx.fillStyle = "rgba(10,18,26,0.94)";
  ctx.strokeStyle = "rgba(240,214,150,0.6)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(240, 110, 800, 430, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 24px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("Story log  (L or click to close)", 272, 152);
  ctx.font = "18px Georgia, serif"; ctx.fillStyle = "#e6efec";
  const lines = [];
  for (const entry of state.log.slice(-14)) lines.push(...wrapText(ctx, entry, 736));
  lines.slice(-15).forEach((line, i) => ctx.fillText(line, 272, 190 + i * 24));
  ctx.restore();
}
