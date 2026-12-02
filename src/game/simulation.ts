import {
  AMBASSADOR_GIFT_COOLDOWN_SEC,
  ANIMAL_NAMES,
  BREEDS,
  BREED_BASE_SEC,
  BREED_BOOST_SEC,
  BUILDINGS,
  CALF_NAMES,
  CORE_BOUNDS,
  CROPS,
  DAIRY_RECIPES,
  EXPANSION_ZONES,
  FEEDS,
  GRID_SIZE,
  HEATWAVE_DURATION_SEC,
  HELPER_HIRE_COST,
  HELPER_UPGRADE_COST,
  KAPILA_SHOP_LEVELS,
  MAX_CRAFT_QUEUE,
  MILK_CYCLE_SEC,
  SAVE_KEY,
  STARTER_TASKS,
  SUNNY_DURATION_SEC,
  VAN_TRIP_SEC,
} from "./config";
import type {
  ActionResult,
  Animal,
  BreedId,
  BreedingJob,
  Building,
  BuildingType,
  CraftJob,
  CropId,
  DairyProductId,
  ExpansionZoneId,
  FarmVisitor,
  FeedId,
  FloatingPopup,
  FlyingIcon,
  GameState,
  HelperActor,
  Particle,
  RoadsideCrate,
  RoadsidePriceTier,
  VillageOrder,
  WeatherType,
} from "./types";

const ORDER_TEMPLATES: Array<{
  villagerName: string;
  villagerHi: string;
  title: string;
  titleHi: string;
  reqMilkLiters: number;
  reqCrop: CropId | null;
  reqCropQty: number;
  reqProduct: DairyProductId | null;
  reqProductQty: number;
  rewardCoins: number;
  rewardXp: number;
}> = [
  {
    villagerName: "Ramesh Halwai",
    villagerHi: "रमेश हलवाई",
    title: "Morning Sweet Shop Supply",
    titleHi: "सुबह की मिठाई दुकान आपूर्ति",
    reqMilkLiters: 18,
    reqCrop: null,
    reqCropQty: 0,
    reqProduct: null,
    reqProductQty: 0,
    rewardCoins: 1450,
    rewardXp: 45,
  },
  {
    villagerName: "Sunita Aunty",
    villagerHi: "सुनीता आंटी",
    title: "Family Lunch Dahi & Wheat",
    titleHi: "परिवार के लिए दही व गेहूँ",
    reqMilkLiters: 0,
    reqCrop: "wheat",
    reqCropQty: 2,
    reqProduct: "dahi",
    reqProductQty: 1,
    rewardCoins: 1250,
    rewardXp: 45,
  },
  {
    villagerName: "Pandit Ji",
    villagerHi: "पंडित जी",
    title: "Temple Prasad Desi Ghee",
    titleHi: "मंदिर प्रसाद देसी घी",
    reqMilkLiters: 0,
    reqCrop: null,
    reqCropQty: 0,
    reqProduct: "ghee",
    reqProductQty: 1,
    rewardCoins: 3200,
    rewardXp: 95,
  },
  {
    villagerName: "Meena Dhaba",
    villagerHi: "मीना ढाबा",
    title: "Highway Paneer Feast",
    titleHi: "हाईवे ढाबा पनीर ऑर्डर",
    reqMilkLiters: 0,
    reqCrop: null,
    reqCropQty: 0,
    reqProduct: "paneer",
    reqProductQty: 1,
    rewardCoins: 2450,
    rewardXp: 75,
  },
  {
    villagerName: "Kisan Mandi",
    villagerHi: "किसान मंडी",
    title: "Fresh Sweet Lassi & Maize",
    titleHi: "ताज़ा लस्सी व मक्का",
    reqMilkLiters: 0,
    reqCrop: "maize",
    reqCropQty: 2,
    reqProduct: "lassi",
    reqProductQty: 1,
    rewardCoins: 1950,
    rewardXp: 65,
  },
  {
    villagerName: "Festive Mithai",
    villagerHi: "उत्सव मिठाई",
    title: "Mathura Pedha Box",
    titleHi: "मथुरा पेड़ा डिब्बा",
    reqMilkLiters: 0,
    reqCrop: "clover",
    reqCropQty: 1,
    reqProduct: "pedha",
    reqProductQty: 1,
    rewardCoins: 2950,
    rewardXp: 90,
  },
  {
    villagerName: "School Principal",
    villagerHi: "प्रधानाचार्य",
    title: "Healthy Kids Milk Drive",
    titleHi: "स्कूल बच्चों के लिए दूध",
    reqMilkLiters: 28,
    reqCrop: null,
    reqCropQty: 0,
    reqProduct: null,
    reqProductQty: 0,
    rewardCoins: 2250,
    rewardXp: 70,
  },
];

const VISITOR_CAST = [
  { name: "Chacha Ji", nameHi: "चाचा जी", avatarEmoji: "👴" },
  { name: "Kavita Didi", nameHi: "कविता दीदी", avatarEmoji: "👩🏽" },
  { name: "Chotu", nameHi: "छोटू", avatarEmoji: "👦🏽" },
  { name: "Dadi Maa", nameHi: "दादी माँ", avatarEmoji: "👵🏽" },
];

function cloneState(s: GameState): GameState {
  return {
    ...s,
    feeds: { ...s.feeds },
    crops: { ...s.crops },
    dairyGoods: { ...s.dairyGoods },
    craftQueue: s.craftQueue.map((c) => ({ ...c })),
    readyCrafts: [...s.readyCrafts],
    buildings: s.buildings.map((b) => ({ ...b })),
    animals: s.animals.map((a) => ({ ...a })),
    calves: s.calves.map((c) => ({ ...c })),
    breedingJobs: s.breedingJobs.map((j) => ({ ...j })),
    orders: s.orders.map((o) => ({ ...o })),
    roadsideCrates: s.roadsideCrates.map((c) => ({ ...c })),
    visitor: s.visitor ? { ...s.visitor } : null,
    completedTaskIds: [...s.completedTaskIds],
    claimedTaskIds: [...s.claimedTaskIds],
    stats: { ...s.stats },
    popups: s.popups.map((p) => ({ ...p })),
    flyingIcons: s.flyingIcons.map((f) => ({ ...f })),
    particles: s.particles.map((p) => ({ ...p })),
    farmer: { ...s.farmer },
    helper: { ...s.helper },
    milkVan: { ...s.milkVan },
    unlockedZones: [...s.unlockedZones],
  };
}

export function xpForNextLevel(level: number): number {
  return 100 + (level - 1) * 75;
}

export function getSiloUsed(s: GameState): number {
  return s.feeds.chara + s.crops.wheat + s.crops.maize + s.crops.clover;
}

export function getBarnUsed(s: GameState): number {
  const feedSacks =
    s.feeds.milkomore_3000 +
    s.feeds.milkomore_6000 +
    s.feeds.milkomore_8000 +
    s.feeds.milkomore_10000 +
    s.feeds.buffalo_special +
    s.feeds.sheetal_pellet +
    s.feeds.calf_starter;
  const goods =
    s.dairyGoods.dahi +
    s.dairyGoods.lassi +
    s.dairyGoods.paneer +
    s.dairyGoods.ghee +
    s.dairyGoods.pedha;
  return Math.ceil(s.milkLiters / 5) + feedSacks + goods;
}

function syncTaskCompletions(state: GameState) {
  for (const task of STARTER_TASKS) {
    if (
      !state.completedTaskIds.includes(task.id) &&
      task.isComplete(state)
    ) {
      state.completedTaskIds.push(task.id);
    }
  }
}

function addXp(state: GameState, amount: number): boolean {
  state.xp += amount;
  let leveledUp = false;
  while (state.xp >= xpForNextLevel(state.level)) {
    state.xp -= xpForNextLevel(state.level);
    state.level += 1;
    state.coins += 250;
    leveledUp = true;
  }
  return leveledUp;
}

function pushPopup(
  state: GameState,
  row: number,
  col: number,
  text: string,
  color = "#FFF9EE"
) {
  const popup: FloatingPopup = {
    id: `pop_${state.nextId++}`,
    row,
    col,
    text,
    color,
    age: 0,
    duration: 1.7,
  };
  state.popups.push(popup);
  if (state.popups.length > 24) state.popups.shift();
}

function pushFlyingIcon(
  state: GameState,
  fromRow: number,
  fromCol: number,
  targetHud: FlyingIcon["targetHud"],
  emoji: string
) {
  state.flyingIcons.push({
    id: `fly_${state.nextId++}`,
    fromRow,
    fromCol,
    targetHud,
    emoji,
    age: 0,
    duration: 0.78,
  });
  if (state.flyingIcons.length > 20) state.flyingIcons.shift();
}

function pushParticles(
  state: GameState,
  row: number,
  col: number,
  kind: Particle["kind"],
  color: string,
  count = 6
) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 2) * 0.25;
    state.particles.push({
      id: `pt_${state.nextId++}`,
      row: row + Math.cos(angle) * 0.14,
      col: col + Math.sin(angle) * 0.14,
      vx: Math.cos(angle) * 0.45,
      vy: -0.7 - (i % 3) * 0.25,
      kind,
      color,
      age: 0,
      duration: 1.0,
    });
  }
  if (state.particles.length > 80) {
    state.particles.splice(0, state.particles.length - 80);
  }
}

function moveFarmerTo(
  state: GameState,
  row: number,
  col: number,
  actionLabel: string
) {
  state.farmer.targetRow = row;
  state.farmer.targetCol = col;
  state.farmer.actionLabel = actionLabel;
  state.farmer.actionTimer = 1.8;
}

export function getShedCapacity(shed: Building): number {
  if (shed.type !== "shed") return 0;
  return shed.level >= 2 ? 4 : 2;
}

export function hasNearbyNeem(
  state: GameState,
  row: number,
  col: number
): boolean {
  return state.buildings.some(
    (b) =>
      b.type === "neem_tree" &&
      Math.abs(b.row - row) <= 2 &&
      Math.abs(b.col - col) <= 2
  );
}

export function hasDairyStallBonus(state: GameState): boolean {
  return state.buildings.some((b) => b.type === "dairy_stall");
}

export function calculateMilkPricePerLiter(
  fatPercent: number,
  hasDairyStall: boolean
): number {
  const baseRate = 30 + fatPercent * 8;
  return Math.round(baseRate * (hasDairyStall ? 1.15 : 1.0));
}

