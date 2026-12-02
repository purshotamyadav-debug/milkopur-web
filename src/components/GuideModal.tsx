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
              <strong>1. Expandable 20×20 Dairy Village</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Pan across your farm and tap any{" "}
                <b>🔒 Expand Land</b> zone around the starter village to unlock{" "}
                <b>West Meadow</b>, <b>East Pasture</b>, <b>North-West Acres</b>,
                and the <b>Grand Dairy Estate</b>!
              </p>
            </div>

            <div className="card">
              <strong>2. Upgraded Kapila Shop & Real Bags</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Buy authentic <b>Milkomore 3000 / 6000 / 8000 / 10000</b>,{" "}
                <b>Buffalo Special</b> &amp; <b>Sheetal Pellet</b> bags (toggle{" "}
                <i>Bags Only</i> vs <i>Bags + Names</i>) and upgrade the Kapila
                Store up to <b>Lv.3 (20% OFF + Bonus Bag)</b>!
              </p>
            </div>

            <div className="card">
              <strong>3. Kapila Highway, Milk Van & Ad Hoarding</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Watch your <b>Kapila Milk Van</b> cruise along the 2-lane
                asphalt highway and tap the giant{" "}
                <b>📺 Highway Hoarding Board</b> to switch between Video Ads,
                Static Creatives, or upload your own Kapila MP4/banner!
              </p>
            </div>

            <div className="card">
              <strong>4. Sanjay Dutt, Raju Helper & Knowledge Hub</strong>
              <p style={{ margin: 0, fontSize: 13 }}>
                Tap <b>⭐ Sanjay Dutt</b> beside the Kapila Shop for free sample
                bags &amp; <b>Kapila Knowledge Hub</b> dairy tips, and hire{" "}
                <b>👷 Raju Helper (₹500)</b> to automate milking &amp; feeding!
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
