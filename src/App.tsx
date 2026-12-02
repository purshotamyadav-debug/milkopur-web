import { useEffect, useRef, useState } from "react";
import { AmbassadorModal } from "./components/AmbassadorModal";
import { BottomDock, type ModalKind } from "./components/BottomDock";
import { GuideModal } from "./components/GuideModal";
import { HelperModal } from "./components/HelperModal";
import { HoardingModal } from "./components/HoardingModal";
import { NurseryModal } from "./components/NurseryModal";
import { OrderBoardModal } from "./components/OrderBoardModal";
import { RadialMenu, type DragToolSpec } from "./components/RadialMenu";
import { RoadsideShopModal } from "./components/RoadsideShopModal";
import { ShedModal } from "./components/ShedModal";
import { ShopModal } from "./components/ShopModal";
import { StorageModal } from "./components/StorageModal";
import { TopHud } from "./components/TopHud";
import { farmAudio } from "./game/audio";
import {
  EXPANSION_ZONES,
  GRID_SIZE,
  HOARDING_POS,
  KAPILA_HOARDING_VIDEOS,
} from "./game/config";
import { gridToScreen, screenToGrid, type CameraState } from "./game/iso";
import { renderWorld, type DragToolCursor } from "./game/renderer";
import {
  buyAnimal,
  buyFeed,
  claimAmbassadorGift,
  claimTaskReward,
  clearObstacle,
  collectAllCrafts,
  collectRoadsideCrate,
  collectVanReward,
  configureHelper,
  feedAnimal,
  feedCalfStarter,
  feedShedFirstHungry,
  fulfillOrder,
  getZoneAtTile,
  graduateCalf,
  harvestCrop,
  hireHelper,
  isTileUnlocked,
  listRoadsideCrate,
  loadGameState,
  milkAnimal,
  milkShedAll,
  moveBuilding,
  petAnimal,
  petCalf,
  petShedAll,
  placeBuilding,
  plantCrop,
  queueCraft,
  resetGameState,
  respondVisitor,
  saveGameState,
  sellRawMilk,
  startBreeding,
  tickSimulation,
  toggleWeather,
  trashOrder,
  unlockExpansionZone,
  upgradeHelper,
  upgradeKapilaShop,
  upgradeShed,
  upgradeStorage,
} from "./game/simulation";
import { spriteAtlas } from "./game/sprites";
import type {
  ActionResult,
  BuildingType,
  CropId,
  ExpansionZoneId,
  GameState,
  HoardingMediaState,
} from "./game/types";

const DEFAULT_CAMERA: CameraState = {
  offsetX: 90,
  offsetY: -175,
  zoom: 0.68,
};

