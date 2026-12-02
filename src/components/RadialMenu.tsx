import {
  BUILDINGS,
  CROP_ORDER,
  CROPS,
  DAIRY_RECIPES,
  FEEDS,
  MAX_CRAFT_QUEUE,
} from "../game/config";
import { computeMilkOutput, hasNearbyNeem } from "../game/simulation";
import { getVisitorSpritePath, type SpriteKey } from "../game/sprites";
import type {
  Building,
  CropId,
  DairyProductId,
  FarmVisitor,
  FeedId,
  GameState,
} from "../game/types";

export type DragToolSpec =
  | { kind: "sickle"; emoji: string; label: string }
  | { kind: "seed"; cropId: CropId; emoji: string; label: string }
  | { kind: "milk_pail"; emoji: string; label: string }
  | { kind: "feed"; feedId: FeedId; emoji: string; label: string; bagKey?: SpriteKey };

interface RadialMenuProps {
  state: GameState;
  anchorX: number;
  anchorY: number;
  viewportW: number;
  viewportH: number;
  building: Building | null;
  visitor: FarmVisitor | null;
  onClose: () => void;
  onStartDragTool: (
    tool: DragToolSpec,
    clientX: number,
    clientY: number
  ) => void;
  onPlantPlot: (plotId: string, cropId: CropId) => void;
  onHarvestPlot: (plotId: string) => void;
  onClearObstacle: (obstacleId: string) => void;
  onMilkShed: (shedId: string) => void;
  onFeedShed: (shedId: string, feedId: FeedId) => void;
  onPetShed: (shedId: string) => void;
  onUpgradeShed: (shedId: string) => void;
  onOpenShedDetails: (shedId: string) => void;
  onQueueCraft: (pid: DairyProductId) => void;
  onCollectCrafts: () => void;
  onRespondVisitor: (accept: boolean) => void;
}

const SHED_FEEDS: FeedId[] = [
  "chara",
  "milkomore_3000",
  "milkomore_6000",
  "milkomore_8000",
  "milkomore_10000",
  "buffalo_special",
  "sheetal_pellet",
];

function feedBagSpriteKey(fid: FeedId): SpriteKey {
  if (fid === "sheetal_pellet") return "bag_sheetal";
  if (fid === "calf_starter") return "bag_calf_feed";
  return `bag_${fid}` as SpriteKey;
}

function arcOffset(index: number, total: number, radius: number, startDeg = -165, endDeg = -15) {
  const t = total <= 1 ? 0.5 : index / (total - 1);
  const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
  return {
    dx: Math.cos(rad) * radius,
    dy: Math.sin(rad) * radius,
  };
}

