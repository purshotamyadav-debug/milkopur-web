import { STARTER_TASKS, TEXT } from "../game/config";
import { getBarnUsed, getSiloUsed, xpForNextLevel } from "../game/simulation";
import type { GameState } from "../game/types";

interface TopHudProps {
  state: GameState;
  onToggleWeather: () => void;
  onToggleSpeed: () => void;
  onToggleLang: () => void;
  onToggleMute: () => void;
  onOpenGuide: () => void;
  onOpenAmbassador: () => void;
  onOpenStorage: (tab: "silo" | "barn") => void;
  onClaimTask: (taskId: string) => void;
  onReset: () => void;
}

export function TopHud({
  state,
  onToggleWeather,
  onToggleSpeed,
  onToggleLang,
  onToggleMute,
  onOpenGuide,
  onOpenAmbassador,
  onOpenStorage,
  onClaimTask,
  onReset,
}: TopHudProps) {
  const t = TEXT[state.lang];
  const nextXp = xpForNextLevel(state.level);
  const xpPct = Math.min(100, Math.round((state.xp / nextXp) * 100));
  const siloUsed = getSiloUsed(state);
  const barnUsed = getBarnUsed(state);

  const activeTask = STARTER_TASKS.find(
    (tk) => !state.claimedTaskIds.includes(tk.id)
  );
  const taskReady =
    activeTask &&
    (state.completedTaskIds.includes(activeTask.id) ||
      activeTask.isComplete(state));

  return (
    <header className="hud-top">
      <div className="hud-group">
        <div
          className="brand-badge clickable"
          onClick={onOpenAmbassador}
          title="Kapila Milkomore Brand Hub & Knowledge"
        >
          <img
            src={`${import.meta.env.BASE_URL}kapila/logo.png`}
            alt="Kapila Milkomore"
            className="brand-logo"
          />
          <div>
            <strong>{t.brandTitle}</strong>
            <span>{t.brandSub}</span>
          </div>
        </div>

        <div className="stat-pill">
          <span>⭐ {t.level} {state.level}</span>
          <div className="xp-bar">
            <div className="xp-fill" style={{ width: `${xpPct}%` }} />
          </div>
        </div>

        {activeTask && (
          <button
            type="button"
            className={`quest-pill ${taskReady ? "ready" : ""}`}
            onClick={() => {
              if (taskReady) onClaimTask(activeTask.id);
              else onOpenGuide();
            }}
            title="Guided Village Goal"
          >
            <span>{taskReady ? "✅ Claim:" : "🎯"}</span>
            <span>
              {state.lang === "hi" ? activeTask.titleHi : activeTask.title}
              {taskReady ? ` (+₹${activeTask.rewardCoins})` : ""}
            </span>
          </button>
        )}
      </div>

      <div className="hud-group">
        <div className="stat-pill" title={t.coins}>
          <span>🪙</span>
          <span>₹{state.coins.toLocaleString("en-IN")}</span>
        </div>

        <button
          type="button"
          className="stat-pill clickable"
          onClick={() => onOpenStorage("barn")}
          title="Barn Storage & Milk Tank"
        >
          <span>🥛</span>
          <span>
            {state.milkLiters}L
            {state.milkLiters > 0 ? ` · ${state.milkAvgFat}%` : ""} · 🏡
            {barnUsed}/{state.barnCap}
          </span>
        </button>

        <button
          type="button"
          className="stat-pill clickable"
          onClick={() => onOpenStorage("silo")}
          title="Grain Silo Storage"
        >
          <span>🌾</span>
          <span>
            {siloUsed}/{state.siloCap}
          </span>
        </button>

        <button
          type="button"
          className="stat-pill clickable"
          onClick={onToggleWeather}
          title="Click to test Sunny vs Summer Heatwave"
        >
          <span>{state.weather === "heatwave" ? "☀️" : "🌤️"}</span>
          <span>
            {state.weather === "heatwave" ? t.heatwave : t.sunny} (
            {Math.ceil(state.weatherTimerSec)}s)
          </span>
        </button>

        <button
          type="button"
          className={`hud-btn ${state.speedMultiplier === 2 ? "active" : ""}`}
          onClick={onToggleSpeed}
        >
          {state.speedMultiplier}×
        </button>

        <button type="button" className="hud-btn" onClick={onToggleLang}>
          {state.lang === "en" ? "EN / हिं" : "हिं / EN"}
        </button>

        <button type="button" className="hud-btn" onClick={onToggleMute}>
          {state.muted ? "🔇" : "🔊"}
        </button>

        <button type="button" className="hud-btn" onClick={onOpenAmbassador}>
          📖 {t.kapilaHub}
        </button>

        <button type="button" className="hud-btn" onClick={onOpenGuide}>
          ?
        </button>

        <button type="button" className="hud-btn" onClick={onReset}>
          {t.reset}
        </button>
      </div>
    </header>
  );
}
