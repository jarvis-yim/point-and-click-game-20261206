// state.js — one job: the adventure's state, score, objectives and save-free reset.

export const SCENES = {
  conservatory: "The Glass Conservatory",
  pump: "The Pump Room",
  bell: "The Dawn Bell Tower",
};

export function createState() {
  return {
    scene: "conservatory",
    started: false,
    finished: false,
    score: 0,
    maxScore: 120,
    elapsed: 0,
    mira: { x: 430, y: 612, targetX: 430, facing: 1, walkPhase: 0 },
    inventory: [],
    selected: null,
    flags: {
      metPip: false, heardPump: false, heardBell: false, tookCan: false,
      filledCan: false, bloomed: false, gavePetal: false, cabinetOpen: false,
      tookCrank: false, tookOil: false, oiledSocket: false, crankFitted: false,
      pumpRunning: false, tookKey: false, gateOpen: false, ropeFreed: false,
      bellRung: false, readPlaque: false, smelledFlower: false,
    },
    dialogue: null,      // { speaker, text, choices: [{label, action}] }
    log: [],
    toast: "",
    toastUntil: 0,
    hover: null,
    cursor: { x: 640, y: 400 },
    hintIndex: 0,
  };
}

export function addScore(state, points, why) {
  state.score = Math.min(state.maxScore, state.score + points);
  state.log.push(`+${points} — ${why}`);
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((x) => x !== id);
  if (state.selected === id) state.selected = null;
}

// The objective tracker always names the next story beat, never a raw verb list.
export function currentObjective(state) {
  const f = state.flags;
  if (state.finished) return "The Dawn Bell has rung. The storm turns away.";
  if (!f.metPip) return "Objective: Talk to Pip, the clockwork gardener";
  if (!f.tookCan) return "Objective: Find a way to water the moonflower";
  if (!f.filledCan) return "Objective: Fill the watering can at the rain barrel";
  if (!f.bloomed) return "Objective: Water the moonflower so it blooms";
  if (!f.gavePetal) return "Objective: Give the moonpetal to Pip";
  if (!f.tookCrank) return "Objective: Take the crank handle from the tool cabinet";
  if (!f.tookOil) return "Objective: Find oil for the rusted pump socket (Pump Room, right door)";
  if (!f.oiledSocket) return "Objective: Oil the rusted pump socket";
  if (!f.crankFitted) return "Objective: Fit the crank handle to the pump";
  if (!f.pumpRunning) return "Objective: Turn the crank and start the pump";
  if (!f.tookKey) return "Objective: Search the drained basin for what the water hid";
  if (!f.gateOpen) return "Objective: Unlock the bell gate with the brass key";
  if (!f.ropeFreed) return "Objective: Free the bell rope from the ivy";
  return "Objective: Ring the Dawn Bell!";
}

export function progressPercent(state) {
  const done = Object.values(state.flags).filter(Boolean).length;
  const total = Object.keys(state.flags).length;
  return Math.round((done / total) * 100);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
