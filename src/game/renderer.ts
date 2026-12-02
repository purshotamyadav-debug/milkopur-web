import {
  BUILDINGS,
  CROPS,
  DAIRY_RECIPES,
  EXPANSION_ZONES,
  GRID_SIZE,
  HOARDING_POS,
  SANJAY_QUOTES,
} from "./config";
import { gridToScreen, TILE_H, TILE_W, type CameraState } from "./iso";
import { isTileUnlocked } from "./simulation";
import { getVisitorSpriteKey, spriteAtlas, type SpriteKey } from "./sprites";
import type {
  Animal,
  Building,
  BuildingType,
  CropId,
  GameState,
  HoardingMediaState,
} from "./types";

export interface DragToolCursor {
  x: number;
  y: number;
  emoji: string;
  label: string;
  bagKey?: SpriteKey;
}

export interface RenderOptions {
  selectedBuildingId: string | null;
  movingBuildingId: string | null;
  moveMode: boolean;
  hoverTile: { row: number; col: number } | null;
  buildModeType: BuildingType | null;
  swipeCrop: CropId | null;
  dragTool: DragToolCursor | null;
  timeSec: number;
  hoardingMedia: HoardingMediaState;
  hoardingVideoEl: HTMLVideoElement | null;
  hoardingCustomImg: HTMLImageElement | null;
  customAmbassadorImg: HTMLImageElement | null;
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.5
) {
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + w / 2, cy + h / 2);
  ctx.lineTo(cx, cy + h);
  ctx.lineTo(cx - w / 2, cy + h / 2);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawGroundShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  alpha = 0.24
) {
  ctx.fillStyle = `rgba(32, 22, 10, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSpriteAnchored(
  ctx: CanvasRenderingContext2D,
  key: SpriteKey,
  footX: number,
  footY: number,
  targetWidth: number,
  scaleX = 1,
  scaleY = 1
): boolean {
  const img = spriteAtlas.get(key);
  if (!img) return false;
  const aspect = img.height / Math.max(1, img.width);
  const w = targetWidth * scaleX;
  const h = targetWidth * aspect * scaleY;
  ctx.drawImage(img, footX - w / 2, footY - h, w, h);
  return true;
}

function drawBadgePill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg: string,
  fg = "#3E2416",
  bob = 0
) {
  ctx.save();
  const by = y + bob;
  ctx.font = "800 11px 'Trebuchet MS', system-ui, sans-serif";
  const tw = ctx.measureText(text).width + 16;

  ctx.fillStyle = "rgba(0,0,0,0.28)";
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, by - 9, tw, 21, 11);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = "#4E2F1E";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, by - 11, tw, 21, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, by - 0.5);
  ctx.restore();
}

function drawSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  bg = "#FFF9EE",
  fg = "#4E2F1E"
) {
  ctx.save();
  ctx.font = "800 10px 'Trebuchet MS', system-ui, sans-serif";
  const tw = ctx.measureText(text).width + 12;
  ctx.fillStyle = "rgba(0,0,0,0.2)";
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, y - 7, tw, 17, 6);
  ctx.fill();

  ctx.fillStyle = bg;
  ctx.strokeStyle = "#4E2F1E";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - tw / 2, y - 9, tw, 17, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y - 0.5);
  ctx.restore();
}

function drawPond(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  w: number,
  h: number,
  t: number
) {
  const { x, y } = gridToScreen(17.5, -1.8, camera, w, h);
  const z = camera.zoom;
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = "#9C8462";
  ctx.beginPath();
  ctx.ellipse(0, 0, 58 * z, 30 * z, -0.25, 0, Math.PI * 2);
  ctx.fill();

  const waterGrad = ctx.createRadialGradient(-10 * z, -5 * z, 6 * z, 0, 0, 54 * z);
  waterGrad.addColorStop(0, "#75D8FA");
  waterGrad.addColorStop(1, "#2D8EC4");
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52 * z, 25 * z, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 1.4 * z;
  const r1 = ((t * 8) % 14) * z;
  ctx.beginPath();
  ctx.ellipse(-8 * z, -2 * z, 8 * z + r1, 4 * z + r1 * 0.4, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (const [lx, ly] of [
    [16, 4],
    [-20, 7],
  ] as Array<[number, number]>) {
    ctx.fillStyle = "#4EA832";
    ctx.beginPath();
    ctx.ellipse(lx * z, ly * z, 6 * z, 3.2 * z, 0, 0.2, Math.PI * 1.9);
    ctx.fill();
  }
  ctx.restore();
}

function drawDecorTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  z: number,
  t: number,
  seed: number
) {
  const sway = Math.sin(t * 1.8 + seed) * 2 * z;
  drawGroundShadow(ctx, x, y + 6 * z, 20 * z, 9 * z, 0.2);
  drawSpriteAnchored(ctx, "neem_tree", x + sway * 0.3, y + 8 * z, 68 * z);
}

function drawCropPlot(
  ctx: CanvasRenderingContext2D,
  b: Building,
  x: number,
  y: number,
  z: number,
  opts: RenderOptions
) {
  const tw = TILE_W * z;
  const th = TILE_H * z;
  const isHovered =
    opts.hoverTile?.row === b.row && opts.hoverTile?.col === b.col;

  drawDiamond(
    ctx,
    x,
    y + 2 * z,
    tw * 0.88,
    th * 0.88,
    "#7E4F2B",
    isHovered && (opts.swipeCrop || b.cropReady || opts.dragTool)
      ? "#FFD166"
      : "#4E2F1E",
    isHovered ? 2.6 : 1.5
  );

  ctx.strokeStyle = "#5B361B";
  ctx.lineWidth = 1.6 * z;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 16 * z + i * 7 * z, y + 18 * z + i * 3.5 * z);
    ctx.lineTo(x + 12 * z + i * 7 * z, y + 31 * z + i * 3.5 * z);
    ctx.stroke();
  }

  if (!b.cropType) {
    if (isHovered && opts.swipeCrop) {
      drawBadgePill(ctx, x, y - 4 * z, CROPS[opts.swipeCrop].emoji, "#FFD166");
    }
    return;
  }

  const growth = b.cropReady ? 1 : b.cropProgress;
  const sway = Math.sin(opts.timeSec * 2.6 + b.row + b.col) * (1.8 * growth) * z;
  const cropCfg = CROPS[b.cropType];

  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      const tx = x + (c - r) * 10 * z;
      const ty = y + (11 + (c + r) * 5.2) * z;
      const bladeH = (5 + growth * 15) * z;

      ctx.strokeStyle =
        b.cropType === "wheat" && growth > 0.7
          ? "#D49B24"
          : b.cropType === "clover"
            ? "#2D8A4E"
            : "#3E9B24";
      ctx.lineWidth = 2.4 * z;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(tx - 2 * z + sway, ty - bladeH);
      ctx.moveTo(tx + 2 * z, ty);
      ctx.lineTo(tx + 3 * z + sway, ty - bladeH * 0.88);
      ctx.stroke();

      if (b.cropType === "wheat" && growth > 0.65) {
        ctx.fillStyle = "#F5C443";
        ctx.beginPath();
        ctx.ellipse(tx + sway, ty - bladeH, 2.5 * z, 4.5 * z, 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (b.cropType === "maize" && growth > 0.65) {
        ctx.fillStyle = "#F4A226";
        ctx.beginPath();
        ctx.ellipse(
          tx + 2 * z + sway,
          ty - bladeH * 0.55,
          2.2 * z,
          4 * z,
          -0.3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      } else if (b.cropType === "clover" && growth > 0.6) {
        ctx.fillStyle = "#D45DA8";
        ctx.beginPath();
        ctx.arc(tx + sway, ty - bladeH, 2.6 * z, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (b.cropReady) {
    drawBadgePill(
      ctx,
      x,
      y - 10 * z,
      `${cropCfg.emoji} Ready`,
      "#9CF26D",
      "#1E4D14",
      Math.sin(opts.timeSec * 4.5 + b.col) * 2.5
    );
  }
}

function drawDecoration(
  ctx: CanvasRenderingContext2D,
  b: Building,
  x: number,
  y: number,
  z: number,
  t: number
) {
  const tw = TILE_W * z;
  const th = TILE_H * z;
  if (b.type === "deco_path") {
    drawDiamond(ctx, x, y + 2 * z, tw * 0.9, th * 0.9, "#D8BA88", "#AD8B57", 1.2);
    ctx.fillStyle = "#C3A16B";
    for (const [ox, oy] of [
      [-10, 20],
      [8, 16],
      [0, 26],
      [-16, 25],
    ]) {
      ctx.beginPath();
      ctx.ellipse(x + ox * z, y + oy * z, 6 * z, 3 * z, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (b.type === "deco_fence") {
    ctx.strokeStyle = "#5B3721";
    ctx.fillStyle = "#B87A42";
    ctx.lineWidth = 1.5;
    for (const ox of [-18, 0, 18]) {
      const py = y + 14 * z + Math.abs(ox) * 0.3 * z;
      ctx.beginPath();
      ctx.roundRect(x + ox * z - 3 * z, py - 14 * z, 6 * z, 18 * z, 2 * z);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.roundRect(x - 21 * z, y + 7 * z, 42 * z, 4 * z, 2 * z);
    ctx.fill();
    ctx.stroke();
  } else if (b.type === "deco_marigold") {
    drawDiamond(ctx, x, y + 3 * z, tw * 0.72, th * 0.72, "#3E8B28", "#2B5E1A", 1.4);
    const sway = Math.sin(t * 3 + b.row) * 1.2 * z;
    for (const [ox, oy, col] of [
      [-12, 16, "#FF9F1C"],
      [0, 12, "#FFD166"],
      [12, 17, "#FF7B00"],
      [-4, 22, "#FF9F1C"],
      [7, 23, "#FFD166"],
    ] as Array<[number, number, string]>) {
      ctx.fillStyle = col;
      ctx.strokeStyle = "#6B3800";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x + ox * z + sway, y + oy * z, 5 * z, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawObstacle(
  ctx: CanvasRenderingContext2D,
  b: Building,
  x: number,
  y: number,
  z: number
) {
  drawGroundShadow(ctx, x, y + 26 * z, 22 * z, 11 * z, 0.25);
  if (b.type === "obstacle_bush") {
    for (const [ox, oy, r, col] of [
      [-10, 18, 12, "#2F7B20"],
      [10, 19, 11, "#3A8E26"],
      [0, 12, 14, "#4EA832"],
    ] as Array<[number, number, number, string]>) {
      ctx.fillStyle = col;
      ctx.strokeStyle = "#2E471C";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x + ox * z, y + oy * z, r * z, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#FF6B6B";
    for (const [bx, by] of [
      [-5, 11],
      [6, 15],
      [1, 20],
    ]) {
      ctx.beginPath();
      ctx.arc(x + bx * z, y + by * z, 2.2 * z, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = "#8C8A82";
    ctx.strokeStyle = "#4A4741";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(x - 16 * z, y + 25 * z);
    ctx.lineTo(x - 11 * z, y + 8 * z);
    ctx.lineTo(x + 4 * z, y + 4 * z);
    ctx.lineTo(x + 17 * z, y + 17 * z);
    ctx.lineTo(x + 14 * z, y + 28 * z);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ACA9A0";
    ctx.beginPath();
    ctx.ellipse(x - 2 * z, y + 12 * z, 7 * z, 4 * z, -0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawAnimalSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  animal: Animal,
  z: number,
  t: number
) {
  const key: SpriteKey =
    animal.breed === "gir"
      ? "cow_gir"
      : animal.breed === "hf"
        ? "cow_hf"
        : "buffalo_murrah";

  const wanderX = Math.sin(animal.wanderPhase) * 6 * z;
  const wanderY = Math.cos(animal.wanderPhase * 0.7) * 3 * z;
  const bounce =
    animal.bounceTimer > 0
      ? Math.abs(Math.sin(animal.bounceTimer * 18)) * 7 * z
      : Math.sin(t * 3 + animal.wanderPhase) * 1.2 * z;
  const stretch =
    animal.bounceTimer > 0 ? 1 + Math.sin(animal.bounceTimer * 18) * 0.08 : 1;

  const ax = x + wanderX;
  const ay = y + wanderY - bounce;

  drawGroundShadow(ctx, ax, y + wanderY + 2 * z, 15 * z, 7 * z, 0.22);
  drawSpriteAnchored(ctx, key, ax, ay + 4 * z, 38 * z, 1 / stretch, stretch);

  if (animal.isChampion) {
    ctx.fillStyle = "#FFD166";
    ctx.strokeStyle = "#3E2416";
    ctx.lineWidth = 2;
    ctx.font = `bold ${Math.round(12 * z)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.strokeText("★", ax, ay - 30 * z);
    ctx.fillText("★", ax, ay - 30 * z);
  }
}

