// inventory.js — one job: item definitions, icons, and the inventory strip.

export const ITEMS = {
  can:      { name: "Watering can",      blurb: "Empty, tin, dented by a decade of ferns." },
  fullCan:  { name: "Rainwater can",     blurb: "Cold rainwater, smelling of slate and sky." },
  petal:    { name: "Moonpetal",         blurb: "It hums faintly, like a note held underwater." },
  crank:    { name: "Crank handle",      blurb: "Iron, square-shafted. Made for the pump." },
  oil:      { name: "Oil can",           blurb: "Machine oil. One good squeeze left." },
  key:      { name: "Brass key",         blurb: "Green with age, stamped with a bell." },
};

export const STRIP = { x: 24, y: 706, w: 1232, h: 78, slot: 104, gap: 12, firstX: 242 };

export function inventorySlotRect(index) {
  return { x: STRIP.firstX + index * (STRIP.slot + STRIP.gap), y: STRIP.y + 8, w: STRIP.slot, h: 62 };
}

export function itemAtPoint(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = inventorySlotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return state.inventory[i];
  }
  return null;
}

// Small painted icons, drawn with paths so no image files are needed.
export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  if (id === "can" || id === "fullCan") {
    ctx.fillStyle = id === "fullCan" ? "#7fb2c9" : "#b9c4c9";
    ctx.strokeStyle = "#33424d";
    ctx.beginPath(); ctx.roundRect(-20, -8, 34, 28, 5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, 2); ctx.lineTo(30, -14); ctx.lineTo(35, -8); ctx.lineTo(16, 10); ctx.stroke();
    ctx.beginPath(); ctx.arc(-4, -12, 12, Math.PI, 0); ctx.stroke();
    if (id === "fullCan") { ctx.fillStyle = "#2e7fb8"; ctx.fillRect(-17, -4, 28, 7); }
  } else if (id === "petal") {
    ctx.fillStyle = "#ffe9a8"; ctx.strokeStyle = "#a87b1f";
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.bezierCurveTo(18, -8, 16, 14, 0, 24);
    ctx.bezierCurveTo(-16, 14, -18, -8, 0, -24); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 20); ctx.stroke();
  } else if (id === "crank") {
    ctx.strokeStyle = "#3c4650"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-22, 18); ctx.lineTo(-22, -8); ctx.lineTo(12, -8); ctx.stroke();
    ctx.fillStyle = "#8a5a33"; ctx.strokeStyle = "#4c2f18"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(10, -16, 22, 16, 7); ctx.fill(); ctx.stroke();
  } else if (id === "oil") {
    ctx.fillStyle = "#c96f3b"; ctx.strokeStyle = "#5e2f16";
    ctx.beginPath(); ctx.moveTo(-16, 20); ctx.lineTo(-10, -6); ctx.lineTo(10, -6); ctx.lineTo(16, 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(4, -6); ctx.lineTo(24, -24); ctx.stroke();
    ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.arc(0, 8, 6, 0, Math.PI * 2); ctx.fill();
  } else if (id === "key") {
    ctx.strokeStyle = "#c99a2e"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(-14, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(28, 0); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(18, 11); ctx.moveTo(28, 0); ctx.lineTo(28, 14); ctx.stroke();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  const { x, y, w, h } = STRIP;
  ctx.save();
  ctx.fillStyle = "rgba(16,26,34,0.92)";
  ctx.strokeStyle = "rgba(240,214,150,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#f0d696";
  ctx.font = "bold 21px Georgia, serif";
  ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText("INVENTORY", x + 22, y + 30);
  ctx.fillStyle = "#9fb6c4";
  ctx.font = "15px Georgia, serif";
  ctx.fillText(state.selected ? `Using: ${ITEMS[state.selected].name}` : "Click item, then hotspot", x + 22, y + 56);
  if (state.inventory.length === 0) {
    ctx.fillStyle = "#7d94a5"; ctx.font = "italic 19px Georgia, serif";
    ctx.fillText("(empty — click things in the scene to pick them up)", STRIP.firstX + 10, y + 40);
  }
  state.inventory.forEach((id, i) => {
    const r = inventorySlotRect(i);
    const sel = state.selected === id;
    ctx.fillStyle = sel ? "#3d5a43" : "#22333f";
    ctx.strokeStyle = sel ? "#ffe9a8" : "#5b7688";
    ctx.lineWidth = sel ? 3 : 2;
    ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, 10); ctx.fill(); ctx.stroke();
    drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 24, 0.82);
    ctx.fillStyle = "#eef4f2"; ctx.font = "bold 12.5px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(ITEMS[id].name, r.x + r.w / 2, r.y + 53);
  });
  ctx.restore();
}
