import type {
  BreedId,
  BuildingType,
  CropId,
  DairyProductId,
  FeedId,
  GameState,
  Lang,
} from "./types";

export const GRID_SIZE = 12;
export const SAVE_KEY = "milkopur_kapila_v4";
export const MILK_CYCLE_SEC = 15;
export const BREED_BASE_SEC = 18;
export const BREED_BOOST_SEC = 11;
export const SUNNY_DURATION_SEC = 75;
export const HEATWAVE_DURATION_SEC = 30;
export const MAX_CRAFT_QUEUE = 3;
export const VAN_TRIP_SEC = 4.5;
export const HELPER_HIRE_COST = 500;
export const HELPER_UPGRADE_COST = 750;

export interface CropConfig {
  id: CropId;
  name: string;
  nameHi: string;
  seedCost: number;
  durationSec: number;
  yieldQty: number;
  sellPrice: number;
  emoji: string;
  color: string;
}

export const CROPS: Record<CropId, CropConfig> = {
  chara: {
    id: "chara",
    name: "Green Chara",
    nameHi: "हरा चारा",
    seedCost: 0,
    durationSec: 10,
    yieldQty: 2,
    sellPrice: 20,
    emoji: "🌿",
    color: "#4EA832",
  },
  wheat: {
    id: "wheat",
    name: "Golden Wheat",
    nameHi: "सुनहरा गेहूँ",
    seedCost: 10,
    durationSec: 14,
    yieldQty: 2,
    sellPrice: 35,
    emoji: "🌾",
    color: "#E8B931",
  },
  maize: {
    id: "maize",
    name: "Sweet Maize",
    nameHi: "मीठा मक्का",
    seedCost: 20,
    durationSec: 18,
    yieldQty: 2,
    sellPrice: 55,
    emoji: "🌽",
    color: "#F4A226",
  },
  clover: {
    id: "clover",
    name: "Berseem Clover",
    nameHi: "बरसीम घास",
    seedCost: 25,
    durationSec: 16,
    yieldQty: 2,
    sellPrice: 70,
    emoji: "🍀",
    color: "#2D8A4E",
  },
};

export const CROP_ORDER: CropId[] = ["chara", "wheat", "maize", "clover"];

export interface BreedConfig {
  id: BreedId;
  name: string;
  nameHi: string;
  cost: number;
  baseYield: number;
  baseFat: number;
  heatPenalty: number;
  a2Bonus: number;
  sprite: string;
  tagline: string;
  taglineHi: string;
}

export const BREEDS: Record<BreedId, BreedConfig> = {
  gir: {
    id: "gir",
    name: "Gir Cow",
    nameHi: "गिर गाय",
    cost: 450,
    baseYield: 12,
    baseFat: 4.8,
    heatPenalty: 0.15,
    a2Bonus: 1.1,
    sprite: `${import.meta.env.BASE_URL}sprites/cow_gir.png`,
    tagline: "Hardy desi A2 cow with low heat stress",
    taglineHi: "गर्मी सहने वाली देसी A2 गाय",
  },
  hf: {
    id: "hf",
    name: "Holstein Friesian",
    nameHi: "एचएफ गाय",
    cost: 650,
    baseYield: 20,
    baseFat: 3.8,
    heatPenalty: 0.35,
    a2Bonus: 1.0,
    sprite: `${import.meta.env.BASE_URL}sprites/cow_hf.png`,
    tagline: "High-volume milker boosted by Milkomore 6000/8000",
    taglineHi: "ज़्यादा दूध देने वाली नस्ल (मिल्कोमोर 6000/8000 से श्रेष्ठ)",
  },
  murrah: {
    id: "murrah",
    name: "Murrah Buffalo",
    nameHi: "मुर्रा भैंस",
    cost: 750,
    baseYield: 14,
    baseFat: 7.2,
    heatPenalty: 0.25,
    a2Bonus: 1.0,
    sprite: `${import.meta.env.BASE_URL}sprites/buffalo_murrah.png`,
    tagline: "Rich high-fat milk ideal for Ghee & Paneer",
    taglineHi: "घी और पनीर के लिए उच्च फैट वाला दूध",
  },
};

export interface FeedConfig {
  id: FeedId;
  name: string;
  shortName: string;
  nameHi: string;
  cost: number;
  yieldMult: number;
  fatAdd: number;
  healthAdd: number;
  happinessAdd: number;
  color: string;
  trimColor: string;
  nurseryOnly?: boolean;
  breedingBoost?: boolean;
  heatShieldCycles?: number;
  murrahYieldMult?: number;
  murrahFatAdd?: number;
  desc: string;
  descHi: string;
}

