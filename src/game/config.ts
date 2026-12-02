import type {
  BreedId,
  BuildingType,
  CropId,
  DairyProductId,
  ExpansionZoneId,
  FeedId,
  GameState,
  Lang,
} from "./types";

export const GRID_SIZE = 24;
export const HOARDING_POS = { row: GRID_SIZE - 2.4, col: 4.2 }; // row 21.6, col 4.2 — grass verge cleanly beside highway
export const SAVE_KEY = "milkopur_kapila_v6";
export const MILK_CYCLE_SEC = 15;
export const BREED_BASE_SEC = 18;
export const BREED_BOOST_SEC = 11;
export const SUNNY_DURATION_SEC = 75;
export const HEATWAVE_DURATION_SEC = 30;
export const MAX_CRAFT_QUEUE = 3;
export const VAN_TRIP_SEC = 4.5;
export const HELPER_HIRE_COST = 500;
export const HELPER_UPGRADE_COST = 750;
export const AMBASSADOR_GIFT_COOLDOWN_SEC = 90;

export const CORE_BOUNDS = {
  minRow: 8,
  maxRow: 23,
  minCol: 4,
  maxCol: 19,
};

export interface ExpansionZoneConfig {
  id: ExpansionZoneId;
  name: string;
  nameHi: string;
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
  cost: number;
  xp: number;
  centerRow: number;
  centerCol: number;
}

export const EXPANSION_ZONES: ExpansionZoneConfig[] = [
  {
    id: "west_meadow",
    name: "West Meadow",
    nameHi: "पश्चिमी चरागाह",
    minRow: 8,
    maxRow: 23,
    minCol: 0,
    maxCol: 3,
    cost: 800,
    xp: 80,
    centerRow: 15.5,
    centerCol: 1.5,
  },
  {
    id: "east_meadow",
    name: "East Pasture",
    nameHi: "पूर्वी चरागाह",
    minRow: 8,
    maxRow: 23,
    minCol: 20,
    maxCol: 23,
    cost: 900,
    xp: 90,
    centerRow: 15.5,
    centerCol: 21.5,
  },
  {
    id: "north_west",
    name: "North-West Acres",
    nameHi: "उत्तर-पश्चिम खेत",
    minRow: 0,
    maxRow: 7,
    minCol: 0,
    maxCol: 11,
    cost: 1200,
    xp: 120,
    centerRow: 6.2,
    centerCol: 9.0,
  },
  {
    id: "north_east",
    name: "Grand Dairy Estate",
    nameHi: "विशाल डेयरी एस्टेट",
    minRow: 0,
    maxRow: 7,
    minCol: 12,
    maxCol: 23,
    cost: 1400,
    xp: 150,
    centerRow: 3.5,
    centerCol: 17.5,
  },
];

export interface KapilaShopLevelConfig {
  level: 1 | 2 | 3;
  name: string;
  nameHi: string;
  upgradeCost: number;
  discountRate: number;
  bonusOnTriple: boolean;
  perkDesc: string;
  perkDescHi: string;
}