export function App() {
  const [state, setState] = useState<GameState>(() => loadGameState());
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(
    null
  );
  const [visitorOpen, setVisitorOpen] = useState(false);
  const [shedModalId, setShedModalId] = useState<string | null>(null);
  const [buildModeType, setBuildModeType] = useState<BuildingType | null>(null);
  const [moveMode, setMoveMode] = useState(false);
  const [movingBuildingId, setMovingBuildingId] = useState<string | null>(null);
  const [swipeCrop, setSwipeCrop] = useState<CropId | null>(null);
  const [activeModal, setActiveModal] = useState<ModalKind>(null);
  const [pendingExpandZone, setPendingExpandZone] =
    useState<ExpansionZoneId | null>(null);
  const [hoverTile, setHoverTile] = useState<{ row: number; col: number } | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [dragTool, setDragTool] = useState<
    (DragToolSpec & { x: number; y: number; moved: boolean; combo: number }) | null
  >(null);

  const [hoardingMedia, setHoardingMedia] = useState<HoardingMediaState>({
    mode: "video",
    videoPresetIndex: 0,
    staticPresetIndex: 0,
    customUrl: null,
    customKind: null,
    customLabel: null,
  });
  const [customAmbassadorUrl, setCustomAmbassadorUrl] = useState<string | null>(
    null
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<CameraState>({ ...DEFAULT_CAMERA });
  const stateRef = useRef<GameState>(state);

  const hoardingVideoRef = useRef<HTMLVideoElement | null>(null);
  const hoardingCustomImgRef = useRef<HTMLImageElement | null>(null);
  const customAmbassadorImgRef = useRef<HTMLImageElement | null>(null);

  const hoardingMediaRef = useRef(hoardingMedia);
  hoardingMediaRef.current = hoardingMedia;

  const dragToolRef = useRef(dragTool);
  dragToolRef.current = dragTool;

  const optsRef = useRef({
    selectedBuildingId,
    movingBuildingId,
    moveMode,
    hoverTile,
    buildModeType,
    swipeCrop,
  });
  optsRef.current = {
    selectedBuildingId,
    movingBuildingId,
    moveMode,
    hoverTile,
    buildModeType,
    swipeCrop,
  };

  const panRef = useRef<{
    active: boolean;
    moved: boolean;
    swipeHarvest: boolean;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
    lastSwipeTileKey: string;
    combo: number;
  }>({
    active: false,
    moved: false,
    swipeHarvest: false,
    startX: 0,
    startY: 0,
    origOffsetX: 0,
    origOffsetY: 0,
    lastSwipeTileKey: "",
    combo: 0,
  });

  stateRef.current = state;

  useEffect(() => {
    spriteAtlas.preloadAll();
  }, []);

  // Sync hidden video / static custom Image elements for live Highway Hoarding
  useEffect(() => {
    const vid = hoardingVideoRef.current;
    if (hoardingMedia.mode === "video" && vid) {
      const preset =
        KAPILA_HOARDING_VIDEOS[hoardingMedia.videoPresetIndex] ??
        KAPILA_HOARDING_VIDEOS[0];
      const nextSrc =
        hoardingMedia.customKind === "video" && hoardingMedia.customUrl
          ? hoardingMedia.customUrl
          : preset.videoUrl;
      if (vid.getAttribute("src") !== nextSrc) {
        vid.src = nextSrc;
        vid.load();
      }
      void vid.play().catch(() => {
        // Autoplay or offline CDN gracefully falls back to static showcase on canvas
      });
    } else if (vid) {
      vid.pause();
    }

    if (hoardingMedia.customKind === "static" && hoardingMedia.customUrl) {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = hoardingMedia.customUrl;
      hoardingCustomImgRef.current = img;
    } else {
      hoardingCustomImgRef.current = null;
    }
  }, [hoardingMedia]);

  useEffect(() => {
    if (customAmbassadorUrl) {
      const img = new Image();
      img.src = customAmbassadorUrl;
      customAmbassadorImgRef.current = img;
    } else {
      customAmbassadorImgRef.current = null;
    }
  }, [customAmbassadorUrl]);

  useEffect(() => {
    farmAudio.muted = state.muted;
  }, [state.muted]);

  useEffect(() => {
    const id = window.setInterval(() => {
      saveGameState(stateRef.current);
    }, 2000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(id);
  }, [toast]);

  function applyAction(fn: (s: GameState) => ActionResult, silentSound = false) {
    const res = fn(stateRef.current);
    stateRef.current = res.state;
    setState(res.state);
    if (!silentSound && res.ok && res.sound) {
      farmAudio.play(res.sound);
    }
    if (!res.ok && res.message) {
      setToast(res.message);
    }
    return res;
  }

  function screenPointToTile(clientX: number, clientY: number) {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return screenToGrid(
      clientX - rect.left,
      clientY - rect.top,
      cameraRef.current,
      rect.width,
      rect.height
    );
  }

  // 2.5D Hay Day isometric Canvas 60fps loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let uiSyncAccum = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const next = tickSimulation(stateRef.current, dt);
      stateRef.current = next;

      uiSyncAccum += dt;
      if (uiSyncAccum >= 0.2) {
        uiSyncAccum = 0;
        setState(next);
      }

      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      const targetW = Math.max(1, Math.round(rect.width * dpr));
      const targetH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const curTool = dragToolRef.current;
      const cursorObj: DragToolCursor | null = curTool
        ? {
            x: curTool.x - rect.left,
            y: curTool.y - rect.top,
            emoji: curTool.emoji,
            label: curTool.label,
            bagKey: curTool.kind === "feed" ? curTool.bagKey : undefined,
          }
        : null;

      renderWorld(ctx, rect.width, rect.height, next, cameraRef.current, {
        ...optsRef.current,
        dragTool: cursorObj,
        timeSec: now / 1000,
        hoardingMedia: hoardingMediaRef.current,
        hoardingVideoEl: hoardingVideoRef.current,
        hoardingCustomImg: hoardingCustomImgRef.current,
        customAmbassadorImg: customAmbassadorImgRef.current,
      });

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Global pointer tracking when dragging a radial tool across the farm
  useEffect(() => {
    if (!dragTool) return;

    let lastTileKey = "";
    const onMove = (e: PointerEvent) => {
      const tile = screenPointToTile(e.clientX, e.clientY);
      if (tile) setHoverTile(tile);

      const cur = dragToolRef.current;
      if (!cur) return;
      const moved =
        cur.moved || Math.hypot(e.clientX - cur.x, e.clientY - cur.y) > 8;
      let nextCombo = cur.combo;

      if (tile) {
        const key = `${tile.row},${tile.col}`;
        if (key !== lastTileKey) {
          lastTileKey = key;
          const b = stateRef.current.buildings.find(
            (x) => x.row === tile.row && x.col === tile.col
          );
          if (b) {
            if (cur.kind === "sickle" && b.type === "fodder_plot" && b.cropReady) {
              const res = applyAction((s) => harvestCrop(s, b.id), true);
              if (res.ok) farmAudio.playComboChime(nextCombo++);
            } else if (
              cur.kind === "seed" &&
              b.type === "fodder_plot" &&
              !b.cropType
            ) {
              const res = applyAction((s) => plantCrop(s, b.id, cur.cropId), true);
              if (res.ok) farmAudio.playComboChime(nextCombo++);
            } else if (cur.kind === "milk_pail" && b.type === "shed") {
              const res = applyAction((s) => milkShedAll(s, b.id), true);
              if (res.ok) farmAudio.playComboChime(nextCombo++);
            } else if (cur.kind === "feed" && b.type === "shed") {
              const res = applyAction(
                (s) => feedShedFirstHungry(s, b.id, cur.feedId),
                true
              );
              if (res.ok) farmAudio.playComboChime(nextCombo++);
            }
          }
        }
      }

      setDragTool((prev) =>
        prev
          ? { ...prev, x: e.clientX, y: e.clientY, moved, combo: nextCombo }
          : null
      );
    };

    const onUp = () => {
      setDragTool(null);
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, [Boolean(dragTool)]);

  function handleWorldTap(clientX: number, clientY: number) {
    setVisitorOpen(false);
    const canvas = canvasRef.current;
    const rect = canvas?.getBoundingClientRect();
    const sx = rect ? clientX - rect.left : clientX;
    const sy = rect ? clientY - rect.top : clientY;
    const vpW = rect?.width ?? 900;
    const vpH = rect?.height ?? 760;
    const z = cameraRef.current.zoom;

    // 1. Screen-space hit check for Highway Hoarding Billboard
    if (!buildModeType && !moveMode) {
      const hPos = gridToScreen(HOARDING_POS.row, HOARDING_POS.col, cameraRef.current, vpW, vpH);
      if (
        Math.abs(sx - hPos.x) <= 95 * z &&
        sy >= hPos.y - 148 * z &&
        sy <= hPos.y + 12 * z
      ) {
        setSelectedBuildingId(null);
        setActiveModal("hoarding");
        return;
      }

      // 2. Screen-space hit check for Real Sanjay Dutt Ambassador
      const depot = stateRef.current.buildings.find((b) => b.type === "feed_depot");
      const ar = (depot ? depot.row : 10) + 2.15;
      const ac = (depot ? depot.col : 18) - 0.55;
      const aPos = gridToScreen(ar, ac, cameraRef.current, vpW, vpH);
      if (
        Math.abs(sx - aPos.x) <= 38 * z &&
        sy >= aPos.y - 105 * z &&
        sy <= aPos.y + 28 * z
      ) {
        setSelectedBuildingId(null);
        setActiveModal("ambassador");
        return;
      }

      // 3. Screen-space hit check for waiting full-body human Farm Visitor
      const vNow = stateRef.current.visitor;
      if (vNow && vNow.phase === "waiting") {
        const vPos = gridToScreen(vNow.row, vNow.col, cameraRef.current, vpW, vpH);
        if (
          Math.abs(sx - vPos.x) <= 30 * z &&
          sy >= vPos.y - 62 * z &&
          sy <= vPos.y + 38 * z
        ) {
          setSelectedBuildingId(null);
          setVisitorOpen(true);
          return;
        }
      }
    }

    const tile = screenPointToTile(clientX, clientY);
    if (!tile) return;
    const { row, col } = tile;

    if (moveMode) {
      if (!movingBuildingId) {
        const picked = stateRef.current.buildings.find(
          (b) => b.row === row && b.col === col
        );
        if (picked) setMovingBuildingId(picked.id);
      } else {
        const res = applyAction((s) => moveBuilding(s, movingBuildingId, row, col));
        if (res.ok) setMovingBuildingId(null);
      }
      return;
    }

    if (buildModeType) {
      const res = applyAction((s) => placeBuilding(s, buildModeType, row, col));
      if (res.ok) setBuildModeType(null);
      return;
    }

    if (
      stateRef.current.milkVan.phase === "arrived_reward" &&
      row >= 22 &&
      col >= 15
    ) {
      applyAction((s) => collectVanReward(s));
      return;
    }

    // Check locked expansion zone tap
    if (
      row >= 0 &&
      row < GRID_SIZE &&
      col >= 0 &&
      col < GRID_SIZE &&
      !isTileUnlocked(stateRef.current, row, col)
    ) {
      const zoneId = getZoneAtTile(row, col);
      if (zoneId) {
        setSelectedBuildingId(null);
        setPendingExpandZone(zoneId);
        return;
      }
    }

    // Tap Raju Dairy Helper on the farm
    const h = stateRef.current.helper;
    if (
      h.hired &&
      Math.abs(row - Math.round(h.row)) <= 0 &&
      Math.abs(col - Math.round(h.col)) <= 0 &&
      !stateRef.current.buildings.some((b) => b.row === row && b.col === col)
    ) {
      setSelectedBuildingId(null);
      setActiveModal("helper");
      return;
    }

    // Tap Waiting Farm Visitor
    const v = stateRef.current.visitor;
    if (
      v &&
      v.phase === "waiting" &&
      Math.abs(row - Math.round(v.row)) <= 1 &&
      Math.abs(col - Math.round(v.col)) <= 1
    ) {
      const hasBuilding = stateRef.current.buildings.some(
        (b) => b.row === row && b.col === col
      );
      if (!hasBuilding || (row === 11 && col === 10)) {
        setSelectedBuildingId(null);
        setVisitorOpen(true);
        return;
      }
    }

    const clicked = stateRef.current.buildings.find(
      (b) => b.row === row && b.col === col
    );

    if (swipeCrop) {
      if (clicked && clicked.type === "fodder_plot" && !clicked.cropType) {
        applyAction((s) => plantCrop(s, clicked.id, swipeCrop));
        return;
      }
      setSwipeCrop(null);
    }

    if (!clicked) {
      setSelectedBuildingId(null);
      return;
    }

    if (clicked.type === "feed_depot") {
      setSelectedBuildingId(null);
      setActiveModal("shop");
      return;
    }
    if (clicked.type === "order_board" || clicked.type === "dairy_center") {
      setSelectedBuildingId(null);
      setActiveModal("orders");
      return;
    }
    if (clicked.type === "roadside_shop") {
      setSelectedBuildingId(null);
      setActiveModal("roadside");
      return;
    }
    if (clicked.type === "silo") {
      setSelectedBuildingId(null);
      setActiveModal("silo");
      return;
    }
    if (clicked.type === "barn") {
      setSelectedBuildingId(null);
      setActiveModal("barn");
      return;
    }
    if (clicked.type === "calf_nursery") {
      setSelectedBuildingId(null);
      setActiveModal("nursery");
      return;
    }

    setSelectedBuildingId(clicked.id);
  }

  const selectedBuilding =
    state.buildings.find((b) => b.id === selectedBuildingId) ?? null;

  const rect = canvasRef.current?.getBoundingClientRect();
  const vpW = rect?.width ?? 900;
  const vpH = rect?.height ?? 760;

  let anchorPos = { x: vpW / 2, y: vpH / 2 };
  if (selectedBuilding) {
    anchorPos = gridToScreen(
      selectedBuilding.row,
      selectedBuilding.col,
      cameraRef.current,
      vpW,
      vpH
    );
  } else if (visitorOpen && state.visitor) {
    anchorPos = gridToScreen(
      state.visitor.row,
      state.visitor.col,
      cameraRef.current,
      vpW,
      vpH
    );
  }

  const shedModalBuilding =
    state.buildings.find((b) => b.id === shedModalId) ?? null;

  const expandZoneCfg = pendingExpandZone
    ? EXPANSION_ZONES.find((z) => z.id === pendingExpandZone) ?? null
    : null;

  function adjustZoom(delta: number) {
    const nextZoom = Math.min(1.75, Math.max(0.36, cameraRef.current.zoom + delta));
    cameraRef.current = { ...cameraRef.current, zoom: nextZoom };
  }

  return (
    <div className="game-shell">
      <video
        ref={hoardingVideoRef}
        muted
        loop
        playsInline
        crossOrigin="anonymous"
        style={{ display: "none" }}
      />

      <canvas
        ref={canvasRef}
        className="iso-canvas"
        onWheel={(e) => {
          adjustZoom(e.deltaY < 0 ? 0.08 : -0.08);
        }}
        onPointerDown={(e) => {
          const tile = screenPointToTile(e.clientX, e.clientY);
          let startedOnReadyCrop = false;
          if (tile && !buildModeType && !moveMode) {
            const b = stateRef.current.buildings.find(
              (x) => x.row === tile.row && x.col === tile.col
            );
            if (b && b.type === "fodder_plot" && b.cropReady) {
              startedOnReadyCrop = true;
            }
          }

          panRef.current = {
            active: true,
            moved: false,
            swipeHarvest: startedOnReadyCrop,
            startX: e.clientX,
            startY: e.clientY,
            origOffsetX: cameraRef.current.offsetX,
            origOffsetY: cameraRef.current.offsetY,
            lastSwipeTileKey: "",
            combo: 0,
          };
        }}
        onPointerMove={(e) => {
          const tile = screenPointToTile(e.clientX, e.clientY);
          if (tile) setHoverTile(tile);

          if (!panRef.current.active) return;
          const dx = e.clientX - panRef.current.startX;
          const dy = e.clientY - panRef.current.startY;
          if (Math.hypot(dx, dy) > 8) {
            panRef.current.moved = true;
          }

          if (tile && (swipeCrop || panRef.current.swipeHarvest)) {
            const key = `${tile.row},${tile.col}`;
            if (key !== panRef.current.lastSwipeTileKey) {
              panRef.current.lastSwipeTileKey = key;
              const b = stateRef.current.buildings.find(
                (x) => x.row === tile.row && x.col === tile.col
              );
              if (b && b.type === "fodder_plot") {
                if (panRef.current.swipeHarvest && b.cropReady) {
                  const res = applyAction((s) => harvestCrop(s, b.id), true);
                  if (res.ok)
                    farmAudio.playComboChime(panRef.current.combo++);
                } else if (swipeCrop && !b.cropType) {
                  const res = applyAction(
                    (s) => plantCrop(s, b.id, swipeCrop),
                    true
                  );
                  if (res.ok)
                    farmAudio.playComboChime(panRef.current.combo++);
                }
              }
            }
          } else if (panRef.current.moved) {
            cameraRef.current = {
              ...cameraRef.current,
              offsetX: Math.max(-1450, Math.min(1450, panRef.current.origOffsetX + dx)),
              offsetY: Math.max(-1150, Math.min(1150, panRef.current.origOffsetY + dy)),
            };
          }
        }}
        onPointerUp={(e) => {
          const wasDrag = panRef.current.moved;
          panRef.current.active = false;
          panRef.current.swipeHarvest = false;
          if (wasDrag) return;
          handleWorldTap(e.clientX, e.clientY);
        }}
      />

      <TopHud
        state={state}
        onToggleWeather={() => {
          const next = toggleWeather(stateRef.current);
          stateRef.current = next;
          setState(next);
        }}
        onToggleSpeed={() => {
          const next: GameState = {
            ...stateRef.current,
            speedMultiplier: stateRef.current.speedMultiplier === 1 ? 2 : 1,
          };
          stateRef.current = next;
          setState(next);
        }}
        onToggleLang={() => {
          const next: GameState = {
            ...stateRef.current,
            lang: stateRef.current.lang === "en" ? "hi" : "en",
          };
          stateRef.current = next;
          setState(next);
        }}
        onToggleMute={() => {
          const next: GameState = {
            ...stateRef.current,
            muted: !stateRef.current.muted,
          };
          stateRef.current = next;
          setState(next);
        }}
        onOpenGuide={() => setActiveModal("guide")}
        onOpenAmbassador={() => setActiveModal("ambassador")}
        onOpenStorage={(tab) => setActiveModal(tab)}
        onClaimTask={(tid) => applyAction((s) => claimTaskReward(s, tid))}
        onReset={() => {
          const fresh = resetGameState();
          stateRef.current = fresh;
          setState(fresh);
          setSelectedBuildingId(null);
          setVisitorOpen(false);
          setPendingExpandZone(null);
          setBuildModeType(null);
          setMoveMode(false);
          setMovingBuildingId(null);
          setSwipeCrop(null);
          cameraRef.current = { ...DEFAULT_CAMERA };
          setToast("Milkopur reset to starter village!");
        }}
      />

      {toast && <div className="toast-banner">{toast}</div>}

      {(selectedBuilding || (visitorOpen && state.visitor)) && (
        <RadialMenu
          state={state}
          anchorX={anchorPos.x}
          anchorY={anchorPos.y}
          viewportW={vpW}
          viewportH={vpH}
          building={selectedBuilding}
          visitor={visitorOpen ? state.visitor : null}
          onClose={() => {
            setSelectedBuildingId(null);
            setVisitorOpen(false);
          }}
          onStartDragTool={(tool, clientX, clientY) => {
            setDragTool({
              ...tool,
              x: clientX,
              y: clientY,
              moved: false,
              combo: 0,
            });
          }}
          onPlantPlot={(pid, cid) => {
            const res = applyAction((s) => plantCrop(s, pid, cid));
            if (res.ok) setSelectedBuildingId(null);
          }}
          onHarvestPlot={(pid) => {
            const res = applyAction((s) => harvestCrop(s, pid));
            if (res.ok) setSelectedBuildingId(null);
          }}
          onClearObstacle={(oid) => {
            const res = applyAction((s) => clearObstacle(s, oid));
            if (res.ok) setSelectedBuildingId(null);
          }}
          onMilkShed={(sid) => applyAction((s) => milkShedAll(s, sid))}
          onFeedShed={(sid, fid) =>
            applyAction((s) => feedShedFirstHungry(s, sid, fid))
          }
          onPetShed={(sid) => applyAction((s) => petShedAll(s, sid))}
          onUpgradeShed={(sid) => applyAction((s) => upgradeShed(s, sid))}
          onOpenShedDetails={(sid) => {
            setSelectedBuildingId(null);
            setShedModalId(sid);
          }}
          onQueueCraft={(pid) => applyAction((s) => queueCraft(s, pid))}
          onCollectCrafts={() => applyAction((s) => collectAllCrafts(s))}
          onRespondVisitor={(acc) => {
            const res = applyAction((s) => respondVisitor(s, acc));
            if (res.ok) setVisitorOpen(false);
          }}
        />
      )}

      <BottomDock
        state={state}
        buildModeType={buildModeType}
        moveMode={moveMode}
        movingBuildingId={movingBuildingId}
        swipeCrop={swipeCrop}
        onToggleMoveMode={() => {
          setSelectedBuildingId(null);
          setBuildModeType(null);
          setSwipeCrop(null);
          setMovingBuildingId(null);
          setMoveMode((m) => !m);
        }}
        onCancelMode={() => {
          setBuildModeType(null);
          setMoveMode(false);
          setMovingBuildingId(null);
          setSwipeCrop(null);
        }}
        onZoom={(deltaZoom) => adjustZoom(deltaZoom)}
        onOpenModal={(m) => setActiveModal(m)}
      />

      {expandZoneCfg && (
        <div
          className="modal-backdrop"
          onClick={() => setPendingExpandZone(null)}
        >
          <div
            className="modal-panel expand-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2>
                🌾 Expand:{" "}
                {state.lang === "hi"
                  ? expandZoneCfg.nameHi
                  : expandZoneCfg.name}
              </h2>
              <button
                type="button"
                className="hud-btn"
                onClick={() => setPendingExpandZone(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="card">
                <p style={{ margin: 0, fontSize: 13.5 }}>
                  Unlock{" "}
                  <b>
                    {(expandZoneCfg.maxRow - expandZoneCfg.minRow + 1) *
                      (expandZoneCfg.maxCol - expandZoneCfg.minCol + 1)}{" "}
                    new tiles
                  </b>{" "}
                  of lush Kapila dairy pasture for new Sheds, Crop Plots,
                  Creameries, or Nursery barns!
                </p>
                <div className="card-row">
                  <span className="tag champ">
                    ⭐ +{expandZoneCfg.xp} XP Bonus
                  </span>
                  <span className="tag">Cost: ₹{expandZoneCfg.cost}</span>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn-sm green"
                  style={{ flex: 1 }}
                  disabled={state.coins < expandZoneCfg.cost}
                  onClick={() => {
                    const res = applyAction((s) =>
                      unlockExpansionZone(s, expandZoneCfg.id)
                    );
                    if (res.ok) setPendingExpandZone(null);
                  }}
                >
                  🔓 Expand Now (₹{expandZoneCfg.cost})
                </button>
                <button
                  type="button"
                  className="btn-sm"
                  onClick={() => setPendingExpandZone(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {shedModalBuilding && (
        <ShedModal
          state={state}
          shed={shedModalBuilding}
          onClose={() => setShedModalId(null)}
          onFeedAnimal={(aid, fid) =>
            applyAction((s) => feedAnimal(s, aid, fid))
          }
          onPetAnimal={(aid) => applyAction((s) => petAnimal(s, aid))}
          onMilkAnimal={(aid) => applyAction((s) => milkAnimal(s, aid))}
          onBuyCattleOpen={() => setActiveModal("cattle")}
          onUpgradeShed={(sid) => applyAction((s) => upgradeShed(s, sid))}
        />
      )}

      {activeModal === "helper" && (
        <HelperModal
          state={state}
          onClose={() => setActiveModal(null)}
          onHire={() => applyAction((s) => hireHelper(s))}
          onUpgrade={() => applyAction((s) => upgradeHelper(s))}
          onConfigure={(patch) => applyAction((s) => configureHelper(s, patch))}
        />
      )}

      {activeModal === "hoarding" && (
        <HoardingModal
          state={state}
          media={hoardingMedia}
          onChangeMedia={setHoardingMedia}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === "ambassador" && (
        <AmbassadorModal
          state={state}
          customAmbassadorPreview={customAmbassadorUrl}
          onClaimGift={() => applyAction((s) => claimAmbassadorGift(s))}
          onUploadAmbassadorPhoto={setCustomAmbassadorUrl}
          onOpenShop={() => setActiveModal("shop")}
          onOpenHoarding={() => setActiveModal("hoarding")}
          onClose={() => setActiveModal(null)}
        />
      )}

      {(activeModal === "shop" ||
        activeModal === "cattle" ||
        activeModal === "build") && (
        <ShopModal
          state={state}
          initialTab={
            activeModal === "cattle"
              ? "cattle"
              : activeModal === "build"
                ? "build"
                : "feeds"
          }
          onClose={() => setActiveModal(null)}
          onBuyFeed={(fid, qty) => applyAction((s) => buyFeed(s, fid, qty))}
          onUpgradeShop={() => applyAction((s) => upgradeKapilaShop(s))}
          onBuyAnimal={(bid, sid) => applyAction((s) => buyAnimal(s, bid, sid))}
          onStartBuild={(bt) => {
            setSelectedBuildingId(null);
            setMoveMode(false);
            setSwipeCrop(null);
            setBuildModeType(bt);
          }}
        />
      )}

      {activeModal === "orders" && (
        <OrderBoardModal
          state={state}
          onClose={() => setActiveModal(null)}
          onFulfillOrder={(oid) => applyAction((s) => fulfillOrder(s, oid))}
          onTrashOrder={(oid) => applyAction((s) => trashOrder(s, oid))}
          onCollectVanReward={() => applyAction((s) => collectVanReward(s))}
          onSellRawMilk={() => applyAction((s) => sellRawMilk(s))}
        />
      )}

      {activeModal === "roadside" && (
        <RoadsideShopModal
          state={state}
          onClose={() => setActiveModal(null)}
          onListCrate={(slot, kind, id, qty, tier) =>
            applyAction((s) =>
              listRoadsideCrate(s, slot, kind, id, qty, tier)
            )
          }
          onCollectCrate={(slot) =>
            applyAction((s) => collectRoadsideCrate(s, slot))
          }
        />
      )}

      {(activeModal === "silo" || activeModal === "barn") && (
        <StorageModal
          state={state}
          initialTab={activeModal}
          onClose={() => setActiveModal(null)}
          onUpgrade={(kind) => applyAction((s) => upgradeStorage(s, kind))}
        />
      )}

      {activeModal === "nursery" && (
        <NurseryModal
          state={state}
          onClose={() => setActiveModal(null)}
          onStartBreeding={(nid, bid, use8000) =>
            applyAction((s) => startBreeding(s, nid, bid, use8000))
          }
          onFeedCalfStarter={(cid) =>
            applyAction((s) => feedCalfStarter(s, cid))
          }
          onPetCalf={(cid) => applyAction((s) => petCalf(s, cid))}
          onGraduateCalf={(cid, sid) =>
            applyAction((s) => graduateCalf(s, cid, sid))
          }
        />
      )}

      {activeModal === "guide" && (
        <GuideModal onClose={() => setActiveModal(null)} />
      )}
    </div>
  );
}

export default App;