export const FEEDS: Record<FeedId, FeedConfig> = {
  chara: {
    id: "chara",
    name: "Green Chara",
    shortName: "Chara",
    nameHi: "हरा चारा",
    cost: 25,
    yieldMult: 1.0,
    fatAdd: 0.0,
    healthAdd: 5,
    happinessAdd: 8,
    color: "#4EA832",
    trimColor: "#DDF4C4",
    desc: "Farm-grown fresh fodder for baseline milk output.",
    descHi: "खेत का ताज़ा हरा चारा — सामान्य दूध उत्पादन।",
  },
  milkomore_3000: {
    id: "milkomore_3000",
    name: "Milkomore 3000",
    shortName: "M-3000",
    nameHi: "मिल्कोमोर 3000",
    cost: 60,
    yieldMult: 1.25,
    fatAdd: 0.5,
    healthAdd: 35,
    happinessAdd: 18,
    color: "#2E86C1",
    trimColor: "#F2C14E",
    desc: "Restores strength & health (+35) while lifting daily milk.",
    descHi: "कमज़ोर पशु की सेहत सुधारता है (+35) और दूध बढ़ाता है।",
  },
  milkomore_6000: {
    id: "milkomore_6000",
    name: "Milkomore 6000",
    shortName: "M-6000",
    nameHi: "मिल्कोमोर 6000",
    cost: 110,
    yieldMult: 1.55,
    fatAdd: 1.2,
    healthAdd: 20,
    happinessAdd: 25,
    color: "#1D56B8",
    trimColor: "#F2C14E",
    desc: "Bypass fat & trace minerals: 1.55x yield & +1.2% Fat.",
    descHi: "बाईपास फैट व मिनरल्स: 1.55x दूध और +1.2% फैट।",
  },
  milkomore_8000: {
    id: "milkomore_8000",
    name: "Milkomore 8000",
    shortName: "M-8000",
    nameHi: "मिल्कोमोर 8000",
    cost: 170,
    yieldMult: 1.9,
    fatAdd: 1.8,
    healthAdd: 25,
    happinessAdd: 30,
    breedingBoost: true,
    color: "#0F357A",
    trimColor: "#FFD166",
    desc: "Elite 1.9x yield, +1.8% Fat & speeds breeding gestation.",
    descHi: "प्रीमियम 1.9x दूध, +1.8% फैट और गाभिन पशुओं के लिए उत्तम।",
  },
  buffalo_special: {
    id: "buffalo_special",
    name: "Buffalo Special",
    shortName: "Buffalo+",
    nameHi: "बफ़ेलो स्पेशल",
    cost: 140,
    yieldMult: 1.35,
    fatAdd: 0.8,
    murrahYieldMult: 1.8,
    murrahFatAdd: 2.4,
    healthAdd: 20,
    happinessAdd: 24,
    color: "#2D8A4E",
    trimColor: "#F2C14E",
    desc: "Tailored for Murrah buffaloes: 1.8x yield & +2.4% Fat!",
    descHi: "मुर्रा भैंस के लिए खास: 1.8x दूध और +2.4% फैट!",
  },
  sheetal_pellet: {
    id: "sheetal_pellet",
    name: "Sheetal Pellet",
    shortName: "Sheetal",
    nameHi: "शीतल पेलेट",
    cost: 95,
    yieldMult: 1.35,
    fatAdd: 0.8,
    healthAdd: 22,
    happinessAdd: 22,
    heatShieldCycles: 2,
    color: "#0097A7",
    trimColor: "#FFF9EE",
    desc: "Protects milk yield from Summer Heatwaves for 2 cycles.",
    descHi: "गर्मी/लू के प्रकोप से 2 चक्र तक दूध की रक्षा करता है।",
  },
  calf_starter: {
    id: "calf_starter",
    name: "Milkomore Calf Starter",
    shortName: "Calf+",
    nameHi: "मिल्कोमोर काफ़ स्टार्टर",
    cost: 85,
    yieldMult: 1.0,
    fatAdd: 0,
    healthAdd: 20,
    happinessAdd: 25,
    nurseryOnly: true,
    color: "#C93B2B",
    trimColor: "#F2C14E",
    desc: "Nursery feed: grows calves fast & unlocks Champion traits.",
    descHi: "बछड़ों का विशेष आहार: तेज़ विकास और चैंपियन गुण।",
  },
};

