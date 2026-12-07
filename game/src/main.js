// main.js — one job: wiring input, the frame loop, HUD and screenshot scenes.

import { createState, currentObjective, progressPercent, formatTime, SCENES } from "./state.js";
import { PAINTERS, drawMira } from "./art.js";
import { HOTSPOTS, hotspotAt, interact, dialogueAction } from "./story.js";
import { drawDialogue, drawLog, say, choiceAtPoint } from "./dialogue.js";
import { drawInventoryStrip, itemAtPoint, ITEMS } from "./inventory.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const statusEl = document.getElementById("status");
let state = createState();
state.mira.y = 604;
let pending = null; // hotspot Mira is walking toward
let audio = null;

const api = {
  goTo(scene) {
    state.scene = scene;
    state.mira.x = scene === "conservatory" ? 1080 : 200;
    state.mira.targetX = state.mira.x;
    say(state, "Mira", scene === "pump"
      ? "The Pump Room. Oil, iron, and that flooded basin."
      : scene === "bell"
        ? "The tower. There's the Dawn Bell — and a locked gate."
        : "Back in the glass house. Pip, the moonflower, the rain.");
  },
  finish() {
    state.finished = true;
    chime(true);
    say(state, "Pip", "You rang it, Mira! Listen — the storm is turning away. You remembered us all.");
  },
};

function chime(big) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const notes = big ? [392, 523, 659, 784] : [660];
    notes.forEach((freq, i) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq; osc.type = "sine";
      gain.gain.setValueAtTime(0.12, audio.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + i * 0.16 + 0.7);
      osc.connect(gain).connect(audio.destination);
      osc.start(audio.currentTime + i * 0.16);
      osc.stop(audio.currentTime + i * 0.16 + 0.75);
    });
  } catch { /* sound is a garnish, never a requirement */ }
}

function restart() {
  state = createState();
  state.mira.y = 604;
  state.started = true;
  pending = null;
  say(state, "Pip", "Mira? Is that you? My eyes are dim and the storm is coming…");
}

// Deterministic staged scenes for screenshots: ?shot=cover|pump|bell|ending
function stageShot(name) {
  restart();
  const f = state.flags;
  if (name === "cover") {
    Object.assign(f, { metPip: true, heardPump: true, heardBell: true, tookCan: true, filledCan: true, bloomed: true });
    state.inventory = ["fullCan", "petal"];
    state.score = 45; state.elapsed = 96;
    state.mira.x = 470; state.mira.targetX = 470;
    say(state, "Pip", "A glowing moonpetal! You watered the moonflower with rainwater — I knew you'd remember how.");
  } else if (name === "pump") {
    Object.assign(f, { metPip: true, tookCan: true, filledCan: true, bloomed: true, gavePetal: true, cabinetOpen: true, tookCrank: true, tookOil: true });
    state.scene = "pump";
    state.inventory = ["crank", "oil"];
    state.score = 70; state.elapsed = 214;
    state.mira.x = 430; state.mira.targetX = 430;
    say(state, "Mira", "Oil the rusted socket first, then fit the crank. Pip's cabinet held exactly what I needed.");
  } else if (name === "bell") {
    Object.assign(f, { metPip: true, tookCan: true, filledCan: true, bloomed: true, gavePetal: true, cabinetOpen: true, tookCrank: true, tookOil: true, oiledSocket: true, crankFitted: true, pumpRunning: true, tookKey: true, readPlaque: true });
    state.scene = "bell";
    state.inventory = ["can", "key"];
    state.score = 100; state.elapsed = 331;
    state.mira.x = 470; state.mira.targetX = 470;
    say(state, "Mira", "The brass key from the drained basin, a locked gate, and the Dawn Bell above it all.");
  } else if (name === "ending") {
    Object.assign(f, { metPip: true, heardPump: true, heardBell: true, tookCan: true, filledCan: true, bloomed: true, gavePetal: true, cabinetOpen: true, tookCrank: true, tookOil: true, oiledSocket: true, crankFitted: true, pumpRunning: true, tookKey: true, gateOpen: true, ropeFreed: true, bellRung: true, readPlaque: true, smelledFlower: true });
    state.scene = "bell";
    state.inventory = ["can", "key"];
    state.score = 120; state.elapsed = 402; state.finished = true;
    state.mira.x = 470; state.mira.targetX = 470;
    say(state, "Pip", "You rang the Dawn Bell, Mira! The storm turns home, and the glass house glows again.");
  }
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);
else say(state, "Pip", "Mira? Is that you? My eyes are dim and the storm is coming…");

