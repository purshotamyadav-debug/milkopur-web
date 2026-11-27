export const TILE_W = 92;
export const TILE_H = 46;

export interface CameraState {
  offsetX: number;
  offsetY: number;
  zoom: number;
}

export function gridToScreen(
  row: number,
  col: number,
  camera: CameraState,
  canvasWidth: number,
  canvasHeight: number
): { x: number; y: number } {
  const halfW = (TILE_W * camera.zoom) / 2;
  const halfH = (TILE_H * camera.zoom) / 2;
  const originX = canvasWidth / 2 + camera.offsetX;
  const originY = canvasHeight * 0.14 + camera.offsetY;

  const x = originX + (col - row) * halfW;
  const y = originY + (col + row) * halfH;
  return { x, y };
}

export function screenToGrid(
  sx: number,
  sy: number,
  camera: CameraState,
  canvasWidth: number,
  canvasHeight: number
): { row: number; col: number } {
  const halfW = (TILE_W * camera.zoom) / 2;
  const halfH = (TILE_H * camera.zoom) / 2;
  const originX = canvasWidth / 2 + camera.offsetX;
  const originY = canvasHeight * 0.14 + camera.offsetY;

  const dx = sx - originX;
  const dy = sy - originY;

  const col = Math.floor((dx / halfW + dy / halfH) / 2);
  const row = Math.floor((dy / halfH - dx / halfW) / 2);
  return { row, col };
}