export function computeMilkOutput(
  animal: Animal,
  feedId: FeedId,
  weather: WeatherType,
  nearbyNeem: boolean
): { liters: number; fat: number } {
  const breed = BREEDS[animal.breed];
  const feed = FEEDS[feedId];

  const isMurrahSpecial =
    animal.breed === "murrah" && feedId === "buffalo_special";
  const yieldMult =
    isMurrahSpecial && feed.murrahYieldMult
      ? feed.murrahYieldMult
      : feed.yieldMult;
  const fatAdd =
    isMurrahSpecial && feed.murrahFatAdd !== undefined
      ? feed.murrahFatAdd
      : feed.fatAdd;

  const champYield = 1 + animal.bonusYieldPct / 100;
  const conditionFactor =
    0.72 + ((animal.health + animal.happiness) / 200) * 0.38;

  let heatMult = 1.0;
  const heatProtected =
    animal.sheetalCyclesLeft > 0 || feedId === "sheetal_pellet";
  if (weather === "heatwave" && !heatProtected) {
    const penalty = nearbyNeem ? breed.heatPenalty * 0.5 : breed.heatPenalty;
    heatMult = 1 - penalty;
  }

  const liters = Number(
    (
      breed.baseYield *
      yieldMult *
      champYield *
      conditionFactor *
      heatMult *
      breed.a2Bonus
    ).toFixed(1)
  );
  const fat = Number((breed.baseFat + fatAdd + animal.bonusFatPct).toFixed(1));
  return { liters, fat };
}

function makeOrder(idNum: number, idx: number): VillageOrder {
  const tpl = ORDER_TEMPLATES[idx % ORDER_TEMPLATES.length];
  return {
    id: `ord_${idNum}`,
    ...tpl,
    refreshCooldownSec: 0,
  };
}

function makeEmptyCrates(): RoadsideCrate[] {
  return Array.from({ length: 6 }, (_, i) => ({
    slotIdx: i,
    itemKind: "crop",
    itemId: "chara",
    qty: 0,
    price: 0,
    status: "empty",
    buyTimerSec: 0,
  }));
}

function spawnVisitor(state: GameState): FarmVisitor {
  const cast = VISITOR_CAST[state.nextId % VISITOR_CAST.length];
  const roll = state.nextId % 3;
  let reqKind: FarmVisitor["reqKind"] = "crop";
  let reqId = "chara";
  let reqQty = 2;
  let offerCoins = 95;
  let offerXp = 22;

  if (roll === 1 && state.milkLiters >= 10) {
    reqKind = "milk";
    reqId = "milk";
    reqQty = 10;
    offerCoins = 950;
    offerXp = 35;
  } else if (roll === 2 && state.crops.wheat >= 2) {
    reqKind = "crop";
    reqId = "wheat";
    reqQty = 2;
    offerCoins = 120;
    offerXp = 25;
  } else if (state.dairyGoods.dahi > 0) {
    reqKind = "dairy";
    reqId = "dahi";
    reqQty = 1;
    offerCoins = 1150;
    offerXp = 40;
  }

  return {
    id: `vis_${state.nextId++}`,
    ...cast,
    row: 23.4,
    col: 10.2,
    phase: "walking_in",
    reqKind,
    reqId,
    reqQty,
    offerCoins,
    offerXp,
    happy: false,
  };
}

function mkPlot(
  id: string,
  row: number,
  col: number,
  cropType: CropId | null,
  cropProgress: number,
  cropReady: boolean,
  now: number
): Building {
  return {
    id,
    type: "fodder_plot",
    row,
    col,
    level: 1,
    cropType,
    cropProgress,
    cropReady,
    builtAt: now,
  };
}

function mkStatic(
  id: string,
  type: BuildingType,
  row: number,
  col: number,
  now: number
): Building {
  return {
    id,
    type,
    row,
    col,
    level: 1,
    cropType: null,
    cropProgress: 0,
    cropReady: false,
    builtAt: now,
  };
}

export function createInitialGameState(): GameState {
  const now = Date.now();
  return {
    version: 6,
    coins: 1200,
    xp: 20,
    level: 1,
    siloCap: 40,
    barnCap: 50,
    milkLiters: 0,
    milkAvgFat: 0,
    feeds: {
      chara: 4,
      milkomore_3000: 2,
      milkomore_6000: 2,
      milkomore_8000: 1,
      milkomore_10000: 1,
      buffalo_special: 1,
      sheetal_pellet: 1,
      calf_starter: 2,
    },
    crops: {
      wheat: 2,
      maize: 1,
      clover: 0,
    },
    dairyGoods: {
      dahi: 0,
      lassi: 0,
      paneer: 0,
      ghee: 0,
      pedha: 0,
    },
    craftQueue: [],
    readyCrafts: [],
    buildings: [
      mkStatic("b_silo", "silo", 9, 6, now),
      mkStatic("b_farmhouse", "farmhouse", 9, 10, now),
      mkStatic("b_barn", "barn", 9, 14, now),
      mkStatic("b_feed_depot", "feed_depot", 10, 18, now),
      mkStatic("b_neem_1", "neem_tree", 13, 5, now),
      // 6 Farm Crop Plots in a neat 3x2 grid spaced cleanly on the West side
      mkPlot("b_plot_1", 15, 5, "chara", 1, true, now),
      mkPlot("b_plot_2", 15, 6, "chara", 1, true, now),
      mkPlot("b_plot_3", 16, 5, "wheat", 1, true, now),
      mkPlot("b_plot_4", 16, 6, "maize", 0.55, false, now),
      mkPlot("b_plot_5", 17, 5, null, 0, false, now),
      mkPlot("b_plot_6", 17, 6, null, 0, false, now),
      // Central Livestock & Production Yards (3-5 tiles apart)
      mkStatic("b_shed_1", "shed", 14, 10, now),
      mkStatic("b_nursery_1", "calf_nursery", 18, 10, now),
      mkStatic("b_kitchen_1", "dairy_kitchen", 15, 14, now),
      // Highway Roadside Commerce Buildings spaced cleanly apart
      mkStatic("b_roadside_shop", "roadside_shop", 22, 9, now),
      mkStatic("b_order_board", "order_board", 20, 15, now),
      mkStatic("b_dairy_center", "dairy_center", 21, 18, now),
      // Core clearable obstacles around starter meadow perimeter
      mkStatic("obs_1", "obstacle_bush", 8, 5, now),
      mkStatic("obs_2", "obstacle_bush", 11, 4, now),
      mkStatic("obs_3", "obstacle_rock", 19, 4, now),
      mkStatic("obs_4", "obstacle_bush", 22, 5, now),
      mkStatic("obs_5", "obstacle_rock", 8, 19, now),
      mkStatic("obs_6", "obstacle_bush", 15, 19, now),
      // Scenic wild obstacles inside locked expansion zones
      mkStatic("obs_exp_1", "obstacle_bush", 11, 1, now),
      mkStatic("obs_exp_2", "obstacle_rock", 18, 2, now),
      mkStatic("obs_exp_3", "obstacle_bush", 12, 21, now),
      mkStatic("obs_exp_4", "obstacle_rock", 19, 22, now),
      mkStatic("obs_exp_5", "obstacle_bush", 2, 3, now),
      mkStatic("obs_exp_6", "obstacle_rock", 5, 8, now),
      mkStatic("obs_exp_7", "obstacle_bush", 2, 16, now),
      mkStatic("obs_exp_8", "obstacle_rock", 5, 20, now),
    ],
    animals: [
      {
        id: "ani_1",
        name: "Gauri",
        breed: "gir",
        shedId: "b_shed_1",
        hunger: 25,
        happiness: 72,
        health: 78,
        activeFeed: null,
        sheetalCyclesLeft: 0,
        milkProgress: 0,
        milkReady: false,
        pendingLiters: 0,
        pendingFat: 0,
        isChampion: false,
        bonusYieldPct: 0,
        bonusFatPct: 0,
        lastFedAt: now - 30000,
        lastPetAt: 0,
        wanderPhase: 0.2,
        bounceTimer: 0,
      },
      {
        id: "ani_2",
        name: "Lakshmi",
        breed: "murrah",
        shedId: "b_shed_1",
        hunger: 85,
        happiness: 90,
        health: 92,
        activeFeed: "buffalo_special",
        sheetalCyclesLeft: 0,
        milkProgress: 1,
        milkReady: true,
        pendingLiters: 24.8,
        pendingFat: 9.6,
        isChampion: false,
        bonusYieldPct: 0,
        bonusFatPct: 0,
        lastFedAt: now,
        lastPetAt: 0,
        wanderPhase: 2.1,
        bounceTimer: 0,
      },
    ],
    calves: [],
    breedingJobs: [],
    orders: [
      makeOrder(1, 0),
      makeOrder(2, 1),
      makeOrder(3, 2),
      makeOrder(4, 3),
      makeOrder(5, 4),
      makeOrder(6, 5),
    ],
    roadsideCrates: makeEmptyCrates(),
    visitor: {
      id: "vis_1",
      name: "Chacha Ji",
      nameHi: "चाचा जी",
      avatarEmoji: "👴",
      row: 14.5,
      col: 10.2,
      phase: "walking_in",
      reqKind: "crop",
      reqId: "chara",
      reqQty: 2,
      offerCoins: 95,
      offerXp: 25,
      happy: false,
    },
    nextVisitorTimerSec: 15,
    completedTaskIds: [],
    claimedTaskIds: [],
    weather: "sunny",
    weatherTimerSec: SUNNY_DURATION_SEC,
    speedMultiplier: 1,
    lang: "en",
    muted: false,
    stats: {
      totalCropsHarvested: 0,
      totalMilked: 0,
      totalMilkomoreFed: 0,
      totalVillageSales: 0,
      totalMilkSold: 0,
      totalCalvesRaised: 0,
      totalOrdersFilled: 0,
    },
    popups: [],
    flyingIcons: [],
    particles: [],
    farmer: {
      row: 12,
      col: 10,
      targetRow: 12,
      targetCol: 10,
      actionLabel: "",
      actionTimer: 0,
    },
    helper: {
      hired: false,
      level: 1,
      autoMilk: true,
      autoFeed: true,
      preferredFeed: "smart_best",
      row: 12.2,
      col: 11.4,
      targetRow: 12.2,
      targetCol: 11.4,
      targetShedId: null,
      taskKind: "idle",
      workCooldownSec: 0,
      statusText: "Not hired yet",
      totalMilkedByHelper: 0,
      totalFedByHelper: 0,
    },
    milkVan: {
      active: false,
      phase: "idle",
      progress: 0,
      pendingRewardCoins: 0,
      pendingRewardXp: 0,
    },
    unlockedZones: [],
    ambassadorGiftCooldownSec: 0,
    totalAmbassadorVisits: 0,
    nextId: 200,
    lastSavedAt: now,
  };
}