function toStage(event) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - r.left) / r.width) * 1280,
    y: ((event.clientY - r.top) / r.height) * 800,
  };
}

const HUD_BUTTONS = [
  { id: "hint", label: "Hint (H)", x: 972, y: 14, w: 92, h: 40 },
  { id: "log", label: "Log (L)", x: 1074, y: 14, w: 92, h: 40 },
  { id: "restart", label: "Restart", x: 1176, y: 14, w: 92, h: 40 },
];

canvas.addEventListener("pointermove", (event) => {
  const p = toStage(event);
  state.cursor = p;
  state.hover = hotspotAt(state, p.x, p.y);
  canvas.style.cursor = state.hover || itemAtPoint(state, p.x, p.y) ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  const p = toStage(event);
  state.cursor = p;
  if (state.showLog) { state.showLog = false; return; }
  if (!state.started) { state.started = true; chime(false); return; }
  for (const b of HUD_BUTTONS) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      if (b.id === "log") state.showLog = true;
      if (b.id === "restart") restart();
      if (b.id === "hint") say(state, "Mira", currentObjective(state).replace("Objective: ", "Next: "));
      return;
    }
  }
  const choice = choiceAtPoint(state, p.x, p.y);
  if (choice) { dialogueAction(state, choice.action); chime(false); return; }
  const item = itemAtPoint(state, p.x, p.y);
  if (item) {
    state.selected = state.selected === item ? null : item;
    say(state, "Mira", `${ITEMS[item].name}. ${ITEMS[item].blurb}${state.selected ? " Now click where to use it." : ""}`);
    return;
  }
  const hotspot = hotspotAt(state, p.x, p.y);
  if (hotspot) {
    // Mira walks to the hotspot first; the action fires when she arrives.
    state.mira.targetX = hotspot.walkX;
    state.mira.facing = hotspot.walkX >= state.mira.x ? 1 : -1;
    pending = hotspot;
    if (Math.abs(state.mira.x - hotspot.walkX) < 14) { pending = null; interact(state, hotspot, api); }
    return;
  }
  if (p.y > 430 && p.y < 700) {
    state.mira.targetX = Math.max(70, Math.min(1210, p.x));
    state.mira.facing = state.mira.targetX >= state.mira.x ? 1 : -1;
    pending = null;
  }
});

window.addEventListener("keydown", (event) => {
  const k = event.key.toLowerCase();
  if (k === "l") state.showLog = !state.showLog;
  if (k === "h") say(state, "Mira", currentObjective(state).replace("Objective: ", "Next: "));
  if (k === "r") restart();
  if (k === "escape") { state.selected = null; state.showLog = false; }
  if (!state.started && (k === " " || k === "enter")) state.started = true;
});

