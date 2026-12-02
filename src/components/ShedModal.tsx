import { BREEDS, FEEDS } from "../game/config";
import {
  computeMilkOutput,
  getShedCapacity,
  hasNearbyNeem,
} from "../game/simulation";
import type { Building, FeedId, GameState } from "../game/types";

const SHED_FEEDS: FeedId[] = [
  "chara",
  "milkomore_3000",
  "milkomore_6000",
  "milkomore_8000",
  "milkomore_10000",
  "buffalo_special",
  "sheetal_pellet",
];

interface ShedModalProps {
  state: GameState;
  shed: Building;
  onClose: () => void;
  onFeedAnimal: (animalId: string, feedId: FeedId) => void;
  onPetAnimal: (animalId: string) => void;
  onMilkAnimal: (animalId: string) => void;
  onBuyCattleOpen: () => void;
  onUpgradeShed: (shedId: string) => void;
}

export function ShedModal({
  state,
  shed,
  onClose,
  onFeedAnimal,
  onPetAnimal,
  onMilkAnimal,
  onBuyCattleOpen,
  onUpgradeShed,
}: ShedModalProps) {
  const animals = state.animals.filter((a) => a.shedId === shed.id);
  const cap = getShedCapacity(shed);
  const nearbyNeem = hasNearbyNeem(state, shed.row, shed.col);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>
            🐄 Cattle Shed (Lv.{shed.level} · {animals.length}/{cap})
          </h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="card-row">
            <div>
              {nearbyNeem && <span className="tag">🌳 Neem Shade Active</span>}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              {animals.length < cap && (
                <button
                  type="button"
                  className="btn-sm blue"
                  onClick={() => {
                    onClose();
                    onBuyCattleOpen();
                  }}
                >
                  + Buy Cattle
                </button>
              )}
              {shed.level < 2 && (
                <button
                  type="button"
                  className="btn-sm"
                  disabled={state.coins < 600}
                  onClick={() => onUpgradeShed(shed.id)}
                >
                  Upgrade Lv.2 (₹600)
                </button>
              )}
            </div>
          </div>

          {animals.map((animal) => {
            const breed = BREEDS[animal.breed];
            return (
              <div className="card" key={animal.id}>
                <div className="card-row">
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <img
                      src={breed.sprite}
                      alt={breed.name}
                      className="portrait"
                    />
                    <div>
                      <strong>{animal.name}</strong>{" "}
                      <span className="tag">
                        {state.lang === "hi" ? breed.nameHi : breed.name}
                      </span>
                      {animal.isChampion && (
                        <span className="tag champ" style={{ marginLeft: 4 }}>
                          ★ Champion
                        </span>
                      )}
                      <div style={{ fontSize: 11, marginTop: 2 }}>
                        Health {animal.health}% · Happy {animal.happiness}%
                        {animal.sheetalCyclesLeft > 0 &&
                          ` · ❄️ Shield (${animal.sheetalCyclesLeft})`}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-sm"
                    onClick={() => onPetAnimal(animal.id)}
                  >
                    ❤️ Pet
                  </button>
                </div>

                {animal.milkReady ? (
                  <button
                    type="button"
                    className="btn-sm green"
                    onClick={() => onMilkAnimal(animal.id)}
                  >
                    🥛 Collect {animal.pendingLiters}L ({animal.pendingFat}% Fat)
                  </button>
                ) : animal.activeFeed ? (
                  <div>
                    <div
                      className="card-row"
                      style={{ fontSize: 12, marginBottom: 4 }}
                    >
                      <span>
                        Digesting <b>{FEEDS[animal.activeFeed].name}</b>
                      </span>
                      <span>
                        {Math.round(animal.milkProgress * 100)}% →{" "}
                        {animal.pendingLiters}L
                      </span>
                    </div>
                    <div className="meter">
                      <div
                        className="meter-fill"
                        style={{
                          width: `${Math.round(animal.milkProgress * 100)}%`,
                          background: "#1D56B8",
                        }}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="feed-grid">
                    {SHED_FEEDS.map((fid) => {
                      const fcfg = FEEDS[fid];
                      const qty = state.feeds[fid] ?? 0;
                      const preview = computeMilkOutput(
                        animal,
                        fid,
                        state.weather,
                        nearbyNeem
                      );
                      return (
                        <button
                          key={fid}
                          type="button"
                          className="feed-chip"
                          disabled={qty <= 0}
                          style={{ background: fcfg.color }}
                          onClick={() => onFeedAnimal(animal.id, fid)}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                            <img src={fcfg.bagImage} alt={fcfg.name} className="chip-bag-img" />
                            <div>
                              <div>
                                {fcfg.name} ({qty})
                              </div>
                              <div style={{ opacity: 0.92, fontSize: 10 }}>
                                → {preview.liters}L · {preview.fat}% Fat
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
