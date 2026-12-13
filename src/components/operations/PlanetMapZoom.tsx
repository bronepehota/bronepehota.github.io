'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import {
  type Point,
  type Size,
  type ZoomState,
  clampOffset,
  pinchScale,
  zoomAround,
} from '@/lib/map-zoom';

const STEP = 1.25;

const BUTTON_CLASS =
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center border border-military-steel/50 px-3 font-ibm-mono text-sm text-military-sand transition-colors hover:border-military-amber hover:text-military-amber touch-manipulation';

const HINT = 'Приближайте колесом мыши или щипком, двигайте карту перетаскиванием.';

interface PlanetMapZoomProps {
  src: string;
  alt: string;
  /** Размеры исходника (px) — задают пропорции рамки до загрузки файла. */
  width: number;
  height: number;
}

interface DragGesture {
  kind: 'drag';
  start: Point;
  origin: ZoomState;
}

interface PinchGesture {
  kind: 'pinch';
  startDistance: number;
  origin: ZoomState;
}

type Gesture = DragGesture | PinchGesture;

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Карта планеты с зумом: колесо мыши (к курсору), перетаскивание, щипок на таче,
 * кнопки + / − / «Сброс». Масштаб 1–4; математика — src/lib/map-zoom.ts.
 */
export default function PlanetMapZoom({ src, alt, width, height }: PlanetMapZoomProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const pointers = useRef(new Map<number, Point>());
  const gesture = useRef<Gesture | null>(null);
  const [viewport, setViewport] = useState<Size>({ width: 0, height: 0 });
  const [view, setView] = useState<ZoomState>({ scale: 1, x: 0, y: 0 });
  const [panning, setPanning] = useState(false);

  // Размеры рамки: при монтировании и при изменении окна (сдвиг пересчитывается под новые пределы).
  useEffect(() => {
    const measure = () => {
      const rect = frameRef.current?.getBoundingClientRect();
      if (!rect) return;
      const next = { width: rect.width, height: rect.height };
      setViewport(next);
      setView((v) => clampOffset(v, next));
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // Колесо — нативный не-passive слушатель: React регистрирует onWheel как passive,
  // и preventDefault() там не срабатывает (страница скроллится вместо зума).
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0) return; // горизонтальная прокрутка — не зум
      e.preventDefault();
      const rect = frame.getBoundingClientRect();
      // Мышь шлёт одно событие на «щелчок» (≈100 px), трекпад — десятки мелких:
      // непрерывный множитель, чтобы жест трекпада не прыгал к потолку. Строки
      // (deltaMode = 1, Firefox) считаем за 16 px.
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      setView((v) =>
        zoomAround(
          v,
          v.scale * Math.pow(STEP, -delta / 100),
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          { width: rect.width, height: rect.height },
        ),
      );
    };
    frame.addEventListener('wheel', onWheel, { passive: false });
    return () => frame.removeEventListener('wheel', onWheel);
  }, []);

  const framePoint = (e: ReactPointerEvent<HTMLDivElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const point = framePoint(e);
    pointers.current.set(e.pointerId, point);
    if (pointers.current.size === 1) {
      gesture.current = { kind: 'drag', start: point, origin: view };
      setPanning(true);
    } else if (pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      gesture.current = { kind: 'pinch', startDistance: distance(a, b), origin: view };
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    const point = framePoint(e);
    pointers.current.set(e.pointerId, point);
    const current = gesture.current;
    if (!current) return;
    if (current.kind === 'drag' && pointers.current.size === 1) {
      setView(
        clampOffset(
          {
            ...current.origin,
            x: current.origin.x + point.x - current.start.x,
            y: current.origin.y + point.y - current.start.y,
          },
          viewport,
        ),
      );
    } else if (current.kind === 'pinch' && pointers.current.size === 2) {
      const [a, b] = Array.from(pointers.current.values());
      const midpoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      setView(
        zoomAround(
          current.origin,
          pinchScale(current.origin.scale, current.startDistance, distance(a, b)),
          midpoint,
          viewport,
        ),
      );
    }
  };

  const onPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointers.current.delete(e.pointerId)) return;
    if (pointers.current.size === 0) {
      gesture.current = null;
      setPanning(false);
      return;
    }
    // После щипка остался палец — продолжаем панорамой с текущего вида.
    const [rest] = Array.from(pointers.current.values());
    gesture.current = { kind: 'drag', start: rest, origin: view };
  };

  const zoomStep = (direction: 1 | -1) => {
    setView((v) =>
      zoomAround(
        v,
        direction > 0 ? v.scale * STEP : v.scale / STEP,
        { x: viewport.width / 2, y: viewport.height / 2 },
        viewport,
      ),
    );
  };

  const cursor = view.scale > 1 ? (panning ? 'grabbing' : 'grab') : 'default';

  return (
    <div>
      <div
        ref={frameRef}
        data-testid="planet-map-frame"
        className="relative overflow-hidden border border-military-steel/40 bg-black select-none"
        style={{ aspectRatio: `${width} / ${height}`, touchAction: 'none', cursor }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <GitHubPagesImage
          data-testid="planet-map-image"
          src={src}
          alt={alt}
          draggable={false}
          className="block h-full w-full origin-top-left will-change-transform"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-label="Уменьшить карту"
          data-testid="map-zoom-out"
          onClick={() => zoomStep(-1)}
          className={BUTTON_CLASS}
        >
          −
        </button>
        <button
          type="button"
          aria-label="Увеличить карту"
          data-testid="map-zoom-in"
          onClick={() => zoomStep(1)}
          className={BUTTON_CLASS}
        >
          +
        </button>
        <button
          type="button"
          data-testid="map-zoom-reset"
          onClick={() => setView({ scale: 1, x: 0, y: 0 })}
          className={BUTTON_CLASS}
        >
          Сброс
        </button>
      </div>
      <p className="mt-2 font-oswald text-sm leading-relaxed text-military-taupe">{HINT}</p>
    </div>
  );
}