export const FEED_ORDER: FeedId[] = [
  "chara",
  "milkomore_3000",
  "milkomore_6000",
  "milkomore_8000",
  "buffalo_special",
  "sheetal_pellet",
  "calf_starter",
];

export interface BuildingConfig {
  type: BuildingType;
  name: string;
  nameHi: string;
  cost: number;
  buildable: boolean;
  movable: boolean;
  clearCost?: number;
  clearXp?: number;
  desc: string;
  descHi: string;
}

export const BUILDINGS: Record<BuildingType, BuildingConfig> = {
  farmhouse: {
    type: "farmhouse",
    name: "Farmer's Homestead",
    nameHi: "किसान घर",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "Your family home anchoring Milkopur village.",
    descHi: "मिल्कोपुर गाँव का मुख्य किसान आवास।",
  },
  silo: {
    type: "silo",
    name: "Grain Silo",
    nameHi: "अनाज साइलो",
    cost: 0,
    buildable: false,
    movable: true,
    desc: "Stores harvested Chara, Wheat, Maize & Clover.",
    descHi: "चारा, गेहूँ, मक्का और बरसीम भंडारण साइलो।",
  },
  barn: {
    type: "barn",
    name: "Storage Barn",
    nameHi: "भंडार खलिहान",
    cost: 0,
    buildable: false,
    movable: true,
    desc: "Stores Milkomore sacks, milk tanks & crafted dairy goods.",
    descHi: "मिल्कोमोर आहार, दूध और डेयरी उत्पादों का भंडार।",
  },
  feed_depot: {
    type: "feed_depot",
    name: "Kapila Milkomore Depot",
    nameHi: "कपिला मिल्कोमोर डिपो",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "Official Kapila Pashu Aahar store for all Milkomore feeds.",
    descHi: "कपिला पशु आहार की सभी मिल्कोमोर श्रेणियों की दुकान।",
  },
  dairy_center: {
    type: "dairy_center",
    name: "Milkopur Dairy Center",
    nameHi: "मिल्कोपुर डेयरी केंद्र",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "Sell fat-graded milk and dispatch the Milk Van on orders.",
    descHi: "फैट के अनुसार दूध बेचें और ऑर्डर वैन भेजें।",
  },
  roadside_shop: {
    type: "roadside_shop",
    name: "Roadside Market Stall",
    nameHi: "सड़क किनारे हाट",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "List crops & dairy goods in 6 wooden crates for village buyers!",
    descHi: "6 बक्सों में फसल और डेयरी सामान बेचें!",
  },
  order_board: {
    type: "order_board",
    name: "Village Order Board",
    nameHi: "गाँव ऑर्डर बोर्ड",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "6 pinned village deliveries—dispatch the Milk Van for coins & XP!",
    descHi: "6 गाँव के ऑर्डर — मिल्क वैन से डिलीवरी करें!",
  },
  shed: {
    type: "shed",
    name: "Cattle Shed",
    nameHi: "पशु शाला",
    cost: 400,
    buildable: true,
    movable: true,
    desc: "Houses 2 cattle (4 at Lv.2). Tap to feed & milk.",
    descHi: "2 पशु रखता है (लेवल 2 पर 4)। चारा और दूध दोहन के लिए।",
  },
  fodder_plot: {
    type: "fodder_plot",
    name: "Farm Crop Plot",
    nameHi: "खेती क्यारी",
    cost: 120,
    buildable: true,
    movable: true,
    desc: "Swipe-plant & harvest Chara, Wheat, Maize & Clover.",
    descHi: "स्वाइप से चारा, गेहूँ, मक्का और बरसीम उगाएँ।",
  },
  dairy_kitchen: {
    type: "dairy_kitchen",
    name: "Dairy Creamery",
    nameHi: "डेयरी क्रीमरी",
    cost: 450,
    buildable: true,
    movable: true,
    desc: "Crafts Dahi, Lassi, Paneer, Ghee & Pedha over time.",
    descHi: "दही, लस्सी, पनीर, घी और पेड़ा तैयार करने की क्रीमरी।",
  },
  calf_nursery: {
    type: "calf_nursery",
    name: "Calf Nursery",
    nameHi: "बछड़ा नर्सरी",
    cost: 500,
    buildable: true,
    movable: true,
    desc: "Breed cattle & raise calves with Milkomore Calf Starter.",
    descHi: "नस्ल सुधार और मिल्कोमोर काफ़ स्टार्टर से बछड़ा पालन।",
  },
  dairy_stall: {
    type: "dairy_stall",
    name: "Milk Cooling Booth",
    nameHi: "दूध शीतलन बूथ",
    cost: 550,
    buildable: true,
    movable: true,
    desc: "Adds +15% bonus rate on all raw milk sales!",
    descHi: "सभी कच्चे दूध की बिक्री पर +15% अतिरिक्त दाम!",
  },
  neem_tree: {
    type: "neem_tree",
    name: "Shade Neem Tree",
    nameHi: "छायादार नीम वृक्ष",
    cost: 100,
    buildable: true,
    movable: true,
    desc: "Cools nearby sheds during Summer Heatwaves (halves penalty).",
    descHi: "गर्मी/लू में पास की पशु शालाओं को ठंडक देता है।",
  },
  deco_fence: {
    type: "deco_fence",
    name: "Wooden Fence",
    nameHi: "लकड़ी की बाड़",
    cost: 30,
    buildable: true,
    movable: true,
    desc: "Charming rustic village fence to frame your pastures.",
    descHi: "खेत सजाने के लिए सुंदर लकड़ी की बाड़।",
  },
  deco_marigold: {
    type: "deco_marigold",
    name: "Marigold Flowerbed",
    nameHi: "गेंदा फूल क्यारी",
    cost: 45,
    buildable: true,
    movable: true,
    desc: "Festive orange marigolds brightening your village.",
    descHi: "गाँव को सजाने वाले सुनहरे गेंदे के फूल।",
  },
  deco_path: {
    type: "deco_path",
    name: "Village Cobble Path",
    nameHi: "पत्थर की पगडंडी",
    cost: 20,
    buildable: true,
    movable: true,
    desc: "Warm stone walkway connecting your sheds and dairy.",
    descHi: "खेतों और शालाओं को जोड़ती पत्थर की पगडंडी।",
  },
  obstacle_bush: {
    type: "obstacle_bush",
    name: "Wild Thorn Bush",
    nameHi: "जंगली झाड़ी",
    cost: 0,
    buildable: false,
    movable: false,
    clearCost: 40,
    clearXp: 15,
    desc: "Clear this bush (₹40) to unlock more land for your farm!",
    descHi: "खेत की ज़मीन बढ़ाने के लिए झाड़ी साफ़ करें (₹40)।",
  },
  obstacle_rock: {
    type: "obstacle_rock",
    name: "Village Boulder",
    nameHi: "पत्थर",
    cost: 0,
    buildable: false,
    movable: false,
    clearCost: 80,
    clearXp: 25,
    desc: "Clear this rock (₹80) to expand your dairy village!",
    descHi: "गाँव के विस्तार के लिए पत्थर हटाएँ (₹80)।",
  },
};

