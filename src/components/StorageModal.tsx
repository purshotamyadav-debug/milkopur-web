import { CROP_ORDER, CROPS, DAIRY_RECIPES, FEED_ORDER, FEEDS } from "../game/config";
import { getBarnUsed, getSiloUsed } from "../game/simulation";
import type { DairyProductId, GameState } from "../game/types";

interface StorageModalProps {
  state: GameState;
  initialTab: "silo" | "barn";
  onClose: () => void;
  onUpgrade: (kind: "silo" | "barn") => void;
}

export function StorageModal({
  state,
  initialTab,
  onClose,
  onUpgrade,
}: StorageModalProps) {
  const siloUsed = getSiloUsed(state);
  const barnUsed = getBarnUsed(state);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {initialTab === "silo"
              ? "🌾 Grain Silo Storage"
              : "🏡 Village Storage Barn"}
          </h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="grid-2">
            <div className="card">
              <div className="card-row">
                <strong>🌾 Grain Silo</strong>
                <span className="tag">
                  {siloUsed}/{state.siloCap}
                </span>
              </div>
              <div className="meter">
                <div
                  className="meter-fill"
                  style={{
                    width: `${Math.min(100, Math.round((siloUsed / state.siloCap) * 100))}%`,
                    background: "#4EA832",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {CROP_ORDER.map((cid) => (
                  <span className="tag" key={cid}>
                    {CROPS[cid].emoji} {CROPS[cid].name}:{" "}
                    {cid === "chara" ? state.feeds.chara : state.crops[cid]}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="btn-sm green"
                disabled={state.coins < 350}
                onClick={() => onUpgrade("silo")}
              >
                ⬆️ Upgrade Silo +25 Cap (₹350)
              </button>
            </div>

            <div className="card">
              <div className="card-row">
                <strong>🏡 Storage Barn</strong>
                <span className="tag">
                  {barnUsed}/{state.barnCap}
                </span>
              </div>
              <div className="meter">
                <div
                  className="meter-fill"
                  style={{
                    width: `${Math.min(100, Math.round((barnUsed / state.barnCap) * 100))}%`,
                    background: "#D96B43",
                  }}
                />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                <span className="tag">🥛 Milk: {state.milkLiters}L</span>
                {FEED_ORDER.filter((f) => f !== "chara").map((fid) => (
                  <span className="tag" key={fid}>
                    {FEEDS[fid].shortName}: {state.feeds[fid]}
                  </span>
                ))}
                {(Object.keys(DAIRY_RECIPES) as DairyProductId[]).map((pid) => (
                  <span className="tag" key={pid}>
                    {DAIRY_RECIPES[pid].emoji} {DAIRY_RECIPES[pid].name}:{" "}
                    {state.dairyGoods[pid]}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="btn-sm"
                disabled={state.coins < 350}
                onClick={() => onUpgrade("barn")}
              >
                ⬆️ Upgrade Barn +25 Cap (₹350)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