export function loadGameState(): GameState {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createInitialGameState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    if (
      !parsed ||
      parsed.version !== 6 ||
      !Array.isArray(parsed.buildings) ||
      !Array.isArray(parsed.animals)
    ) {
      return createInitialGameState();
    }
    const base = createInitialGameState();
    return {
      ...base,
      ...parsed,
      feeds: { ...base.feeds, ...(parsed.feeds ?? {}) },
      crops: { ...base.crops, ...(parsed.crops ?? {}) },
      dairyGoods: { ...base.dairyGoods, ...(parsed.dairyGoods ?? {}) },
      craftQueue: parsed.craftQueue ?? [],
      readyCrafts: parsed.readyCrafts ?? [],
      orders: parsed.orders ?? base.orders,
      roadsideCrates: parsed.roadsideCrates ?? base.roadsideCrates,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      farmer: parsed.farmer ?? base.farmer,
      helper: { ...base.helper, ...(parsed.helper ?? {}) },
      milkVan: parsed.milkVan ?? base.milkVan,
      unlockedZones: Array.isArray(parsed.unlockedZones)
        ? parsed.unlockedZones
        : [],
      ambassadorGiftCooldownSec: parsed.ambassadorGiftCooldownSec ?? 0,
      totalAmbassadorVisits: parsed.totalAmbassadorVisits ?? 0,
      popups: [],
      flyingIcons: [],
      particles: [],
    };
  } catch {
    return createInitialGameState();
  }
}

export function saveGameState(state: GameState): void {
  try {
    const serializable: GameState = {
      ...state,
      popups: [],
      flyingIcons: [],
      particles: [],
      lastSavedAt: Date.now(),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore
  }
}

export function resetGameState(): GameState {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
  return createInitialGameState();
}

export function tickSimulation(prev: GameState, rawDtSec: number): GameState {
  const dt = Math.min(rawDtSec, 0.25) * prev.speedMultiplier;
  if (dt <= 0) return prev;
  const s = cloneState(prev);

  // Weather timer
  s.weatherTimerSec -= dt;
  if (s.weatherTimerSec <= 0) {
    if (s.weather === "sunny") {
      s.weather = "heatwave";
      s.weatherTimerSec = HEATWAVE_DURATION_SEC;
      pushPopup(s, 9, 10, "☀️ Summer Heatwave!", "#FF8C42");
    } else {
      s.weather = "sunny";
      s.weatherTimerSec = SUNNY_DURATION_SEC;
      pushPopup(s, 9, 10, "🌤️ Pleasant Weather", "#4EA832");
    }
  }

  // Brand Ambassador gift cooldown
  if (s.ambassadorGiftCooldownSec > 0) {
    s.ambassadorGiftCooldownSec = Math.max(0, s.ambassadorGiftCooldownSec - dt);
  }

  // Crop growth
  for (const b of s.buildings) {
    if (b.type === "fodder_plot" && b.cropType && !b.cropReady) {
      const dur = CROPS[b.cropType].durationSec;
      b.cropProgress = Math.min(1, b.cropProgress + dt / dur);
      if (b.cropProgress >= 1) {
        b.cropReady = true;
      }
    }
  }

  // Dairy Creamery sequential craft queue
  if (s.craftQueue.length > 0) {
    const front = s.craftQueue[0];
    front.progress = Math.min(1, front.progress + dt / front.durationSec);
    if (front.progress >= 1) {
      s.craftQueue.shift();
      s.readyCrafts.push(front.productId);
      const kitchen = s.buildings.find((b) => b.type === "dairy_kitchen");
      if (kitchen) {
        const r = DAIRY_RECIPES[front.productId];
        pushPopup(s, kitchen.row, kitchen.col, `${r.emoji} ${r.name} Ready!`, "#FFD166");
      }
    }
  }

  // Trashed Order Board cooldowns
  for (let i = 0; i < s.orders.length; i++) {
    if (s.orders[i].refreshCooldownSec > 0) {
      s.orders[i].refreshCooldownSec = Math.max(
        0,
        s.orders[i].refreshCooldownSec - dt
      );
      if (s.orders[i].refreshCooldownSec === 0) {
        s.orders[i] = makeOrder(s.nextId++, i + s.nextId);
      }
    }
  }

  // Roadside Shop AI buyers
  for (const crate of s.roadsideCrates) {
    if (crate.status === "listed") {
      crate.buyTimerSec = Math.max(0, crate.buyTimerSec - dt);
      if (crate.buyTimerSec === 0) {
        crate.status = "sold";
        const shop = s.buildings.find((b) => b.type === "roadside_shop");
        if (shop) {
          pushPopup(s, shop.row, shop.col, `🪙 Sold! +₹${crate.price}`, "#FFD166");
        }
      }
    }
  }

  // Farm Visitor lifecycle
  if (s.visitor) {
    if (s.visitor.phase === "walking_in") {
      const dr = 10.8 - s.visitor.row;
      const dc = 10.2 - s.visitor.col;
      const dist = Math.hypot(dr, dc);
      if (dist <= 0.08) {
        s.visitor.row = 10.8;
        s.visitor.col = 10.2;
        s.visitor.phase = "waiting";
      } else {
        const step = Math.min(dist, dt * 2.5);
        s.visitor.row += (dr / dist) * step;
        s.visitor.col += (dc / dist) * step;
      }
    } else if (s.visitor.phase === "walking_out") {
      const dr = 24.2 - s.visitor.row;
      const dc = 10.2 - s.visitor.col;
      const dist = Math.hypot(dr, dc);
      if (dist <= 0.1) {
        s.visitor = null;
        s.nextVisitorTimerSec = 14;
      } else {
        const step = Math.min(dist, dt * 2.8);
        s.visitor.row += (dr / dist) * step;
        s.visitor.col += (dc / dist) * step;
      }
    }
  } else {
    s.nextVisitorTimerSec -= dt;
    if (s.nextVisitorTimerSec <= 0) {
      s.visitor = spawnVisitor(s);
    }
  }

  // Animal milk production & wander animation
  for (const a of s.animals) {
    a.wanderPhase += dt * 0.9;
    a.bounceTimer = Math.max(0, a.bounceTimer - dt);

    if (a.activeFeed && !a.milkReady) {
      a.milkProgress = Math.min(1, a.milkProgress + dt / MILK_CYCLE_SEC);
      if (a.milkProgress >= 1) {
        a.milkReady = true;
        a.bounceTimer = 0.6;
        const shed = s.buildings.find((b) => b.id === a.shedId);
        if (shed) {
          pushPopup(s, shed.row, shed.col, `🥛 ${a.name} Ready!`, "#FFF9EE");
        }
      }
    } else if (!a.activeFeed && !a.milkReady) {
      a.hunger = Math.max(0, a.hunger - dt * 0.8);
    }
  }

  // Breeding gestation jobs
  const finishedJobs: BreedingJob[] = [];
  const activeJobs: BreedingJob[] = [];
  for (const job of s.breedingJobs) {
    job.progress = Math.min(1, job.progress + dt / job.durationSec);
    if (job.progress >= 1) {
      finishedJobs.push(job);
    } else {
      activeJobs.push(job);
    }
  }
  s.breedingJobs = activeJobs;

  for (const job of finishedJobs) {
    const nursery = s.buildings.find((b) => b.id === job.nurseryId);
    const calfCount = s.calves.filter((c) => c.nurseryId === job.nurseryId).length;
    if (nursery && calfCount < 2) {
      const cname = CALF_NAMES[s.nextId % CALF_NAMES.length];
      s.calves.push({
        id: `calf_${s.nextId++}`,
        name: cname,
        breed: job.breed,
        nurseryId: job.nurseryId,
        stage: 0,
        growthProgress: 0.1,
        starterFeedsUsed: job.boostedWith8000 ? 1 : 0,
        petCount: 0,
        isChampionCandidate: false,
      });
      pushPopup(s, nursery.row, nursery.col, `🐮 Baby ${cname} Born!`, "#FFD166");
      pushParticles(s, nursery.row, nursery.col, "heart", "#FF5C8A", 8);
    }
  }

  // Farmer smooth walk
  const dx = s.farmer.targetRow - s.farmer.row;
  const dy = s.farmer.targetCol - s.farmer.col;
  const dist = Math.hypot(dx, dy);
  if (dist > 0.04) {
    const step = Math.min(dist, dt * 4.6);
    s.farmer.row += (dx / dist) * step;
    s.farmer.col += (dy / dist) * step;
  } else {
    s.farmer.row = s.farmer.targetRow;
    s.farmer.col = s.farmer.targetCol;
  }
  if (s.farmer.actionTimer > 0) {
    s.farmer.actionTimer = Math.max(0, s.farmer.actionTimer - dt);
    if (s.farmer.actionTimer === 0) s.farmer.actionLabel = "";
  }

  // Automated Dairy Helper (Raju) AI
  if (s.helper.hired) {
    s.helper.workCooldownSec = Math.max(0, s.helper.workCooldownSec - dt);
    const speed = s.helper.level >= 2 ? 5.2 : 3.2;
    const cooldownReset = s.helper.level >= 2 ? 1.1 : 2.2;

    const hdx = s.helper.targetRow - s.helper.row;
    const hdy = s.helper.targetCol - s.helper.col;
    const hdist = Math.hypot(hdx, hdy);
    if (hdist > 0.12) {
      const step = Math.min(hdist, dt * speed);
      s.helper.row += (hdx / hdist) * step;
      s.helper.col += (hdy / hdist) * step;
    } else {
      s.helper.row = s.helper.targetRow;
      s.helper.col = s.helper.targetCol;

      if (s.helper.workCooldownSec <= 0) {
        if (s.helper.taskKind === "milk" && s.helper.targetShedId) {
          const targetAnimal = s.animals.find(
            (a) => a.shedId === s.helper.targetShedId && a.milkReady
          );
          if (targetAnimal) {
            const oldTotal = s.milkLiters;
            const addLiters = targetAnimal.pendingLiters;
            const newTotal = Number((oldTotal + addLiters).toFixed(1));
            const weightedFat =
              newTotal > 0
                ? (oldTotal * s.milkAvgFat + addLiters * targetAnimal.pendingFat) /
                  newTotal
                : 0;

            s.milkLiters = newTotal;
            s.milkAvgFat = Number(weightedFat.toFixed(1));
            s.stats.totalMilked += 1;
            s.helper.totalMilkedByHelper += 1;
            if (targetAnimal.sheetalCyclesLeft > 0) {
              targetAnimal.sheetalCyclesLeft = Math.max(
                0,
                targetAnimal.sheetalCyclesLeft - 1
              );
            }
            addXp(s, Math.round(addLiters));
            const shed = s.buildings.find((b) => b.id === targetAnimal.shedId);
            if (shed) {
              pushPopup(
                s,
                shed.row,
                shed.col,
                `👷 Raju +${addLiters}L!`,
                "#FFF9EE"
              );
              pushFlyingIcon(s, shed.row, shed.col, "milk", "🥛");
              pushParticles(s, shed.row, shed.col, "milk", "#FFF9EE", 6);
            }
            targetAnimal.milkReady = false;
            targetAnimal.milkProgress = 0;
            targetAnimal.activeFeed = null;
            targetAnimal.pendingLiters = 0;
            targetAnimal.pendingFat = 0;
            targetAnimal.hunger = 25;
            targetAnimal.bounceTimer = 0.7;
            s.helper.workCooldownSec = cooldownReset;
          }
          s.helper.taskKind = "idle";
          s.helper.targetShedId = null;
          s.helper.statusText = "Ready";
        } else if (s.helper.taskKind === "feed" && s.helper.targetShedId) {
          const hungry = s.animals.find(
            (a) =>
              a.shedId === s.helper.targetShedId &&
              !a.activeFeed &&
              !a.milkReady
          );
          const chosenFeed = hungry ? pickHelperFeed(s, hungry) : null;
          if (hungry && chosenFeed) {
            const shed = s.buildings.find((b) => b.id === hungry.shedId);
            const feed = FEEDS[chosenFeed];
            s.feeds[chosenFeed] -= 1;
            hungry.hunger = 100;
            hungry.health = Math.min(100, hungry.health + feed.healthAdd);
            hungry.happiness = Math.min(
              100,
              hungry.happiness + feed.happinessAdd
            );
            hungry.activeFeed = chosenFeed;
            hungry.milkProgress = 0;
            hungry.lastFedAt = Date.now();
            hungry.bounceTimer = 0.7;
            if (chosenFeed !== "chara") {
              s.stats.totalMilkomoreFed += 1;
            }
            if (feed.heatShieldCycles) {
              hungry.sheetalCyclesLeft = Math.max(
                hungry.sheetalCyclesLeft,
                feed.heatShieldCycles
              );
            }
            const nearbyNeem = shed
              ? hasNearbyNeem(s, shed.row, shed.col)
              : false;
            const out = computeMilkOutput(hungry, chosenFeed, s.weather, nearbyNeem);
            hungry.pendingLiters = out.liters;
            hungry.pendingFat = out.fat;
            s.helper.totalFedByHelper += 1;
            if (shed) {
              pushPopup(
                s,
                shed.row,
                shed.col,
                `👷 Raju fed ${feed.shortName}`,
                "#F2C14E"
              );
              pushParticles(s, shed.row, shed.col, "sparkle", feed.color, 6);
            }
            s.helper.workCooldownSec = cooldownReset;
          }
          s.helper.taskKind = "idle";
          s.helper.targetShedId = null;
          s.helper.statusText = "Ready";
        } else {
          // Pick next chore: Milk ready cattle first, then feed hungry cattle
          let assigned = false;
          if (s.helper.autoMilk) {
            const readyAni = s.animals.find((a) => a.milkReady);
            if (readyAni) {
              const shed = s.buildings.find((b) => b.id === readyAni.shedId);
              if (shed) {
                s.helper.taskKind = "milk";
                s.helper.targetShedId = shed.id;
                s.helper.targetRow = shed.row;
                s.helper.targetCol = shed.col;
                s.helper.statusText = `Milking ${readyAni.name}`;
                assigned = true;
              }
            }
          }
          if (!assigned && s.helper.autoFeed) {
            const hungryAni = s.animals.find(
              (a) => !a.activeFeed && !a.milkReady && pickHelperFeed(s, a) !== null
            );
            if (hungryAni) {
              const shed = s.buildings.find((b) => b.id === hungryAni.shedId);
              if (shed) {
                s.helper.taskKind = "feed";
                s.helper.targetShedId = shed.id;
                s.helper.targetRow = shed.row;
                s.helper.targetCol = shed.col;
                s.helper.statusText = `Feeding ${hungryAni.name}`;
                assigned = true;
              }
            }
          }
          if (!assigned) {
            s.helper.statusText = "Ready (Idle)";
          }
        }
      }
    }
  }

  // Milk Van trip -> Return with reward!
  if (s.milkVan.phase === "departing") {
    s.milkVan.progress += dt / VAN_TRIP_SEC;
    if (s.milkVan.progress >= 1) {
      if (s.milkVan.pendingRewardCoins > 0) {
        s.milkVan.phase = "arrived_reward";
        s.milkVan.active = false;
        s.milkVan.progress = 0;
        const center = s.buildings.find((b) => b.type === "dairy_center");
        if (center) {
          pushPopup(
            s,
            center.row,
            center.col,
            `🚚 Van Returned! +₹${s.milkVan.pendingRewardCoins}`,
            "#FFD166"
          );
        }
      } else {
        s.milkVan.phase = "idle";
        s.milkVan.active = false;
        s.milkVan.progress = 0;
      }
    }
  }

  // Popups, Flying Icons & Particles
  s.popups = s.popups
    .map((p) => ({ ...p, age: p.age + dt }))
    .filter((p) => p.age < p.duration);

  s.flyingIcons = s.flyingIcons
    .map((f) => ({ ...f, age: f.age + dt }))
    .filter((f) => f.age < f.duration);

  s.particles = s.particles
    .map((p) => ({
      ...p,
      age: p.age + dt,
      row: p.row + p.vx * dt * 0.35,
      col: p.col + p.vy * dt * 0.35,
    }))
    .filter((p) => p.age < p.duration);

  syncTaskCompletions(s);
  return s;
}

export function plantCrop(
  prev: GameState,
  plotId: string,
  cropId: CropId
): ActionResult {
  const plot = prev.buildings.find(
    (b) => b.id === plotId && b.type === "fodder_plot"
  );
  if (!plot) return { state: prev, ok: false, message: "Plot not found" };
  if (plot.cropType !== null) {
    return { state: prev, ok: false, message: "Plot already has a crop!" };
  }
  const cfg = CROPS[cropId];
  if (prev.coins < cfg.seedCost) {
    return { state: prev, ok: false, message: `Need ₹${cfg.seedCost} for ${cfg.name}!` };
  }

  const s = cloneState(prev);
  const nextPlot = s.buildings.find((b) => b.id === plotId)!;
  s.coins -= cfg.seedCost;
  nextPlot.cropType = cropId;
  nextPlot.cropProgress = 0;
  nextPlot.cropReady = false;

  moveFarmerTo(s, nextPlot.row, nextPlot.col, `Planting ${cfg.name}`);
  pushPopup(s, nextPlot.row, nextPlot.col, `${cfg.emoji} Planted`, "#DDF4C4");
  pushParticles(s, nextPlot.row, nextPlot.col, "leaf", cfg.color, 5);
  return { state: s, ok: true, sound: "feed" };
}

export function harvestCrop(prev: GameState, plotId: string): ActionResult {
  const plot = prev.buildings.find(
    (b) => b.id === plotId && b.type === "fodder_plot"
  );
  if (!plot || !plot.cropReady || !plot.cropType) {
    return { state: prev, ok: false, message: "Crop is not ready yet!" };
  }
  const cfg = CROPS[plot.cropType];
  if (getSiloUsed(prev) + cfg.yieldQty > prev.siloCap) {
    return {
      state: prev,
      ok: false,
      message: "Grain Silo is full! Upgrade Silo or sell crops.",
    };
  }

  const s = cloneState(prev);
  const nextPlot = s.buildings.find((b) => b.id === plotId)!;
  const cropId = nextPlot.cropType!;

  if (cropId === "chara") {
    s.feeds.chara += cfg.yieldQty;
  } else {
    s.crops[cropId] += cfg.yieldQty;
  }

  nextPlot.cropType = null;
  nextPlot.cropProgress = 0;
  nextPlot.cropReady = false;
  s.stats.totalCropsHarvested += 1;

  const leveledUp = addXp(s, 12);
  syncTaskCompletions(s);
  moveFarmerTo(s, nextPlot.row, nextPlot.col, `Harvesting ${cfg.name}`);
  pushPopup(
    s,
    nextPlot.row,
    nextPlot.col,
    `+${cfg.yieldQty} ${cfg.emoji} ${cfg.name}`,
    "#8DF06B"
  );
  pushFlyingIcon(s, nextPlot.row, nextPlot.col, "silo", cfg.emoji);
  pushParticles(s, nextPlot.row, nextPlot.col, "leaf", cfg.color, 7);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "feed" };
}