export const BUILDABLE_TYPES: BuildingType[] = [
  "fodder_plot",
  "shed",
  "dairy_kitchen",
  "calf_nursery",
  "dairy_stall",
  "neem_tree",
  "deco_marigold",
  "deco_fence",
  "deco_path",
];

export interface DairyRecipe {
  id: DairyProductId;
  name: string;
  nameHi: string;
  milkReq: number;
  wheatReq: number;
  maizeReq: number;
  cloverReq: number;
  durationSec: number;
  sellPrice: number;
  emoji: string;
}

export const DAIRY_RECIPES: Record<DairyProductId, DairyRecipe> = {
  dahi: {
    id: "dahi",
    name: "Fresh Dahi",
    nameHi: "ताज़ा दही",
    milkReq: 10,
    wheatReq: 0,
    maizeReq: 0,
    cloverReq: 0,
    durationSec: 8,
    sellPrice: 900,
    emoji: "🥣",
  },
  lassi: {
    id: "lassi",
    name: "Sweet Lassi",
    nameHi: "मीठी लस्सी",
    milkReq: 12,
    wheatReq: 1,
    maizeReq: 0,
    cloverReq: 0,
    durationSec: 10,
    sellPrice: 1250,
    emoji: "🥤",
  },
  paneer: {
    id: "paneer",
    name: "Malai Paneer",
    nameHi: "मलाई पनीर",
    milkReq: 18,
    wheatReq: 0,
    maizeReq: 0,
    cloverReq: 0,
    durationSec: 12,
    sellPrice: 1750,
    emoji: "🧀",
  },
  pedha: {
    id: "pedha",
    name: "Mathura Pedha",
    nameHi: "मथुरा पेड़ा",
    milkReq: 15,
    wheatReq: 0,
    maizeReq: 1,
    cloverReq: 1,
    durationSec: 14,
    sellPrice: 2350,
    emoji: "🍬",
  },
  ghee: {
    id: "ghee",
    name: "Desi Ghee",
    nameHi: "देसी घी",
    milkReq: 25,
    wheatReq: 0,
    maizeReq: 0,
    cloverReq: 0,
    durationSec: 15,
    sellPrice: 2600,
    emoji: "🍯",
  },
};