function drawHotspotLabels() {
  ctx.save();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  for (const h of HOTSPOTS[state.scene]) {
    const hot = state.hover && state.hover.id === h.id;
    const cx = h.x + h.w / 2;
    const cy = Math.max(84, h.y - 16);
    ctx.font = hot ? "bold 19px Georgia, serif" : "bold 15px Georgia, serif";
    const label = hot ? `${h.verb} ${h.label}` : h.label;
    const w = ctx.measureText(label).width + 24;
    ctx.fillStyle = hot ? "rgba(61,90,67,0.96)" : "rgba(14,26,34,0.78)";
    ctx.strokeStyle = hot ? "#ffe9a8" : "rgba(240,214,150,0.65)";
    ctx.lineWidth = hot ? 3 : 1.5;
    ctx.beginPath(); ctx.roundRect(cx - w / 2, cy - 15, w, 30, 15); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.fillText(label, cx, cy + 1);
    if (hot) {
      ctx.strokeStyle = "rgba(255,233,168,0.9)"; ctx.lineWidth = 3;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.roundRect(h.x, h.y, h.w, h.h, 12); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawHud() {
  ctx.save();
  ctx.fillStyle = "rgba(10,18,26,0.88)";
  ctx.fillRect(0, 0, 1280, 68);
  ctx.strokeStyle = "rgba(240,214,150,0.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 68); ctx.lineTo(1280, 68); ctx.stroke();
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("The Clockwork Conservatory", 22, 24);
  ctx.fillStyle = "#cfe0e8"; ctx.font = "17px Georgia, serif";
  ctx.fillText(`${SCENES[state.scene]}   ·   Score ${state.score}/${state.maxScore}   ·   Progress ${progressPercent(state)}%   ·   Time ${formatTime(state.elapsed)}`, 22, 50);
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 18px Georgia, serif";
  const objective = currentObjective(state);
  ctx.fillText(objective.length > 62 ? `${objective.slice(0, 62)}…` : objective, 470, 24);
  for (const b of HUD_BUTTONS) {
    ctx.fillStyle = "#22333f"; ctx.strokeStyle = "#5b7688"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 9); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#eef4f2"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1);
    ctx.textAlign = "left";
  }
  ctx.restore();
}

function drawTitle() {
  ctx.save();
  ctx.fillStyle = "rgba(8,14,22,0.62)"; ctx.fillRect(0, 68, 1280, 638);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 64px Georgia, serif";
  ctx.fillText("The Clockwork Conservatory", 640, 250);
  ctx.fillStyle = "#eef4f2"; ctx.font = "26px Georgia, serif";
  ctx.fillText("A point-and-click adventure in three rooms", 640, 300);
  ctx.font = "21px Georgia, serif"; ctx.fillStyle = "#cfe0e8";
  ctx.fillText("Talk to Pip · water the moonflower · wake the pump · ring the Dawn Bell", 640, 348);
  ctx.fillText("Click hotspots to walk and use them. Click an inventory item, then a hotspot, to use it.", 640, 384);
  ctx.fillStyle = "#3d5a43"; ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(490, 430, 300, 64, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px Georgia, serif";
  ctx.fillText("▶  Begin the adventure", 640, 472);
  ctx.restore();
}

function drawEnding() {
  ctx.save();
  ctx.fillStyle = "rgba(8,14,22,0.45)"; ctx.fillRect(0, 68, 1280, 528);
  ctx.fillStyle = "rgba(14,28,38,0.96)";
  ctx.strokeStyle = "#ffe9a8"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(340, 168, 600, 300, 20); ctx.fill(); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 46px Georgia, serif";
  ctx.fillText("🔔 The Dawn Bell Rings!", 640, 238);
  ctx.fillStyle = "#eef4f2"; ctx.font = "24px Georgia, serif";
  ctx.fillText("The storm turns home. Pip glows, the pump sings,", 640, 288);
  ctx.fillText("and the moonflower keeps its light.", 640, 322);
  ctx.font = "bold 30px Georgia, serif"; ctx.fillStyle = "#b8ffe0";
  ctx.fillText(`Final score ${state.score}/${state.maxScore}   ·   Time ${formatTime(state.elapsed)}`, 640, 380);
  ctx.font = "20px Georgia, serif"; ctx.fillStyle = "#cfe0e8";
  ctx.fillText("Press R or Restart to play again", 640, 426);
  ctx.restore();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  if (state.started && !state.finished && !shot) state.elapsed += dt;
  // walking: fast enough to never leave the player waiting
  const dx = state.mira.targetX - state.mira.x;
  const moving = Math.abs(dx) > 4;
  if (moving) {
    const step = Math.sign(dx) * Math.min(Math.abs(dx), 340 * dt);
    state.mira.x += step;
    state.mira.walkPhase += dt * 11;
    state.mira.facing = dx > 0 ? 1 : -1;
  } else if (pending) {
    const hotspot = pending; pending = null;
    interact(state, hotspot, api);
    chime(false);
  }
  PAINTERS[state.scene](ctx, state, shot ? 12 : t);
  drawMira(ctx, state.mira.x, state.mira.y, state.mira.facing, state.mira.walkPhase, moving);
  if (state.started) drawHotspotLabels();
  drawHud();
  drawDialogue(ctx, state);
  drawInventoryStrip(ctx, state);
  if (!state.started) drawTitle();
  if (state.finished) drawEnding();
  drawLog(ctx, state);
  statusEl.textContent = `${currentObjective(state)}. Score ${state.score}.`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for headless playtesting; harmless in normal play.
window.__game = {
  get state() { return state; },
  clickHotspot(id) {
    const h = HOTSPOTS[state.scene].find((x) => x.id === id);
    if (h) { state.mira.x = h.walkX; state.mira.targetX = h.walkX; return interact(state, h, api); }
    return false;
  },
  select(id) { state.selected = id; },
  restart,
};