export const harvestFodder = harvestCrop;

export function upgradeStorage(
  prev: GameState,
  kind: "silo" | "barn"
): ActionResult {
  const cost = 350;
  if (prev.coins < cost) {
    return { state: prev, ok: false, message: `Need ₹${cost} to upgrade!` };
  }
  const s = cloneState(prev);
  s.coins -= cost;
  if (kind === "silo") {
    s.siloCap += 25;
  } else {
    s.barnCap += 25;
  }
  const leveledUp = addXp(s, 30);
  const b = s.buildings.find((x) => x.type === kind);
  if (b) {
    pushPopup(s, b.row, b.col, `${kind.toUpperCase()} +25 Cap!`, "#FFD166");
    pushParticles(s, b.row, b.col, "sparkle", "#FFD166", 9);
  }
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function clearObstacle(prev: GameState, obstacleId: string): ActionResult {
  const obs = prev.buildings.find(
    (b) =>
      b.id === obstacleId &&
      (b.type === "obstacle_bush" || b.type === "obstacle_rock")
  );
  if (!obs) return { state: prev, ok: false, message: "Obstacle not found" };
  const cfg = BUILDINGS[obs.type];
  const cost = cfg.clearCost ?? 50;
  if (prev.coins < cost) {
    return { state: prev, ok: false, message: `Need ₹${cost} to clear!` };
  }

  const s = cloneState(prev);
  s.coins -= cost;
  s.buildings = s.buildings.filter((b) => b.id !== obstacleId);
  const leveledUp = addXp(s, cfg.clearXp ?? 15);
  moveFarmerTo(s, obs.row, obs.col, `Clearing ${cfg.name}`);
  pushPopup(s, obs.row, obs.col, `Cleared! +${cfg.clearXp ?? 15} XP`, "#8DF06B");
  pushParticles(s, obs.row, obs.col, "sparkle", "#F2C14E", 8);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function queueCraft(
  prev: GameState,
  productId: DairyProductId
): ActionResult {
  const kitchen = prev.buildings.find((b) => b.type === "dairy_kitchen");
  if (!kitchen) {
    return { state: prev, ok: false, message: "Build a Dairy Creamery first!" };
  }
  if (prev.craftQueue.length >= MAX_CRAFT_QUEUE) {
    return { state: prev, ok: false, message: "Creamery queue is full (max 3)!" };
  }
  const recipe = DAIRY_RECIPES[productId];
  if (prev.milkLiters < recipe.milkReq) {
    return {
      state: prev,
      ok: false,
      message: `Need ${recipe.milkReq}L milk (have ${prev.milkLiters}L)`,
    };
  }
  if (recipe.wheatReq > 0 && prev.crops.wheat < recipe.wheatReq) {
    return { state: prev, ok: false, message: `Need ${recipe.wheatReq} Golden Wheat!` };
  }
  if (recipe.maizeReq > 0 && prev.crops.maize < recipe.maizeReq) {
    return { state: prev, ok: false, message: `Need ${recipe.maizeReq} Sweet Maize!` };
  }
  if (recipe.cloverReq > 0 && prev.crops.clover < recipe.cloverReq) {
    return { state: prev, ok: false, message: `Need ${recipe.cloverReq} Berseem Clover!` };
  }

  const s = cloneState(prev);
  s.milkLiters = Number((s.milkLiters - recipe.milkReq).toFixed(1));
  if (s.milkLiters <= 0.05) {
    s.milkLiters = 0;
    s.milkAvgFat = 0;
  }
  s.crops.wheat -= recipe.wheatReq;
  s.crops.maize -= recipe.maizeReq;
  s.crops.clover -= recipe.cloverReq;

  const job: CraftJob = {
    id: `craft_${s.nextId++}`,
    productId,
    progress: 0,
    durationSec: recipe.durationSec,
  };
  s.craftQueue.push(job);
  moveFarmerTo(s, kitchen.row, kitchen.col, `Making ${recipe.name}`);
  pushPopup(s, kitchen.row, kitchen.col, `${recipe.emoji} Queued!`, "#FFF9EE");
  return { state: s, ok: true, sound: "milk" };
}

export function collectAllCrafts(prev: GameState): ActionResult {
  if (prev.readyCrafts.length === 0) {
    return { state: prev, ok: false, message: "No ready dairy goods yet!" };
  }
  const s = cloneState(prev);
  const count = s.readyCrafts.length;
  for (const pid of s.readyCrafts) {
    s.dairyGoods[pid] += 1;
  }
  s.readyCrafts = [];
  const leveledUp = addXp(s, count * 18);
  const kitchen = s.buildings.find((b) => b.type === "dairy_kitchen");
  if (kitchen) {
    moveFarmerTo(s, kitchen.row, kitchen.col, "Collecting Dairy");
    pushPopup(s, kitchen.row, kitchen.col, `+${count} Dairy Goods!`, "#FFD166");
    pushFlyingIcon(s, kitchen.row, kitchen.col, "xp", "🧀");
    pushParticles(s, kitchen.row, kitchen.col, "sparkle", "#FFD166", 8);
  }
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "coin" };
}

export function feedAnimal(
  prev: GameState,
  animalId: string,
  feedId: FeedId
): ActionResult {
  if (FEEDS[feedId].nurseryOnly) {
    return { state: prev, ok: false, message: "Calf Starter is for the Calf Nursery!" };
  }
  if ((prev.feeds[feedId] ?? 0) <= 0) {
    return { state: prev, ok: false, message: "Out of this feed—buy more at Kapila Depot!" };
  }
  const s = cloneState(prev);
  const animal = s.animals.find((a) => a.id === animalId);
  if (!animal) return { state: prev, ok: false, message: "Animal not found" };
  if (animal.milkReady) {
    return { state: prev, ok: false, message: "Milk this animal first!" };
  }
  if (animal.activeFeed) {
    return { state: prev, ok: false, message: "Already digesting feed!" };
  }

  const shed = s.buildings.find((b) => b.id === animal.shedId);
  const feed = FEEDS[feedId];

  s.feeds[feedId] -= 1;
  animal.hunger = 100;
  animal.health = Math.min(100, animal.health + feed.healthAdd);
  animal.happiness = Math.min(100, animal.happiness + feed.happinessAdd);
  animal.activeFeed = feedId;
  animal.milkProgress = 0;
  animal.lastFedAt = Date.now();
  animal.bounceTimer = 0.7;

  if (feedId !== "chara") {
    s.stats.totalMilkomoreFed += 1;
  }

  if (feed.heatShieldCycles) {
    animal.sheetalCyclesLeft = Math.max(
      animal.sheetalCyclesLeft,
      feed.heatShieldCycles
    );
  }

  const nearbyNeem = shed ? hasNearbyNeem(s, shed.row, shed.col) : false;
  const out = computeMilkOutput(animal, feedId, s.weather, nearbyNeem);
  animal.pendingLiters = out.liters;
  animal.pendingFat = out.fat;

  syncTaskCompletions(s);

  if (shed) {
    moveFarmerTo(s, shed.row, shed.col, `Feeding ${feed.name}`);
    pushPopup(s, shed.row, shed.col, `${feed.name} → ${out.liters}L`, "#F2C14E");
    pushParticles(
      s,
      shed.row,
      shed.col,
      feedId === "chara" ? "leaf" : "sparkle",
      feed.color,
      8
    );
  }
  return { state: s, ok: true, sound: "feed" };
}

export function feedShedFirstHungry(
  prev: GameState,
  shedId: string,
  feedId: FeedId
): ActionResult {
  const hungry = prev.animals.find(
    (a) => a.shedId === shedId && !a.activeFeed && !a.milkReady
  );
  if (!hungry) {
    return { state: prev, ok: false, message: "No hungry cattle in this shed!" };
  }
  return feedAnimal(prev, hungry.id, feedId);
}

export function petAnimal(prev: GameState, animalId: string): ActionResult {
  const s = cloneState(prev);
  const animal = s.animals.find((a) => a.id === animalId);
  if (!animal) return { state: prev, ok: false };
  animal.happiness = Math.min(100, animal.happiness + 12);
  animal.health = Math.min(100, animal.health + 5);
  animal.lastPetAt = Date.now();
  animal.bounceTimer = 0.6;
  const shed = s.buildings.find((b) => b.id === animal.shedId);
  if (shed) {
    moveFarmerTo(s, shed.row, shed.col, `Caring for ${animal.name}`);
    pushPopup(s, shed.row, shed.col, `❤️ +12 Happy`, "#FF7AA2");
    pushParticles(s, shed.row, shed.col, "heart", "#FF5C8A", 6);
  }
  return { state: s, ok: true, sound: "heart" };
}

export function petShedAll(prev: GameState, shedId: string): ActionResult {
  const targets = prev.animals.filter((a) => a.shedId === shedId);
  if (targets.length === 0) return { state: prev, ok: false };
  let cur = prev;
  for (const a of targets) {
    cur = petAnimal(cur, a.id).state;
  }
  return { state: cur, ok: true, sound: "heart" };
}

export function milkAnimal(prev: GameState, animalId: string): ActionResult {
  const s = cloneState(prev);
  const animal = s.animals.find((a) => a.id === animalId);
  if (!animal || !animal.milkReady) {
    return { state: prev, ok: false, message: "Milk is not ready yet!" };
  }

  const oldTotal = s.milkLiters;
  const addLiters = animal.pendingLiters;
  const newTotal = Number((oldTotal + addLiters).toFixed(1));
  const weightedFat =
    newTotal > 0
      ? (oldTotal * s.milkAvgFat + addLiters * animal.pendingFat) / newTotal
      : 0;

  s.milkLiters = newTotal;
  s.milkAvgFat = Number(weightedFat.toFixed(1));
  s.stats.totalMilked += 1;

  if (animal.sheetalCyclesLeft > 0) {
    animal.sheetalCyclesLeft = Math.max(0, animal.sheetalCyclesLeft - 1);
  }

  const gainedXp = Math.round(addLiters);
  const leveledUp = addXp(s, gainedXp);
  syncTaskCompletions(s);

  const shed = s.buildings.find((b) => b.id === animal.shedId);
  if (shed) {
    moveFarmerTo(s, shed.row, shed.col, `Milking ${animal.name}`);
    pushPopup(
      s,
      shed.row,
      shed.col,
      `+${addLiters}L (${animal.pendingFat}% Fat)`,
      "#FFF9EE"
    );
    pushFlyingIcon(s, shed.row, shed.col, "milk", "🥛");
    pushParticles(s, shed.row, shed.col, "milk", "#FFF9EE", 8);
  }

  animal.milkReady = false;
  animal.milkProgress = 0;
  animal.activeFeed = null;
  animal.pendingLiters = 0;
  animal.pendingFat = 0;
  animal.hunger = 25;
  animal.bounceTimer = 0.7;

  return { state: s, ok: true, sound: leveledUp ? "levelup" : "milk" };
}

export function milkShedAll(prev: GameState, shedId: string): ActionResult {
  const ready = prev.animals.filter((a) => a.shedId === shedId && a.milkReady);
  if (ready.length === 0) {
    return { state: prev, ok: false, message: "No milk ready in this shed!" };
  }
  let cur = prev;
  let lastSound: ActionResult["sound"] = "milk";
  for (const a of ready) {
    const res = milkAnimal(cur, a.id);
    cur = res.state;
    if (res.sound === "levelup") lastSound = "levelup";
  }
  return { state: cur, ok: true, sound: lastSound };
}

export function getZoneAtTile(
  row: number,
  col: number
): ExpansionZoneId | null {
  for (const z of EXPANSION_ZONES) {
    if (
      row >= z.minRow &&
      row <= z.maxRow &&
      col >= z.minCol &&
      col <= z.maxCol
    ) {
      return z.id;
    }
  }
  return null;
}

export function isTileUnlocked(
  state: GameState,
  row: number,
  col: number
): boolean {
  if (row < 0 || col < 0 || row >= GRID_SIZE || col >= GRID_SIZE) return false;
  if (
    row >= CORE_BOUNDS.minRow &&
    row <= CORE_BOUNDS.maxRow &&
    col >= CORE_BOUNDS.minCol &&
    col <= CORE_BOUNDS.maxCol
  ) {
    return true;
  }
  const zoneId = getZoneAtTile(row, col);
  return zoneId !== null && state.unlockedZones.includes(zoneId);
}

export function isTileOccupied(
  state: GameState,
  row: number,
  col: number
): boolean {
  if (!isTileUnlocked(state, row, col)) return true;
  return state.buildings.some((b) => b.row === row && b.col === col);
}

export function placeBuilding(
  prev: GameState,
  type: BuildingType,
  row: number,
  col: number
): ActionResult {
  const cfg = BUILDINGS[type];
  if (!cfg.buildable) {
    return { state: prev, ok: false, message: "Cannot build this landmark" };
  }
  if (!isTileUnlocked(prev, row, col)) {
    return { state: prev, ok: false, message: "Expand this land zone first!" };
  }
  if (isTileOccupied(prev, row, col)) {
    return { state: prev, ok: false, message: "Tile is already occupied!" };
  }
  if (prev.coins < cfg.cost) {
    return { state: prev, ok: false, message: `Need ₹${cfg.cost} coins!` };
  }

  const s = cloneState(prev);
  s.coins -= cfg.cost;
  s.buildings.push({
    id: `b_${type}_${s.nextId++}`,
    type,
    row,
    col,
    level: 1,
    cropType: null,
    cropProgress: 0,
    cropReady: false,
    builtAt: Date.now(),
  });
  const leveledUp = addXp(s, 25);
  moveFarmerTo(s, row, col, `Building ${cfg.name}`);
  pushPopup(s, row, col, `Built ${cfg.name}!`, "#F2C14E");
  pushParticles(s, row, col, "sparkle", "#F2C14E", 9);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function moveBuilding(
  prev: GameState,
  buildingId: string,
  newRow: number,
  newCol: number
): ActionResult {
  const b = prev.buildings.find((x) => x.id === buildingId);
  if (!b) return { state: prev, ok: false, message: "Building not found" };
  if (!BUILDINGS[b.type].movable) {
    return { state: prev, ok: false, message: "Village landmarks cannot be moved!" };
  }
  if (b.row === newRow && b.col === newCol) {
    return { state: prev, ok: true };
  }
  if (!isTileUnlocked(prev, newRow, newCol)) {
    return { state: prev, ok: false, message: "Expand this land zone first!" };
  }
  if (isTileOccupied(prev, newRow, newCol)) {
    return { state: prev, ok: false, message: "Destination tile is occupied!" };
  }

  const s = cloneState(prev);
  const nextB = s.buildings.find((x) => x.id === buildingId)!;
  nextB.row = newRow;
  nextB.col = newCol;
  pushPopup(s, newRow, newCol, "Moved!", "#FFF9EE");
  return { state: s, ok: true, sound: "build" };
}

export function upgradeShed(prev: GameState, shedId: string): ActionResult {
  const s = cloneState(prev);
  const shed = s.buildings.find((b) => b.id === shedId && b.type === "shed");
  if (!shed) return { state: prev, ok: false, message: "Shed not found" };
  if (shed.level >= 2) return { state: prev, ok: false, message: "Max level reached" };
  const cost = 600;
  if (s.coins < cost) return { state: prev, ok: false, message: `Need ₹${cost}` };

  s.coins -= cost;
  shed.level = 2;
  const leveledUp = addXp(s, 45);
  moveFarmerTo(s, shed.row, shed.col, "Upgrading Shed");
  pushPopup(s, shed.row, shed.col, "Barn Lv.2! (Cap 4)", "#FFD166");
  pushParticles(s, shed.row, shed.col, "sparkle", "#FFD166", 10);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function getKapilaShopLevel(state: GameState): 1 | 2 | 3 {
  const depot = state.buildings.find((b) => b.type === "feed_depot");
  const lv = depot?.level ?? 1;
  if (lv >= 3) return 3;
  if (lv === 2) return 2;
  return 1;
}

export function getEffectiveFeedCost(
  state: GameState,
  feedId: FeedId,
  qty = 1
): number {
  const cfg = FEEDS[feedId];
  const lv = getKapilaShopLevel(state);
  const disc = KAPILA_SHOP_LEVELS[lv].discountRate;
  return Math.round(cfg.cost * qty * (1 - disc));
}

export function buyFeed(prev: GameState, feedId: FeedId, qty = 1): ActionResult {
  const cfg = FEEDS[feedId];
  const lv = getKapilaShopLevel(prev);
  const totalCost = getEffectiveFeedCost(prev, feedId, qty);
  if (prev.coins < totalCost) {
    return { state: prev, ok: false, message: `Need ₹${totalCost} coins!` };
  }
  const s = cloneState(prev);
  s.coins -= totalCost;
  const bonusQty = KAPILA_SHOP_LEVELS[lv].bonusOnTriple && qty >= 3 ? 1 : 0;
  const totalAdded = qty + bonusQty;
  s.feeds[feedId] = (s.feeds[feedId] ?? 0) + totalAdded;
  const depot = s.buildings.find((b) => b.type === "feed_depot");
  if (depot) {
    pushPopup(
      s,
      depot.row,
      depot.col,
      bonusQty > 0
        ? `+${totalAdded} ${cfg.shortName} (1 FREE!)`
        : `+${totalAdded} ${cfg.name}`,
      cfg.trimColor
    );
  }
  return { state: s, ok: true, sound: "coin" };
}

export function upgradeKapilaShop(prev: GameState): ActionResult {
  const s = cloneState(prev);
  const depot = s.buildings.find((b) => b.type === "feed_depot");
  if (!depot) {
    return { state: prev, ok: false, message: "Kapila Store not found!" };
  }
  if (depot.level >= 3) {
    return { state: prev, ok: false, message: "Kapila Store is already Max Lv.3!" };
  }
  const nextLv = (depot.level + 1) as 2 | 3;
  const cfg = KAPILA_SHOP_LEVELS[nextLv];
  if (s.coins < cfg.upgradeCost) {
    return {
      state: prev,
      ok: false,
      message: `Need ₹${cfg.upgradeCost} to upgrade Kapila Store!`,
    };
  }
  s.coins -= cfg.upgradeCost;
  depot.level = nextLv;
  const leveledUp = addXp(s, nextLv === 2 ? 60 : 100);
  moveFarmerTo(s, depot.row, depot.col, `Upgrading ${cfg.name}`);
  pushPopup(s, depot.row, depot.col, `🛍️ ${cfg.name} Lv.${nextLv}!`, "#FFD166");
  pushParticles(s, depot.row, depot.col, "sparkle", "#1D56B8", 12);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function unlockExpansionZone(
  prev: GameState,
  zoneId: ExpansionZoneId
): ActionResult {
  const zone = EXPANSION_ZONES.find((z) => z.id === zoneId);
  if (!zone) {
    return { state: prev, ok: false, message: "Expansion zone not found!" };
  }
  if (prev.unlockedZones.includes(zoneId)) {
    return { state: prev, ok: false, message: `${zone.name} is already unlocked!` };
  }
  if (prev.coins < zone.cost) {
    return {
      state: prev,
      ok: false,
      message: `Need ₹${zone.cost} to unlock ${zone.name}!`,
    };
  }

  const s = cloneState(prev);
  s.coins -= zone.cost;
  s.unlockedZones.push(zoneId);
  const leveledUp = addXp(s, zone.xp);
  moveFarmerTo(s, zone.centerRow, zone.centerCol, `Expanding ${zone.name}`);
  pushPopup(
    s,
    zone.centerRow,
    zone.centerCol,
    `🌾 Expanded ${zone.name}!`,
    "#FFD166"
  );
  pushParticles(s, zone.centerRow, zone.centerCol, "sparkle", "#8DF06B", 14);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function claimAmbassadorGift(prev: GameState): ActionResult {
  if (prev.ambassadorGiftCooldownSec > 0) {
    return {
      state: prev,
      ok: false,
      message: `Sanjay's next sample gift ready in ${Math.ceil(
        prev.ambassadorGiftCooldownSec
      )}s!`,
    };
  }
  const s = cloneState(prev);
  const giftRotation: FeedId[] = [
    "milkomore_6000",
    "milkomore_8000",
    "buffalo_special",
    "milkomore_10000",
  ];
  const giftFeed = giftRotation[s.totalAmbassadorVisits % giftRotation.length];
  s.feeds[giftFeed] = (s.feeds[giftFeed] ?? 0) + 1;
  s.coins += 100;
  s.ambassadorGiftCooldownSec = AMBASSADOR_GIFT_COOLDOWN_SEC;
  s.totalAmbassadorVisits += 1;
  const leveledUp = addXp(s, 25);

  const depot = s.buildings.find((b) => b.type === "feed_depot");
  const pr = depot ? depot.row + 2.15 : 12.15;
  const pc = depot ? depot.col - 0.55 : 17.45;
  pushPopup(
    s,
    pr,
    pc,
    `🌟 Sanjay Gift: +1 ${FEEDS[giftFeed].shortName} & ₹100!`,
    "#FFD166"
  );
  pushFlyingIcon(s, pr, pc, "coins", "🎁");
  pushParticles(s, pr, pc, "sparkle", "#1D56B8", 12);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "calf" };
}

export function buyAnimal(
  prev: GameState,
  breedId: BreedId,
  shedId: string
): ActionResult {
  const cfg = BREEDS[breedId];
  if (prev.coins < cfg.cost) {
    return { state: prev, ok: false, message: `Need ₹${cfg.cost} coins!` };
  }
  const shed = prev.buildings.find((b) => b.id === shedId && b.type === "shed");
  if (!shed) return { state: prev, ok: false, message: "Select a valid shed!" };

  const currentCount = prev.animals.filter((a) => a.shedId === shedId).length;
  if (currentCount >= getShedCapacity(shed)) {
    return {
      state: prev,
      ok: false,
      message: "Shed is full! Upgrade or build another shed.",
    };
  }

  const s = cloneState(prev);
  s.coins -= cfg.cost;
  const names = ANIMAL_NAMES[breedId];
  const name = names[(s.animals.length + s.nextId) % names.length];

  s.animals.push({
    id: `ani_${s.nextId++}`,
    name,
    breed: breedId,
    shedId,
    hunger: 30,
    happiness: 80,
    health: 85,
    activeFeed: null,
    sheetalCyclesLeft: 0,
    milkProgress: 0,
    milkReady: false,
    pendingLiters: 0,
    pendingFat: 0,
    isChampion: false,
    bonusYieldPct: 0,
    bonusFatPct: 0,
    lastFedAt: 0,
    lastPetAt: 0,
    wanderPhase: s.animals.length * 1.4,
    bounceTimer: 0.7,
  });

  const leveledUp = addXp(s, 20);
  moveFarmerTo(s, shed.row, shed.col, `Welcoming ${name}`);
  pushPopup(s, shed.row, shed.col, `🐮 ${name} joined!`, "#F2C14E");
  pushParticles(s, shed.row, shed.col, "heart", "#FF5C8A", 7);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "calf" };
}

export function sellRawMilk(prev: GameState, litersToSell?: number): ActionResult {
  if (prev.milkLiters <= 0) {
    return { state: prev, ok: false, message: "Milk tank is empty!" };
  }
  const amount = litersToSell
    ? Math.min(prev.milkLiters, litersToSell)
    : prev.milkLiters;
  const s = cloneState(prev);
  const pricePerLiter = calculateMilkPricePerLiter(
    s.milkAvgFat,
    hasDairyStallBonus(s)
  );
  const earnings = Math.round(amount * pricePerLiter);

  s.milkLiters = Number((s.milkLiters - amount).toFixed(1));
  if (s.milkLiters <= 0.05) {
    s.milkLiters = 0;
    s.milkAvgFat = 0;
  }
  s.coins += earnings;
  s.stats.totalMilkSold = Number((s.stats.totalMilkSold + amount).toFixed(1));
  s.stats.totalVillageSales += 1;
  s.milkVan = {
    active: true,
    phase: "departing",
    progress: 0,
    pendingRewardCoins: 0,
    pendingRewardXp: 0,
  };

  const leveledUp = addXp(s, Math.max(10, Math.round(amount * 0.8)));
  syncTaskCompletions(s);
  const center = s.buildings.find((b) => b.type === "dairy_center");
  if (center) {
    pushPopup(s, center.row, center.col, `+₹${earnings}`, "#F2C14E");
    pushFlyingIcon(s, center.row, center.col, "coins", "🪙");
    pushParticles(s, center.row, center.col, "coin", "#F2C14E", 9);
  }
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "van" };
}

export function trashOrder(prev: GameState, orderId: string): ActionResult {
  const idx = prev.orders.findIndex((o) => o.id === orderId);
  if (idx === -1) return { state: prev, ok: false };
  const s = cloneState(prev);
  s.orders[idx].refreshCooldownSec = 8;
  return { state: s, ok: true };
}

export function fulfillOrder(prev: GameState, orderId: string): ActionResult {
  if (prev.milkVan.phase !== "idle") {
    return {
      state: prev,
      ok: false,
      message:
        prev.milkVan.phase === "arrived_reward"
          ? "Collect the Milk Van's reward first!"
          : "Milk Van is currently on a delivery!",
    };
  }
  const orderIdx = prev.orders.findIndex((o) => o.id === orderId);
  if (orderIdx === -1) return { state: prev, ok: false, message: "Order missing" };
  const order = prev.orders[orderIdx];
  if (order.refreshCooldownSec > 0) {
    return { state: prev, ok: false, message: "Refreshing order..." };
  }

  if (prev.milkLiters < order.reqMilkLiters) {
    return { state: prev, ok: false, message: `Need ${order.reqMilkLiters}L milk` };
  }
  if (order.reqCrop && order.reqCrop !== "chara") {
    if (prev.crops[order.reqCrop] < order.reqCropQty) {
      return {
        state: prev,
        ok: false,
        message: `Grow ${order.reqCropQty} ${CROPS[order.reqCrop].name} first!`,
      };
    }
  }
  if (order.reqProduct && prev.dairyGoods[order.reqProduct] < order.reqProductQty) {
    return {
      state: prev,
      ok: false,
      message: `Craft ${order.reqProductQty} ${DAIRY_RECIPES[order.reqProduct].name} in Creamery!`,
    };
  }

  const s = cloneState(prev);
  s.milkLiters = Number((s.milkLiters - order.reqMilkLiters).toFixed(1));
  if (s.milkLiters <= 0.05) {
    s.milkLiters = 0;
    s.milkAvgFat = 0;
  }
  if (order.reqCrop && order.reqCrop !== "chara") {
    s.crops[order.reqCrop] -= order.reqCropQty;
  }
  if (order.reqProduct) {
    s.dairyGoods[order.reqProduct] -= order.reqProductQty;
  }

  s.stats.totalOrdersFilled += 1;
  s.milkVan = {
    active: true,
    phase: "departing",
    progress: 0,
    pendingRewardCoins: order.rewardCoins,
    pendingRewardXp: order.rewardXp,
  };

  s.orders[orderIdx] = makeOrder(
    s.nextId++,
    s.stats.totalOrdersFilled + orderIdx + 2
  );
  syncTaskCompletions(s);

  const center = s.buildings.find((b) => b.type === "dairy_center");
  if (center) {
    pushPopup(s, center.row, center.col, "🚚 Van Dispatched!", "#FFD166");
  }
  return { state: s, ok: true, sound: "van" };
}

export function collectVanReward(prev: GameState): ActionResult {
  if (prev.milkVan.phase !== "arrived_reward") {
    return { state: prev, ok: false, message: "Van has no reward waiting!" };
  }
  const s = cloneState(prev);
  const coins = s.milkVan.pendingRewardCoins;
  const xp = s.milkVan.pendingRewardXp;
  s.coins += coins;
  const leveledUp = addXp(s, xp);
  s.milkVan = {
    active: false,
    phase: "idle",
    progress: 0,
    pendingRewardCoins: 0,
    pendingRewardXp: 0,
  };
  const center = s.buildings.find((b) => b.type === "dairy_center");
  if (center) {
    pushPopup(s, center.row, center.col, `+₹${coins} · +${xp} XP`, "#FFD166");
    pushFlyingIcon(s, center.row, center.col, "coins", "🪙");
    pushParticles(s, center.row, center.col, "coin", "#F2C14E", 10);
  }
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "coin" };
}

export function getRoadsideBasePrice(
  itemKind: "crop" | "dairy" | "milk",
  itemId: string,
  qty: number
): number {
  if (itemKind === "crop") {
    return (CROPS[itemId as CropId]?.sellPrice ?? 25) * qty;
  }
  if (itemKind === "dairy") {
    return (DAIRY_RECIPES[itemId as DairyProductId]?.sellPrice ?? 900) * qty;
  }
  return 65 * qty;
}

export function listRoadsideCrate(
  prev: GameState,
  slotIdx: number,
  itemKind: "crop" | "dairy" | "milk",
  itemId: string,
  qty: number,
  priceTier: RoadsidePriceTier
): ActionResult {
  const crate = prev.roadsideCrates.find((c) => c.slotIdx === slotIdx);
  if (!crate || crate.status !== "empty") {
    return { state: prev, ok: false, message: "Crate is not empty!" };
  }
  if (qty <= 0) return { state: prev, ok: false };

  const s = cloneState(prev);
  if (itemKind === "crop") {
    const cid = itemId as CropId;
    if (cid === "chara") {
      if (s.feeds.chara < qty) return { state: prev, ok: false, message: "Not enough Chara!" };
      s.feeds.chara -= qty;
    } else {
      if (s.crops[cid] < qty) return { state: prev, ok: false, message: `Not enough ${CROPS[cid].name}!` };
      s.crops[cid] -= qty;
    }
  } else if (itemKind === "dairy") {
    const pid = itemId as DairyProductId;
    if (s.dairyGoods[pid] < qty) return { state: prev, ok: false, message: "Not enough dairy stock!" };
    s.dairyGoods[pid] -= qty;
  } else {
    if (s.milkLiters < qty) return { state: prev, ok: false, message: "Not enough milk!" };
    s.milkLiters = Number((s.milkLiters - qty).toFixed(1));
  }

  const basePrice = getRoadsideBasePrice(itemKind, itemId, qty);
  const mult = priceTier === "fair" ? 0.9 : priceTier === "market" ? 1.15 : 1.4;
  const price = Math.round(basePrice * mult);
  const buyTimerSec = priceTier === "fair" ? 8 : priceTier === "market" ? 14 : 22;

  const target = s.roadsideCrates.find((c) => c.slotIdx === slotIdx)!;
  target.itemKind = itemKind;
  target.itemId = itemId;
  target.qty = qty;
  target.price = price;
  target.status = "listed";
  target.buyTimerSec = buyTimerSec;

  return { state: s, ok: true, sound: "feed" };
}

export function collectRoadsideCrate(
  prev: GameState,
  slotIdx: number
): ActionResult {
  const crate = prev.roadsideCrates.find((c) => c.slotIdx === slotIdx);
  if (!crate || crate.status !== "sold") {
    return { state: prev, ok: false, message: "Crate hasn't sold yet!" };
  }
  const s = cloneState(prev);
  const target = s.roadsideCrates.find((c) => c.slotIdx === slotIdx)!;
  const earned = target.price;

  s.coins += earned;
  s.stats.totalVillageSales += 1;
  syncTaskCompletions(s);

  target.status = "empty";
  target.qty = 0;
  target.price = 0;
  target.buyTimerSec = 0;

  const shop = s.buildings.find((b) => b.type === "roadside_shop");
  if (shop) {
    pushPopup(s, shop.row, shop.col, `+₹${earned}`, "#FFD166");
    pushFlyingIcon(s, shop.row, shop.col, "coins", "🪙");
    pushParticles(s, shop.row, shop.col, "coin", "#F2C14E", 8);
  }
  return { state: s, ok: true, sound: "coin" };
}

export function respondVisitor(
  prev: GameState,
  accept: boolean
): ActionResult {
  const v = prev.visitor;
  if (!v || v.phase === "walking_out") {
    return { state: prev, ok: false };
  }
  const s = cloneState(prev);
  const vis = s.visitor!;

  if (!accept) {
    vis.phase = "walking_out";
    vis.happy = false;
    pushPopup(s, vis.row, vis.col, "Maybe next time!", "#FFF9EE");
    return { state: s, ok: true };
  }

  // Verify inventory
  if (vis.reqKind === "milk") {
    if (s.milkLiters < vis.reqQty) {
      return { state: prev, ok: false, message: `Need ${vis.reqQty}L milk!` };
    }
    s.milkLiters = Number((s.milkLiters - vis.reqQty).toFixed(1));
  } else if (vis.reqKind === "crop") {
    const cid = vis.reqId as CropId;
    if (cid === "chara") {
      if (s.feeds.chara < vis.reqQty) {
        return { state: prev, ok: false, message: `Need ${vis.reqQty} Green Chara!` };
      }
      s.feeds.chara -= vis.reqQty;
    } else {
      if (s.crops[cid] < vis.reqQty) {
        return { state: prev, ok: false, message: `Need ${vis.reqQty} ${CROPS[cid].name}!` };
      }
      s.crops[cid] -= vis.reqQty;
    }
  } else {
    const pid = vis.reqId as DairyProductId;
    if (s.dairyGoods[pid] < vis.reqQty) {
      return { state: prev, ok: false, message: `Need ${vis.reqQty} ${DAIRY_RECIPES[pid].name}!` };
    }
    s.dairyGoods[pid] -= vis.reqQty;
  }

  s.coins += vis.offerCoins;
  s.stats.totalVillageSales += 1;
  const leveledUp = addXp(s, vis.offerXp);
  syncTaskCompletions(s);

  vis.phase = "walking_out";
  vis.happy = true;
  pushPopup(s, vis.row, vis.col, `+₹${vis.offerCoins} ❤️`, "#FFD166");
  pushFlyingIcon(s, vis.row, vis.col, "coins", "🪙");
  pushParticles(s, vis.row, vis.col, "heart", "#FF5C8A", 8);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "coin" };
}