export interface TaskDef {
  id: string;
  title: string;
  titleHi: string;
  rewardCoins: number;
  rewardXp: number;
  isComplete: (s: GameState) => boolean;
}

export const STARTER_TASKS: TaskDef[] = [
  {
    id: "harvest_2",
    title: "Swipe-Harvest 2 Crops",
    titleHi: "स्वाइप से 2 फसल काटें",
    rewardCoins: 100,
    rewardXp: 25,
    isComplete: (s) => s.stats.totalCropsHarvested >= 2,
  },
  {
    id: "milk_1",
    title: "Milk Lakshmi with the Pail",
    titleHi: "लक्ष्मी का दूध दुहें",
    rewardCoins: 120,
    rewardXp: 30,
    isComplete: (s) => s.stats.totalMilked >= 1,
  },
  {
    id: "feed_milkomore",
    title: "Feed Gauri Kapila Milkomore",
    titleHi: "गौरी को कपिला मिल्कोमोर खिलाएँ",
    rewardCoins: 150,
    rewardXp: 35,
    isComplete: (s) => s.stats.totalMilkomoreFed >= 1,
  },
  {
    id: "sell_village",
    title: "Sell to Visitor or Roadside Shop",
    titleHi: "ग्राहक या हाट में सामान बेचें",
    rewardCoins: 150,
    rewardXp: 40,
    isComplete: (s) => s.stats.totalVillageSales >= 1,
  },
  {
    id: "send_truck",
    title: "Dispatch an Order Board Van",
    titleHi: "ऑर्डर बोर्ड से वैन भेजें",
    rewardCoins: 200,
    rewardXp: 50,
    isComplete: (s) => s.stats.totalOrdersFilled >= 1,
  },
  {
    id: "breed_calf",
    title: "Breed a Baby Calf in Nursery",
    titleHi: "नर्सरी में बछड़ा पैदा करें",
    rewardCoins: 250,
    rewardXp: 65,
    isComplete: (s) => s.calves.length > 0 || s.stats.totalCalvesRaised > 0,
  },
];

export const ANIMAL_NAMES: Record<BreedId, string[]> = {
  gir: ["Gauri", "Kamdhenu", "Nandini", "Surabhi", "Kaveri", "Radha"],
  hf: ["Sita", "Tara", "Bijli", "Champa", "Moti", "Rani"],
  murrah: ["Lakshmi", "Kali", "Bhavna", "Meera", "Ganga", "Kajri"],
};

export const CALF_NAMES = [
  "Munna",
  "Chutki",
  "Golu",
  "Ladoo",
  "Kishmish",
  "Bholu",
  "Barfi",
  "Pari",
];

export const TEXT: Record<Lang, Record<string, string>> = {
  en: {
    brandTitle: "Milkopur",
    brandSub: "by Kapila Milkomore",
    coins: "Coins",
    milk: "Milk Tank",
    feeds: "Feeds",
    level: "Lv.",
    sunny: "Sunny",
    heatwave: "Heatwave",
    build: "Shop & Build",
    move: "Move",
    orders: "Order Board",
    roadside: "Market Stall",
    nursery: "Calf Nursery",
    helper: "Helper",
    guide: "Guide",
    cancel: "Done",
    reset: "Reset",
    selectPlotHint: "Tap an empty green tile to place",
  },
  hi: {
    brandTitle: "मिल्कोपुर",
    brandSub: "कपिला मिल्कोमोर द्वारा",
    coins: "सिक्के",
    milk: "दूध टैंक",
    feeds: "आहार",
    level: "स्तर",
    sunny: "सुहाना मौसम",
    heatwave: "तेज़ लू",
    build: "दुकान व निर्माण",
    move: "स्थान बदलें",
    orders: "ऑर्डर बोर्ड",
    roadside: "हाट दुकान",
    nursery: "बछड़ा नर्सरी",
    helper: "सहायक",
    guide: "गाइड",
    cancel: "पूर्ण",
    reset: "रीसेट",
    selectPlotHint: "लगाने के लिए खाली हरी ज़मीन पर टैप करें",
  },
};
