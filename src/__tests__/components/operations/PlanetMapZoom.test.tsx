import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PlanetMapZoom from '@/components/operations/PlanetMapZoom';

const PROPS = {
  src: '/images/operations/map-cerber.jpg',
  alt: 'Карта Планеты',
  width: 3200,
  height: 1800,
};
const transform = () => screen.getByTestId('planet-map-image').getAttribute('style') ?? '';
const scaleOf = () => Number(/scale\(([^)]+)\)/.exec(transform())![1]);

beforeAll(() => {
  // Рамка карты 800×450: компонент меряет её через getBoundingClientRect (jsdom отдаёт нули).
  jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    left: 0, top: 0, right: 800, bottom: 450, width: 800, height: 450, x: 0, y: 0,
    toJSON: () => ({}),
  } as DOMRect);
});

describe('PlanetMapZoom', () => {
  it('старт: масштаб 1 без сдвига, картинка встроена', () => {
    render(<PlanetMapZoom {...PROPS} />);

    expect(transform()).toContain('translate(0px, 0px) scale(1)');
    expect(screen.getByTestId('planet-map-image')).toHaveAttribute('src', PROPS.src);
  });

  it('кнопки: «+» — шаг ×1,25 к центру рамки; «−» возвращает; ниже 1 не уходит', async () => {
    const user = userEvent.setup();
    render(<PlanetMapZoom {...PROPS} />);

    await user.click(screen.getByTestId('map-zoom-in'));
    expect(transform()).toContain('translate(-100px, -56.25px) scale(1.25)');

    await user.click(screen.getByTestId('map-zoom-out'));
    expect(transform()).toContain('translate(0px, 0px) scale(1)');

    await user.click(screen.getByTestId('map-zoom-out'));
    expect(transform()).toContain('translate(0px, 0px) scale(1)');
  });

  it('колесо над рамкой зумит к курсору (нативный не-passive слушатель)', () => {
    render(<PlanetMapZoom {...PROPS} />);

    fireEvent.wheel(screen.getByTestId('planet-map-frame'), { clientX: 200, clientY: 100, deltaY: -100 });

    expect(transform()).toContain('translate(-50px, -25px) scale(1.25)');
  });

  it('сброс возвращает исходный вид', async () => {
    const user = userEvent.setup();
    render(<PlanetMapZoom {...PROPS} />);

    await user.click(screen.getByTestId('map-zoom-in'));
    await user.click(screen.getByTestId('map-zoom-in'));
    await user.click(screen.getByTestId('map-zoom-reset'));

    expect(transform()).toContain('translate(0px, 0px) scale(1)');
  });

  it('трекпад: много мелких событий дают тот же зум, что один щелчок мыши', () => {
    render(<PlanetMapZoom {...PROPS} />);
    const frame = screen.getByTestId('planet-map-frame');

    // жест трекпада: четыре события по −25 px вместо одного по −100 px
    for (let i = 0; i < 4; i += 1) {
      fireEvent.wheel(frame, { clientX: 400, clientY: 225, deltaY: -25 });
    }

    expect(scaleOf()).toBeCloseTo(1.25, 10);
  });

  it('горизонтальная прокрутка (deltaY = 0) не меняет масштаб', async () => {
    const user = userEvent.setup();
    render(<PlanetMapZoom {...PROPS} />);
    await user.click(screen.getByTestId('map-zoom-in'));
    expect(scaleOf()).toBe(1.25);

    fireEvent.wheel(screen.getByTestId('planet-map-frame'), { clientX: 400, clientY: 225, deltaX: 40, deltaY: 0 });

    expect(scaleOf()).toBe(1.25);
  });

  it('deltaMode = 1 (строки, Firefox): строка считается за 16 px', () => {
    render(<PlanetMapZoom {...PROPS} />);

    fireEvent.wheel(screen.getByTestId('planet-map-frame'), { clientX: 400, clientY: 225, deltaY: -3, deltaMode: 1 });

    expect(scaleOf()).toBeCloseTo(Math.pow(1.25, 0.48), 12);
  });
});