export function claimTaskReward(prev: GameState, taskId: string): ActionResult {
  const def = STARTER_TASKS.find((t) => t.id === taskId);
  if (!def) return { state: prev, ok: false };
  if (
    !prev.completedTaskIds.includes(taskId) &&
    !def.isComplete(prev)
  ) {
    return { state: prev, ok: false, message: "Complete the task first!" };
  }
  if (prev.claimedTaskIds.includes(taskId)) {
    return { state: prev, ok: false };
  }
  const s = cloneState(prev);
  if (!s.completedTaskIds.includes(taskId)) s.completedTaskIds.push(taskId);
  s.claimedTaskIds.push(taskId);
  s.coins += def.rewardCoins;
  const leveledUp = addXp(s, def.rewardXp);
  pushPopup(s, 9, 9, `Quest +₹${def.rewardCoins}!`, "#FFD166");
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "coin" };
}

export function startBreeding(
  prev: GameState,
  nurseryId: string,
  breedId: BreedId,
  useMilkomore8000: boolean
): ActionResult {
  const nursery = prev.buildings.find(
    (b) => b.id === nurseryId && b.type === "calf_nursery"
  );
  if (!nursery) return { state: prev, ok: false, message: "Build a Calf Nursery first!" };

  const occupiedSlots =
    prev.calves.filter((c) => c.nurseryId === nurseryId).length +
    prev.breedingJobs.filter((j) => j.nurseryId === nurseryId).length;
  if (occupiedSlots >= 2) {
    return { state: prev, ok: false, message: "Nursery is full (max 2 calves)!" };
  }

  const hasAdultOfBreed = prev.animals.some((a) => a.breed === breedId);
  const sameBreedCount = prev.animals.filter((a) => a.breed === breedId).length;
  if (!hasAdultOfBreed) {
    return {
      state: prev,
      ok: false,
      message: `Own at least 1 ${BREEDS[breedId].name} to breed!`,
    };
  }

  const serviceCost = sameBreedCount >= 2 ? 0 : 150;
  if (prev.coins < serviceCost) {
    return { state: prev, ok: false, message: `Need ₹${serviceCost} breeding fee!` };
  }
  if (useMilkomore8000 && prev.feeds.milkomore_8000 <= 0) {
    return { state: prev, ok: false, message: "No Milkomore 8000 in stock!" };
  }

  const s = cloneState(prev);
  s.coins -= serviceCost;
  if (useMilkomore8000) {
    s.feeds.milkomore_8000 -= 1;
  }

  s.breedingJobs.push({
    id: `breed_${s.nextId++}`,
    nurseryId,
    breed: breedId,
    progress: 0,
    durationSec: useMilkomore8000 ? BREED_BOOST_SEC : BREED_BASE_SEC,
    boostedWith8000: useMilkomore8000,
  });

  moveFarmerTo(s, nursery.row, nursery.col, "Breeding Care");
  pushPopup(
    s,
    nursery.row,
    nursery.col,
    useMilkomore8000 ? "Milkomore 8000 Breeding!" : "Breeding Started",
    "#FFD166"
  );
  return { state: s, ok: true, sound: "heart" };
}

