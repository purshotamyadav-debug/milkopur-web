import { CROPS, DAIRY_RECIPES } from "../game/config";
import {
  calculateMilkPricePerLiter,
  hasDairyStallBonus,
} from "../game/simulation";
import type { GameState } from "../game/types";

interface OrderBoardModalProps {
  state: GameState;
  onClose: () => void;
  onFulfillOrder: (orderId: string) => void;
  onTrashOrder: (orderId: string) => void;
  onCollectVanReward: () => void;
  onSellRawMilk: () => void;
}

export function OrderBoardModal({
  state,
  onClose,
  onFulfillOrder,
  onTrashOrder,
  onCollectVanReward,
  onSellRawMilk,
}: OrderBoardModalProps) {
  const hasBonus = hasDairyStallBonus(state);
  const rate = calculateMilkPricePerLiter(state.milkAvgFat, hasBonus);
  const rawTotal = Math.round(state.milkLiters * rate);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📋 Milkopur Corkboard & Milk Van</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="card">
            <div className="card-row" style={{ flexWrap: "wrap" }}>
              <div>
                <strong>Milk Van & Dairy Tank</strong>
                <div style={{ fontSize: 12 }}>
                  Stored: <b>{state.milkLiters}L</b> · Avg Fat:{" "}
                  <b>{state.milkAvgFat}%</b> · Rate: <b>₹{rate}/L</b>
                  {hasBonus && " (+15% Cooling Booth!)"}
                </div>
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                {state.milkVan.phase === "arrived_reward" && (
                  <button
                    type="button"
                    className="btn-sm green"
                    onClick={onCollectVanReward}
                  >
                    🪙 Collect Van Reward (+₹{state.milkVan.pendingRewardCoins})
                  </button>
                )}
                <button
                  type="button"
                  className="btn-sm"
                  disabled={state.milkLiters <= 0}
                  onClick={onSellRawMilk}
                >
                  🚚 Quick Sell Tank (+₹{rawTotal})
                </button>
              </div>
            </div>
          </div>

          <div className="corkboard">
            {state.orders.map((ord) => {
              if (ord.refreshCooldownSec > 0) {
                return (
                  <div className="pinned-note" key={ord.id}>
                    <strong>📌 New Order Arriving...</strong>
                    <div style={{ fontSize: 12 }}>
                      Ready in {Math.ceil(ord.refreshCooldownSec)}s
                    </div>
                  </div>
                );
              }

              const enoughMilk = state.milkLiters >= ord.reqMilkLiters;
              const enoughCrop =
                !ord.reqCrop ||
                ord.reqCrop === "chara" ||
                state.crops[ord.reqCrop] >= ord.reqCropQty;
              const enoughProd =
                !ord.reqProduct ||
                state.dairyGoods[ord.reqProduct] >= ord.reqProductQty;
              const canDeliver =
                enoughMilk &&
                enoughCrop &&
                enoughProd &&
                state.milkVan.phase === "idle";

              return (
                <div
                  className={`pinned-note ${enoughMilk && enoughCrop && enoughProd ? "ready" : ""}`}
                  key={ord.id}
                >
                  <div className="card-row">
                    <strong>
                      📌 {state.lang === "hi" ? ord.villagerHi : ord.villagerName}
                    </strong>
                    <button
                      type="button"
                      className="hud-btn"
                      title="Trash & refresh in 8s"
                      onClick={() => onTrashOrder(ord.id)}
                    >
                      🗑️
                    </button>
                  </div>
                  <div style={{ fontSize: 12 }}>
                    {state.lang === "hi" ? ord.titleHi : ord.title}
                  </div>
                  <div style={{ fontSize: 12 }}>
                    {ord.reqMilkLiters > 0 && <div>🥛 {ord.reqMilkLiters}L Milk</div>}
                    {ord.reqCrop && (
                      <div>
                        {CROPS[ord.reqCrop].emoji} {ord.reqCropQty}×{" "}
                        {CROPS[ord.reqCrop].name}
                      </div>
                    )}
                    {ord.reqProduct && (
                      <div>
                        {DAIRY_RECIPES[ord.reqProduct].emoji} {ord.reqProductQty}×{" "}
                        {DAIRY_RECIPES[ord.reqProduct].name}
                      </div>
                    )}
                  </div>
                  <div className="card-row">
                    <span className="tag">
                      🪙 ₹{ord.rewardCoins} · ⭐ {ord.rewardXp}
                    </span>
                    <button
                      type="button"
                      className="btn-sm green"
                      disabled={!canDeliver}
                      onClick={() => onFulfillOrder(ord.id)}
                    >
                      🚚 Send Van
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
