import { BUILDINGS, CROPS, HELPER_HIRE_COST, TEXT } from "../game/config";
import type { BuildingType, CropId, GameState } from "../game/types";

export type ModalKind =
  | "shop"
  | "cattle"
  | "build"
  | "orders"
  | "roadside"
  | "silo"
  | "barn"
  | "nursery"
  | "helper"
  | "hoarding"
  | "ambassador"
  | "guide"
  | null;

interface BottomDockProps {
  state: GameState;
  buildModeType: BuildingType | null;
  moveMode: boolean;
  movingBuildingId: string | null;
  swipeCrop: CropId | null;
  onToggleMoveMode: () => void;
  onCancelMode: () => void;
  onZoom: (deltaZoom: number) => void;
  onOpenModal: (modal: ModalKind) => void;
}

export function BottomDock({
  state,
  buildModeType,
  moveMode,
  movingBuildingId,
  swipeCrop,
  onToggleMoveMode,
  onCancelMode,
  onZoom,
  onOpenModal,
}: BottomDockProps) {
  const t = TEXT[state.lang];
  const fillableOrders = state.orders.filter(
    (o) =>
      o.refreshCooldownSec <= 0 &&
      state.milkLiters >= o.reqMilkLiters &&
      (!o.reqCrop ||
        o.reqCrop === "chara" ||
        state.crops[o.reqCrop] >= o.reqCropQty) &&
      (!o.reqProduct || state.dairyGoods[o.reqProduct] >= o.reqProductQty)
  ).length;
  const soldCrates = state.roadsideCrates.filter((c) => c.status === "sold").length;
  const readyCalves = state.calves.filter((c) => c.stage >= 2).length;
  const giftReady = state.ambassadorGiftCooldownSec <= 0;

  return (
    <>
      {(buildModeType || swipeCrop || moveMode) && (
        <div className="mode-banner">
          <span>
            {buildModeType
              ? `🏗️ ${t.selectPlotHint}: ${BUILDINGS[buildModeType].name}`
              : moveMode
                ? movingBuildingId
                  ? "✋ Tap an empty green tile to drop!"
                  : "✋ Tap any shed, plot, or tree to move it"
                : `${CROPS[swipeCrop!].emoji} Drag/tap empty plots to plant ${CROPS[swipeCrop!].name}`}
          </span>
          <button type="button" className="btn-sm crimson" onClick={onCancelMode}>
            {t.cancel}
          </button>
        </div>
      )}

      <div className="dock-corner-left">
        <button
          type="button"
          className="dock-btn blue"
          onClick={() => onOpenModal("shop")}
        >
          🛍️ {t.build}
        </button>
        <button
          type="button"
          className={`dock-btn ${moveMode ? "active" : ""}`}
          onClick={onToggleMoveMode}
        >
          ✋ {t.move}
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={() => onZoom(0.12)}
          title="Zoom In"
        >
          +
        </button>
        <button
          type="button"
          className="hud-btn"
          onClick={() => onZoom(-0.12)}
          title="Zoom Out"
        >
          −
        </button>
      </div>

      <div className="dock-corner-right">
        <button
          type="button"
          className="dock-btn"
          onClick={() => onOpenModal("hoarding")}
          title="Kapila Highway Video / Static Hoarding"
        >
          📺 {t.hoarding}
        </button>

        <button
          type="button"
          className="dock-btn blue"
          onClick={() => onOpenModal("ambassador")}
          title="Sanjay Dutt Brand Ambassador & Kapila Knowledge"
        >
          🌟 {t.ambassador}
          {giftReady && <span className="badge-dot">🎁</span>}
        </button>

        <button
          type="button"
          className={`dock-btn ${state.helper.hired ? "active" : ""}`}
          onClick={() => onOpenModal("helper")}
        >
          👷 {t.helper}
          <span className="badge-dot">
            {state.helper.hired ? "ON" : `₹${HELPER_HIRE_COST}`}
          </span>
        </button>

        <button
          type="button"
          className="dock-btn primary"
          onClick={() => onOpenModal("orders")}
        >
          📋 {t.orders}
          {(fillableOrders > 0 || state.milkVan.phase === "arrived_reward") && (
            <span className="badge-dot">
              {state.milkVan.phase === "arrived_reward" ? "₹" : fillableOrders}
            </span>
          )}
        </button>

        <button
          type="button"
          className="dock-btn"
          onClick={() => onOpenModal("roadside")}
        >
          🏪 {t.roadside}
          {soldCrates > 0 && <span className="badge-dot">{soldCrates}</span>}
        </button>

        <button
          type="button"
          className="dock-btn crimson"
          onClick={() => onOpenModal("nursery")}
        >
          🐮 {t.nursery}
          {(readyCalves > 0 || state.calves.length > 0) && (
            <span className="badge-dot">{state.calves.length}</span>
          )}
        </button>
      </div>
    </>
  );
}