export function feedCalfStarter(prev: GameState, calfId: string): ActionResult {
  if ((prev.feeds.calf_starter ?? 0) <= 0) {
    return { state: prev, ok: false, message: "Buy Milkomore Calf Starter in the Shop!" };
  }
  const s = cloneState(prev);
  const calf = s.calves.find((c) => c.id === calfId);
  if (!calf) return { state: prev, ok: false, message: "Calf not found" };
  if (calf.stage >= 2) {
    return { state: prev, ok: false, message: "Calf is grown! Move to a Shed." };
  }

  s.feeds.calf_starter -= 1;
  calf.starterFeedsUsed += 1;
  calf.growthProgress = Math.min(1, calf.growthProgress + 0.55);
  if (calf.growthProgress >= 1) {
    calf.stage = 2;
  } else if (calf.growthProgress >= 0.45) {
    calf.stage = 1;
  }
  if (calf.starterFeedsUsed >= 2) {
    calf.isChampionCandidate = true;
  }

  const leveledUp = addXp(s, 20);
  const nursery = s.buildings.find((b) => b.id === calf.nurseryId);
  if (nursery) {
    moveFarmerTo(s, nursery.row, nursery.col, `Feeding ${calf.name}`);
    pushPopup(
      s,
      nursery.row,
      nursery.col,
      calf.isChampionCandidate ? `⭐ ${calf.name} Champion!` : `🍼 ${calf.name} Growing!`,
      "#FF8585"
    );
    pushParticles(s, nursery.row, nursery.col, "heart", "#C93B2B", 7);
  }
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "feed" };
}

