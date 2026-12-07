// art.js — one job: painting the three scenes and the two characters on canvas.
// Everything is drawn with paths and gradients; the game loads no image files.

function sky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, 700);
  g.addColorStop(0, top); g.addColorStop(0.55, mid); g.addColorStop(1, low);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 706);
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0);
  ctx.bezierCurveTo(len * 0.4, -len * 0.22, len * 0.8, -len * 0.1, len, 0);
  ctx.bezierCurveTo(len * 0.8, len * 0.16, len * 0.4, len * 0.2, 0, 0);
  ctx.fill(); ctx.restore();
}
function fern(ctx, x, y, scale, color) {
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    leaf(ctx, x, y, (70 + (i % 3) * 22) * scale, a, color);
  }
}
function pot(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 3, y + h); ctx.lineTo(x - w / 3, y + h); ctx.closePath(); ctx.fill();
  ctx.fillRect(x - w / 2 - 5, y - 10, w + 10, 13);
}
function stoneFloor(ctx, y, base, line) {
  ctx.fillStyle = base; ctx.fillRect(0, y, 1280, 706 - y);
  ctx.strokeStyle = line; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.moveTo(i * 165 - 60, 706); ctx.lineTo(i * 140 + 90, y); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(0, y + 34); ctx.lineTo(1280, y + 34); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, y + 78); ctx.lineTo(1280, y + 78); ctx.stroke();
}
function lamp(ctx, x, y, t) {
  ctx.strokeStyle = "#2c3844"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.lineTo(x, y - 18); ctx.stroke();
  glow(ctx, x, y, 95 + Math.sin(t * 3 + x) * 6, "rgba(255,196,92,0.5)");
  ctx.fillStyle = "#3a2c1c"; ctx.beginPath(); ctx.roundRect(x - 17, y - 20, 34, 42, 8); ctx.fill();
  ctx.fillStyle = "#ffd98a"; ctx.beginPath(); ctx.roundRect(x - 11, y - 13, 22, 28, 6); ctx.fill();
}
function rainStreaks(ctx, t, alpha) {
  ctx.strokeStyle = `rgba(190,220,240,${alpha})`; ctx.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const x = ((i * 173) % 1280) + Math.sin(i) * 8;
    const y = ((i * 211 + t * 420) % 640);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 26); ctx.stroke();
  }
}

