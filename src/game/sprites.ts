export type SpriteKey =
  | "farmhouse"
  | "silo"
  | "barn"
  | "roadside_shop"
  | "order_board"
  | "shed_lv1"
  | "shed_lv2"
  | "feed_depot"
  | "feed_depot_lv2"
  | "dairy_center"
  | "calf_nursery"
  | "dairy_kitchen"
  | "neem_tree"
  | "cow_gir"
  | "cow_hf"
  | "buffalo_murrah"
  | "calf_spotted"
  | "farmer"
  | "helper"
  | "sanjay_dutt"
  | "sanjay_pose_0"
  | "sanjay_pose_1"
  | "sanjay_pose_2"
  | "sanjay_pose_3"
  | "sanjay_pose_4"
  | "milk_van"
  | "kapila_logo"
  | "kapila_banner"
  | "sanjay_banner"
  | "bag_chara"
  | "bag_milkomore_3000"
  | "bag_milkomore_6000"
  | "bag_milkomore_8000"
  | "bag_milkomore_10000"
  | "bag_buffalo_special"
  | "bag_sheetal"
  | "bag_calf_feed"
  | "bag_supreme"
  | "bag_dairy_bypass"
  | "visitor_chacha"
  | "visitor_kavita"
  | "visitor_chotu"
  | "visitor_dadi";

const SPRITE_PATHS: Record<SpriteKey, string> = {
  farmhouse: "sprites/farmhouse.png",
  silo: "sprites/silo.png",
  barn: "sprites/barn.png",
  roadside_shop: "sprites/roadside_shop.png",
  order_board: "sprites/order_board.png",
  shed_lv1: "sprites/shed_lv1.png",
  shed_lv2: "sprites/shed_lv2.png",
  feed_depot: "sprites/feed_depot.png",
  feed_depot_lv2: "sprites/feed_depot_lv2.png",
  dairy_center: "sprites/dairy_center.png",
  calf_nursery: "sprites/calf_nursery.png",
  dairy_kitchen: "sprites/dairy_kitchen.png",
  neem_tree: "sprites/neem_tree.png",
  cow_gir: "sprites/cow_gir.png",
  cow_hf: "sprites/cow_hf.png",
  buffalo_murrah: "sprites/buffalo_murrah.png",
  calf_spotted: "sprites/calf_spotted.png",
  farmer: "sprites/farmer.png",
  helper: "sprites/helper.png",
  sanjay_dutt: "kapila/sanjay_pose_1.png",
  sanjay_pose_0: "kapila/sanjay_pose_0.png",
  sanjay_pose_1: "kapila/sanjay_pose_1.png",
  sanjay_pose_2: "kapila/sanjay_pose_2.png",
  sanjay_pose_3: "kapila/sanjay_pose_3.png",
  sanjay_pose_4: "kapila/sanjay_pose_4.png",
  milk_van: "sprites/milk_van.png",
  kapila_logo: "kapila/logo.png",
  kapila_banner: "kapila/kapila-share.jpg",
  sanjay_banner: "kapila/sanjay_dutt_banner.jpg",
  bag_chara: "kapila/bag_chara.png",
  bag_milkomore_3000: "kapila/bag_milkomore_3000.png",
  bag_milkomore_6000: "kapila/bag_milkomore_6000.png",
  bag_milkomore_8000: "kapila/bag_milkomore_8000.png",
  bag_milkomore_10000: "kapila/bag_milkomore_10000.png",
  bag_buffalo_special: "kapila/bag_buffalo_special.png",
  bag_sheetal: "kapila/bag_sheetal.png",
  bag_calf_feed: "kapila/bag_calf_feed.png",
  bag_supreme: "kapila/bag_supreme.png",
  bag_dairy_bypass: "kapila/bag_dairy_bypass.png",
  visitor_chacha: "sprites/visitor_chacha.svg",
  visitor_kavita: "sprites/visitor_kavita.svg",
  visitor_chotu: "sprites/visitor_chotu.svg",
  visitor_dadi: "sprites/visitor_dadi.svg",
};

export function getVisitorSpriteKey(name: string, avatarEmoji?: string): SpriteKey {
  if (name === "Kavita Didi" || avatarEmoji === "👩🏽") return "visitor_kavita";
  if (name === "Chotu" || avatarEmoji === "👦🏽") return "visitor_chotu";
  if (name === "Dadi Maa" || avatarEmoji === "👵🏽") return "visitor_dadi";
  return "visitor_chacha";
}

export function getVisitorSpritePath(name: string, avatarEmoji?: string): string {
  return `${import.meta.env.BASE_URL}${SPRITE_PATHS[getVisitorSpriteKey(name, avatarEmoji)]}`;
}

class SpriteAtlas {
  private images: Partial<Record<SpriteKey, HTMLImageElement>> = {};
  private loaded: Partial<Record<SpriteKey, boolean>> = {};
  private started = false;

  public preloadAll(): void {
    if (this.started || typeof Image === "undefined") return;
    this.started = true;
    for (const key of Object.keys(SPRITE_PATHS) as SpriteKey[]) {
      const img = new Image();
      img.onload = () => {
        this.loaded[key] = true;
      };
      img.src = `${import.meta.env.BASE_URL}${SPRITE_PATHS[key]}`;
      this.images[key] = img;
    }
  }

  public get(key: SpriteKey): HTMLImageElement | null {
    if (!this.started) this.preloadAll();
    const img = this.images[key];
    if (!img || !this.loaded[key] || img.naturalWidth === 0) return null;
    return img;
  }
}

export const spriteAtlas = new SpriteAtlas();
