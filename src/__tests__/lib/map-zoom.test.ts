import {
  MAX_SCALE,
  MIN_SCALE,
  clampOffset,
  clampScale,
  pinchScale,
  zoomAround,
} from '@/lib/map-zoom';

const VIEWPORT = { width: 800, height: 450 };

describe('clampScale', () => {
  it('режет до [1, 4]', () => {
    expect(clampScale(0.5)).toBe(MIN_SCALE);
    expect(clampScale(7)).toBe(MAX_SCALE);
    expect(clampScale(2.5)).toBe(2.5);
  });

  it('NaN и бесконечность → минимальный масштаб (не роняют transform)', () => {
    expect(clampScale(Number.NaN)).toBe(1);
    expect(clampScale(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe('clampOffset', () => {
  it('при масштабе 1 сдвиг всегда нулевой', () => {
    expect(clampOffset({ scale: 1, x: -50, y: 30 }, VIEWPORT)).toEqual({ scale: 1, x: 0, y: 0 });
  });

  it('при масштабе 2 сдвиг держится в [-w, 0] × [-h, 0] (картинка вдвое больше рамки)', () => {
    expect(clampOffset({ scale: 2, x: -9999, y: 500 }, VIEWPORT)).toEqual({ scale: 2, x: -800, y: 0 });
    expect(clampOffset({ scale: 2, x: -200, y: -100 }, VIEWPORT)).toEqual({ scale: 2, x: -200, y: -100 });
  });
});

describe('zoomAround', () => {
  it('точка под курсором остаётся под курсором', () => {
    const next = zoomAround({ scale: 1, x: 0, y: 0 }, 2, { x: 200, y: 100 }, VIEWPORT);
    expect(next).toEqual({ scale: 2, x: -200, y: -100 });
    expect((200 - next.x) / next.scale).toBe(200);
    expect((100 - next.y) / next.scale).toBe(100);
  });

  it('зум из увеличенного состояния считается от текущего сдвига', () => {
    const state = { scale: 2, x: -200, y: -100 };
    const next = zoomAround(state, 4, { x: 600, y: 225 }, VIEWPORT);
    expect(next.scale).toBe(4);
    expect((600 - next.x) / next.scale).toBeCloseTo((600 - state.x) / state.scale);
    expect((225 - next.y) / next.scale).toBeCloseTo((225 - state.y) / state.scale);
  });

  it('выход за диапазон обрезается: меньше 1 → 1, больше 4 → 4', () => {
    expect(zoomAround({ scale: 1, x: 0, y: 0 }, 0.2, { x: 0, y: 0 }, VIEWPORT).scale).toBe(1);
    expect(zoomAround({ scale: 3, x: -800, y: -450 }, 10, { x: 400, y: 225 }, VIEWPORT).scale).toBe(4);
  });
});

describe('pinchScale', () => {
  it('пальцы разошлись вдвое — масштаб удвоился', () => {
    expect(pinchScale(1.5, 100, 200)).toBe(3);
  });

  it('обрезается по потолку 4', () => {
    expect(pinchScale(2, 100, 400)).toBe(4);
  });

  it('стартовое расстояние 0 (нет двух пальцев) — масштаб не меняется', () => {
    expect(pinchScale(2, 0, 150)).toBe(2);
  });
});
