export type SpriteKey =
  | "farmhouse"
  | "silo"
  | "barn"
  | "roadside_shop"
  | "order_board"
  | "shed_lv1"
  | "shed_lv2"
  | "feed_depot"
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
  | "milk_van";

const SPRITE_KEYS: SpriteKey[] = [
  "farmhouse",
  "silo",
  "barn",
  "roadside_shop",
  "order_board",
  "shed_lv1",
  "shed_lv2",
  "feed_depot",
  "dairy_center",
  "calf_nursery",
  "dairy_kitchen",
  "neem_tree",
  "cow_gir",
  "cow_hf",
  "buffalo_murrah",
  "calf_spotted",
  "farmer",
  "helper",
  "milk_van",
];

class SpriteAtlas {
  private images: Partial<Record<SpriteKey, HTMLImageElement>> = {};
  private loaded: Partial<Record<SpriteKey, boolean>> = {};
  private started = false;

  public preloadAll(): void {
    if (this.started || typeof Image === "undefined") return;
    this.started = true;
    for (const key of SPRITE_KEYS) {
      const img = new Image();
      img.onload = () => {
        this.loaded[key] = true;
      };
      img.src = `${import.meta.env.BASE_URL}sprites/${key}.png`;
      this.images[key] = img;
    }
  }

  public get(key: SpriteKey): HTMLImageElement | null {
    if (!this.started) this.preloadAll();
    if (!this.loaded[key]) return null;
    return this.images[key] ?? null;
  }
}

export const spriteAtlas = new SpriteAtlas();
