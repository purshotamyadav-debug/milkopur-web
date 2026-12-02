import { useState } from "react";
import {
  BREEDS,
  BUILDABLE_TYPES,
  BUILDINGS,
  FEED_ORDER,
  FEEDS,
  KAPILA_SHOP_LEVELS,
} from "../game/config";
import {
  getEffectiveFeedCost,
  getKapilaShopLevel,
  getShedCapacity,
} from "../game/simulation";
import type { BreedId, BuildingType, FeedId, GameState } from "../game/types";

interface ShopModalProps {
  state: GameState;
  initialTab: "feeds" | "cattle" | "build";
  onClose: () => void;
  onBuyFeed: (feedId: FeedId, qty: number) => void;
  onUpgradeShop: () => void;
  onBuyAnimal: (breedId: BreedId, shedId: string) => void;
  onStartBuild: (type: BuildingType) => void;
}

export function ShopModal({
  state,
  initialTab,
  onClose,
  onBuyFeed,
  onUpgradeShop,
  onBuyAnimal,
  onStartBuild,
}: ShopModalProps) {
  const [tab, setTab] = useState<"feeds" | "cattle" | "build">(initialTab);
  const [bagView, setBagView] = useState<"both" | "bags_only">("both");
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

  const shopLv = getKapilaShopLevel(state);
  const shopCfg = KAPILA_SHOP_LEVELS[shopLv];
  const nextShopCfg =
    shopLv < 3 ? KAPILA_SHOP_LEVELS[(shopLv + 1) as 2 | 3] : null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={`${import.meta.env.BASE_URL}kapila/logo.png`}
              alt="Kapila"
              style={{ width: 32, height: 32, borderRadius: 8 }}
            />
            <h2>
              {tab === "feeds"
                ? `🛍️ ${state.lang === "hi" ? shopCfg.nameHi : shopCfg.name} (Lv.${shopLv})`
                : tab === "cattle"
                  ? "🐄 Village Livestock Market"
                  : "🏗️ Build Farm Structures"}
            </h2>
          </div>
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
            Milkomore Bags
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
            <>
              <div
                className="card"
                style={{
                  background: "linear-gradient(135deg, #eef5ff, #fff9ee)",
                  borderColor: "#1d56b8",
                }}
              >
                <div className="card-row" style={{ flexWrap: "wrap" }}>
                  <div>
                    <strong>
                      {state.lang === "hi" ? shopCfg.nameHi : shopCfg.name} ·{" "}
                      <span className="tag champ">Lv.{shopLv}/3</span>
                    </strong>
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      {state.lang === "hi" ? shopCfg.perkDescHi : shopCfg.perkDesc}
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className={`hud-btn ${bagView === "both" ? "active" : ""}`}
                      onClick={() => setBagView("both")}
                    >
                      🛍️ Bags + Names
                    </button>
                    <button
                      type="button"
                      className={`hud-btn ${bagView === "bags_only" ? "active" : ""}`}
                      onClick={() => setBagView("bags_only")}
                    >
                      🖼️ Bags Only
                    </button>
                  </div>
                </div>

                {nextShopCfg && (
                  <div className="card-row" style={{ marginTop: 4 }}>
                    <span style={{ fontSize: 12 }}>
                      Next: <b>{nextShopCfg.name}</b> — {nextShopCfg.perkDesc}
                    </span>
                    <button
                      type="button"
                      className="btn-sm blue"
                      disabled={state.coins < nextShopCfg.upgradeCost}
                      onClick={onUpgradeShop}
                    >
                      ⬆️ Upgrade Lv.{nextShopCfg.level} (₹{nextShopCfg.upgradeCost})
                    </button>
                  </div>
                )}
              </div>

              {bagView === "bags_only" ? (
                <div className="bag-only-grid">
                  {FEED_ORDER.map((fid) => {
                    const cfg = FEEDS[fid];
                    const stock = state.feeds[fid] ?? 0;
                    const price1 = getEffectiveFeedCost(state, fid, 1);
                    const price3 = getEffectiveFeedCost(state, fid, 3);
                    return (
                      <div
                        className="card"
                        key={fid}
                        style={{
                          alignItems: "center",
                          textAlign: "center",
                          borderTop: `5px solid ${cfg.color}`,
                        }}
                      >
                        <img
                          src={cfg.bagImage}
                          alt={cfg.name}
                          className="feed-bag-img-lg"
                        />
                        <div className="card-row" style={{ width: "100%" }}>
                          <span className="tag">Stock: {stock}</span>
                          <span style={{ fontWeight: 800, fontSize: 12 }}>
                            {price1 < cfg.cost && (
                              <s style={{ opacity: 0.5, marginRight: 4 }}>
                                ₹{cfg.cost}
                              </s>
                            )}
                            ₹{price1}
                          </span>
                        </div>
                        <div style={{ display: "flex", gap: 6, width: "100%" }}>
                          <button
                            type="button"
                            className="btn-sm"
                            style={{ flex: 1 }}
                            disabled={state.coins < price1}
                            onClick={() => onBuyFeed(fid, 1)}
                          >
                            +1
                          </button>
                          <button
                            type="button"
                            className="btn-sm blue"
                            style={{ flex: 1 }}
                            disabled={state.coins < price3}
                            onClick={() => onBuyFeed(fid, 3)}
                          >
                            {shopCfg.bonusOnTriple ? "+3 (+1 FREE)" : "+3"} (₹{price3})
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="grid-2">
                  {FEED_ORDER.map((fid) => {
                    const cfg = FEEDS[fid];
                    const stock = state.feeds[fid] ?? 0;
                    const price1 = getEffectiveFeedCost(state, fid, 1);
                    const price3 = getEffectiveFeedCost(state, fid, 3);
                    return (
                      <div
                        className="card"
                        key={fid}
                        style={{ borderLeft: `6px solid ${cfg.color}` }}
                      >
                        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                          <img
                            src={cfg.bagImage}
                            alt={cfg.name}
                            className="feed-bag-img"
                          />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="card-row">
                              <strong style={{ fontSize: 13.5 }}>
                                {state.lang === "hi" ? cfg.nameHi : cfg.name}
                              </strong>
                              <span className="tag">Stock: {stock}</span>
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                fontWeight: 800,
                                color: "#1d56b8",
                                margin: "2px 0",
                              }}
                            >
                              {cfg.packSize} ·{" "}
                              {state.lang === "hi"
                                ? cfg.yieldGuideHi
                                : cfg.yieldGuide}
                            </div>
                            <p style={{ margin: 0, fontSize: 11.5 }}>
                              {state.lang === "hi" ? cfg.descHi : cfg.desc}
                            </p>
                          </div>
                        </div>
                        <div className="card-row">
                          <span style={{ fontSize: 12, fontWeight: 800 }}>
                            {price1 < cfg.cost && (
                              <s style={{ opacity: 0.5, marginRight: 5 }}>
                                ₹{cfg.cost}
                              </s>
                            )}
                            ₹{price1} / bag
                          </span>
                          <div style={{ display: "flex", gap: 6 }}>
                            <button
                              type="button"
                              className="btn-sm"
                              disabled={state.coins < price1}
                              onClick={() => onBuyFeed(fid, 1)}
                            >
                              Buy ×1
                            </button>
                            <button
                              type="button"
                              className="btn-sm blue"
                              disabled={state.coins < price3}
                              onClick={() => onBuyFeed(fid, 3)}
                            >
                              {shopCfg.bonusOnTriple ? "Buy ×3 (+1)" : "Buy ×3"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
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