export function petCalf(prev: GameState, calfId: string): ActionResult {
  const s = cloneState(prev);
  const calf = s.calves.find((c) => c.id === calfId);
  if (!calf) return { state: prev, ok: false };
  if (calf.stage >= 2) return { state: prev, ok: false, message: "Ready to move to a Shed!" };

  calf.petCount += 1;
  calf.growthProgress = Math.min(1, calf.growthProgress + 0.22);
  if (calf.growthProgress >= 1) {
    calf.stage = 2;
  } else if (calf.growthProgress >= 0.45) {
    calf.stage = 1;
  }

  const nursery = s.buildings.find((b) => b.id === calf.nurseryId);
  if (nursery) {
    moveFarmerTo(s, nursery.row, nursery.col, `Petting ${calf.name}`);
    pushPopup(s, nursery.row, nursery.col, `❤️ Petted ${calf.name}`, "#FF7AA2");
    pushParticles(s, nursery.row, nursery.col, "heart", "#FF5C8A", 6);
  }
  return { state: s, ok: true, sound: "heart" };
}

export function graduateCalf(
  prev: GameState,
  calfId: string,
  targetShedId: string
): ActionResult {
  const calf = prev.calves.find((c) => c.id === calfId);
  if (!calf || calf.stage < 2) {
    return { state: prev, ok: false, message: "Raise the calf until Stage 2 first!" };
  }
  const shed = prev.buildings.find((b) => b.id === targetShedId && b.type === "shed");
  if (!shed) return { state: prev, ok: false, message: "Choose a Shed!" };

  const currentCount = prev.animals.filter((a) => a.shedId === targetShedId).length;
  if (currentCount >= getShedCapacity(shed)) {
    return { state: prev, ok: false, message: "Target Shed is full!" };
  }

  const s = cloneState(prev);
  s.calves = s.calves.filter((c) => c.id !== calfId);
  const isChamp = calf.isChampionCandidate || calf.starterFeedsUsed >= 2;

  s.animals.push({
    id: `ani_${s.nextId++}`,
    name: calf.name,
    breed: calf.breed,
    shedId: targetShedId,
    hunger: 80,
    happiness: 95,
    health: 95,
    activeFeed: null,
    sheetalCyclesLeft: 0,
    milkProgress: 0,
    milkReady: false,
    pendingLiters: 0,
    pendingFat: 0,
    isChampion: isChamp,
    bonusYieldPct: isChamp ? 20 : 10,
    bonusFatPct: isChamp ? 0.8 : 0.3,
    lastFedAt: 0,
    lastPetAt: 0,
    wanderPhase: s.animals.length * 1.1,
    bounceTimer: 0.7,
  });

  s.stats.totalCalvesRaised += 1;
  syncTaskCompletions(s);
  const leveledUp = addXp(s, isChamp ? 60 : 35);
  moveFarmerTo(s, shed.row, shed.col, `Graduated ${calf.name}`);
  pushPopup(
    s,
    shed.row,
    shed.col,
    isChamp ? `🏆 Champion ${calf.name}!` : `🎉 ${calf.name} Matured!`,
    "#FFD166"
  );
  pushParticles(s, shed.row, shed.col, "sparkle", "#FFD166", 12);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "calf" };
}