// Mira, the botanist: teal coat, amber scarf, readable silhouette, walks.
export function drawMira(ctx, x, y, facing, walkPhase, moving) {
  const bob = moving ? Math.abs(Math.sin(walkPhase)) * 5 : Math.sin(walkPhase * 0.4) * 1.5;
  const swing = moving ? Math.sin(walkPhase) * 16 : 0;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(facing, 1);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 6 + bob, 42, 9, 0, 0, Math.PI * 2); ctx.fill();
  // legs and boots
  ctx.strokeStyle = "#26313d"; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, -72); ctx.lineTo(-8 + swing, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -72); ctx.lineTo(10 - swing, -6); ctx.stroke();
  ctx.fillStyle = "#171d24";
  ctx.fillRect(-20 + swing, -12, 26, 10); ctx.fillRect(-2 - swing, -12, 26, 10);
  // coat
  const coat = ctx.createLinearGradient(0, -190, 0, -60);
  coat.addColorStop(0, "#2e7d78"); coat.addColorStop(1, "#17494f");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-24, -182); ctx.bezierCurveTo(-34, -120, -38, -84, -30, -58);
  ctx.lineTo(30, -58); ctx.bezierCurveTo(36, -100, 32, -150, 22, -182);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f0d696"; ctx.fillRect(-3, -176, 6, 108);
  // arm reaching forward
  ctx.strokeStyle = "#1f5f5c"; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(14, -168); ctx.lineTo(38, -118 + swing * 0.4); ctx.stroke();
  ctx.fillStyle = "#e8b48c"; ctx.beginPath(); ctx.arc(40, -114 + swing * 0.4, 8, 0, Math.PI * 2); ctx.fill();
  // satchel
  ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.roundRect(-40, -118, 30, 34, 6); ctx.fill();
  ctx.fillStyle = "#c99a2e"; ctx.fillRect(-30, -104, 10, 8);
  // head, hair bun, scarf
  ctx.fillStyle = "#e8b48c"; ctx.beginPath(); ctx.arc(2, -204, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#3a2418";
  ctx.beginPath(); ctx.arc(-4, -216, 20, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-20, -224, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#22303c"; ctx.beginPath(); ctx.arc(11, -204, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8c4a2f"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(10, -194, 7, 0.2, 1.5); ctx.stroke();
  ctx.fillStyle = "#e8a33d";
  ctx.beginPath(); ctx.roundRect(-18, -188, 42, 15, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-14, -176); ctx.lineTo(-24, -138); ctx.lineTo(-6, -140); ctx.lineTo(-2, -176); ctx.fill();
  ctx.restore();
}

// Pip, the clockwork gardener: brass dome head, key in his back, watering arm.
export function drawPip(ctx, x, y, t, awake) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath(); ctx.ellipse(0, 6, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5e4a26"; ctx.lineWidth = 11; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-8, -66); ctx.lineTo(-14, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -66); ctx.lineTo(16, -4); ctx.stroke();
  const body = ctx.createLinearGradient(0, -180, 0, -60);
  body.addColorStop(0, "#c99a4a"); body.addColorStop(1, "#7d5a26");
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.roundRect(-30, -178, 62, 118, 26); ctx.fill();
  ctx.strokeStyle = "#4c3814"; ctx.lineWidth = 3; ctx.stroke();
  // chest gauge: needle moves once he has his petal back
  ctx.fillStyle = "#f4ead2"; ctx.beginPath(); ctx.arc(1, -128, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const na = awake ? -0.7 + Math.sin(t * 2) * 0.25 : 2.4;
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(1, -128); ctx.lineTo(1 + Math.cos(na) * 14, -128 + Math.sin(na) * 14); ctx.stroke();
  // arms
  ctx.strokeStyle = "#8a6a30"; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(-28, -160); ctx.lineTo(-52, -104); ctx.stroke();
  const wave = awake ? Math.sin(t * 2.4) * 10 : 0;
  ctx.beginPath(); ctx.moveTo(30, -160); ctx.lineTo(56, -128 + wave); ctx.stroke();
  ctx.fillStyle = "#5e4a26";
  ctx.beginPath(); ctx.arc(-54, -100, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(58, -126 + wave, 9, 0, Math.PI * 2); ctx.fill();
  // dome head with glowing eyes
  const head = ctx.createLinearGradient(0, -248, 0, -178);
  head.addColorStop(0, "#e3bc72"); head.addColorStop(1, "#9a742f");
  ctx.fillStyle = head;
  ctx.beginPath(); ctx.arc(1, -196, 34, Math.PI, 0); ctx.lineTo(35, -178); ctx.lineTo(-33, -178); ctx.closePath(); ctx.fill(); ctx.stroke();
  glow(ctx, -12, -202, 26, awake ? "rgba(140,255,210,0.55)" : "rgba(140,255,210,0.18)");
  glow(ctx, 15, -202, 26, awake ? "rgba(140,255,210,0.55)" : "rgba(140,255,210,0.18)");
  ctx.fillStyle = awake ? "#b8ffe0" : "#5f7a6e";
  ctx.beginPath(); ctx.arc(-12, -202, 6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(15, -202, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4c3814"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(1, -186, 12, 0.25, Math.PI - 0.25); ctx.stroke();
  // wind-up key, turning slowly when awake
  ctx.save(); ctx.translate(-40, -150); ctx.rotate(awake ? t * 0.9 : 0.6);
  ctx.strokeStyle = "#d9b45f"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-20, 0); ctx.stroke();
  ctx.beginPath(); ctx.arc(-28, -10, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(-28, 10, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.restore();
}

export function paintConservatory(ctx, state, t) {
  sky(ctx, "#1b2f47", "#33506b", "#5d7d84");
  // moon and storm clouds beyond the glass
  glow(ctx, 1060, 118, 150, "rgba(240,240,210,0.5)");
  ctx.fillStyle = "#f2ecd4"; ctx.beginPath(); ctx.arc(1060, 118, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(30,44,62,0.85)";
  for (const [cx, cy, r] of [[220, 92, 90], [430, 66, 70], [760, 84, 96], [1180, 60, 80]]) {
    ctx.beginPath(); ctx.ellipse(cx + Math.sin(t * 0.2 + cx) * 8, cy, r, r * 0.34, 0, 0, Math.PI * 2); ctx.fill();
  }
  rainStreaks(ctx, t, 0.28);
  // glass dome ribs
  ctx.strokeStyle = "rgba(190,225,235,0.5)"; ctx.lineWidth = 5;
  for (const rx of [618, 500, 382, 264]) {
    ctx.beginPath(); ctx.ellipse(640, 566, rx, 496, 0, Math.PI, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i <= 6; i++) {
    ctx.beginPath(); ctx.moveTo(60 + i * 193, 560);
    ctx.quadraticCurveTo(120 + i * 173, 180, 640, 72);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const yy of [150, 260, 380]) { ctx.beginPath(); ctx.moveTo(30, yy); ctx.quadraticCurveTo(640, yy - 90, 1250, yy); ctx.stroke(); }
  stoneFloor(ctx, 560, "#3d4a4a", "rgba(20,30,30,0.6)");
  // back planters and ferns
  fern(ctx, 120, 566, 1.25, "#1e5c3f"); fern(ctx, 250, 574, 0.95, "#2a7350");
  fern(ctx, 980, 570, 1.1, "#1e5c3f"); fern(ctx, 1130, 578, 0.9, "#357a52");
  pot(ctx, 120, 566, 92, 58, "#8a4a33"); pot(ctx, 980, 570, 86, 54, "#7a4230");
  // moonflower on its trellis (left-centre hotspot)
  ctx.strokeStyle = "#4c3a26"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(300, 580); ctx.lineTo(300, 330); ctx.moveTo(392, 580); ctx.lineTo(392, 330); ctx.stroke();
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(300, 560 - i * 52); ctx.lineTo(392, 530 - i * 52); ctx.stroke(); }
  for (let i = 0; i < 12; i++) leaf(ctx, 306 + (i % 4) * 26, 545 - i * 17, 46, -0.7 + (i % 3) * 0.5, i % 2 ? "#2a7350" : "#1e5c3f");
  const bloomed = state.flags.bloomed;
  if (bloomed) glow(ctx, 346, 356, 120, "rgba(255,233,168,0.65)");
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    ctx.save(); ctx.translate(346, 356); ctx.rotate(a);
    ctx.fillStyle = bloomed ? "#fff3c4" : "#7d94a5";
    ctx.beginPath(); ctx.ellipse(30, 0, bloomed ? 34 : 18, bloomed ? 15 : 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = bloomed ? "#ffcf5e" : "#54687a";
  ctx.beginPath(); ctx.arc(346, 356, bloomed ? 17 : 12, 0, Math.PI * 2); ctx.fill();
  // rain barrel (centre hotspot)
  ctx.fillStyle = "#5e4230"; ctx.beginPath(); ctx.roundRect(596, 470, 104, 116, 10); ctx.fill();
  ctx.strokeStyle = "#2e2015"; ctx.lineWidth = 4;
  for (const yy of [492, 528, 564]) { ctx.beginPath(); ctx.moveTo(596, yy); ctx.lineTo(700, yy); ctx.stroke(); }
  ctx.fillStyle = "#3f8fc2"; ctx.beginPath(); ctx.ellipse(648, 472, 50, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(220,245,255,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(648, 472, 26 + Math.sin(t * 2.4) * 5, 6, 0, 0, Math.PI * 2); ctx.stroke();
  // watering can on the bench until taken
  ctx.fillStyle = "#4c3a26"; ctx.fillRect(452, 540, 118, 12); ctx.fillRect(462, 552, 10, 36); ctx.fillRect(548, 552, 10, 36);
  if (!state.flags.tookCan) {
    ctx.fillStyle = "#b9c4c9"; ctx.strokeStyle = "#33424d"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(486, 502, 44, 38, 6); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(530, 512); ctx.lineTo(556, 492); ctx.stroke();
    ctx.beginPath(); ctx.arc(508, 500, 15, Math.PI, 0); ctx.stroke();
  }
  // tool cabinet (right-centre hotspot)
  ctx.fillStyle = "#33503f"; ctx.beginPath(); ctx.roundRect(806, 386, 118, 200, 8); ctx.fill();
  ctx.strokeStyle = "#16281e"; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(865, 386); ctx.lineTo(865, 586); ctx.stroke();
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("TOOLS", 865, 416);
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = "#101c14"; ctx.fillRect(814, 428, 102, 150);
    if (!state.flags.tookCrank) {
      ctx.strokeStyle = "#c8d2d8"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(846, 540); ctx.lineTo(846, 478); ctx.lineTo(884, 478); ctx.stroke();
      ctx.fillStyle = "#8a5a33"; ctx.beginPath(); ctx.roundRect(882, 468, 28, 20, 8); ctx.fill();
    }
  } else {
    ctx.fillStyle = "#c99a2e"; ctx.beginPath(); ctx.arc(852, 500, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(878, 500, 7, 0, Math.PI * 2); ctx.fill();
  }
  // door to the pump room (right hotspot)
  ctx.fillStyle = "#243b4d"; ctx.beginPath(); ctx.roundRect(1152, 372, 96, 214, 8); ctx.fill();
  ctx.strokeStyle = "#f0d696"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("PUMP", 1200, 404); ctx.fillText("ROOM →", 1200, 426);
  ctx.fillStyle = "#c99a2e"; ctx.beginPath(); ctx.arc(1170, 486, 7, 0, Math.PI * 2); ctx.fill();
  lamp(ctx, 180, 210, t); lamp(ctx, 1080, 196, t);
  drawPip(ctx, 760, 604, t, state.flags.gavePetal);
}

export function paintPumpRoom(ctx, state, t) {
  sky(ctx, "#2a2118", "#3d2f20", "#54402a");
  ctx.fillStyle = "#33281c"; ctx.fillRect(0, 90, 1280, 470);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3;
  for (let y = 130; y < 560; y += 54) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke(); }
  for (let x = 40; x < 1280; x += 150) { ctx.beginPath(); ctx.moveTo(x, 90); ctx.lineTo(x, 560); ctx.stroke(); }
  stoneFloor(ctx, 560, "#4a4034", "rgba(20,16,10,0.6)");
  // pipes along the wall
  ctx.strokeStyle = "#7a8a94"; ctx.lineWidth = 26; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 170); ctx.lineTo(1280, 170); ctx.stroke();
  ctx.strokeStyle = "#5b6a73"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 158); ctx.lineTo(1280, 158); ctx.stroke();
  ctx.strokeStyle = "#7a8a94"; ctx.lineWidth = 20;
  ctx.beginPath(); ctx.moveTo(640, 170); ctx.lineTo(640, 330); ctx.stroke();
  // pressure gauge
  ctx.fillStyle = "#f4ead2"; ctx.strokeStyle = "#4c3814"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(880, 262, 42, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  const pa = state.flags.pumpRunning ? -0.5 + Math.sin(t * 6) * 0.12 : 2.5;
  ctx.strokeStyle = "#b03a2e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(880, 262); ctx.lineTo(880 + Math.cos(pa) * 32, 262 + Math.sin(pa) * 32); ctx.stroke();
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("PRESSURE", 880, 330);
  // the great pump (centre hotspot)
  const px = 640, py = 470;
  ctx.fillStyle = "#5e2f22"; ctx.beginPath(); ctx.roundRect(px - 150, py - 40, 300, 156, 18); ctx.fill();
  ctx.strokeStyle = "#2e150e"; ctx.lineWidth = 4; ctx.stroke();
  const iron = ctx.createLinearGradient(px - 120, py - 190, px + 120, py);
  iron.addColorStop(0, "#8fa3ad"); iron.addColorStop(0.5, "#5b6a73"); iron.addColorStop(1, "#39454e");
  ctx.fillStyle = iron; ctx.beginPath(); ctx.arc(px, py - 66, 104, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#2c3844"; ctx.beginPath(); ctx.arc(px, py - 66, 62, 0, Math.PI * 2); ctx.fill();
  const spin = state.flags.pumpRunning ? t * 2.6 : 0.5;
  ctx.strokeStyle = "#c8d2d8"; ctx.lineWidth = 13; ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const a = spin + (i * Math.PI) / 2;
    ctx.beginPath(); ctx.moveTo(px, py - 66);
    ctx.lineTo(px + Math.cos(a) * 56, py - 66 + Math.sin(a) * 56); ctx.stroke();
  }
  ctx.fillStyle = "#c99a2e"; ctx.beginPath(); ctx.arc(px, py - 66, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("THE GREAT PUMP", px, py + 92);
  // crank socket on the side, rusty until oiled
  ctx.fillStyle = state.flags.oiledSocket ? "#c99a2e" : "#a85a33";
  ctx.beginPath(); ctx.arc(px + 128, py - 20, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#241a10"; ctx.fillRect(px + 120, py - 28, 16, 16);
  if (state.flags.crankFitted) {
    const ca = state.flags.pumpRunning ? t * 2.6 : 0.8;
    ctx.strokeStyle = "#d7dee3"; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(px + 128, py - 20);
    ctx.lineTo(px + 128 + Math.cos(ca) * 52, py - 20 + Math.sin(ca) * 52); ctx.stroke();
    ctx.fillStyle = "#8a5a33";
    ctx.beginPath(); ctx.arc(px + 128 + Math.cos(ca) * 58, py - 20 + Math.sin(ca) * 58, 13, 0, Math.PI * 2); ctx.fill();
  }
  if (state.flags.pumpRunning) {
    ctx.strokeStyle = "rgba(160,220,255,0.75)"; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      const yy = 196 + ((t * 260 + i * 46) % 130);
      ctx.beginPath(); ctx.moveTo(626, yy); ctx.lineTo(654, yy); ctx.stroke();
    }
  }
  // shelf with the oil can (left hotspot)
  ctx.fillStyle = "#4c3a26"; ctx.fillRect(96, 392, 210, 14); ctx.fillRect(110, 406, 12, 60); ctx.fillRect(282, 406, 12, 60);
  for (const [bx, c] of [[130, "#3f6d8e"], [168, "#7a4a6d"], [262, "#3f7d5c"]]) {
    ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(bx, 344, 30, 48, 6); ctx.fill();
    ctx.fillRect(bx + 9, 330, 12, 16);
  }
  if (!state.flags.tookOil) {
    ctx.fillStyle = "#c96f3b"; ctx.strokeStyle = "#5e2f16"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(206, 392); ctx.lineTo(214, 348); ctx.lineTo(240, 348); ctx.lineTo(248, 392); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(236, 348); ctx.lineTo(262, 322); ctx.stroke();
  }
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("OIL & TONICS", 201, 436);
  // flooded basin, drained once the pump runs (right hotspot)
  ctx.fillStyle = "#39454e"; ctx.beginPath(); ctx.roundRect(972, 478, 240, 108, 14); ctx.fill();
  ctx.strokeStyle = "#1c262e"; ctx.lineWidth = 4; ctx.stroke();
  if (!state.flags.pumpRunning) {
    ctx.fillStyle = "#2e6d9e"; ctx.beginPath(); ctx.roundRect(984, 492, 216, 80, 10); ctx.fill();
    ctx.strokeStyle = "rgba(220,245,255,0.7)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(1092, 524, 60 + Math.sin(t * 2) * 8, 10, 0, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.fillStyle = "#222d33"; ctx.beginPath(); ctx.roundRect(984, 492, 216, 80, 10); ctx.fill();
    if (!state.flags.tookKey) {
      glow(ctx, 1092, 534, 60, "rgba(255,217,138,0.55)");
      ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(1072, 534, 15, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1086, 534); ctx.lineTo(1126, 534); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1112, 534); ctx.lineTo(1112, 550); ctx.moveTo(1126, 534); ctx.lineTo(1126, 552); ctx.stroke();
    }
  }
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(state.flags.pumpRunning ? "DRAINED BASIN" : "FLOODED BASIN", 1092, 612);
  // doors
  ctx.fillStyle = "#243b4d"; ctx.beginPath(); ctx.roundRect(28, 372, 92, 214, 8); ctx.fill();
  ctx.strokeStyle = "#f0d696"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("← GLASS", 74, 404); ctx.fillText("HOUSE", 74, 426);
  ctx.fillStyle = state.flags.pumpRunning ? "#2c4a3a" : "#3a3a3a";
  ctx.beginPath(); ctx.roundRect(1160, 372, 92, 214, 8); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.fillText("BELL", 1206, 404); ctx.fillText("TOWER →", 1206, 426);
  lamp(ctx, 420, 250, t); lamp(ctx, 1040, 250, t);
}

export function paintBellTower(ctx, state, t) {
  sky(ctx, "#141f38", "#2c3f63", "#6d7fa8");
  glow(ctx, 220, 120, 170, "rgba(240,240,210,0.5)");
  ctx.fillStyle = "#f2ecd4"; ctx.beginPath(); ctx.arc(220, 120, 48, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 90; i++) {
    const sx = (i * 149) % 1280, sy = (i * 83) % 330;
    ctx.fillStyle = `rgba(255,255,240,${0.35 + 0.4 * Math.abs(Math.sin(t + i))})`;
    ctx.fillRect(sx, sy, 3, 3);
  }
  rainStreaks(ctx, t, 0.16);
  // distant rooftops and the storm sea
  ctx.fillStyle = "#1d2a44";
  ctx.beginPath(); ctx.moveTo(0, 560);
  for (let x = 0; x <= 1280; x += 128) ctx.lineTo(x, 520 + ((x * 7) % 46));
  ctx.lineTo(1280, 560); ctx.closePath(); ctx.fill();
  stoneFloor(ctx, 560, "#46536b", "rgba(16,24,40,0.65)");
  // tower arch and the Dawn Bell (centre hotspot)
  ctx.fillStyle = "#55648a"; ctx.fillRect(430, 120, 52, 466); ctx.fillRect(798, 120, 52, 466);
  ctx.fillStyle = "#66779e"; ctx.beginPath(); ctx.roundRect(400, 84, 480, 58, 12); ctx.fill();
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 24px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("THE DAWN BELL", 640, 122);
  const swing = state.flags.bellRung ? Math.sin(t * 3.2) * 0.32 : Math.sin(t * 0.8) * 0.02;
  ctx.save(); ctx.translate(640, 150); ctx.rotate(swing);
  ctx.strokeStyle = "#2c2114"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 46); ctx.stroke();
  const bell = ctx.createLinearGradient(-110, 40, 110, 260);
  bell.addColorStop(0, "#f4d98a"); bell.addColorStop(0.5, "#c99a2e"); bell.addColorStop(1, "#8a6414");
  ctx.fillStyle = bell;
  ctx.beginPath();
  ctx.moveTo(-34, 46); ctx.bezierCurveTo(-88, 90, -96, 180, -118, 238);
  ctx.lineTo(118, 238); ctx.bezierCurveTo(96, 180, 88, 90, 34, 46);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#5e430c"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = "#8a6414"; ctx.fillRect(-122, 232, 244, 20);
  ctx.fillStyle = "#5e430c"; ctx.beginPath(); ctx.arc(0, 268, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath(); ctx.ellipse(-52, 140, 20, 74, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (state.flags.bellRung) {
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = `rgba(255,233,168,${0.55 - i * 0.15})`; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(640, 330, 150 + i * 64 + Math.sin(t * 3) * 8, -0.5, Math.PI + 0.5); ctx.stroke();
    }
    glow(ctx, 640, 330, 340, "rgba(255,217,138,0.4)");
  }
  // bell rope with ivy (right hotspot)
  ctx.strokeStyle = "#8a6a42"; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(884, 150); ctx.quadraticCurveTo(872, 340, 888, 540); ctx.stroke();
  ctx.fillStyle = "#6d4f2a"; ctx.beginPath(); ctx.arc(888, 548, 15, 0, Math.PI * 2); ctx.fill();
  if (!state.flags.ropeFreed) {
    for (let i = 0; i < 11; i++) leaf(ctx, 884 + Math.sin(i * 2.2) * 16, 210 + i * 30, 44, i % 2 ? 0.5 : 2.4, i % 2 ? "#2a7350" : "#1e5c3f");
  }
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("BELL ROPE", 888, 592);
  // iron gate (left hotspot), open once unlocked
  ctx.strokeStyle = "#1c262e"; ctx.lineWidth = 9;
  const gateX = state.flags.gateOpen ? 96 : 150;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(gateX + i * 34, 360); ctx.lineTo(gateX + i * 34, 586); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(gateX - 8, 404); ctx.lineTo(gateX + 180, 404); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gateX - 8, 540); ctx.lineTo(gateX + 180, 540); ctx.stroke();
  if (!state.flags.gateOpen) {
    ctx.fillStyle = "#c99a2e"; ctx.beginPath(); ctx.roundRect(226, 462, 44, 52, 8); ctx.fill();
    ctx.strokeStyle = "#5e430c"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(248, 462, 17, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = "#241a10"; ctx.beginPath(); ctx.arc(248, 484, 7, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#f0d696"; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(state.flags.gateOpen ? "GATE OPEN" : "LOCKED GATE", 238, 624);
  // plaque (far-right hotspot) and door back
  ctx.fillStyle = "#3d4a63"; ctx.beginPath(); ctx.roundRect(1030, 420, 150, 96, 10); ctx.fill();
  ctx.strokeStyle = "#f0d696"; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = "#eef4f2"; ctx.font = "italic 16px Georgia, serif";
  ctx.fillText("“Ring at dawn,", 1105, 452);
  ctx.fillText("storm turns home.”", 1105, 476);
  ctx.fillStyle = "#243b4d"; ctx.beginPath(); ctx.roundRect(28, 372, 92, 214, 8); ctx.fill();
  ctx.strokeStyle = "#f0d696"; ctx.stroke();
  ctx.fillStyle = "#ffd98a"; ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("← PUMP", 74, 404); ctx.fillText("ROOM", 74, 426);
  lamp(ctx, 360, 300, t); lamp(ctx, 960, 300, t);
}

export const PAINTERS = {
  conservatory: paintConservatory,
  pump: paintPumpRoom,
  bell: paintBellTower,
};
