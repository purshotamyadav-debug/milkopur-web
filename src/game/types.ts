export type Lang = "en" | "hi";

export type WeatherType = "sunny" | "heatwave";

export type BreedId = "gir" | "hf" | "murrah";

export type CropId = "chara" | "wheat" | "maize" | "clover";

export type FeedId =
  | "chara"
  | "milkomore_3000"
  | "milkomore_6000"
  | "milkomore_8000"
  | "milkomore_10000"
  | "buffalo_special"
  | "sheetal_pellet"
  | "calf_starter";

export type ExpansionZoneId =
  | "west_meadow"
  | "east_meadow"
  | "north_west"
  | "north_east";

export interface HoardingMediaState {
  mode: "video" | "static";
  videoPresetIndex: number;
  staticPresetIndex: number;
  customUrl: string | null;
  customKind: "video" | "static" | null;
  customLabel: string | null;
}

export type DairyProductId = "dahi" | "lassi" | "paneer" | "ghee" | "pedha";

export type BuildingType =
  | "farmhouse"
  | "silo"
  | "barn"
  | "feed_depot"
  | "dairy_center"
  | "roadside_shop"
  | "order_board"
  | "shed"
  | "fodder_plot"
  | "calf_nursery"
  | "dairy_kitchen"
  | "dairy_stall"
  | "neem_tree"
  | "deco_fence"
  | "deco_marigold"
  | "deco_path"
  | "obstacle_bush"
  | "obstacle_rock";

export interface Animal {
  id: string;
  name: string;
  breed: BreedId;
  shedId: string;
  hunger: number; // 0..100
  happiness: number; // 0..100
  health: number; // 0..100
  activeFeed: FeedId | null;
  sheetalCyclesLeft: number;
  milkProgress: number; // 0..1
  milkReady: boolean;
  pendingLiters: number;
  pendingFat: number;
  isChampion: boolean;
  bonusYieldPct: number;
  bonusFatPct: number;
  lastFedAt: number;
  lastPetAt: number;
  wanderPhase: number;
  bounceTimer: number;
}

export interface Calf {
  id: string;
  name: string;
  breed: BreedId;
  nurseryId: string;
  stage: 0 | 1 | 2;
  growthProgress: number; // 0..1
  starterFeedsUsed: number;
  petCount: number;
  isChampionCandidate: boolean;
}

export interface BreedingJob {
  id: string;
  nurseryId: string;
  breed: BreedId;
  progress: number; // 0..1
  durationSec: number;
  boostedWith8000: boolean;
}

export interface CraftJob {
  id: string;
  productId: DairyProductId;
  progress: number; // 0..1
  durationSec: number;
}

export interface Building {
  id: string;
  type: BuildingType;
  row: number;
  col: number;
  level: number;
  cropType: CropId | null;
  cropProgress: number; // 0..1
  cropReady: boolean;
  builtAt: number;
}

export interface VillageOrder {
  id: string;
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
  refreshCooldownSec: number; // > 0 when trashed and waiting
}

export type RoadsidePriceTier = "fair" | "market" | "high";

export interface RoadsideCrate {
  slotIdx: number;
  itemKind: "crop" | "dairy" | "milk";
  itemId: string;
  qty: number;
  price: number;
  status: "empty" | "listed" | "sold";
  buyTimerSec: number;
}

export interface FarmVisitor {
  id: string;
  name: string;
  nameHi: string;
  avatarEmoji: string;
  row: number;
  col: number;
  phase: "walking_in" | "waiting" | "walking_out";
  reqKind: "milk" | "crop" | "dairy";
  reqId: string;
  reqQty: number;
  offerCoins: number;
  offerXp: number;
  happy: boolean;
}

export interface FloatingPopup {
  id: string;
  row: number;
  col: number;
  text: string;
  color: string;
  age: number;
  duration: number;
}

export interface FlyingIcon {
  id: string;
  fromRow: number;
  fromCol: number;
  targetHud: "coins" | "milk" | "silo" | "xp";
  emoji: string;
  age: number;
  duration: number;
}

export interface Particle {
  id: string;
  row: number;
  col: number;
  vx: number;
  vy: number;
  kind: "heart" | "sparkle" | "milk" | "coin" | "leaf";
  color: string;
  age: number;
  duration: number;
}

export interface FarmerActor {
  row: number;
  col: number;
  targetRow: number;
  targetCol: number;
  actionLabel: string;
  actionTimer: number;
}

export type HelperFeedPreference =
  | "smart_best"
  | "chara"
  | "milkomore_3000"
  | "milkomore_6000"
  | "milkomore_8000"
  | "milkomore_10000"
  | "buffalo_special"
  | "sheetal_pellet";

export interface HelperActor {
  hired: boolean;
  level: 1 | 2;
  autoMilk: boolean;
  autoFeed: boolean;
  preferredFeed: HelperFeedPreference;
  row: number;
  col: number;
  targetRow: number;
  targetCol: number;
  targetShedId: string | null;
  taskKind: "idle" | "milk" | "feed";
  workCooldownSec: number;
  statusText: string;
  totalMilkedByHelper: number;
  totalFedByHelper: number;
}

export interface MilkVanActor {
  active: boolean;
  phase: "idle" | "departing" | "arrived_reward";
  progress: number; // 0..1
  pendingRewardCoins: number;
  pendingRewardXp: number;
}

export interface GameStats {
  totalCropsHarvested: number;
  totalMilked: number;
  totalMilkomoreFed: number;
  totalVillageSales: number;
  totalMilkSold: number;
  totalCalvesRaised: number;
  totalOrdersFilled: number;
}

export interface GameState {
  version: number;
  coins: number;
  xp: number;
  level: number;
  siloCap: number;
  barnCap: number;
  milkLiters: number;
  milkAvgFat: number;
  feeds: Record<FeedId, number>;
  crops: {
    wheat: number;
    maize: number;
    clover: number;
  };
  dairyGoods: Record<DairyProductId, number>;
  craftQueue: CraftJob[];
  readyCrafts: DairyProductId[];
  buildings: Building[];
  animals: Animal[];
  calves: Calf[];
  breedingJobs: BreedingJob[];
  orders: VillageOrder[];
  roadsideCrates: RoadsideCrate[];
  visitor: FarmVisitor | null;
  nextVisitorTimerSec: number;
  completedTaskIds: string[];
  claimedTaskIds: string[];
  weather: WeatherType;
  weatherTimerSec: number;
  speedMultiplier: 1 | 2;
  lang: Lang;
  muted: boolean;
  stats: GameStats;
  popups: FloatingPopup[];
  flyingIcons: FlyingIcon[];
  particles: Particle[];
  farmer: FarmerActor;
  helper: HelperActor;
  milkVan: MilkVanActor;
  unlockedZones: ExpansionZoneId[];
  ambassadorGiftCooldownSec: number;
  totalAmbassadorVisits: number;
  nextId: number;
  lastSavedAt: number;
}

export type SoundEffect =
  | "coin"
  | "milk"
  | "feed"
  | "heart"
  | "build"
  | "van"
  | "levelup"
  | "calf";

export interface ActionResult {
  state: GameState;
  ok: boolean;
  message?: string;
  sound?: SoundEffect;
}