export function pickHelperFeed(state: GameState, animal: Animal): FeedId | null {
  const pref = state.helper.preferredFeed;
  if (pref === "smart_best") {
    if (
      state.weather === "heatwave" &&
      animal.sheetalCyclesLeft === 0 &&
      state.feeds.sheetal_pellet > 0
    ) {
      return "sheetal_pellet";
    }
    if (animal.breed === "murrah" && state.feeds.buffalo_special > 0) {
      return "buffalo_special";
    }
    const order: FeedId[] = [
      "milkomore_10000",
      "milkomore_8000",
      "milkomore_6000",
      "milkomore_3000",
      "chara",
    ];
    for (const fid of order) {
      if ((state.feeds[fid] ?? 0) > 0) return fid;
    }
    return null;
  }
  if ((state.feeds[pref] ?? 0) > 0) return pref;
  if ((state.feeds.chara ?? 0) > 0) return "chara";
  return null;
}

export function hireHelper(prev: GameState): ActionResult {
  if (prev.helper.hired) {
    return { state: prev, ok: false, message: "Raju is already working on your farm!" };
  }
  if (prev.coins < HELPER_HIRE_COST) {
    return {
      state: prev,
      ok: false,
      message: `Need ₹${HELPER_HIRE_COST} to hire Raju!`,
    };
  }
  const s = cloneState(prev);
  s.coins -= HELPER_HIRE_COST;
  s.helper = {
    ...s.helper,
    hired: true,
    level: 1,
    row: 12.2,
    col: 11.4,
    targetRow: 12.2,
    targetCol: 11.4,
    taskKind: "idle",
    workCooldownSec: 0,
    statusText: "Ready",
  };
  const leveledUp = addXp(s, 35);
  pushPopup(s, 12.2, 11.4, "👷 Raju Hired!", "#FFD166");
  pushParticles(s, 12.2, 11.4, "sparkle", "#1D56B8", 10);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "calf" };
}

export function upgradeHelper(prev: GameState): ActionResult {
  if (!prev.helper.hired) {
    return { state: prev, ok: false, message: "Hire Raju first!" };
  }
  if (prev.helper.level >= 2) {
    return { state: prev, ok: false, message: "Raju is already Max Level!" };
  }
  if (prev.coins < HELPER_UPGRADE_COST) {
    return {
      state: prev,
      ok: false,
      message: `Need ₹${HELPER_UPGRADE_COST} to upgrade Raju!`,
    };
  }
  const s = cloneState(prev);
  s.coins -= HELPER_UPGRADE_COST;
  s.helper.level = 2;
  const leveledUp = addXp(s, 50);
  pushPopup(s, s.helper.row, s.helper.col, "⚡ Raju Lv.2 (2× Speed)!", "#FFD166");
  pushParticles(s, s.helper.row, s.helper.col, "sparkle", "#FFD166", 10);
  return { state: s, ok: true, sound: leveledUp ? "levelup" : "build" };
}

export function configureHelper(
  prev: GameState,
  patch: Partial<Pick<HelperActor, "autoMilk" | "autoFeed" | "preferredFeed">>
): ActionResult {
  const s = cloneState(prev);
  s.helper = {
    ...s.helper,
    ...patch,
  };
  return { state: s, ok: true };
}

export function toggleWeather(prev: GameState): GameState {
  const s = cloneState(prev);
  if (s.weather === "sunny") {
    s.weather = "heatwave";
    s.weatherTimerSec = HEATWAVE_DURATION_SEC;
    pushPopup(s, 9, 9, "☀️ Summer Heatwave!", "#FF8C42");
  } else {
    s.weather = "sunny";
    s.weatherTimerSec = SUNNY_DURATION_SEC;
    pushPopup(s, 9, 9, "🌤️ Sunny Weather", "#4EA832");
  }
  return s;
}
