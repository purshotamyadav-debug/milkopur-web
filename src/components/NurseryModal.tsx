import { useState } from "react";
import { BREEDS } from "../game/config";
import { getShedCapacity } from "../game/simulation";
import type { BreedId, GameState } from "../game/types";

interface NurseryModalProps {
  state: GameState;
  onClose: () => void;
  onStartBreeding: (
    nurseryId: string,
    breedId: BreedId,
    useMilkomore8000: boolean
  ) => void;
  onFeedCalfStarter: (calfId: string) => void;
  onPetCalf: (calfId: string) => void;
  onGraduateCalf: (calfId: string, targetShedId: string) => void;
}

export function NurseryModal({
  state,
  onClose,
  onStartBreeding,
  onFeedCalfStarter,
  onPetCalf,
  onGraduateCalf,
}: NurseryModalProps) {
  const nurseries = state.buildings.filter((b) => b.type === "calf_nursery");
  const sheds = state.buildings.filter((b) => b.type === "shed");

  const [selectedNurseryId, setSelectedNurseryId] = useState(
    nurseries[0]?.id ?? ""
  );
  const [selectedBreed, setSelectedBreed] = useState<BreedId>("gir");
  const [use8000, setUse8000] = useState(state.feeds.milkomore_8000 > 0);
  const openShedId =
    sheds.find(
      (s) =>
        state.animals.filter((a) => a.shedId === s.id).length <
        getShedCapacity(s)
    )?.id ??
    sheds[0]?.id ??
    "";
  const [targetShedId, setTargetShedId] = useState(openShedId);

  const ownedBreeds = (Object.keys(BREEDS) as BreedId[]).filter((bid) =>
    state.animals.some((a) => a.breed === bid)
  );
  const sameBreedCount = state.animals.filter(
    (a) => a.breed === selectedBreed
  ).length;
  const breedingFee = sameBreedCount >= 2 ? 0 : 150;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🐮 Calf Nursery & Breeding Center</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          {nurseries.length === 0 ? (
            <div className="card">
              <p style={{ margin: 0 }}>
                Build a Calf Nursery from Shop & Build first!
              </p>
            </div>
          ) : (
            <div className="card">
              <strong>Start Breeding</strong>
              <div className="card-row" style={{ flexWrap: "wrap" }}>
                <label style={{ fontSize: 12 }}>
                  Breed:{" "}
                  <select
                    value={selectedBreed}
                    onChange={(e) =>
                      setSelectedBreed(e.target.value as BreedId)
                    }
                    style={{ padding: "4px 8px", borderRadius: 8 }}
                  >
                    {(Object.keys(BREEDS) as BreedId[]).map((bid) => (
                      <option
                        key={bid}
                        value={bid}
                        disabled={!ownedBreeds.includes(bid)}
                      >
                        {BREEDS[bid].name}
                        {ownedBreeds.includes(bid) ? "" : " (Own 1 first)"}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={{ fontSize: 12 }}>
                  Nursery:{" "}
                  <select
                    value={selectedNurseryId}
                    onChange={(e) => setSelectedNurseryId(e.target.value)}
                    style={{ padding: "4px 8px", borderRadius: 8 }}
                  >
                    {nurseries.map((n, i) => (
                      <option key={n.id} value={n.id}>
                        Nursery #{i + 1}
                      </option>
                    ))}
                  </select>
                </label>

                <label
                  style={{
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={use8000}
                    disabled={state.feeds.milkomore_8000 <= 0}
                    onChange={(e) => setUse8000(e.target.checked)}
                  />
                  Use Milkomore 8000 ({state.feeds.milkomore_8000} left — faster
                  & +1 starter boost)
                </label>
              </div>

              <button
                type="button"
                className="btn-sm crimson"
                disabled={
                  !ownedBreeds.includes(selectedBreed) ||
                  state.coins < breedingFee ||
                  (use8000 && state.feeds.milkomore_8000 <= 0)
                }
                onClick={() =>
                  onStartBreeding(selectedNurseryId, selectedBreed, use8000)
                }
              >
                💕 Breed {BREEDS[selectedBreed].name}{" "}
                {breedingFee > 0 ? `(₹${breedingFee} Sire Fee)` : "(Free Pair)"}
              </button>
            </div>
          )}

          {state.breedingJobs.map((job) => (
            <div className="card" key={job.id}>
              <div className="card-row">
                <strong>
                  Gestation: {BREEDS[job.breed].name} Calf
                  {job.boostedWith8000 ? " (Milkomore 8000 Boost)" : ""}
                </strong>
                <span>{Math.round(job.progress * 100)}%</span>
              </div>
              <div className="meter">
                <div
                  className="meter-fill"
                  style={{
                    width: `${Math.round(job.progress * 100)}%`,
                    background: "#D96B43",
                  }}
                />
              </div>
            </div>
          ))}

          <div className="card">
            <div className="card-row">
              <strong>
                Calves ({state.calves.length}) · Milkomore Calf Starter:{" "}
                {state.feeds.calf_starter} sacks
              </strong>
              <label style={{ fontSize: 12 }}>
                Graduate Shed:{" "}
                <select
                  value={targetShedId}
                  onChange={(e) => setTargetShedId(e.target.value)}
                  style={{ padding: "3px 6px", borderRadius: 8 }}
                >
                  {sheds.map((s, idx) => {
                    const count = state.animals.filter(
                      (a) => a.shedId === s.id
                    ).length;
                    return (
                      <option key={s.id} value={s.id}>
                        Shed #{idx + 1} ({count}/{getShedCapacity(s)})
                      </option>
                    );
                  })}
                </select>
              </label>
            </div>

            {state.calves.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12 }}>
                No calves yet—start breeding above! Feed newborn calves{" "}
                <b>Milkomore Calf Starter</b> twice to unlock permanent{" "}
                <b>★ Champion (+20% Yield, +0.8% Fat)</b> traits.
              </p>
            ) : (
              <div className="grid-2">
                {state.calves.map((calf) => {
                  const stageName =
                    calf.stage === 0
                      ? "Newborn"
                      : calf.stage === 1
                        ? "Growing Calf"
                        : "Ready for Shed!";
                  return (
                    <div className="card" key={calf.id}>
                      <div className="card-row">
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <img
                            src={`${import.meta.env.BASE_URL}sprites/calf_spotted.png`}
                            alt={calf.name}
                            className="portrait"
                          />
                          <div>
                            <strong>
                              {calf.name} ({BREEDS[calf.breed].name})
                            </strong>
                            {calf.isChampionCandidate && (
                              <span
                                className="tag champ"
                                style={{ marginLeft: 4 }}
                              >
                                ★ Champion
                              </span>
                            )}
                            <div style={{ fontSize: 11 }}>
                              Stage: <b>{stageName}</b> · Starter:{" "}
                              <b>{calf.starterFeedsUsed}/2</b>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="meter">
                        <div
                          className="meter-fill"
                          style={{
                            width: `${Math.round(calf.growthProgress * 100)}%`,
                            background: "#C93B2B",
                          }}
                        />
                      </div>

                      {calf.stage < 2 ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="btn-sm crimson"
                            disabled={state.feeds.calf_starter <= 0}
                            onClick={() => onFeedCalfStarter(calf.id)}
                          >
                            🍼 Feed Calf Starter ({state.feeds.calf_starter})
                          </button>
                          <button
                            type="button"
                            className="btn-sm"
                            onClick={() => onPetCalf(calf.id)}
                          >
                            ❤️ Pet
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-sm green"
                          disabled={!targetShedId}
                          onClick={() =>
                            onGraduateCalf(calf.id, targetShedId)
                          }
                        >
                          🏡 Move to Shed (Adult)
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