function drawBuilding(
  ctx: CanvasRenderingContext2D,
  b: Building,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  opts: RenderOptions
) {
  const { x, y } = gridToScreen(b.row, b.col, camera, w, h);
  const z = camera.zoom;
  const tw = TILE_W * z;
  const th = TILE_H * z;
  const isSelected = opts.selectedBuildingId === b.id;
  const isMovingThis = opts.movingBuildingId === b.id;

  if (isMovingThis) {
    drawDiamond(ctx, x, y, tw, th, "rgba(78, 168, 50, 0.45)", "#8DF06B", 3);
  } else if (isSelected) {
    drawDiamond(ctx, x, y, tw, th, "rgba(242, 193, 78, 0.42)", "#FFD166", 3);
  } else if (opts.moveMode && BUILDINGS[b.type].movable) {
    drawDiamond(ctx, x, y, tw, th, "rgba(255, 249, 238, 0.14)", "#FFD166", 1.5);
  }

  if (b.type === "fodder_plot") {
    drawCropPlot(ctx, b, x, y, z, opts);
    return;
  }

  if (
    b.type === "deco_fence" ||
    b.type === "deco_marigold" ||
    b.type === "deco_path"
  ) {
    drawDecoration(ctx, b, x, y, z, opts.timeSec);
    return;
  }

  if (b.type === "obstacle_bush" || b.type === "obstacle_rock") {
    drawObstacle(ctx, b, x, y, z);
    return;
  }

  const baseY = y + th * 0.88;
  drawGroundShadow(ctx, x, baseY - 4 * z, tw * 0.42, th * 0.34, 0.24);

  switch (b.type) {
    case "farmhouse": {
      drawSpriteAnchored(ctx, "farmhouse", x, baseY + 6 * z, tw * 1.18);
      drawSign(ctx, x, y - 48 * z, "Milkopur Home", "#FFF9EE");
      break;
    }

    case "silo": {
      drawSpriteAnchored(ctx, "silo", x, baseY + 6 * z, tw * 0.96);
      drawSign(ctx, x, y - 54 * z, "Silo", "#FFF9EE", "#C93B2B");
      break;
    }

    case "barn": {
      drawSpriteAnchored(ctx, "barn", x, baseY + 6 * z, tw * 1.12);
      drawSign(ctx, x, y - 52 * z, "Barn", "#FFF9EE", "#C93B2B");
      break;
    }

    case "feed_depot": {
      const spriteKey: SpriteKey = b.level >= 2 ? "feed_depot_lv2" : "feed_depot";
      drawSpriteAnchored(
        ctx,
        spriteKey,
        x,
        baseY + 6 * z,
        b.level >= 2 ? tw * 1.32 : tw * 1.15
      );
      // Display real Kapila Milkomore bags stacked right outside the shop
      drawSpriteAnchored(ctx, "bag_milkomore_10000", x - 26 * z, baseY + 8 * z, 15 * z);
      drawSpriteAnchored(ctx, "bag_milkomore_8000", x - 14 * z, baseY + 12 * z, 15 * z);
      drawSpriteAnchored(ctx, "bag_milkomore_6000", x + 16 * z, baseY + 12 * z, 15 * z);
      drawSpriteAnchored(ctx, "bag_buffalo_special", x + 28 * z, baseY + 7 * z, 15 * z);

      const shopTitle =
        b.level >= 3
          ? "KAPILA MILKOMORE ★ Lv.3"
          : b.level === 2
            ? "KAPILA MILKOMORE · Lv.2"
            : "KAPILA MILKOMORE";
      const shopSub = "पशु आहार · दूध बहेगा, मुनाफ़ा बढ़ेगा";

      // Measure text width so banner never clips at default (0.68x) or zoomed views
      const titlePx = Math.max(11, Math.round(13 * z));
      const subPx = Math.max(8, Math.round(9.5 * z));
      ctx.save();
      ctx.font = `900 ${titlePx}px "Plus Jakarta Sans", system-ui, sans-serif`;
      const titleW = ctx.measureText(shopTitle).width;
      ctx.font = `700 ${subPx}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      const subW = ctx.measureText(shopSub).width;

      const bannerH = Math.max(36 * z, 32);
      const badgeSize = Math.round(bannerH * 0.68);
      const bannerW = Math.max(138 * z, 126, Math.ceil(Math.max(titleW, subW) + badgeSize + 18));
      const bannerCx = x + 6 * z;
      const bx = bannerCx - bannerW / 2;
      const by = y - 68 * z - bannerH / 2;

      // Support posts mounted onto the shop roof
      ctx.strokeStyle = "#4A2C14";
      ctx.lineWidth = Math.max(2.5, 4 * z);
      ctx.beginPath();
      ctx.moveTo(bannerCx - bannerW * 0.28, by + bannerH - 2);
      ctx.lineTo(bannerCx - bannerW * 0.28, by + bannerH + Math.max(16 * z, 12));
      ctx.moveTo(bannerCx + bannerW * 0.28, by + bannerH - 2);
      ctx.lineTo(bannerCx + bannerW * 0.28, by + bannerH + Math.max(16 * z, 12));
      ctx.stroke();

      // Drop shadow
      ctx.fillStyle = "rgba(15, 23, 42, 0.35)";
      ctx.beginPath();
      ctx.roundRect(bx + 2, by + 3, bannerW, bannerH, 8);
      ctx.fill();

      // Royal-blue billboard background
      const grad = ctx.createLinearGradient(bx, by, bx, by + bannerH);
      grad.addColorStop(0, "#1E5EC8");
      grad.addColorStop(1, "#0F357A");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(bx, by, bannerW, bannerH, 8);
      ctx.fill();

      // Crimson accent strip along bottom of banner
      const stripH = Math.max(4, Math.round(bannerH * 0.14));
      ctx.fillStyle = "#C93B2B";
      ctx.beginPath();
      ctx.roundRect(bx + 2, by + bannerH - stripH - 1, bannerW - 4, stripH, [0, 0, 6, 6]);
      ctx.fill();

      // Golden border
      ctx.strokeStyle = "#FFD166";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(bx, by, bannerW, bannerH, 8);
      ctx.stroke();

      // Three warm shop lights along the top edge
      for (const lx of [bx + bannerW * 0.2, bx + bannerW * 0.5, bx + bannerW * 0.8]) {
        ctx.fillStyle = "#4A2C14";
        ctx.fillRect(lx - 2, by - 4, 4, 4);
        ctx.fillStyle = "#FFE58F";
        ctx.beginPath();
        ctx.arc(lx, by - 4, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Circular golden badge with official Kapila logo on the left
      const logoCx = bx + 9 + badgeSize / 2;
      const logoCy = by + (bannerH - stripH) / 2;
      ctx.fillStyle = "#FFF7DC";
      ctx.beginPath();
      ctx.arc(logoCx, logoCy, badgeSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFD166";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const logo = spriteAtlas.get("kapila_logo");
      if (logo && logo.complete && logo.naturalWidth > 0) {
        const inner = badgeSize * 0.82;
        ctx.save();
        ctx.beginPath();
        ctx.arc(logoCx, logoCy, (badgeSize / 2) - 1.5, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(logo, logoCx - inner / 2, logoCy - inner / 2, inner, inner);
        ctx.restore();
      }

      // Brand title & Hindi tagline
      const textCx = logoCx + badgeSize / 2 + (bx + bannerW - (logoCx + badgeSize / 2)) / 2;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${titlePx}px "Plus Jakarta Sans", system-ui, sans-serif`;
      ctx.fillStyle = "#FFD166";
      ctx.fillText(shopTitle, textCx, by + (bannerH - stripH) * 0.36);

      ctx.font = `700 ${subPx}px "Noto Sans Devanagari", "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = "#FFF8E7";
      ctx.fillText(shopSub, textCx, by + (bannerH - stripH) * 0.72);
      ctx.restore();
      break;
    }

    case "order_board": {
      drawSpriteAnchored(ctx, "order_board", x, baseY + 4 * z, tw * 0.88);
      const readyOrders = state.orders.filter(
        (o) =>
          o.refreshCooldownSec <= 0 &&
          state.milkLiters >= o.reqMilkLiters &&
          (!o.reqCrop ||
            o.reqCrop === "chara" ||
            state.crops[o.reqCrop] >= o.reqCropQty) &&
          (!o.reqProduct || state.dairyGoods[o.reqProduct] >= o.reqProductQty)
      ).length;
      if (readyOrders > 0) {
        drawBadgePill(
          ctx,
          x,
          y - 44 * z,
          `📋 Ready ×${readyOrders}`,
          "#9CF26D",
          "#1E4D14",
          Math.sin(opts.timeSec * 4.5) * 2.5
        );
      } else {
        drawSign(ctx, x, y - 40 * z, "Orders", "#FFF9EE");
      }
      break;
    }

    case "roadside_shop": {
      drawSpriteAnchored(ctx, "roadside_shop", x, baseY + 6 * z, tw * 1.16);
      const soldCount = state.roadsideCrates.filter((c) => c.status === "sold").length;
      if (soldCount > 0) {
        drawBadgePill(
          ctx,
          x,
          y - 52 * z,
          `🪙 Sold ×${soldCount}`,
          "#FFD166",
          "#4E2F1E",
          Math.sin(opts.timeSec * 5) * 2.8
        );
      } else {
        drawSign(ctx, x, y - 48 * z, "Market Stall", "#FFF9EE", "#D96B43");
      }
      break;
    }

    case "dairy_center": {
      drawSpriteAnchored(ctx, "dairy_center", x, baseY + 6 * z, tw * 1.16);
      drawSign(ctx, x, y - 50 * z, "Milkopur Dairy", "#FFF9EE", "#4E2F1E");
      if (state.milkVan.phase === "arrived_reward") {
        drawBadgePill(
          ctx,
          x,
          y - 68 * z,
          `🪙 Collect ₹${state.milkVan.pendingRewardCoins}!`,
          "#FFD166",
          "#3E2416",
          Math.sin(opts.timeSec * 5.2) * 3
        );
      } else if (state.milkLiters >= 5) {
        drawBadgePill(
          ctx,
          x,
          y - 68 * z,
          `🚚 Sell ${state.milkLiters}L`,
          "#F2C14E",
          "#4E2F1E",
          Math.sin(opts.timeSec * 4) * 2.5
        );
      }
      break;
    }

    case "dairy_kitchen": {
      drawSpriteAnchored(ctx, "dairy_kitchen", x, baseY + 6 * z, tw * 1.14);
      // Chimney smoke puffs when crafting
      if (state.craftQueue.length > 0) {
        for (let i = 0; i < 3; i++) {
          const phase = (opts.timeSec * 0.9 + i * 0.33) % 1;
          ctx.fillStyle = `rgba(255, 250, 240, ${(1 - phase) * 0.65})`;
          ctx.beginPath();
          ctx.arc(
            x + 14 * z + Math.sin(phase * 5) * 4 * z,
            y - (46 + phase * 26) * z,
            (4 + phase * 6) * z,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      if (state.readyCrafts.length > 0) {
        const first = DAIRY_RECIPES[state.readyCrafts[0]];
        drawBadgePill(
          ctx,
          x,
          y - 54 * z,
          `${first.emoji} Collect ×${state.readyCrafts.length}`,
          "#FFD166",
          "#4E2F1E",
          Math.sin(opts.timeSec * 4.8) * 3
        );
      } else if (state.craftQueue.length > 0) {
        const job = state.craftQueue[0];
        const r = DAIRY_RECIPES[job.productId];
        drawBadgePill(
          ctx,
          x,
          y - 52 * z,
          `${r.emoji} ${Math.round(job.progress * 100)}%`,
          "#FFF9EE",
          "#4E2F1E",
          0
        );
      } else {
        drawSign(ctx, x, y - 48 * z, "Dairy Creamery", "#FFF9EE", "#D96B43");
      }
      break;
    }

    case "shed": {
      const spriteKey = b.level >= 2 ? "shed_lv2" : "shed_lv1";
      drawSpriteAnchored(ctx, spriteKey, x, baseY + 4 * z, tw * 1.18);

      const animals = state.animals.filter((a) => a.shedId === b.id);
      const offsets = [
        { ox: -16, oy: 24 },
        { ox: 16, oy: 28 },
        { ox: -4, oy: 36 },
        { ox: 20, oy: 16 },
      ];
      animals.forEach((ani, idx) => {
        const pos = offsets[idx % offsets.length];
        drawAnimalSprite(ctx, x + pos.ox * z, y + pos.oy * z, ani, z, opts.timeSec);
      });

      const readyCount = animals.filter((a) => a.milkReady).length;
      const hungryCount = animals.filter((a) => !a.activeFeed && !a.milkReady).length;
      const bob = Math.sin(opts.timeSec * 4.5 + b.row) * 2.5;
      if (readyCount > 0) {
        drawBadgePill(ctx, x, y - 52 * z, `🥛 Milk ×${readyCount}`, "#FFF9EE", "#1D56B8", bob);
      } else if (hungryCount > 0) {
        drawBadgePill(ctx, x, y - 52 * z, `🌾 Feed ×${hungryCount}`, "#FFD166", "#4E2F1E", bob);
      } else if (animals.length > 0) {
        const avgPct = Math.round(
          (animals.reduce((acc, a) => acc + a.milkProgress, 0) / animals.length) * 100
        );
        drawBadgePill(ctx, x, y - 50 * z, `⏳ ${avgPct}%`, "#E8F5E1", "#2D6A23", 0);
      }
      break;
    }

    case "calf_nursery": {
      drawSpriteAnchored(ctx, "calf_nursery", x, baseY + 6 * z, tw * 1.16);

      const calves = state.calves.filter((c) => c.nurseryId === b.id);
      const jobs = state.breedingJobs.filter((j) => j.nurseryId === b.id);
      calves.forEach((calf, idx) => {
        const cx = x + (idx === 0 ? -12 : 12) * z;
        const hop = Math.abs(Math.sin(opts.timeSec * 4 + idx)) * 3 * z;
        const cy = y + 28 * z - hop;
        const scale = 0.72 + calf.stage * 0.14;
        drawGroundShadow(ctx, cx, y + 30 * z, 10 * z, 5 * z, 0.2);
        drawSpriteAnchored(ctx, "calf_spotted", cx, cy, 32 * z * scale);
      });

      const matureCount = calves.filter((c) => c.stage >= 2).length;
      const bob = Math.sin(opts.timeSec * 4) * 2.5;
      if (matureCount > 0) {
        drawBadgePill(ctx, x, y - 48 * z, `⭐ Ready ×${matureCount}`, "#FFD166", "#4E2F1E", bob);
      } else if (calves.length > 0) {
        drawBadgePill(ctx, x, y - 48 * z, `🐮 Calf ×${calves.length}`, "#FFE4E4", "#A42424", bob);
      } else if (jobs.length > 0) {
        drawBadgePill(
          ctx,
          x,
          y - 48 * z,
          `💕 Breeding ${Math.round(jobs[0].progress * 100)}%`,
          "#FFD6E4",
          "#7D1B44",
          0
        );
      } else {
        drawSign(ctx, x, y - 44 * z, "Calf Nursery", "#FFF9EE", "#C93B2B");
      }
      break;
    }

    case "dairy_stall": {
      drawSpriteAnchored(ctx, "dairy_center", x, baseY + 4 * z, tw * 0.92);
      drawSign(ctx, x, y - 42 * z, "+15% Milk Rate", "#FFF9EE", "#1D56B8");
      break;
    }

    case "neem_tree": {
      const sway = Math.sin(opts.timeSec * 2 + b.row) * 2 * z;
      drawSpriteAnchored(ctx, "neem_tree", x + sway * 0.4, baseY + 6 * z, tw * 1.05);
      break;
    }
  }
}

function drawFarmer(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  t: number
) {
  const { x, y } = gridToScreen(state.farmer.row, state.farmer.col, camera, w, h);
  const z = camera.zoom;
  const walkBob =
    Math.abs(Math.sin(t * 7)) * (state.farmer.actionTimer > 0 ? 3.5 * z : 1.0 * z);
  const fx = x;
  const fy = y + TILE_H * z * 0.72 - walkBob;

  drawGroundShadow(ctx, fx, y + TILE_H * z * 0.72, 11 * z, 5 * z, 0.25);
  drawSpriteAnchored(ctx, "farmer", fx, fy, 30 * z);
}

function drawHelper(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  t: number
) {
  const hp = state.helper;
  if (!hp.hired) return;
  const { x, y } = gridToScreen(hp.row, hp.col, camera, w, h);
  const z = camera.zoom;
  const isMoving = Math.hypot(hp.targetRow - hp.row, hp.targetCol - hp.col) > 0.15;
  const walkBob =
    Math.abs(Math.sin(t * 7.5 + 1.1)) * (isMoving ? 3.5 * z : 1.0 * z);
  const hx = x;
  const hy = y + TILE_H * z * 0.72 - walkBob;

  drawGroundShadow(ctx, hx, y + TILE_H * z * 0.72, 11 * z, 5 * z, 0.25);
  drawSpriteAnchored(ctx, "helper", hx, hy, 31 * z);

  const label = hp.level >= 2 ? `👷⚡ ${hp.statusText}` : `👷 ${hp.statusText}`;
  drawSign(ctx, hx, hy - 34 * z, label, "#E6F2FF", "#1D56B8");
}

function drawVisitor(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  t: number
) {
  const v = state.visitor;
  if (!v) return;
  const { x, y } = gridToScreen(v.row, v.col, camera, w, h);
  const z = camera.zoom;
  const spriteKey = getVisitorSpriteKey(v.name, v.avatarEmoji);
  const footY = y + TILE_H * z * 0.72;
  const bob =
    v.phase === "waiting"
      ? Math.sin(t * 3) * 1.0 * z
      : Math.abs(Math.sin(t * 7.5)) * 3.5 * z;
  const walkLean = v.phase === "waiting" ? 1 : 1 + Math.sin(t * 7.5) * 0.04;

  drawGroundShadow(ctx, x, footY, 11 * z, 5 * z, 0.25);
  const targetW = (spriteKey === "visitor_chotu" ? 27 : 31) * z;
  const drew = drawSpriteAnchored(
    ctx,
    spriteKey,
    x,
    footY - bob,
    targetW,
    1 / walkLean,
    walkLean
  );

  if (!drew) {
    ctx.save();
    ctx.font = `${Math.round(28 * z)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(v.avatarEmoji, x, footY - bob);
    ctx.restore();
  }

  if (v.phase === "waiting") {
    const reqEmoji =
      v.reqKind === "milk"
        ? "🥛"
        : v.reqKind === "crop"
          ? CROPS[v.reqId as CropId]?.emoji ?? "🌿"
          : DAIRY_RECIPES[v.reqId as keyof typeof DAIRY_RECIPES]?.emoji ?? "🥣";
    drawBadgePill(
      ctx,
      x,
      y - 38 * z,
      `${reqEmoji}×${v.reqQty} → ₹${v.offerCoins}`,
      "#FFF9EE",
      "#3E2416",
      Math.sin(t * 4) * 2
    );
  }
}

function drawBrandAmbassador(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  t: number,
  customImg: HTMLImageElement | null
) {
  const depot = state.buildings.find((b) => b.type === "feed_depot");
  const ar = (depot ? depot.row : 10) + 2.15;
  const ac = (depot ? depot.col : 18) - 0.55;
  const { x, y } = gridToScreen(ar, ac, camera, w, h);
  const z = camera.zoom;

  const footY = y + TILE_H * z * 0.72;
  const breath = Math.sin(t * 2.8);
  const bob = Math.abs(breath) * 2.6 * z;
  const scaleX = 1 - breath * 0.015;
  const scaleY = 1 + breath * 0.025;

  // Royal-blue & gold Kapila Brand Ambassador stage pedestal
  drawGroundShadow(ctx, x, footY + 2 * z, 18 * z, 9 * z, 0.28);
  ctx.save();
  ctx.fillStyle = "#1D56B8";
  ctx.strokeStyle = "#FFD166";
  ctx.lineWidth = 2 * z;
  ctx.beginPath();
  ctx.ellipse(x, footY, 17 * z, 8 * z, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  const poseIdx = Math.floor(t / 2.2) % 4;
  const poseKey = `sanjay_pose_${poseIdx}` as SpriteKey;
  const img =
    customImg && customImg.complete && customImg.naturalWidth > 0
      ? customImg
      : spriteAtlas.get(poseKey) ?? spriteAtlas.get("sanjay_dutt");
  let topY = footY - 62 * z;
  if (img) {
    const aspect = img.height / Math.max(1, img.width);
    const baseDrawH = 66 * z * scaleY;
    const drawW = (baseDrawH / Math.max(1, aspect)) * scaleX;
    const drawH = baseDrawH;
    ctx.drawImage(img, x - drawW / 2, footY - 2 * z - bob - drawH, drawW, drawH);
    topY = footY - 2 * z - bob - drawH;
  }

  // Orbiting subtle golden Kapila star sparkles
  for (let i = 0; i < 3; i++) {
    const ang = t * 1.9 + i * ((Math.PI * 2) / 3);
    const sx = x + Math.cos(ang) * 20 * z;
    const sy = topY + 14 * z + Math.sin(ang * 1.5) * 4 * z;
    ctx.fillStyle = i % 2 === 0 ? "#FFD166" : "#FFF9EE";
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2 * z, 0, Math.PI * 2);
    ctx.fill();
  }

  drawSign(ctx, x, footY + 15 * z, "⭐ Sanjay Dutt · Kapila", "#1D56B8", "#FFD166");
  if (state.ambassadorGiftCooldownSec <= 0) {
    drawBadgePill(
      ctx,
      x,
      topY - 16 * z,
      "🎁 Tap Sanjay: Free Bag!",
      "#FFD166",
      "#3E2416",
      Math.sin(t * 5) * 2.5
    );
  } else {
    const q = SANJAY_QUOTES[Math.floor(t / 4.5) % SANJAY_QUOTES.length];
    const line = state.lang === "hi" ? q.hi : q.en;
    drawSign(ctx, x, topY - 15 * z, line, "#FFF9EE", "#1D56B8");
  }
}

function drawHighway(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  w: number,
  h: number
) {
  const z = camera.zoom;
  const rTop = GRID_SIZE;
  const rBot = GRID_SIZE + 1.95;
  const cLeft = -2.5;
  const cRight = GRID_SIZE + 2.5;

  const pTL = gridToScreen(rTop, cLeft, camera, w, h);
  const pTR = gridToScreen(rTop, cRight, camera, w, h);
  const pBR = gridToScreen(rBot, cRight, camera, w, h);
  const pBL = gridToScreen(rBot, cLeft, camera, w, h);

  // Subtle shoulder verge
  const vTL = gridToScreen(rTop - 0.14, cLeft, camera, w, h);
  const vTR = gridToScreen(rTop - 0.14, cRight, camera, w, h);
  const vBR = gridToScreen(rBot + 0.16, cRight, camera, w, h);
  const vBL = gridToScreen(rBot + 0.16, cLeft, camera, w, h);

  ctx.save();
  ctx.fillStyle = "#8C7858";
  ctx.beginPath();
  ctx.moveTo(vTL.x, vTL.y);
  ctx.lineTo(vTR.x, vTR.y);
  ctx.lineTo(vBR.x, vBR.y);
  ctx.lineTo(vBL.x, vBL.y);
  ctx.closePath();
  ctx.fill();

  // Main smooth 2-lane dark asphalt highway
  ctx.fillStyle = "#3A3E46";
  ctx.strokeStyle = "#24272D";
  ctx.lineWidth = 2 * z;
  ctx.beginPath();
  ctx.moveTo(pTL.x, pTL.y);
  ctx.lineTo(pTR.x, pTR.y);
  ctx.lineTo(pBR.x, pBR.y);
  ctx.lineTo(pBL.x, pBL.y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Alternating Indian highway kerb blocks along the northern edge
  const kerbSteps = 28;
  for (let i = 0; i < kerbSteps; i++) {
    const c1 = cLeft + ((cRight - cLeft) * i) / kerbSteps;
    const c2 = cLeft + ((cRight - cLeft) * (i + 1)) / kerbSteps;
    const k1 = gridToScreen(rTop, c1, camera, w, h);
    const k2 = gridToScreen(rTop, c2, camera, w, h);
    ctx.strokeStyle = i % 2 === 0 ? "#FFF9EE" : "#22252A";
    ctx.lineWidth = 4 * z;
    ctx.beginPath();
    ctx.moveTo(k1.x, k1.y);
    ctx.lineTo(k2.x, k2.y);
    ctx.stroke();
  }

  // Yellow shoulder lines
  ctx.strokeStyle = "#F2C14E";
  ctx.lineWidth = 2 * z;
  for (const rOffset of [0.18, 1.77]) {
    const l1 = gridToScreen(rTop + rOffset, cLeft, camera, w, h);
    const l2 = gridToScreen(rTop + rOffset, cRight, camera, w, h);
    ctx.beginPath();
    ctx.moveTo(l1.x, l1.y);
    ctx.lineTo(l2.x, l2.y);
    ctx.stroke();
  }

  // White dashed center highway lane divider
  ctx.strokeStyle = "#FFF9EE";
  ctx.lineWidth = 2.6 * z;
  for (let c = cLeft + 0.4; c < cRight - 0.6; c += 1.15) {
    const d1 = gridToScreen(rTop + 0.96, c, camera, w, h);
    const d2 = gridToScreen(rTop + 0.96, c + 0.58, camera, w, h);
    ctx.beginPath();
    ctx.moveTo(d1.x, d1.y);
    ctx.lineTo(d2.x, d2.y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHighwayProps(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  w: number,
  h: number
) {
  const z = camera.zoom;
  const rTop = GRID_SIZE;
  ctx.save();

  // Indian Yellow-and-White Highway Milestone Marker on roadside verge near Dairy Gate
  const ms = gridToScreen(rTop - 0.18, 14.8, camera, w, h);
  ctx.fillStyle = "#FFF9EE";
  ctx.strokeStyle = "#3E2416";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(ms.x - 22 * z, ms.y - 16 * z, 44 * z, 24 * z, [8 * z, 8 * z, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD166";
  ctx.fillRect(ms.x - 21 * z, ms.y - 15 * z, 42 * z, 9 * z);
  ctx.fillStyle = "#3E2416";
  ctx.font = `800 ${Math.max(7, Math.round(7.5 * z))}px sans-serif`;
  ctx.textAlign = "center";
  ctx.fillText("MILKOPUR", ms.x, ms.y + 4 * z);

  // Kapila Milkomore Village Welcome Arch straddling the highway entrance (col ~ 11.8)
  const archL = gridToScreen(rTop - 0.02, 10.7, camera, w, h);
  const archR = gridToScreen(rTop - 0.02, 12.9, camera, w, h);
  const midX = (archL.x + archR.x) / 2;
  const midY = (archL.y + archR.y) / 2;
  const archTopY = midY - 56 * z;

  ctx.strokeStyle = "#7D4427";
  ctx.lineWidth = 6 * z;
  ctx.beginPath();
  ctx.moveTo(archL.x, archL.y);
  ctx.lineTo(archL.x, archL.y - 54 * z);
  ctx.moveTo(archR.x, archR.y);
  ctx.lineTo(archR.x, archR.y - 54 * z);
  ctx.stroke();

  const archText = "MILKOPUR · KAPILA MILKOMORE";
  ctx.font = `900 ${Math.max(8, Math.round(9.5 * z))}px 'Trebuchet MS', sans-serif`;
  const archBoardW = Math.max(150 * z, ctx.measureText(archText).width + 24);
  ctx.fillStyle = "#1D56B8";
  ctx.strokeStyle = "#FFD166";
  ctx.lineWidth = 2.4 * z;
  ctx.beginPath();
  ctx.roundRect(midX - archBoardW / 2, archTopY - 14 * z, archBoardW, 24 * z, 8 * z);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFD166";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(archText, midX, archTopY - 2 * z);
  ctx.restore();
}

function drawHoarding(
  ctx: CanvasRenderingContext2D,
  camera: CameraState,
  w: number,
  h: number,
  opts: RenderOptions
) {
  const { x, y } = gridToScreen(HOARDING_POS.row, HOARDING_POS.col, camera, w, h);
  const z = camera.zoom;
  const boardW = 172 * z;
  const boardH = 98 * z;
  const frameX = x - boardW / 2;
  const frameY = y - 122 * z;

  ctx.save();
  // Ground concrete base pads & steel I-beam support pillars
  drawGroundShadow(ctx, x - 34 * z, y + 6 * z, 14 * z, 7 * z, 0.3);
  drawGroundShadow(ctx, x + 34 * z, y + 6 * z, 14 * z, 7 * z, 0.3);

  ctx.fillStyle = "#6C727A";
  ctx.strokeStyle = "#2C3036";
  ctx.lineWidth = 1.6;
  ctx.fillRect(x - 42 * z, y - 2 * z, 16 * z, 10 * z);
  ctx.fillRect(x + 26 * z, y - 2 * z, 16 * z, 10 * z);

  ctx.fillStyle = "#4B525C";
  ctx.fillRect(x - 37 * z, frameY + boardH - 2 * z, 7 * z, y - (frameY + boardH));
  ctx.fillRect(x + 30 * z, frameY + boardH - 2 * z, 7 * z, y - (frameY + boardH));

  // Soft warm spotlight cones from top lamps
  for (const lx of [frameX + boardW * 0.22, frameX + boardW * 0.5, frameX + boardW * 0.78]) {
    ctx.fillStyle = "#2C3036";
    ctx.fillRect(lx - 2 * z, frameY - 12 * z, 4 * z, 12 * z);
    ctx.fillStyle = "#FFD166";
    ctx.beginPath();
    ctx.arc(lx, frameY - 12 * z, 3.5 * z, 0, Math.PI * 2);
    ctx.fill();
  }

  // Outer hoarding metallic frame
  ctx.fillStyle = "#232832";
  ctx.strokeStyle = "#FFD166";
  ctx.lineWidth = 3 * z;
  ctx.beginPath();
  ctx.roundRect(frameX - 4 * z, frameY - 4 * z, boardW + 8 * z, boardH + 8 * z, 8 * z);
  ctx.fill();
  ctx.stroke();

  // Header brand strip
  const headerH = 18 * z;
  ctx.fillStyle = "#1D56B8";
  ctx.fillRect(frameX, frameY, boardW, headerH);
  ctx.fillStyle = "#FFD166";
  ctx.font = `900 ${Math.max(7, Math.round(8.5 * z))}px 'Trebuchet MS', sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("KAPILA MILKOMORE · दूध बहेगा, मुनाफ़ा बढ़ेगा", x, frameY + headerH / 2);

  // Inner clipped creative screen
  const ix = frameX + 2 * z;
  const iy = frameY + headerH + 2 * z;
  const iw = boardW - 4 * z;
  const ih = boardH - headerH - 4 * z;

  ctx.beginPath();
  ctx.rect(ix, iy, iw, ih);
  ctx.clip();

  ctx.fillStyle = "#0F357A";
  ctx.fillRect(ix, iy, iw, ih);

  let drewLiveVideo = false;
  if (
    opts.hoardingMedia.mode === "video" &&
    opts.hoardingVideoEl &&
    opts.hoardingVideoEl.readyState >= 2
  ) {
    try {
      ctx.drawImage(opts.hoardingVideoEl, ix, iy, iw, ih);
      drewLiveVideo = true;
    } catch {
      drewLiveVideo = false;
    }
  }

  if (drewLiveVideo) {
    // Live AD badge in corner
    ctx.fillStyle = "rgba(201, 59, 43, 0.9)";
    ctx.fillRect(ix + 5 * z, iy + 5 * z, 52 * z, 13 * z);
    ctx.fillStyle = "#FFF9EE";
    ctx.font = `900 ${Math.max(6, Math.round(7.5 * z))}px sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("▶ LIVE AD", ix + 31 * z, iy + 11.5 * z);
  } else if (
    opts.hoardingCustomImg &&
    opts.hoardingCustomImg.complete &&
    opts.hoardingCustomImg.naturalWidth > 0
  ) {
    ctx.drawImage(opts.hoardingCustomImg, ix, iy, iw, ih);
  } else {
    // Cycle between Real Sanjay Dutt banner, Kapila Share banner & Real Kapila Bags showcase
    const slideIdx =
      opts.hoardingMedia.mode === "static" && opts.hoardingMedia.customKind === null
        ? (opts.hoardingMedia.staticPresetIndex + Math.floor(opts.timeSec / 7)) % 3
        : Math.floor(opts.timeSec / 5.5) % 3;

    if (slideIdx === 0) {
      const sb = spriteAtlas.get("sanjay_banner");
      if (sb) {
        ctx.drawImage(sb, ix, iy, iw, ih);
      }
    } else if (slideIdx === 1) {
      const kb = spriteAtlas.get("kapila_banner");
      if (kb) {
        ctx.drawImage(kb, ix, iy, iw, ih);
      }
    } else {
      const grad = ctx.createLinearGradient(ix, iy, ix + iw, iy + ih);
      grad.addColorStop(0, "#123C8C");
      grad.addColorStop(1, "#0B2457");
      ctx.fillStyle = grad;
      ctx.fillRect(ix, iy, iw, ih);

      const bags: SpriteKey[] = [
        "bag_milkomore_10000",
        "bag_milkomore_8000",
        "bag_buffalo_special",
        "bag_sheetal",
      ];
      bags.forEach((bk, idx) => {
        const bImg = spriteAtlas.get(bk);
        if (bImg) {
          const bw2 = 34 * z;
          const bh2 = (bImg.height / Math.max(1, bImg.width)) * bw2;
          ctx.drawImage(
            bImg,
            ix + 10 * z + idx * 38 * z,
            iy + ih - bh2 - 14 * z,
            bw2,
            bh2
          );
        }
      });

      ctx.fillStyle = "#FFD166";
      ctx.font = `900 ${Math.max(6, Math.round(7.5 * z))}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("MILKOMORE 10000 · 8000 · BUFFALO+ · SHEETAL", ix + iw / 2, iy + ih - 7 * z);
    }
  }

  ctx.restore();

  drawBadgePill(
    ctx,
    x,
    frameY - 22 * z,
    "📺 Tap Ad Board (Video / Static)",
    "#FFD166",
    "#3E2416",
    Math.sin(opts.timeSec * 3.4) * 2
  );
}

function drawMilkVan(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  camera: CameraState,
  w: number,
  h: number,
  t: number
) {
  const vanRow = GRID_SIZE + 0.45;
  const vanCol =
    state.milkVan.phase === "departing"
      ? 18.2 + state.milkVan.progress * 14
      : 18.2;
  const { x, y } = gridToScreen(vanRow, vanCol, camera, w, h);
  const z = camera.zoom;
  const vy = y + 8 * z;

  if (state.milkVan.phase === "departing") {
    for (let i = 0; i < 3; i++) {
      const p = (t * 4 + i * 0.35) % 1;
      ctx.fillStyle = `rgba(240, 240, 240, ${(1 - p) * 0.6})`;
      ctx.beginPath();
      ctx.arc(x - 28 * z - p * 16 * z, vy - (22 + p * 12) * z, (3 + p * 4) * z, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.save();
  ctx.translate(x - 4 * z, vy - 10 * z);
  ctx.rotate(Math.atan2(TILE_H, TILE_W));
  ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 34 * z, 11 * z, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(-1, 1);
  drawSpriteAnchored(ctx, "milk_van", 0, vy, 76 * z);
  ctx.restore();

  drawSign(ctx, x, vy - 56 * z, "KAPILA MILKOMORE VAN", "#1D56B8", "#FFD166");

  if (state.milkVan.phase === "arrived_reward") {
    drawBadgePill(
      ctx,
      x,
      vy - 78 * z,
      `🪙 Tap Van +₹${state.milkVan.pendingRewardCoins}`,
      "#FFD166",
      "#3E2416",
      Math.sin(t * 5) * 3
    );
  }
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  state: GameState,
  camera: CameraState,
  opts: RenderOptions
): void {
  // Sunlit rolling meadow backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  if (state.weather === "heatwave") {
    bg.addColorStop(0, "#FFE8A6");
    bg.addColorStop(0.35, "#92C852");
    bg.addColorStop(1, "#62A43A");
  } else {
    bg.addColorStop(0, "#B8EAFF");
    bg.addColorStop(0.28, "#8AD867");
    bg.addColorStop(1, "#57A73B");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  const sunGlow = ctx.createRadialGradient(
    width * 0.14,
    height * 0.12,
    20,
    width * 0.14,
    height * 0.12,
    width * 0.55
  );
  sunGlow.addColorStop(0, "rgba(255, 243, 184, 0.35)");
  sunGlow.addColorStop(1, "rgba(255, 243, 184, 0)");
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, width, height);

  const tw = TILE_W * camera.zoom;
  const th = TILE_H * camera.zoom;

  drawPond(ctx, camera, width, height, opts.timeSec);

  // Paved 2-lane Kapila Highway along row GRID_SIZE (row 20)
  drawHighway(ctx, camera, width, height);

  // 20x20 Expandable Farm isometric grass meadow
  const showGrid = Boolean(opts.buildModeType || opts.swipeCrop || opts.moveMode);
  for (let row = 0; row < GRID_SIZE; row++) {
    for (let col = 0; col < GRID_SIZE; col++) {
      const { x, y } = gridToScreen(row, col, camera, width, height);
      const unlocked = isTileUnlocked(state, row, col);
      const checker = (row + col) % 2 === 0;
      const tileColor = unlocked
        ? checker
          ? "#63BF40"
          : "#58B337"
        : checker
          ? "#4B8F32"
          : "#44832C";
      drawDiamond(
        ctx,
        x,
        y,
        tw,
        th,
        tileColor,
        unlocked
          ? showGrid
            ? "rgba(255,255,255,0.34)"
            : "rgba(255,255,255,0.08)"
          : "rgba(255,220,120,0.16)",
        1
      );
      if (unlocked && (row * 7 + col * 13) % 5 === 0) {
        ctx.fillStyle = "rgba(255, 249, 175, 0.7)";
        ctx.beginPath();
        ctx.arc(x - 6 * camera.zoom, y + th * 0.45, 2 * camera.zoom, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Hover ghost preview
  if (opts.hoverTile) {
    const { row, col } = opts.hoverTile;
    if (row >= 0 && col >= 0 && row < GRID_SIZE && col < GRID_SIZE) {
      const { x, y } = gridToScreen(row, col, camera, width, height);
      const locked = !isTileUnlocked(state, row, col);
      const occupied = locked || state.buildings.some((b) => b.row === row && b.col === col);
      if (opts.buildModeType || opts.movingBuildingId) {
        drawDiamond(
          ctx,
          x,
          y,
          tw,
          th,
          occupied ? "rgba(201, 59, 43, 0.45)" : "rgba(78, 168, 50, 0.55)",
          occupied ? "#FF4D4D" : "#FFF9EE",
          2.5
        );
      } else {
        drawDiamond(
          ctx,
          x,
          y,
          tw,
          th,
          locked ? "rgba(255, 209, 102, 0.24)" : "rgba(255, 249, 238, 0.16)",
          locked ? "#FFD166" : "#FFF9EE",
          1.4
        );
      }
    }
  }

  // Decorative forest trees bordering outer 24x24 perimeter
  for (const [tr, tc, seed] of [
    [-1.4, 3.0, 1],
    [-1.4, 10.5, 2],
    [-1.4, 18.5, 3],
    [4.0, -1.4, 4],
    [12.0, -1.4, 5],
    [20.5, -1.4, 6],
    [5.0, 24.8, 7],
    [15.5, 24.8, 8],
  ]) {
    const tp = gridToScreen(tr, tc, camera, width, height);
    drawDecorTree(ctx, tp.x, tp.y + th * 0.5, camera.zoom * 0.92, opts.timeSec, seed);
  }

  // Depth sort buildings + farmer + helper + visitor + Real Sanjay Dutt Ambassador
  const sorted = [...state.buildings].sort((a, b) => a.row + a.col - (b.row + b.col));
  const farmerDepth = state.farmer.row + state.farmer.col;
  const helperDepth = state.helper.hired ? state.helper.row + state.helper.col : 999;
  const visitorDepth = state.visitor ? state.visitor.row + state.visitor.col : 999;
  const depot = state.buildings.find((b) => b.type === "feed_depot");
  const ambDepth = (depot ? depot.row : 10) + 2.15 + ((depot ? depot.col : 18) - 0.55);
  let farmerDrawn = false;
  let helperDrawn = false;
  let visitorDrawn = false;
  let ambDrawn = false;

  for (const b of sorted) {
    const bd = b.row + b.col;
    if (!farmerDrawn && farmerDepth < bd) {
      drawFarmer(ctx, state, camera, width, height, opts.timeSec);
      farmerDrawn = true;
    }
    if (!helperDrawn && state.helper.hired && helperDepth < bd) {
      drawHelper(ctx, state, camera, width, height, opts.timeSec);
      helperDrawn = true;
    }
    if (!visitorDrawn && state.visitor && visitorDepth < bd) {
      drawVisitor(ctx, state, camera, width, height, opts.timeSec);
      visitorDrawn = true;
    }
    if (!ambDrawn && ambDepth < bd) {
      drawBrandAmbassador(
        ctx,
        state,
        camera,
        width,
        height,
        opts.timeSec,
        opts.customAmbassadorImg
      );
      ambDrawn = true;
    }
    drawBuilding(ctx, b, state, camera, width, height, opts);
  }
  if (!farmerDrawn) drawFarmer(ctx, state, camera, width, height, opts.timeSec);
  if (!helperDrawn && state.helper.hired) {
    drawHelper(ctx, state, camera, width, height, opts.timeSec);
  }
  if (!visitorDrawn && state.visitor) {
    drawVisitor(ctx, state, camera, width, height, opts.timeSec);
  }
  if (!ambDrawn) {
    drawBrandAmbassador(
      ctx,
      state,
      camera,
      width,
      height,
      opts.timeSec,
      opts.customAmbassadorImg
    );
  }

  // Locked expansion zone signposts
  for (const zone of EXPANSION_ZONES) {
    if (state.unlockedZones.includes(zone.id)) continue;
    const zPos = gridToScreen(zone.centerRow, zone.centerCol, camera, width, height);
    const label =
      state.lang === "hi"
        ? `🔒 खोलें: ${zone.nameHi} · ₹${zone.cost}`
        : `🔒 Expand ${zone.name} · ₹${zone.cost}`;
    drawBadgePill(
      ctx,
      zPos.x,
      zPos.y,
      label,
      "#FFF4CC",
      "#4E2F1E",
      Math.sin(opts.timeSec * 3 + zone.centerCol) * 2
    );
  }

  drawHighwayProps(ctx, camera, width, height);
  drawHoarding(ctx, camera, width, height, opts);
  drawMilkVan(ctx, state, camera, width, height, opts.timeSec);

  // Ambient butterflies fluttering over meadow
  for (let i = 0; i < 4; i++) {
    const bx = width * (0.25 + 0.18 * i) + Math.sin(opts.timeSec * 0.9 + i * 2) * 38;
    const by = height * (0.35 + 0.1 * (i % 2)) + Math.cos(opts.timeSec * 1.4 + i) * 22;
    const flap = Math.abs(Math.sin(opts.timeSec * 12 + i));
    ctx.fillStyle = i % 2 === 0 ? "#FFD166" : "#FFF9EE";
    ctx.beginPath();
    ctx.ellipse(bx - 3, by, 3.5 * flap + 1, 3, -0.4, 0, Math.PI * 2);
    ctx.ellipse(bx + 3, by, 3.5 * flap + 1, 3, 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Particles
  for (const pt of state.particles) {
    const { x, y } = gridToScreen(pt.row, pt.col, camera, width, height);
    const alpha = Math.max(0, 1 - pt.age / pt.duration);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    const py = y - pt.age * 32 * camera.zoom;
    ctx.font = `${Math.round(15 * camera.zoom)}px sans-serif`;
    ctx.textAlign = "center";
    const glyph =
      pt.kind === "heart"
        ? "❤️"
        : pt.kind === "milk"
          ? "🥛"
          : pt.kind === "coin"
            ? "🪙"
            : pt.kind === "leaf"
              ? "🌿"
              : "✨";
    ctx.fillText(glyph, x, py);
    ctx.restore();
  }

  // Flying Bezier Icons curving smoothly to Top HUD targets
  for (const fly of state.flyingIcons) {
    const start = gridToScreen(fly.fromRow, fly.fromCol, camera, width, height);
    const targetX =
      fly.targetHud === "coins"
        ? width * 0.56
        : fly.targetHud === "milk"
          ? width * 0.68
          : fly.targetHud === "silo"
            ? width * 0.78
            : width * 0.22;
    const targetY = 26;
    const p = Math.min(1, fly.age / fly.duration);
    const ease = 1 - Math.pow(1 - p, 2);
    const ctrlX = (start.x + targetX) / 2 - 40;
    const ctrlY = Math.min(start.y, targetY) - 90;
    const x =
      (1 - ease) * (1 - ease) * start.x +
      2 * (1 - ease) * ease * ctrlX +
      ease * ease * targetX;
    const y =
      (1 - ease) * (1 - ease) * start.y +
      2 * (1 - ease) * ease * ctrlY +
      ease * ease * targetY;

    ctx.save();
    ctx.font = `${Math.round(22 - p * 6)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(fly.emoji, x, y);
    ctx.restore();
  }

  // Floating Popups
  for (const pop of state.popups) {
    const { x, y } = gridToScreen(pop.row, pop.col, camera, width, height);
    const progress = pop.age / pop.duration;
    const alpha = progress < 0.7 ? 1 : Math.max(0, (1 - progress) / 0.3);
    const py = y - 36 * camera.zoom - progress * 36 * camera.zoom;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "800 13px 'Trebuchet MS', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#3E2416";
    ctx.strokeText(pop.text, x, py);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, x, py);
    ctx.restore();
  }

  // Active Drag-Tool Cursor Bubble
  if (opts.dragTool) {
    ctx.save();
    ctx.fillStyle = "rgba(255, 249, 238, 0.94)";
    ctx.strokeStyle = "#4E2F1E";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(opts.dragTool.x, opts.dragTool.y - 22, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const bagImg = opts.dragTool.bagKey ? spriteAtlas.get(opts.dragTool.bagKey) : null;
    if (bagImg) {
      const bw = 28;
      const bh = (bagImg.height / Math.max(1, bagImg.width)) * bw;
      ctx.drawImage(bagImg, opts.dragTool.x - bw / 2, opts.dragTool.y - 22 - bh / 2, bw, bh);
    } else {
      ctx.font = "22px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(opts.dragTool.emoji, opts.dragTool.x, opts.dragTool.y - 22);
    }
    ctx.restore();
  }

  if (state.weather === "heatwave") {
    ctx.fillStyle = "rgba(255, 166, 43, 0.12)";
    ctx.fillRect(0, 0, width, height);
  }
}
