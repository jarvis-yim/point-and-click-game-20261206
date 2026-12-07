// story.js — one job: hotspots and the puzzle chain that solves the adventure.
// Puzzles follow the story: water wakes the flower, the flower wakes Pip,
// Pip opens the cabinet, the crank and oil wake the pump, the drained basin
// hides the key, the key opens the gate, free hands ring the bell.

import { addScore, giveItem, hasItem, removeItem } from "./state.js";
import { say, narrate } from "./dialogue.js";

// Hotspot rectangles in the 1280x800 stage. walkX is where Mira stands to use it.
export const HOTSPOTS = {
  conservatory: [
    { id: "moonflower", label: "Moonflower", verb: "Examine", x: 292, y: 318, w: 116, h: 268, walkX: 430 },
    { id: "bench", label: "Watering can", verb: "Take", x: 448, y: 486, w: 126, h: 104, walkX: 510 },
    { id: "barrel", label: "Rain barrel", verb: "Use", x: 590, y: 456, w: 118, h: 140, walkX: 648 },
    { id: "pip", label: "Pip, clockwork gardener", verb: "Talk to", x: 700, y: 372, w: 130, h: 258, walkX: 660 },
    { id: "cabinet", label: "Tool cabinet", verb: "Open", x: 800, y: 380, w: 132, h: 212, walkX: 865 },
    { id: "pumpDoor", label: "Door to Pump Room", verb: "Go through", x: 1146, y: 366, w: 104, h: 226, walkX: 1130 },
  ],
  pump: [
    { id: "glassDoor", label: "Door to Glass House", verb: "Go through", x: 22, y: 366, w: 104, h: 226, walkX: 170 },
    { id: "shelf", label: "Oil & tonics shelf", verb: "Search", x: 90, y: 316, w: 222, h: 130, walkX: 210 },
    { id: "pumpMachine", label: "The Great Pump", verb: "Examine", x: 486, y: 300, w: 308, h: 292, walkX: 600 },
    { id: "socket", label: "Rusted crank socket", verb: "Examine", x: 742, y: 420, w: 76, h: 76, walkX: 720 },
    { id: "basin", label: "Basin", verb: "Search", x: 966, y: 470, w: 252, h: 148, walkX: 1040 },
    { id: "bellDoor", label: "Door to Bell Tower", verb: "Go through", x: 1154, y: 366, w: 104, h: 226, walkX: 1110 },
  ],
  bell: [
    { id: "pumpDoorBack", label: "Door to Pump Room", verb: "Go through", x: 22, y: 366, w: 104, h: 226, walkX: 170 },
    { id: "gate", label: "Iron gate", verb: "Examine", x: 140, y: 352, w: 200, h: 244, walkX: 380 },
    { id: "bell", label: "The Dawn Bell", verb: "Ring", x: 512, y: 140, w: 256, h: 300, walkX: 640 },
    { id: "rope", label: "Bell rope", verb: "Pull", x: 836, y: 150, w: 104, h: 448, walkX: 830 },
    { id: "plaque", label: "Brass plaque", verb: "Read", x: 1024, y: 414, w: 162, h: 108, walkX: 1010 },
  ],
};

export function hotspotAt(state, x, y) {
  const list = HOTSPOTS[state.scene] || [];
  // smallest matching rectangle wins, so the socket beats the pump behind it
  let best = null;
  for (const h of list) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) {
      if (!best || h.w * h.h < best.w * best.h) best = h;
    }
  }
  return best;
}

function pipTalk(state) {
  const f = state.flags;
  if (!f.metPip) {
    f.metPip = true; f.heardPump = true; f.heardBell = true;
    addScore(state, 10, "Met Pip and learned the trouble");
    say(state, "Pip",
      "Mira! Thank the gears. The storm is coming and the Dawn Bell must ring, but my heart-spring has run down. A moonpetal would wind me true again.",
      [
        { label: "“Where do I find a moonpetal?”", action: "askPetal" },
        { label: "“What else is broken?”", action: "askBroken" },
      ]);
    return;
  }
  if (f.gavePetal && !f.tookCrank) {
    say(state, "Pip", "I remember — you woke me with the petal. The cabinet is open; take the crank, and mind the rusted socket.");
    return;
  }
  if (f.pumpRunning) {
    say(state, "Pip", "Hear that? The pump sings again because of you. Now — the bell, Mira. Ring it before the storm lands.");
    return;
  }
  say(state, "Pip", "The moonflower only blooms for rainwater, dear. Barrel's behind me, can's on the bench. I believe in you.");
}

