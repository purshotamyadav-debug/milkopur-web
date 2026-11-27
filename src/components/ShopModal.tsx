import { useState } from "react";
import {
  BREEDS,
  BUILDABLE_TYPES,
  BUILDINGS,
  FEED_ORDER,
  FEEDS,
} from "../game/config";
import { getShedCapacity } from "../game/simulation";
import type { BreedId, BuildingType, FeedId, GameState } from "../game/types";

interface ShopModalProps {
  state: GameState;
  initialTab: "feeds" | "cattle" | "build";
  onClose: () => void;
  onBuyFeed: (feedId: FeedId, qty: number) => void;
  onBuyAnimal: (breedId: BreedId, shedId: string) => void;
  onStartBuild: (type: BuildingType) => void;
}

export function ShopModal({
  state,
  initialTab,
  onClose,
  onBuyFeed,
  onBuyAnimal,
  onStartBuild,
}: ShopModalProps) {
  const [tab, setTab] = useState<"feeds" | "cattle" | "build">(initialTab);
  const sheds = state.buildings.filter((b) => b.type === "shed");
  const firstOpenShed =
    sheds.find(
      (s) =>
        state.animals.filter((a) => a.shedId === s.id).length <
        getShedCapacity(s)
    )?.id ??
    sheds[0]?.id ??
    "";
  const [targetShedId, setTargetShedId] = useState(firstOpenShed);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            {tab === "feeds"
              ? "🛍️ Kapila Milkomore Store"
              : tab === "cattle"
                ? "🐄 Village Livestock Market"
                : "🏗️ Build Farm Structures"}
          </h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`hud-btn ${tab === "feeds" ? "active" : ""}`}
            onClick={() => setTab("feeds")}
          >
            Milkomore Feeds
          </button>
          <button
            type="button"
            className={`hud-btn ${tab === "cattle" ? "active" : ""}`}
            onClick={() => setTab("cattle")}
          >
            Buy Cattle
          </button>
          <button
            type="button"
            className={`hud-btn ${tab === "build" ? "active" : ""}`}
            onClick={() => setTab("build")}
          >
            Build Farm
          </button>
        </div>

        <div className="modal-body">
          {tab === "feeds" && (
            <div className="grid-2">
              {FEED_ORDER.map((fid) => {
                const cfg = FEEDS[fid];
                const stock = state.feeds[fid] ?? 0;
                return (
                  <div
                    className="card"
                    key={fid}
                    style={{ borderLeft: `6px solid ${cfg.color}` }}
                  >
                    <div className="card-row">
                      <strong>
                        {state.lang === "hi" ? cfg.nameHi : cfg.name}
                      </strong>
                      <span className="tag">Stock: {stock}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12 }}>
                      {state.lang === "hi" ? cfg.descHi : cfg.desc}
                    </p>
                    <div className="card-row">
                      <span style={{ fontSize: 12, fontWeight: 700 }}>
                        ₹{cfg.cost} / sack
                      </span>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          className="btn-sm"
                          disabled={state.coins < cfg.cost}
                          onClick={() => onBuyFeed(fid, 1)}
                        >
                          Buy ×1
                        </button>
                        <button
                          type="button"
                          className="btn-sm blue"
                          disabled={state.coins < cfg.cost * 3}
                          onClick={() => onBuyFeed(fid, 3)}
                        >
                          Buy ×3
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === "cattle" && (
            <>
              <div className="card">
                <label style={{ fontSize: 13, fontWeight: 800 }}>
                  Place New Animal Into Shed:{" "}
                  <select
                    value={targetShedId}
                    onChange={(e) => setTargetShedId(e.target.value)}
                    style={{ padding: "4px 8px", borderRadius: 8 }}
                  >
                    {sheds.map((s, idx) => {
                      const count = state.animals.filter(
                        (a) => a.shedId === s.id
                      ).length;
                      const cap = getShedCapacity(s);
                      return (
                        <option key={s.id} value={s.id}>
                          Shed #{idx + 1} (Lv.{s.level} · {count}/{cap})
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>

              <div className="grid-2">
                {(Object.keys(BREEDS) as BreedId[]).map((bid) => {
                  const b = BREEDS[bid];
                  return (
                    <div className="card" key={bid}>
                      <div className="card-row">
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <img src={b.sprite} alt={b.name} className="portrait" />
                          <strong>
                            {state.lang === "hi" ? b.nameHi : b.name}
                          </strong>
                        </div>
                        <span className="tag">₹{b.cost}</span>
                      </div>
                      <p style={{ margin: 0, fontSize: 12 }}>
                        {state.lang === "hi" ? b.taglineHi : b.tagline}
                      </p>
                      <div style={{ fontSize: 12 }}>
                        Base Yield: <b>{b.baseYield}L</b> · Base Fat:{" "}
                        <b>{b.baseFat}%</b>
                      </div>
                      <button
                        type="button"
                        className="btn-sm green"
                        disabled={state.coins < b.cost || !targetShedId}
                        onClick={() => onBuyAnimal(bid, targetShedId)}
                      >
                        Buy {b.name} (₹{b.cost})
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === "build" && (
            <div className="grid-2">
              {BUILDABLE_TYPES.map((bt) => {
                const cfg = BUILDINGS[bt];
                return (
                  <div className="card" key={bt}>
                    <div className="card-row">
                      <strong>
                        {state.lang === "hi" ? cfg.nameHi : cfg.name}
                      </strong>
                      <span className="tag">₹{cfg.cost}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: 12 }}>
                      {state.lang === "hi" ? cfg.descHi : cfg.desc}
                    </p>
                    <button
                      type="button"
                      className="btn-sm green"
                      disabled={state.coins < cfg.cost}
                      onClick={() => {
                        onStartBuild(bt);
                        onClose();
                      }}
                    >
                      Place on Farm (₹{cfg.cost})
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