export function RadialMenu({
  state,
  anchorX,
  anchorY,
  viewportW,
  viewportH,
  building,
  visitor,
  onClose,
  onStartDragTool,
  onPlantPlot,
  onHarvestPlot,
  onClearObstacle,
  onMilkShed,
  onFeedShed,
  onPetShed,
  onUpgradeShed,
  onOpenShedDetails,
  onQueueCraft,
  onCollectCrafts,
  onRespondVisitor,
}: RadialMenuProps) {
  // Clamp anchor cleanly so radial arc never overlaps HUD or exits viewport
  const cx = Math.max(155, Math.min(viewportW - 155, anchorX));
  const cy = Math.max(215, Math.min(viewportH - 155, anchorY));

  if (visitor && !building) {
    const reqLabel =
      visitor.reqKind === "milk"
        ? `${visitor.reqQty}L Milk 🥛`
        : visitor.reqKind === "crop"
          ? `${visitor.reqQty}× ${CROPS[visitor.reqId as CropId].emoji} ${CROPS[visitor.reqId as CropId].name}`
          : `${visitor.reqQty}× ${DAIRY_RECIPES[visitor.reqId as DairyProductId].emoji} ${DAIRY_RECIPES[visitor.reqId as DairyProductId].name}`;

    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <div className="visitor-bubble-card">
          <div className="card-row">
            <strong style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <img
                src={getVisitorSpritePath(visitor.name, visitor.avatarEmoji)}
                alt={visitor.name}
                style={{ width: 28, height: 46, objectFit: "contain" }}
              />
              <span>{state.lang === "hi" ? visitor.nameHi : visitor.name}</span>
            </strong>
            <button type="button" className="hud-btn" onClick={onClose}>
              ✕
            </button>
          </div>
          <div style={{ fontSize: 12.5 }}>
            "Namaste! Can I buy <b>{reqLabel}</b> for{" "}
            <b style={{ color: "#1D56B8" }}>₹{visitor.offerCoins}</b> (+{visitor.offerXp} XP)?"
          </div>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              type="button"
              className="btn-sm green"
              onClick={() => onRespondVisitor(true)}
            >
              Yes, Sell!
            </button>
            <button
              type="button"
              className="btn-sm"
              onClick={() => onRespondVisitor(false)}
            >
              No Thanks
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!building) return null;

  // 1. Empty Farm Plot -> 4 Draggable Seed Bubbles
  if (building.type === "fodder_plot" && !building.cropType) {
    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <div className="radial-core-pill">
          <span>🌱 Drag or Tap Seed</span>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        {CROP_ORDER.map((cid, i) => {
          const c = CROPS[cid];
          const { dx, dy } = arcOffset(i, CROP_ORDER.length, 92, -162, -18);
          return (
            <button
              key={cid}
              type="button"
              className="radial-bubble"
              style={{ left: dx, top: dy }}
              disabled={state.coins < c.seedCost}
              onPointerDown={(e) => {
                if (state.coins < c.seedCost) return;
                onStartDragTool(
                  { kind: "seed", cropId: cid, emoji: c.emoji, label: c.name },
                  e.clientX,
                  e.clientY
                );
              }}
              onClick={() => onPlantPlot(building.id, cid)}
            >
              <span className="rb-icon">{c.emoji}</span>
              <span>{c.name.split(" ")[1] ?? c.name}</span>
              <span className="rb-sub">{c.seedCost === 0 ? "Free" : `₹${c.seedCost}`}</span>
            </button>
          );
        })}
      </div>
    );
  }

  // 2. Ready Farm Plot -> Giant Draggable Sickle
  if (building.type === "fodder_plot" && building.cropReady) {
    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <button
          type="button"
          className="radial-bubble sickle"
          style={{ left: 0, top: -64 }}
          onPointerDown={(e) =>
            onStartDragTool(
              { kind: "sickle", emoji: "🌾", label: "Harvest Sickle" },
              e.clientX,
              e.clientY
            )
          }
          onClick={() => onHarvestPlot(building.id)}
        >
          <span className="rb-icon">🌾</span>
          <span>Sickle</span>
          <span className="rb-sub">Drag/Tap</span>
        </button>
      </div>
    );
  }

  // 3. Growing Farm Plot -> Clean Progress Pill
  if (building.type === "fodder_plot" && building.cropType) {
    const c = CROPS[building.cropType];
    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <div className="radial-core-pill">
          <span>
            {c.emoji} {c.name} · {Math.round(building.cropProgress * 100)}%
          </span>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>
      </div>
    );
  }

  // 4. Obstacle -> Axe / Pickaxe
  if (building.type === "obstacle_bush" || building.type === "obstacle_rock") {
    const cfg = BUILDINGS[building.type];
    const isBush = building.type === "obstacle_bush";
    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <button
          type="button"
          className="radial-bubble"
          style={{ left: 0, top: -64 }}
          disabled={state.coins < (cfg.clearCost ?? 50)}
          onClick={() => onClearObstacle(building.id)}
        >
          <span className="rb-icon">{isBush ? "🪓" : "⛏️"}</span>
          <span>Clear</span>
          <span className="rb-sub">₹{cfg.clearCost}</span>
        </button>
      </div>
    );
  }

  // 5. Dairy Creamery -> 5 Recipe Bubbles + Collect
  if (building.type === "dairy_kitchen") {
    const recipes = Object.keys(DAIRY_RECIPES) as DairyProductId[];
    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <div className="radial-core-pill">
          <span>
            🧀 Creamery ({state.craftQueue.length}/{MAX_CRAFT_QUEUE})
          </span>
          {state.readyCrafts.length > 0 && (
            <button
              type="button"
              className="btn-sm green"
              onClick={onCollectCrafts}
            >
              Collect ×{state.readyCrafts.length}
            </button>
          )}
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>
        {recipes.map((pid, i) => {
          const r = DAIRY_RECIPES[pid];
          const { dx, dy } = arcOffset(i, recipes.length, 108, -166, -14);
          const ok =
            state.milkLiters >= r.milkReq &&
            state.crops.wheat >= r.wheatReq &&
            state.crops.maize >= r.maizeReq &&
            state.crops.clover >= r.cloverReq &&
            state.craftQueue.length < MAX_CRAFT_QUEUE;
          return (
            <button
              key={pid}
              type="button"
              className="radial-bubble"
              style={{ left: dx, top: dy }}
              disabled={!ok}
              onClick={() => onQueueCraft(pid)}
            >
              <span className="rb-icon">{r.emoji}</span>
              <span>{r.name.split(" ")[1] ?? r.name}</span>
              <span className="rb-sub">
                {r.milkReq}L{r.wheatReq ? "+🌾" : ""}
                {r.cloverReq ? "+🍀" : ""}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  // 6. Cattle Shed -> Milk Pail + 6 Kapila Milkomore Sack Bubbles + Satellites
  if (building.type === "shed") {
    const animals = state.animals.filter((a) => a.shedId === building.id);
    const readyCount = animals.filter((a) => a.milkReady).length;
    const hungry = animals.find((a) => !a.activeFeed && !a.milkReady) ?? null;
    const nearbyNeem = hasNearbyNeem(state, building.row, building.col);

    return (
      <div className="radial-anchor" style={{ left: cx, top: cy }}>
        <div className="radial-core-pill" style={{ top: 12 }}>
          <span>
            🐄 Shed Lv.{building.level} ({animals.length})
          </span>
          <button
            type="button"
            className="btn-sm"
            onClick={() => onOpenShedDetails(building.id)}
          >
            📋 Details
          </button>
          <button
            type="button"
            className="btn-sm"
            onClick={() => onPetShed(building.id)}
          >
            ❤️
          </button>
          {building.level < 2 && (
            <button
              type="button"
              className="btn-sm"
              disabled={state.coins < 600}
              onClick={() => onUpgradeShed(building.id)}
            >
              ⬆️ ₹600
            </button>
          )}
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        {readyCount > 0 && (
          <button
            type="button"
            className="radial-bubble milk-pail"
            style={{ left: 0, top: 72 }}
            onPointerDown={(e) =>
              onStartDragTool(
                { kind: "milk_pail", emoji: "🥛", label: "Milk Pail" },
                e.clientX,
                e.clientY
              )
            }
            onClick={() => onMilkShed(building.id)}
          >
            <span className="rb-icon">🥛</span>
            <span>Milk ×{readyCount}</span>
            <span className="rb-sub">Drag/Tap</span>
          </button>
        )}

        {SHED_FEEDS.map((fid, i) => {
          const f = FEEDS[fid];
          const qty = state.feeds[fid] ?? 0;
          const { dx, dy } = arcOffset(i, SHED_FEEDS.length, 134, -158, -22);
          const preview = hungry
            ? computeMilkOutput(hungry, fid, state.weather, nearbyNeem)
            : null;
          return (
            <button
              key={fid}
              type="button"
              className="radial-bubble"
              style={{
                left: dx,
                top: dy,
                background: f.color,
                color: "#FFF9EE",
                borderColor: f.trimColor,
              }}
              disabled={qty <= 0 || !hungry}
              onPointerDown={(e) => {
                if (qty <= 0) return;
                onStartDragTool(
                  {
                    kind: "feed",
                    feedId: fid,
                    emoji: "🛍️",
                    label: f.shortName,
                    bagKey: feedBagSpriteKey(fid),
                  },
                  e.clientX,
                  e.clientY
                );
              }}
              onClick={() => onFeedShed(building.id, fid)}
            >
              <img src={f.bagImage} alt={f.shortName} className="rb-bag-img" />
              <span>{f.shortName}</span>
              <span className="rb-sub">
                {preview ? `${preview.liters}L` : `×${qty}`} ({qty})
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return null;
}
