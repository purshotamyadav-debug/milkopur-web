import { useEffect, useRef, useState } from "react";
import { BottomDock, type ModalKind } from "./components/BottomDock";
import { GuideModal } from "./components/GuideModal";
import { HelperModal } from "./components/HelperModal";
import { NurseryModal } from "./components/NurseryModal";
import { OrderBoardModal } from "./components/OrderBoardModal";
import { RadialMenu, type DragToolSpec } from "./components/RadialMenu";
import { RoadsideShopModal } from "./components/RoadsideShopModal";
import { ShedModal } from "./components/ShedModal";
import { ShopModal } from "./components/ShopModal";
import { StorageModal } from "./components/StorageModal";
import { TopHud } from "./components/TopHud";
import { farmAudio } from "./game/audio";
import { gridToScreen, screenToGrid, type CameraState } from "./game/iso";
import { renderWorld, type DragToolCursor } from "./game/renderer";
import {
  buyAnimal,
  buyFeed,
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
  graduateCalf,
  harvestCrop,
  hireHelper,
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
  upgradeHelper,
  upgradeShed,
  upgradeStorage,
} from "./game/simulation";
import { spriteAtlas } from "./game/sprites";
import type { ActionResult, BuildingType, CropId, GameState } from "./game/types";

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
  const [hoverTile, setHoverTile] = useState<{ row: number; col: number } | null>(
    null
  );
  const [toast, setToast] = useState<string | null>(null);
  const [dragTool, setDragTool] = useState<
    (DragToolSpec & { x: number; y: number; moved: boolean; combo: number }) | null
  >(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cameraRef = useRef<CameraState>({ offsetX: 0, offsetY: 14, zoom: 1.0 });
  const stateRef = useRef<GameState>(state);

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
          }
        : null;

      renderWorld(ctx, rect.width, rect.height, next, cameraRef.current, {
        ...optsRef.current,
        dragTool: cursorObj,
        timeSec: now / 1000,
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

  function handleTileTap(row: number, col: number) {
    setVisitorOpen(false);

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
      row >= 9 &&
      col >= 8
    ) {
      applyAction((s) => collectVanReward(s));
      return;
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
      if (!hasBuilding || (row === 2 && col === 5)) {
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

  function adjustZoom(delta: number) {
    const nextZoom = Math.min(1.75, Math.max(0.55, cameraRef.current.zoom + delta));
    cameraRef.current = { ...cameraRef.current, zoom: nextZoom };
  }

  return (
    <div className="game-shell">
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
              offsetX: Math.max(-420, Math.min(420, panRef.current.origOffsetX + dx)),
              offsetY: Math.max(-280, Math.min(340, panRef.current.origOffsetY + dy)),
            };
          }
        }}
        onPointerUp={(e) => {
          const wasDrag = panRef.current.moved;
          panRef.current.active = false;
          panRef.current.swipeHarvest = false;
          if (wasDrag) return;
          const tile = screenPointToTile(e.clientX, e.clientY);
          if (tile) handleTileTap(tile.row, tile.col);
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
        onOpenStorage={(tab) => setActiveModal(tab)}
        onClaimTask={(tid) => applyAction((s) => claimTaskReward(s, tid))}
        onReset={() => {
          const fresh = resetGameState();
          stateRef.current = fresh;
          setState(fresh);
          setSelectedBuildingId(null);
          setVisitorOpen(false);
          setBuildModeType(null);
          setMoveMode(false);
          setMovingBuildingId(null);
          setSwipeCrop(null);
          cameraRef.current = { offsetX: 0, offsetY: 14, zoom: 1.0 };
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
