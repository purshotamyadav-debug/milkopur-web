import {
  FEEDS,
  HELPER_HIRE_COST,
  HELPER_UPGRADE_COST,
} from "../game/config";
import type { GameState, HelperFeedPreference } from "../game/types";

interface HelperModalProps {
  state: GameState;
  onClose: () => void;
  onHire: () => void;
  onUpgrade: () => void;
  onConfigure: (patch: {
    autoMilk?: boolean;
    autoFeed?: boolean;
    preferredFeed?: HelperFeedPreference;
  }) => void;
}

const FEED_OPTIONS: Array<{ id: HelperFeedPreference; label: string }> = [
  { id: "smart_best", label: "⭐ Smart Best (Heatwave & Breed Aware)" },
  { id: "milkomore_10000", label: "Milkomore 10000 (Top Flagship)" },
  { id: "milkomore_8000", label: "Milkomore 8000" },
  { id: "milkomore_6000", label: "Milkomore 6000" },
  { id: "milkomore_3000", label: "Milkomore 3000" },
  { id: "buffalo_special", label: "Buffalo Special" },
  { id: "sheetal_pellet", label: "Sheetal Pellet" },
  { id: "chara", label: "Green Chara" },
];

export function HelperModal({
  state,
  onClose,
  onHire,
  onUpgrade,
  onConfigure,
}: HelperModalProps) {
  const { helper } = state;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>👷 Raju — Kapila Dairy Helper</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          {!helper.hired ? (
            <div className="card">
              <strong>Hire an Automated Farm Helper!</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Hire <b>Raju</b> to physically walk between your Cattle Sheds:
              </p>
              <ul style={{ margin: "4px 0", paddingLeft: 18, fontSize: 13 }}>
                <li>
                  <b>Auto-Collects Milk:</b> Empties ready cows & buffaloes into
                  your Milk Tank automatically.
                </li>
                <li>
                  <b>Auto-Feeds Cattle:</b> Feeds hungry animals using your{" "}
                  <b>Kapila Milkomore</b> stock (smartly picks{" "}
                  <i>Buffalo Special</i> for Murrah buffaloes &{" "}
                  <i>Sheetal Pellet</i> during Heatwaves!).
                </li>
              </ul>
              <button
                type="button"
                className="btn-sm green"
                disabled={state.coins < HELPER_HIRE_COST}
                onClick={onHire}
              >
                👷 Hire Raju (₹{HELPER_HIRE_COST})
              </button>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="card-row">
                  <div>
                    <strong>
                      Raju (Lv.{helper.level}{" "}
                      {helper.level >= 2 ? "⚡ Speedy" : "Helper"})
                    </strong>
                    <div style={{ fontSize: 12 }}>
                      Status: <b>{helper.statusText}</b>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <span className="tag">
                      🥛 Milked: {helper.totalMilkedByHelper}
                    </span>
                    <span className="tag">
                      🌾 Fed: {helper.totalFedByHelper}
                    </span>
                  </div>
                </div>

                {helper.level < 2 && (
                  <button
                    type="button"
                    className="btn-sm"
                    disabled={state.coins < HELPER_UPGRADE_COST}
                    onClick={onUpgrade}
                  >
                    ⚡ Upgrade to Lv.2 Speedy Raju (₹{HELPER_UPGRADE_COST} — 2×
                    Walk & Work Speed)
                  </button>
                )}
              </div>

              <div className="card">
                <strong>Automation Settings</strong>
                <div className="card-row" style={{ flexWrap: "wrap" }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={helper.autoMilk}
                      onChange={(e) =>
                        onConfigure({ autoMilk: e.target.checked })
                      }
                    />
                    🥛 Auto-Collect Ready Milk
                  </label>

                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={helper.autoFeed}
                      onChange={(e) =>
                        onConfigure({ autoFeed: e.target.checked })
                      }
                    />
                    🌾 Auto-Feed Hungry Cows & Buffaloes
                  </label>
                </div>

                <label style={{ fontSize: 12.5, fontWeight: 700 }}>
                  Feed Priority:{" "}
                  <select
                    value={helper.preferredFeed}
                    onChange={(e) =>
                      onConfigure({
                        preferredFeed: e.target.value as HelperFeedPreference,
                      })
                    }
                    style={{ padding: "5px 8px", borderRadius: 8 }}
                  >
                    {FEED_OPTIONS.map((opt) => {
                      const stock =
                        opt.id === "smart_best"
                          ? null
                          : state.feeds[opt.id] ?? 0;
                      const label =
                        opt.id === "smart_best"
                          ? opt.label
                          : `${FEEDS[opt.id].name} (${stock} left)`;
                      return (
                        <option key={opt.id} value={opt.id}>
                          {label}
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
