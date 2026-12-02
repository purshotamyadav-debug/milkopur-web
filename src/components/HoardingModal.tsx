import { useState } from "react";
import {
  KAPILA_HOARDING_STATICS,
  KAPILA_HOARDING_VIDEOS,
} from "../game/config";
import type { GameState, HoardingMediaState } from "../game/types";

interface HoardingModalProps {
  state: GameState;
  media: HoardingMediaState;
  onChangeMedia: (next: HoardingMediaState) => void;
  onClose: () => void;
}

export function HoardingModal({
  state,
  media,
  onChangeMedia,
  onClose,
}: HoardingModalProps) {
  const [urlInput, setUrlInput] = useState("");
  const [urlKind, setUrlKind] = useState<"video" | "static">("video");
  const [videoMuted, setVideoMuted] = useState(true);
  const [videoError, setVideoError] = useState(false);

  const activeVideoPreset =
    KAPILA_HOARDING_VIDEOS[media.videoPresetIndex] ?? KAPILA_HOARDING_VIDEOS[0];
  const activeStaticPreset =
    KAPILA_HOARDING_STATICS[media.staticPresetIndex] ??
    KAPILA_HOARDING_STATICS[0];

  const previewVideoSrc =
    media.customKind === "video" && media.customUrl
      ? media.customUrl
      : activeVideoPreset.videoUrl;
  const previewStaticSrc =
    media.customKind === "static" && media.customUrl
      ? media.customUrl
      : activeStaticPreset.imageUrl;

  function handleFileUpload(file: File | undefined) {
    if (!file) return;
    const blobUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith("video/");
    setVideoError(false);
    onChangeMedia({
      ...media,
      mode: isVideo ? "video" : "static",
      customUrl: blobUrl,
      customKind: isVideo ? "video" : "static",
      customLabel: file.name,
    });
  }

  function handleApplyUrl() {
    const clean = urlInput.trim();
    if (!clean) return;
    setVideoError(false);
    onChangeMedia({
      ...media,
      mode: urlKind,
      customUrl: clean,
      customKind: urlKind,
      customLabel: "Custom URL Creative",
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>📺 Kapila Milkomore Highway Hoarding</h2>
          <button type="button" className="hud-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="modal-tabs">
          <button
            type="button"
            className={`hud-btn ${media.mode === "video" ? "active" : ""}`}
            onClick={() => {
              setVideoError(false);
              onChangeMedia({
                ...media,
                mode: "video",
                customKind: media.customKind === "video" ? "video" : null,
                customUrl: media.customKind === "video" ? media.customUrl : null,
              });
            }}
          >
            🎬 Video Ad
          </button>
          <button
            type="button"
            className={`hud-btn ${media.mode === "static" ? "active" : ""}`}
            onClick={() =>
              onChangeMedia({
                ...media,
                mode: "static",
                customKind: media.customKind === "static" ? "static" : null,
                customUrl: media.customKind === "static" ? media.customUrl : null,
              })
            }
          >
            🖼️ Static Creative
          </button>
        </div>

        <div className="modal-body">
          <div className="hoarding-preview">
            {media.mode === "video" && !videoError ? (
              <video
                key={previewVideoSrc}
                src={previewVideoSrc}
                poster={activeVideoPreset.posterUrl}
                controls
                autoPlay
                loop
                muted={videoMuted}
                playsInline
                crossOrigin="anonymous"
                onError={() => setVideoError(true)}
                className="hoarding-media-el"
              />
            ) : (
              <img
                src={
                  media.mode === "video"
                    ? activeVideoPreset.posterUrl
                    : previewStaticSrc
                }
                alt="Kapila Hoarding Creative"
                className="hoarding-media-el"
              />
            )}
            <div className="card-row" style={{ marginTop: 8 }}>
              <span style={{ fontSize: 12, color: "#fff9ee", fontWeight: 700 }}>
                {media.customLabel
                  ? `Custom: ${media.customLabel}`
                  : media.mode === "video"
                    ? state.lang === "hi"
                      ? activeVideoPreset.titleHi
                      : activeVideoPreset.title
                    : state.lang === "hi"
                      ? activeStaticPreset.titleHi
                      : activeStaticPreset.title}
              </span>
              {media.mode === "video" && (
                <button
                  type="button"
                  className="btn-sm"
                  onClick={() => setVideoMuted((m) => !m)}
                >
                  {videoMuted ? "🔇 Unmute" : "🔊 Mute"}
                </button>
              )}
            </div>
            {videoError && media.mode === "video" && (
              <div
                style={{
                  fontSize: 11.5,
                  color: "#ffd166",
                  marginTop: 4,
                  fontWeight: 700,
                }}
              >
                External video stream unreachable right now — showing local
                Sanjay Dutt creative fallback. Upload any MP4 below or pick the
                Official Plant Film preset!
              </div>
            )}
          </div>

          {media.mode === "video" ? (
            <div className="card">
              <strong>Official Kapila Milkomore Brand Films</strong>
              <div className="grid-2">
                {KAPILA_HOARDING_VIDEOS.map((vp, idx) => {
                  const isActive =
                    media.customKind !== "video" &&
                    media.videoPresetIndex === idx;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      className={`hud-btn ${isActive ? "active" : ""}`}
                      style={{ textAlign: "left", padding: "8px 10px" }}
                      onClick={() => {
                        setVideoError(false);
                        onChangeMedia({
                          ...media,
                          mode: "video",
                          videoPresetIndex: idx,
                          customUrl: null,
                          customKind: null,
                          customLabel: null,
                        });
                      }}
                    >
                      <div style={{ fontSize: 12 }}>
                        🎬 {state.lang === "hi" ? vp.titleHi : vp.title}
                      </div>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>{vp.badge}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="card">
              <strong>Official Kapila Static Hoarding Creatives</strong>
              <div className="grid-2">
                {KAPILA_HOARDING_STATICS.map((sp, idx) => {
                  const isActive =
                    media.customKind !== "static" &&
                    media.staticPresetIndex === idx;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      className={`hud-btn ${isActive ? "active" : ""}`}
                      style={{ textAlign: "left", padding: "8px 10px" }}
                      onClick={() =>
                        onChangeMedia({
                          ...media,
                          mode: "static",
                          staticPresetIndex: idx,
                          customUrl: null,
                          customKind: null,
                          customLabel: null,
                        })
                      }
                    >
                      <div style={{ fontSize: 12 }}>
                        🖼️ {state.lang === "hi" ? sp.titleHi : sp.title}
                      </div>
                      <div style={{ fontSize: 10.5, opacity: 0.8 }}>
                        {sp.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card">
            <strong>Upload / Paste Custom Video or Static Hoarding Ad</strong>
            <p style={{ margin: 0, fontSize: 12 }}>
              Drop any Kapila MP4/WebM brand film or PNG/JPG hoarding banner — it
              will play live directly on the Milkopur Highway Billboard!
            </p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
              <label className="btn-sm blue" style={{ display: "inline-block" }}>
                📁 Upload Video / Image
                <input
                  type="file"
                  accept="video/mp4,video/webm,image/*"
                  style={{ display: "none" }}
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>

              <select
                value={urlKind}
                onChange={(e) => setUrlKind(e.target.value as "video" | "static")}
                style={{ padding: "5px 8px", borderRadius: 8 }}
              >
                <option value="video">Video URL</option>
                <option value="static">Image URL</option>
              </select>

              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://...mp4 or .jpg/.png"
                style={{
                  flex: 1,
                  minWidth: 160,
                  padding: "6px 8px",
                  borderRadius: 8,
                  border: "1.5px solid #bca17d",
                }}
              />
              <button type="button" className="btn-sm green" onClick={handleApplyUrl}>
                Apply URL
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
