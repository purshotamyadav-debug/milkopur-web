interface GuideModalProps {
  onClose: () => void;
}

export function GuideModal({ onClose }: GuideModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>🌾 Welcome to Milkopur by Kapila Milkomore</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-body">
          <div className="grid-2">
            <div className="card">
              <strong>1. Radial Drag-Tools (Sickle, Seeds & Sacks)</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Tap any plot or shed to pop open the <b>Hay Day Radial Ring</b>!
                Drag the <b>Sickle 🌾</b> across ready fields to harvest, drag
                seeds across empty soil, or drag <b>Milkomore Sacks</b> onto
                sheds.
              </p>
            </div>

            <div className="card">
              <strong>2. Kapila Milkomore Nutrition</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Feed <b>Milkomore 3000 / 6000 / 8000</b>, <b>Buffalo Special</b>
                , and <b>Sheetal Pellet</b> (heatwave shield) to boost{" "}
                <b>Liters</b> and <b>Milk Fat %</b>.
              </p>
            </div>

            <div className="card">
              <strong>3. Corkboard, Market Stall & Visitors</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Tap the <b>Order Board</b> to dispatch the Milk Van (and tap the
                returning van to collect coins!), sell goods in the 6-crate{" "}
                <b>Roadside Market Stall</b>, or trade with walking{" "}
                <b>Farm Visitors</b>.
              </p>
            </div>

            <div className="card">
              <strong>4. Raju Dairy Helper & Nursery</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Hire <b>👷 Raju Helper (₹500)</b> to automatically collect ready
                milk and feed hungry cows &amp; buffaloes across your sheds, and
                raise <b>★ Champion Calves</b> with{" "}
                <b>Milkomore Calf Starter</b>!
              </p>
            </div>
          </div>

          <button type="button" className="btn-sm green" onClick={onClose}>
            Start Farming in Milkopur!
          </button>
        </div>
      </div>
    </div>
  );
}
