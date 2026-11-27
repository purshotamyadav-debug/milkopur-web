import { useEffect, useRef, useState } from "react";
import { BottomDock, type ModalKind } from "./components/BottomDock";
import { GuideModal } from "./components/GuideModal";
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
  feedAnimal,
  feedCalfStarter,
  feedShedFirstHungry,
  fulfillOrder,
  graduateCalf,
  harvestCrop,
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
  const stateRef = useRef<GameState>(state);
  const cameraRef = useRef<CameraState>({ offsetX: 0, offsetY: 14, zoom: 1.0 });
  const dragToolRef = useRef(dragTool);
  dragToolRef.current = dragTool;

  const dragRef = useRef<{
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

  // Global window pointer listeners when dragging a radial tool across the farm
  useEffect(() => {
    if (!dragTool) return;

    let lastTileKey = "";
    const onMove = (e: PointerEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const tile = screenToGrid(
        px,
        py,
        cameraRef.current,
        rect.width,
        rect.height
      );
      setHoverTile(tile);

      const cur = dragToolRef.current;
      if (!cur) return;
      const moved = cur.moved || Math.hypot(e.clientX - cur.x, e.clientY - cur.y) > 8;
      let nextCombo = cur.combo;

      const key = `${tile.row},${tile.col}`;
      if (key !== lastTileKey) {
        lastTileKey = key;
        const b = stateRef.current.buildings.find(
          (x) => x.row === tile.row && x.col === tile.col
        );
        if (b) {
          if (cur.kind === "sickle" && b.type === "fodder_plot" && b.cropReady) {
            const res = applyAction((s) => harvestCrop(s, b.id), true);
            if (res.ok) {
              farmAudio.playComboChime(nextCombo++);
            }
          } else if (
            cur.kind === "seed" &&
            b.type === "fodder_plot" &&
            !b.cropType
          ) {
            const res = applyAction((s) => plantCrop(s, b.id, cur.cropId), true);
            if (res.ok) {
              farmAudio.playComboChime(nextCombo++);
            }
          } else if (cur.kind === "milk_pail" && b.type === "shed") {
            const res = applyAction((s) => milkShedAll(s, b.id), true);
            if (res.ok) {
              farmAudio.playComboChime(nextCombo++);
            }
          } else if (cur.kind === "feed" && b.type === "shed") {
            const res = applyAction(
              (s) => feedShedFirstHungry(s, b.id, cur.feedId),
              true
            );
            if (res.ok) {
              farmAudio.playComboChime(nextCombo++);
            }
          }
        }
      }

      setDragTool((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY, moved, combo: nextCombo } : null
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

  useEffect(() => {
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

      const canvas = canvasRef.current;
      if (canvas) {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        const targetW = Math.max(1, Math.round(rect.width * dpr));
        const targetH = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const cursorObj: DragToolCursor | null = dragToolRef.current
            ? {
                x: dragToolRef.current.x - rect.left,
                y: dragToolRef.current.y - rect.top,
                emoji: dragToolRef.current.emoji,
                label: dragToolRef.current.label,
              }
            : null;
          renderWorld(ctx, rect.width, rect.height, next, cameraRef.current, {
            selectedBuildingId,
            movingBuildingId,
            moveMode,
            hoverTile,
            buildModeType,
            swipeCrop,
            dragTool: cursorObj,
            timeSec: now / 1000,
          });
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [
    selectedBuildingId,
    movingBuildingId,
    moveMode,
    hoverTile,
    buildModeType,
    swipeCrop,
  ]);

  function handleTileTap(row: number, col: number) {
    setVisitorOpen(false);

    // 1. Move Mode
    if (moveMode) {
      if (!movingBuildingId) {
        const picked = stateRef.current.buildings.find(
          (b) => b.row === row && b.col === col
        );
        if (picked) {
          setMovingBuildingId(picked.id);
        }
      } else {
        const res = applyAction((s) => moveBuilding(s, movingBuildingId, row, col));
        if (res.ok) setMovingBuildingId(null);
      }
      return;
    }

    // 2. Build Mode
    if (buildModeType) {
      const res = applyAction((s) => placeBuilding(s, buildModeType, row, col));
      if (res.ok) setBuildModeType(null);
      return;
    }

    // 3. Check tap on Milk Van reward at Dairy Center / Road
    if (
      stateRef.current.milkVan.phase === "arrived_reward" &&
      row >= 9 &&
      col >= 8
    ) {
      applyAction((s) => collectVanReward(s));
      return;
    }

    // 4. Check tap on Waiting Farm Visitor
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

    // Direct modal hubs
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

    // Open world-anchored RadialMenu for plots, sheds, creamery, obstacles
    setSelectedBuildingId(clicked.id);
  }

  const selectedBuilding =
    state.buildings.find((b) => b.id === selectedBuildingId) ?? null;

  const canvasRect = canvasRef.current?.getBoundingClientRect();
  const vpW = canvasRect?.width ?? 900;
  const vpH = canvasRect?.height ?? 760;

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

  return (
    <div className="game-shell">
      <canvas
        ref={canvasRef}
        className="iso-canvas"
        onPointerDown={(e) => {
          const canvas = canvasRef.current;
          let startedOnReadyCrop = false;
          if (canvas && !buildModeType && !moveMode) {
            const rect = canvas.getBoundingClientRect();
            const tile = screenToGrid(
              e.clientX - rect.left,
              e.clientY - rect.top,
              cameraRef.current,
              rect.width,
              rect.height
            );
            const b = stateRef.current.buildings.find(
              (x) => x.row === tile.row && x.col === tile.col
            );
            if (b && b.type === "fodder_plot" && b.cropReady) {
              startedOnReadyCrop = true;
            }
          }

          dragRef.current = {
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
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          const tile = screenToGrid(
            e.clientX - rect.left,
            e.clientY - rect.top,
            cameraRef.current,
            rect.width,
            rect.height
          );
          setHoverTile(tile);

          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          const dy = e.clientY - dragRef.current.startY;
          if (Math.hypot(dx, dy) < 6) return;

          const key = `${tile.row},${tile.col}`;
          if (swipeCrop || dragRef.current.swipeHarvest) {
            if (key !== dragRef.current.lastSwipeTileKey) {
              dragRef.current.lastSwipeTileKey = key;
              dragRef.current.moved = true;
              const b = stateRef.current.buildings.find(
                (x) => x.row === tile.row && x.col === tile.col
              );
              if (b && b.type === "fodder_plot") {
                if (dragRef.current.swipeHarvest && b.cropReady) {
                  const res = applyAction((s) => harvestCrop(s, b.id), true);
                  if (res.ok) farmAudio.playComboChime(dragRef.current.combo++);
                } else if (swipeCrop && !b.cropType) {
                  const res = applyAction((s) => plantCrop(s, b.id, swipeCrop), true);
                  if (res.ok) farmAudio.playComboChime(dragRef.current.combo++);
                }
              }
            }
            return;
          }

          dragRef.current.moved = true;
          cameraRef.current.offsetX = Math.max(
            -420,
            Math.min(420, dragRef.current.origOffsetX + dx)
          );
          cameraRef.current.offsetY = Math.max(
            -280,
            Math.min(280, dragRef.current.origOffsetY + dy)
          );
        }}
        onPointerUp={(e) => {
          const wasDrag = dragRef.current.moved;
          dragRef.current.active = false;
          dragRef.current.swipeHarvest = false;
          if (wasDrag) return;
          const canvas = canvasRef.current;
          if (!canvas) return;
          const rect = canvas.getBoundingClientRect();
          const tile = screenToGrid(
            e.clientX - rect.left,
            e.clientY - rect.top,
            cameraRef.current,
            rect.width,
            rect.height
          );
          handleTileTap(tile.row, tile.col);
        }}
        onWheel={(e) => {
          const nextZoom =
            cameraRef.current.zoom + (e.deltaY < 0 ? 0.08 : -0.08);
          cameraRef.current.zoom = Math.max(0.65, Math.min(1.55, nextZoom));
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
            setDragTool({ ...tool, x: clientX, y: clientY, moved: false, combo: 0 });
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
        onZoom={(delta) => {
          cameraRef.current.zoom = Math.max(
            0.65,
            Math.min(1.55, cameraRef.current.zoom + delta)
          );
        }}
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