export const KAPILA_SHOP_LEVELS: Record<1 | 2 | 3, KapilaShopLevelConfig> = {
  1: {
    level: 1,
    name: "Kapila Milkomore Depot",
    nameHi: "कपिला मिल्कोमोर डिपो",
    upgradeCost: 0,
    discountRate: 0,
    bonusOnTriple: false,
    perkDesc: "Standard village rates on all Milkomore sacks.",
    perkDescHi: "सभी मिल्कोमोर बोरों पर सामान्य गाँव दरें।",
  },
  2: {
    level: 2,
    name: "Kapila Krishi Kendra",
    nameHi: "कपिला कृषि केंद्र",
    upgradeCost: 650,
    discountRate: 0.1,
    bonusOnTriple: false,
    perkDesc: "10% OFF all Milkomore bags + Upgraded Flagship Storefront!",
    perkDescHi: "सभी मिल्कोमोर बोरों पर 10% छूट + अपग्रेडेड स्टोर!",
  },
  3: {
    level: 3,
    name: "Kapila Flagship Mega-Mart",
    nameHi: "कपिला फ्लैगशिप मेगा-मार्ट",
    upgradeCost: 1100,
    discountRate: 0.2,
    bonusOnTriple: true,
    perkDesc: "20% OFF all bags + 1 FREE bonus bag on every ×3 pack!",
    perkDescHi: "सभी बोरों पर 20% छूट + हर ×3 पैक पर 1 मुफ्त बोरा!",
  },
};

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
    tagline: "High-volume milker boosted by Milkomore 6000/8000/10000",
    taglineHi: "ज़्यादा दूध देने वाली नस्ल (मिल्कोमोर 6000/8000/10000 से श्रेष्ठ)",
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
  bagImage: string;
  packSize: string;
  yieldGuide: string;
  yieldGuideHi: string;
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_chara.png`,
    packSize: "Fresh Bundle",
    yieldGuide: "Baseline Green Fodder",
    yieldGuideHi: "सामान्य हरा चारा",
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_milkomore_3000.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "15–20 L/day · 1st–2nd Lactation",
    yieldGuideHi: "15–20 ली/दिन · पहला-दूसरा ब्यांत",
    desc: "Keeps first-time mothers strong (+35 Health) while lifting daily milk.",
    descHi: "पहली बार ब्याने वाली गायों को मज़बूत (+35 सेहत) बनाता है।",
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_milkomore_6000.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "14–19 L/day · Daily Fuel",
    yieldGuideHi: "14–19 ली/दिन · रोज़ाना ऊर्जा",
    desc: "Bypass fat & trace minerals: 1.55× yield & +1.2% Fat for mid-yield cows.",
    descHi: "बाईपास फैट व मिनरल्स: 1.55× दूध और +1.2% फैट।",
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_milkomore_8000.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "20–25 L/day · Heavy Cows",
    yieldGuideHi: "20–25 ली/दिन · भारी दुधारू पशु",
    desc: "For heavy cows in full flow: 1.9× yield, +1.8% Fat & faster breeding.",
    descHi: "भारी दुधारू पशुओं के लिए: 1.9× दूध, +1.8% फैट और तेज़ प्रजनन।",
  },
  milkomore_10000: {
    id: "milkomore_10000",
    name: "Milkomore 10000",
    shortName: "M-10000",
    nameHi: "मिल्कोमोर 10000 · प्रीमियम",
    cost: 230,
    yieldMult: 2.2,
    fatAdd: 2.2,
    healthAdd: 30,
    happinessAdd: 35,
    breedingBoost: true,
    color: "#092252",
    trimColor: "#FFD166",
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_milkomore_10000.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "26–32 L/day · Top Flagship",
    yieldGuideHi: "26–32 ली/दिन · सर्वश्रेष्ठ प्रीमियम",
    desc: "The top of the Milkomore range! Peak 2.2× milk yield & +2.2% Fat.",
    descHi: "मिल्कोमोर की सर्वश्रेष्ठ श्रेणी! 2.2× दूध और +2.2% फैट।",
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_buffalo_special.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "Rich Buffalo Fat & Protein",
    yieldGuideHi: "भैंस के दूध का उच्च फैट व प्रोटीन",
    desc: "Made for rich buffalo milk: 1.8× yield & +2.4% Fat for Murrah!",
    descHi: "मुर्रा भैंस के लिए खास: 1.8× दूध और +2.4% फैट!",
  },
  sheetal_pellet: {
    id: "sheetal_pellet",
    name: "Sheetal Pellet",
    shortName: "Sheetal",
    nameHi: "शीतल फ़ीड पेलेट",
    cost: 95,
    yieldMult: 1.35,
    fatAdd: 0.8,
    healthAdd: 22,
    happinessAdd: 22,
    heatShieldCycles: 2,
    color: "#0097A7",
    trimColor: "#FFF9EE",
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_sheetal.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "5–10 L/day · Heatwave Shield",
    yieldGuideHi: "5–10 ली/दिन · गर्मी रक्षा पेलेट",
    desc: "Dairy grade pellet + mash protecting milk yield during Summer Heatwaves.",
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
    bagImage: `${import.meta.env.BASE_URL}kapila/bag_calf_feed.png`,
    packSize: "25 kg · 50 kg",
    yieldGuide: "Calves · Official Dairy Calf Feed",
    yieldGuideHi: "बछड़ों का तेज़ व चैंपियन विकास",
    desc: "Nursery feed: grows calves fast & unlocks Champion traits.",
    descHi: "बछड़ों का विशेष आहार: तेज़ विकास और चैंपियन गुण।",
  },
};

export const FEED_ORDER: FeedId[] = [
  "chara",
  "milkomore_3000",
  "milkomore_6000",
  "milkomore_8000",
  "milkomore_10000",
  "buffalo_special",
  "sheetal_pellet",
  "calf_starter",
];

export interface HoardingVideoPreset {
  id: string;
  title: string;
  titleHi: string;
  videoUrl: string;
  posterUrl: string;
  badge: string;
}

export const KAPILA_HOARDING_VIDEOS: HoardingVideoPreset[] = [
  {
    id: "milkomore_6sec",
    title: "Sanjay Dutt × Milkomore (6s High-Impact Ad)",
    titleHi: "संजय दत्त × मिल्कोमोर (6 सेकंड विज्ञापन)",
    videoUrl: `${import.meta.env.BASE_URL}kapila/videos/milkomore_6sec.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}kapila/videos/milkomore_6sec_poster.jpg`,
    badge: "⭐ Live Sanjay Dutt Ad",
  },
  {
    id: "sanjay_solo",
    title: "Sanjay Dutt × Milkomore Village Film",
    titleHi: "संजय दत्त × मिल्कोमोर गाँव फिल्म",
    videoUrl: `${import.meta.env.BASE_URL}kapila/videos/sanjay_dutt_solo.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}kapila/videos/sanjay_dutt_solo_poster.jpg`,
    badge: "🎬 Brand Film",
  },
  {
    id: "kapila_jingle_1",
    title: "Kapila Milkomore Official Jingle",
    titleHi: "कपिला मिल्कोमोर आधिकारिक जिंगल",
    videoUrl: `${import.meta.env.BASE_URL}kapila/videos/kapila_jingle_1.mp4`,
    posterUrl: `${import.meta.env.BASE_URL}kapila/videos/kapila_jingle_1_poster.jpg`,
    badge: "🎵 Official Jingle",
  },
  {
    id: "kapila_plant_official",
    title: "Kapila Krishi Udyog · Inside Our Plant",
    titleHi: "कपिला कृषि उद्योग · प्लांट फिल्म",
    videoUrl:
      "https://kapila-website.kapila-website.workers.dev/assets/video/founders-plant.mp4",
    posterUrl: `${import.meta.env.BASE_URL}kapila/kapila-share.jpg`,
    badge: "🏭 5 Plants · ISI Quality",
  },
];

export interface HoardingStaticPreset {
  id: string;
  title: string;
  titleHi: string;
  subtitle: string;
  imageUrl: string;
}

export const KAPILA_HOARDING_STATICS: HoardingStaticPreset[] = [
  {
    id: "sanjay_campaign",
    title: "Sanjay Dutt × Milkomore Bags Showcase",
    titleHi: "संजय दत्त × मिल्कोमोर बैग शोकेस",
    subtitle: "दूध बहेगा, मुनाफ़ा बढ़ेगा · Official Milkomore Creative",
    imageUrl: `${import.meta.env.BASE_URL}kapila/videos/milkomore_6sec_poster.jpg`,
  },
  {
    id: "sanjay_ambassador",
    title: "Sanjay Dutt × Kapila Milkomore Banner",
    titleHi: "संजय दत्त × कपिला मिल्कोमोर बैनर",
    subtitle: "Doodh Bahega, Munafa Badhega · Real Sanjay Dutt Creative",
    imageUrl: `${import.meta.env.BASE_URL}kapila/sanjay_dutt_banner.jpg`,
  },
  {
    id: "heritage_1991",
    title: "Milkomore Pashu Aahar · Since 1991",
    titleHi: "मिल्कोमोर पशु आहार · 1991 से विश्वास",
    subtitle: "5 Plants · 13 States · 800+ Distributors",
    imageUrl: `${import.meta.env.BASE_URL}kapila/kapila-share.jpg`,
  },
];

export interface KapilaTip {
  num: string;
  title: string;
  titleHi: string;
  body: string;
  bodyHi: string;
}

export const KAPILA_KNOWLEDGE_TIPS: KapilaTip[] = [
  {
    num: "01",
    title: "Feed by the Litre (½ kg per Litre)",
    titleHi: "आधा किलो प्रति लीटर दूध",
    body: "Give ½ kg of Milkomore for every litre of milk your animal yields each day, split across morning and evening alongside green/dry fodder and clean water. A 12L cow needs ~6 kg/day.",
    bodyHi:
      "जितने लीटर दूध, उसका आधा किलो मिल्कोमोर आहार — सुबह-शाम दो बार, हरे-सूखे चारे और साफ़ पानी के साथ। 12 लीटर वाली गाय को ~6 किलो रोज़।",
  },
  {
    num: "02",
    title: "Look After the Rumen Microbes",
    titleHi: "पेट के जीवाणु, दूध की ताकत",
    body: "A cow's milk is made by the microbes in her rumen. Enzymes, vitamins, minerals in Milkomore + probiotic care, clean water, and steady feeding times keep microbes thriving.",
    bodyHi:
      "मिल्कोमोर में मौजूद एंजाइम, विटामिन और मिनरल्स तथा नियमित आहार व साफ़ पानी पेट के लाभकारी जीवाणुओं को मज़बूत रखते हैं।",
  },
  {
    num: "03",
    title: "Traditional Appetite Trick",
    titleHi: "भूख बढ़ाने का देसी नुस्खा",
    body: "If an animal goes off feed, gently rub a little mustard oil on its nostrils and offer clean water and fresh feed. If refusal persists or fever appears, call a veterinarian.",
    bodyHi:
      "पशु चारा न खाए तो नाक पर थोड़ा सरसों का तेल मलें और ताज़ा पानी दें। बुखार या अफारा दिखे तो तुरंत पशु चिकित्सक को दिखाएँ।",
  },
];

export interface KapilaFaq {
  q: string;
  qHi: string;
  a: string;
  aHi: string;
}

export const KAPILA_FAQS: KapilaFaq[] = [
  {
    q: "How much Milkomore should I feed my cow or buffalo daily?",
    qHi: "गाय / भैंस को रोज़ कितना मिल्कोमोर खिलाना चाहिए?",
    a: "Feed 500 g (½ kg) of Milkomore per litre of daily milk, split morning and evening. Raise feed gradually over 7 days as milk yield climbs.",
    aHi: "हर 1 लीटर दूध पर 500 ग्राम मिल्कोमोर सुबह-शाम बराबर बाँटकर दें। दूध बढ़ने पर 7 दिनों में धीरे-धीरे मात्रा बढ़ाएँ।",
  },
  {
    q: "Which Milkomore is right for Murrah buffaloes?",
    qHi: "मुर्रा भैंस के लिए कौन सा मिल्कोमोर सही है?",
    a: "Buffalo Special preserves natural high fat & SNF in pellet + mash form. Heavy 20–32L producers thrive on Milkomore 8000 or 10000.",
    aHi: "बफ़ेलो स्पेशल भैंस के दूध का प्राकृतिक फैट और SNF बढ़ाता है। बहुत अधिक दूध वाली भैंसों के लिए मिल्कोमोर 8000 या 10000 चुनें।",
  },
  {
    q: "About Kapila Krishi Udyog Ltd. & Milkomore Quality",
    qHi: "कपिला कृषि उद्योग लिमिटेड और मिल्कोमोर गुणवत्ता",
    a: "Trusted across North India since 1991: ~6 lakh tonnes/year capacity across 5 automated plants in UP & Punjab and 800+ block distributors.",
    aHi: "1991 से उत्तर भारत का भरोसा: 5 आधुनिक प्लांट (UP व पंजाब), ~6 लाख टन वार्षिक क्षमता और 800+ वितरक।",
  },
];

export const SANJAY_QUOTES: Array<{ en: string; hi: string }> = [
  {
    en: "Doodh Bahega, Munafa Badhega! — Milkomore",
    hi: "दूध बहेगा, मुनाफ़ा बढ़ेगा! — मिल्कोमोर",
  },
  {
    en: "Feed ½ kg Milkomore per 1L milk daily!",
    hi: "हर 1 लीटर दूध पर आधा किलो मिल्कोमोर खिलाएँ!",
  },
  {
    en: "Try Milkomore 10000 for 26–32 L/day cows!",
    hi: "26–32 लीटर गायों के लिए मिल्कोमोर 10000 आज़माएँ!",
  },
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
    desc: "Official Kapila Pashu Aahar store—upgrade for discounts & bonus bags!",
    descHi: "कपिला पशु आहार की आधिकारिक दुकान — अपग्रेड पर छूट व मुफ्त बोरे!",
  },
  dairy_center: {
    type: "dairy_center",
    name: "Milkopur Dairy Center",
    nameHi: "मिल्कोपुर डेयरी केंद्र",
    cost: 0,
    buildable: false,
    movable: false,
    desc: "Sell fat-graded milk and dispatch the Milk Van on the highway.",
    descHi: "फैट के अनुसार दूध बेचें और हाईवे से मिल्क वैन भेजें।",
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
    desc: "Houses 2 cattle (4 at Lv.2). Tap to feed Milkomore & milk.",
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
    brandSub: "Kapila Milkomore · दूध बहेगा, मुनाफ़ा बढ़ेगा",
    coins: "Coins",
    milk: "Milk Tank",
    feeds: "Feeds",
    level: "Lv.",
    sunny: "Sunny",
    heatwave: "Heatwave",
    build: "Kapila Shop",
    move: "Move",
    orders: "Order Board",
    roadside: "Market Stall",
    nursery: "Calf Nursery",
    helper: "Helper",
    hoarding: "Ad Board",
    ambassador: "Sanjay",
    expandLand: "Expand Farm",
    kapilaHub: "Kapila",
    guide: "Guide",
    cancel: "Done",
    reset: "Reset",
    selectPlotHint: "Tap an empty green tile inside your unlocked land",
  },
  hi: {
    brandTitle: "मिल्कोपुर",
    brandSub: "कपिला मिल्कोमोर · दूध बहेगा, मुनाफ़ा बढ़ेगा",
    coins: "सिक्के",
    milk: "दूध टैंक",
    feeds: "आहार",
    level: "स्तर",
    sunny: "सुहाना मौसम",
    heatwave: "तेज़ लू",
    build: "कपिला दुकान",
    move: "स्थान बदलें",
    orders: "ऑर्डर बोर्ड",
    roadside: "हाट दुकान",
    nursery: "बछड़ा नर्सरी",
    helper: "सहायक",
    hoarding: "होर्डिंग",
    ambassador: "संजय",
    expandLand: "ज़मीन बढ़ाएँ",
    kapilaHub: "कपिला",
    guide: "गाइड",
    cancel: "पूर्ण",
    reset: "रीसेट",
    selectPlotHint: "खुली हरी ज़मीन के खाली हिस्से पर टैप करें",
  },
};
