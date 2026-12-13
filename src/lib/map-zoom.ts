/**
 * Математика зума карты планеты (/operations/<id>/map) — чистые функции.
 * Модель: картинка вписана в рамку по ширине (масштаб 1) и рисуется как
 * `translate(x, y) scale(s)` от верхнего левого угла. При s > 1 сдвиг держится
 * в пределах, при которых картинка всегда закрывает рамку целиком.
 */

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface ZoomState {
  scale: number;
  x: number;
  y: number;
}

export const MIN_SCALE = 1;
export const MAX_SCALE = 4;

/** Обрезает масштаб до [MIN_SCALE, MAX_SCALE]; NaN/∞ → MIN_SCALE. */
export function clampScale(scale: number): number {
  if (!Number.isFinite(scale)) return MIN_SCALE;
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/** Возвращает допустимый сдвиг при текущем масштабе (рамка всегда закрыта). */
export function clampOffset(state: ZoomState, viewport: Size): ZoomState {
  const scale = clampScale(state.scale);
  const minX = viewport.width * (1 - scale);
  const minY = viewport.height * (1 - scale);
  return {
    scale,
    x: Math.min(0, Math.max(minX, state.x)),
    y: Math.min(0, Math.max(minY, state.y)),
  };
}

/**
 * Зум к точке `focus` (координаты курсора / середины щипка внутри рамки):
 * точка картинки, которая была под `focus`, остаётся под ней.
 */
export function zoomAround(
  state: ZoomState,
  nextScale: number,
  focus: Point,
  viewport: Size,
): ZoomState {
  const scale = clampScale(nextScale);
  const px = (focus.x - state.x) / state.scale;
  const py = (focus.y - state.y) / state.scale;
  return clampOffset({ scale, x: focus.x - px * scale, y: focus.y - py * scale }, viewport);
}

/** Масштаб щипка: стартовый масштаб × (текущее расстояние пальцев / стартовое). */
export function pinchScale(startScale: number, startDistance: number, currentDistance: number): number {
  if (startDistance <= 0) return clampScale(startScale);
  return clampScale(startScale * (currentDistance / startDistance));
}
