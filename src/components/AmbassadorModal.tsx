import { useState } from "react";
import {
  KAPILA_FAQS,
  KAPILA_KNOWLEDGE_TIPS,
} from "../game/config";
import type { GameState } from "../game/types";

interface AmbassadorModalProps {
  state: GameState;
  customAmbassadorPreview: string | null;
  onClaimGift: () => void;
  onUploadAmbassadorPhoto: (url: string) => void;
  onOpenShop: () => void;
  onOpenHoarding: () => void;
  onClose: () => void;
}

export function AmbassadorModal({
  state,
  customAmbassadorPreview,
  onClaimGift,
  onUploadAmbassadorPhoto,
  onOpenShop,
  onOpenHoarding,
  onClose,
}: AmbassadorModalProps) {
  const [tab, setTab] = useState<"ambassador" | "knowledge">("ambassador");
  const giftReady = state.ambassadorGiftCooldownSec <= 0;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <img
              src={`${import.meta.env.BASE_URL}kapila/logo.png`}
              alt="Kapila Logo"
              style={{ width: 32, height: 32, borderRadius: 8 }}
            />
            <h2>🌟 Kapila Milkomore × Sanjay Dutt</h2>
          </div>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`hud-btn ${tab === "ambassador" ? "active" : ""}`}
            onClick={() => setTab("ambassador")}
          >
            🌟 Sanjay Dutt Ambassador
          </button>
          <button
            type="button"
            className={`hud-btn ${tab === "knowledge" ? "active" : ""}`}
            onClick={() => setTab("knowledge")}
          >
            📖 Kapila Knowledge Hub
          </button>
        </div>

        <div className="modal-body">
          {tab === "ambassador" ? (
            <>
              <div className="ambassador-hero">
                <img
                  src={
                    customAmbassadorPreview ??
                    `${import.meta.env.BASE_URL}kapila/sanjay_pose_0.png`
                  }
                  alt="Sanjay Dutt - Kapila Brand Ambassador"
                  className="ambassador-cutout"
                />
                <div style={{ flex: 1 }}>
                  <div className="tag champ" style={{ marginBottom: 4 }}>
                    Official Brand Ambassador · Kapila Krishi Udyog Ltd.
                  </div>
                  <h3 style={{ margin: "2px 0 6px", fontSize: 17 }}>
                    "Doodh Bahega, Munafa Badhega!"
                  </h3>
                  <p style={{ margin: "0 0 8px", fontSize: 12.5 }}>
                    North India's most trusted ISI cattle feed since{" "}
                    <b>1991</b> — <b>~6 Lakh Tonnes/year</b> across{" "}
                    <b>5 Plants (UP & Punjab)</b> and{" "}
                    <b>800+ Block Distributors</b>.
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      className="btn-sm green"
                      disabled={!giftReady}
                      onClick={onClaimGift}
                    >
                      {giftReady
                        ? "🎁 Claim Free Milkomore Bag + ₹100"
                        : `⏳ Next Gift in ${Math.ceil(
                            state.ambassadorGiftCooldownSec
                          )}s`}
                    </button>
                    <button
                      type="button"
                      className="btn-sm blue"
                      onClick={() => {
                        onClose();
                        onOpenShop();
                      }}
                    >
                      🛍️ Open Kapila Shop
                    </button>
                    <button
                      type="button"
                      className="btn-sm"
                      onClick={() => {
                        onClose();
                        onOpenHoarding();
                      }}
                    >
                      📺 Highway Ad Board
                    </button>
                  </div>
                </div>
              </div>

              <div className="card">
                <strong>🎬 Official Kapila × Sanjay Dutt Highway Commercial & Jingle</strong>
                <video
                  src={`${import.meta.env.BASE_URL}kapila/videos/milkomore_6sec.mp4`}
                  poster={`${import.meta.env.BASE_URL}kapila/videos/milkomore_6sec_poster.jpg`}
                  controls
                  playsInline
                  style={{
                    width: "100%",
                    maxHeight: 220,
                    borderRadius: 12,
                    background: "#0b1c3a",
                  }}
                />
                <div className="card-row" style={{ marginTop: 4 }}>
                  <span style={{ fontSize: 12 }}>
                    Want to test another cutout PNG of Sanjay Dutt in-game?
                  </span>
                  <label className="btn-sm" style={{ cursor: "pointer" }}>
                    📸 Upload Custom Sanjay PNG
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: "none" }}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) onUploadAmbassadorPhoto(URL.createObjectURL(f));
                      }}
                    />
                  </label>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="card">
                <div className="card-row">
                  <strong>
                    🐄 Kapila Milkomore Practical Dairy Feed Guide
                  </strong>
                  <a
                    href="https://kapila-website.kapila-website.workers.dev/#knowledge"
                    target="_blank"
                    rel="noreferrer"
                    className="btn-sm blue"
                    style={{ textDecoration: "none" }}
                  >
                    Open Website ↗
                  </a>
                </div>
                <p style={{ margin: 0, fontSize: 12 }}>
                  Official guidance from{" "}
                  <b>kapila-website.kapila-website.workers.dev/#knowledge</b>
                </p>
              </div>

              {KAPILA_KNOWLEDGE_TIPS.map((tip) => (
                <div
                  className="card"
                  key={tip.num}
                  style={{ borderLeft: "6px solid #1d56b8" }}
                >
                  <strong>
                    {tip.num}. {state.lang === "hi" ? tip.titleHi : tip.title}
                  </strong>
                  <p style={{ margin: 0, fontSize: 12.5 }}>
                    {state.lang === "hi" ? tip.bodyHi : tip.body}
                  </p>
                </div>
              ))}

              <div className="card">
                <strong>❓ Frequently Asked Questions (Kapila Experts)</strong>
                {KAPILA_FAQS.map((faq, idx) => (
                  <div
                    key={idx}
                    style={{
                      borderTop: idx > 0 ? "1px solid #ead8bd" : undefined,
                      paddingTop: idx > 0 ? 8 : 0,
                    }}
                  >
                    <div style={{ fontWeight: 800, fontSize: 12.5 }}>
                      {state.lang === "hi" ? faq.qHi : faq.q}
                    </div>
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      {state.lang === "hi" ? faq.aHi : faq.a}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
