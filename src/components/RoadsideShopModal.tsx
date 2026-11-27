import { useState } from "react";
import { CROP_ORDER, CROPS, DAIRY_RECIPES } from "../game/config";
import { getRoadsideBasePrice } from "../game/simulation";
import type {
  CropId,
  DairyProductId,
  GameState,
  RoadsidePriceTier,
} from "../game/types";

interface RoadsideShopModalProps {
  state: GameState;
  onClose: () => void;
  onListCrate: (
    slotIdx: number,
    itemKind: "crop" | "dairy" | "milk",
    itemId: string,
    qty: number,
    tier: RoadsidePriceTier
  ) => void;
  onCollectCrate: (slotIdx: number) => void;
}

export function RoadsideShopModal({
  state,
  onClose,
  onListCrate,
  onCollectCrate,
}: RoadsideShopModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [itemKind, setItemKind] = useState<"crop" | "dairy" | "milk">("crop");
  const [itemId, setItemId] = useState<string>("wheat");
  const [qty, setQty] = useState<number>(2);
  const [tier, setTier] = useState<RoadsidePriceTier>("market");

  const maxAvail =
    itemKind === "crop"
      ? itemId === "chara"
        ? state.feeds.chara
        : state.crops[itemId as "wheat" | "maize" | "clover"] ?? 0
      : itemKind === "dairy"
        ? state.dairyGoods[itemId as DairyProductId] ?? 0
        : Math.floor(state.milkLiters);

  const base = getRoadsideBasePrice(itemKind, itemId, Math.min(qty, Math.max(1, maxAvail)));
  const previewPrice = Math.round(
    base * (tier === "fair" ? 0.9 : tier === "market" ? 1.15 : 1.4)
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🏪 Roadside Market Stall</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="roadside-awning" />
          <p style={{ margin: 0, fontSize: 12.5 }}>
            List extra crops, milk, or dairy goods in your 6 crates—passing
            villagers automatically buy them!
          </p>

          <div className="crates-grid">
            {state.roadsideCrates.map((crate) => {
              if (crate.status === "empty") {
                return (
                  <div className="crate-box" key={crate.slotIdx}>
                    <strong style={{ fontSize: 13 }}>
                      Crate #{crate.slotIdx + 1}
                    </strong>
                    <span style={{ fontSize: 12 }}>Empty</span>
                    <button
                      type="button"
                      className="btn-sm"
                      onClick={() => setSelectedSlot(crate.slotIdx)}
                    >
                      + Put on Sale
                    </button>
                  </div>
                );
              }

              const label =
                crate.itemKind === "crop"
                  ? `${CROPS[crate.itemId as CropId]?.emoji ?? ""} ${crate.qty}× ${CROPS[crate.itemId as CropId]?.name}`
                  : crate.itemKind === "dairy"
                    ? `${DAIRY_RECIPES[crate.itemId as DairyProductId]?.emoji ?? ""} ${crate.qty}× ${DAIRY_RECIPES[crate.itemId as DairyProductId]?.name}`
                    : `🥛 ${crate.qty}L Milk`;

              return (
                <div
                  className={`crate-box ${crate.status === "sold" ? "sold" : ""}`}
                  key={crate.slotIdx}
                >
                  <strong style={{ fontSize: 13 }}>{label}</strong>
                  <span>₹{crate.price}</span>
                  {crate.status === "sold" ? (
                    <button
                      type="button"
                      className="btn-sm green"
                      onClick={() => onCollectCrate(crate.slotIdx)}
                    >
                      🪙 Collect ₹{crate.price}
                    </button>
                  ) : (
                    <span className="tag">
                      Buyer in {Math.ceil(crate.buyTimerSec)}s
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {selectedSlot !== null && (
            <div className="card">
              <div className="card-row">
                <strong>List Item in Crate #{selectedSlot + 1}</strong>
                <button
                  type="button"
                  className="hud-btn"
                  onClick={() => setSelectedSlot(null)}
                >
                  Cancel
                </button>
              </div>
              <div className="card-row" style={{ flexWrap: "wrap" }}>
                <select
                  value={itemKind}
                  onChange={(e) => {
                    const k = e.target.value as "crop" | "dairy" | "milk";
                    setItemKind(k);
                    if (k === "crop") setItemId("wheat");
                    else if (k === "dairy") setItemId("dahi");
                    else setItemId("milk");
                    setQty(1);
                  }}
                >
                  <option value="crop">Crops</option>
                  <option value="dairy">Dairy Goods</option>
                  <option value="milk">Raw Milk</option>
                </select>

                {itemKind === "crop" && (
                  <select
                    value={itemId}
                    onChange={(e) => setItemId(e.target.value)}
                  >
                    {CROP_ORDER.map((cid) => (
                      <option key={cid} value={cid}>
                        {CROPS[cid].emoji} {CROPS[cid].name} (
                        {cid === "chara"
                          ? state.feeds.chara
                          : state.crops[cid]}
                        )
                      </option>
                    ))}
                  </select>
                )}

                {itemKind === "dairy" && (
                  <select
                    value={itemId}
                    onChange={(e) => setItemId(e.target.value)}
                  >
                    {(Object.keys(DAIRY_RECIPES) as DairyProductId[]).map(
                      (pid) => (
                        <option key={pid} value={pid}>
                          {DAIRY_RECIPES[pid].emoji} {DAIRY_RECIPES[pid].name} (
                          {state.dairyGoods[pid]})
                        </option>
                      )
                    )}
                  </select>
                )}

                <label style={{ fontSize: 12 }}>
                  Qty:{" "}
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, maxAvail)}
                    value={qty}
                    onChange={(e) =>
                      setQty(Math.max(1, Number(e.target.value) || 1))
                    }
                    style={{ width: 56 }}
                  />
                </label>

                <select
                  value={tier}
                  onChange={(e) => setTier(e.target.value as RoadsidePriceTier)}
                >
                  <option value="fair">Fair Price (Fast 8s)</option>
                  <option value="market">Market Price (14s)</option>
                  <option value="high">Max Price (22s)</option>
                </select>
              </div>

              <button
                type="button"
                className="btn-sm green"
                disabled={maxAvail < qty || qty <= 0}
                onClick={() => {
                  onListCrate(selectedSlot, itemKind, itemId, qty, tier);
                  setSelectedSlot(null);
                }}
              >
                List for ₹{previewPrice} (Available: {maxAvail})
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