export function dialogueAction(state, action) {
  if (action === "askPetal") {
    say(state, "Pip", "From the moonflower on the trellis — but it sleeps dry. Water it with rainwater and it will bloom and spare a petal.",
      [{ label: "“And the pump and bell?”", action: "askBroken" }]);
  } else if (action === "askBroken") {
    say(state, "Pip", "The pump has flooded its basin and its crank is locked in my cabinet. The bell gate is locked too. One kindness at a time, Mira.");
  }
}

// Returns true when the click was understood. api: { goTo(scene), finish() }
export function interact(state, hotspot, api) {
  const f = state.flags;
  const sel = state.selected;
  const id = hotspot.id;

  // --- using a selected inventory item on a hotspot ---
  if (sel) {
    if (sel === "can" && id === "barrel") {
      removeItem(state, "can"); giveItem(state, "fullCan"); f.filledCan = true;
      addScore(state, 10, "Filled the can with rainwater");
      narrate(state, "Rainwater, cold and clean. The moonflower is thirsty for exactly this.");
      return true;
    }
    if (sel === "fullCan" && id === "moonflower") {
      removeItem(state, "fullCan"); giveItem(state, "can"); giveItem(state, "petal"); f.bloomed = true;
      addScore(state, 15, "The moonflower bloomed");
      narrate(state, "It blooms! And it lets one glowing petal fall into my hand. Pip, I'm coming.");
      return true;
    }
    if (sel === "petal" && id === "pip") {
      removeItem(state, "petal"); f.gavePetal = true; f.cabinetOpen = true;
      addScore(state, 15, "Woke Pip with the moonpetal");
      say(state, "Pip", "Oh… oh! My heart-spring turns again. You remembered me, Mira. The tool cabinet is open — take the crank handle inside.");
      return true;
    }
    if (sel === "oil" && (id === "socket" || id === "pumpMachine")) {
      removeItem(state, "oil"); f.oiledSocket = true;
      addScore(state, 10, "Oiled the rusted socket");
      narrate(state, "Oil first, force second. The socket turns freely now — the crank will fit.");
      return true;
    }
    if (sel === "crank" && (id === "socket" || id === "pumpMachine")) {
      if (!f.oiledSocket) { narrate(state, "The crank won't seat — the socket is rusted solid. It needs oil before force."); return true; }
      removeItem(state, "crank"); f.crankFitted = true;
      addScore(state, 10, "Fitted the crank handle");
      narrate(state, "The crank clicks home. One good turn should wake the pump.");
      return true;
    }
    if (sel === "key" && id === "gate") {
      f.gateOpen = true; state.selected = null;
      addScore(state, 10, "Unlocked the bell gate");
      narrate(state, "The brass key turns like it was oiled yesterday. The way to the rope is open.");
      return true;
    }
    narrate(state, "That doesn't belong there. Think about the story, not the inventory.");
    state.selected = null;
    return true;
  }

  // --- plain clicks ---
  switch (id) {
    case "pip": pipTalk(state); return true;
    case "moonflower":
      if (f.bloomed) narrate(state, "The moonflower glows on, generous. One petal was enough.");
      else if (!f.smelledFlower) {
        f.smelledFlower = true; addScore(state, 5, "Examined the moonflower");
        narrate(state, "Dry as paper, but alive. It wants rainwater — not tap water, rain.");
      } else narrate(state, "Still thirsty. Rainwater, from the barrel, in the can.");
      return true;
    case "bench":
      if (!f.tookCan) {
        f.tookCan = true; giveItem(state, "can"); addScore(state, 5, "Took the watering can");
        narrate(state, "The old tin can. Empty. The rain barrel will fix that.");
      } else narrate(state, "Just the bench now, and a ring where the can sat.");
      return true;
    case "barrel":
      narrate(state, hasItem(state, "can")
        ? "Rainwater to the brim. Click the can in my inventory, then click this barrel."
        : "Rainwater, gathered all autumn. I need something to carry it in.");
      return true;
    case "cabinet":
      if (!f.cabinetOpen) { narrate(state, "Locked, and Pip holds the only key — in his chest, by the look of it. He needs waking first."); return true; }
      if (!f.tookCrank) {
        f.tookCrank = true; giveItem(state, "crank"); addScore(state, 10, "Took the crank handle");
        narrate(state, "The crank handle, square-shafted for the pump. Pip remembered right.");
      } else narrate(state, "Empty shelves and a smell of machine oil.");
      return true;
    case "pumpDoor": api.goTo("pump"); return true;
    case "glassDoor": api.goTo("conservatory"); return true;
    case "bellDoor":
      if (!f.pumpRunning) { narrate(state, "The stair beyond is flooded to the knee. The pump has to drain it first."); return true; }
      api.goTo("bell"); return true;
    case "pumpDoorBack": api.goTo("pump"); return true;
    case "shelf":
      if (!f.tookOil) {
        f.tookOil = true; giveItem(state, "oil"); addScore(state, 5, "Found the oil can");
        narrate(state, "Machine oil, one good squeeze left. The rusted socket will drink it gladly.");
      } else narrate(state, "Tonics for plants, none for people. I leave them be.");
      return true;
    case "pumpMachine":
      if (f.pumpRunning) narrate(state, "She runs true and strong. The basin is drained, the stair is clear.");
      else if (f.crankFitted) {
        f.pumpRunning = true; addScore(state, 15, "Started the Great Pump");
        narrate(state, "Turn… turn… YES! Water rushes away. The basin drains — something brass glints at the bottom!");
      } else narrate(state, "A great iron heart, silent. Its crank socket is rusted; its crank is missing. Oil, then crank, then turn.");
      return true;
    case "socket":
      if (f.crankFitted) narrate(state, "The crank sits snug. Click the pump itself to turn it.");
      else if (f.oiledSocket) narrate(state, "Oiled and turning freely. Now it wants the crank handle.");
      else narrate(state, "Rusted solid. Forcing a crank in now would snap it. Oil first.");
      return true;
    case "basin":
      if (!f.pumpRunning) { narrate(state, "Black water to the brim. Whatever fell in there is staying until the pump drains it."); return true; }
      if (!f.tookKey) {
        f.tookKey = true; giveItem(state, "key"); addScore(state, 10, "Found the brass key");
        narrate(state, "A brass key, stamped with a bell. The bell gate, surely.");
      } else narrate(state, "Silt, a lost button, and my own reflection. Nothing more.");
      return true;
    case "gate":
      if (f.gateOpen) narrate(state, "Open. The rope is mine to pull.");
      else narrate(state, hasItem(state, "key")
        ? "Locked. Click the brass key in my inventory, then click this gate."
        : "Locked fast. Somewhere there's a brass key with a bell stamped on it.");
      return true;
    case "plaque":
      if (!f.readPlaque) { f.readPlaque = true; addScore(state, 5, "Read the plaque"); }
      narrate(state, "“Ring at dawn, storm turns home.” Grandmother's handwriting. No pressure, then.");
      return true;
    case "rope":
      if (!f.gateOpen) { narrate(state, "The rope hangs beyond the locked gate. Key first."); return true; }
      if (!f.ropeFreed) {
        f.ropeFreed = true; addScore(state, 5, "Freed the bell rope");
        narrate(state, "Ivy, years of it. I pull it away strand by strand… there. The rope runs free.");
      } else narrate(state, "The rope is free and waiting. Click the bell — or pull!");
      return true;
    case "bell":
      if (!f.gateOpen) { narrate(state, "I can't reach the rope through the locked gate."); return true; }
      if (!f.ropeFreed) { narrate(state, "The rope is strangled by ivy. Free it first — click the rope."); return true; }
      f.bellRung = true; addScore(state, 20, "Rang the Dawn Bell");
      api.finish();
      return true;
    default:
      return false;
  }
}
