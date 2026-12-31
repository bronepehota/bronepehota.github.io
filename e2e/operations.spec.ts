import { test, expect } from '@playwright/test';
import { clearStorage } from './helpers/setup';

const CERBER = '/operations/cerber';

test.describe('Игровые Кампании: хаб', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('заголовок; три карточки в ряд: Цербер — ссылка, две планеты — заглушки без ссылок', async ({ page }) => {
    await page.goto('/operations');
    await page.waitForLoadState('networkidle');

    await expect(page.getByTestId('operations-title')).toHaveText('// ИГРОВЫЕ КАМПАНИИ');
    await expect(page.getByRole('heading', { name: 'Игровые Кампании' })).toBeVisible();

    const card = page.getByTestId('operations-hub-card');
    await expect(card).toHaveCount(1);
    await expect(card).toHaveAttribute('href', CERBER);
    await expect(card).toHaveAccessibleName('Битва за планету Цербер');

    const placeholders = page.getByTestId('operations-hub-placeholder');
    await expect(placeholders).toHaveCount(2);
    await expect(placeholders.locator('a')).toHaveCount(0);
  });

  test('карточка Цербера ведёт на страницу кампании', async ({ page }) => {
    await page.goto('/operations');
    await page.waitForLoadState('networkidle');

    await page.getByTestId('operations-hub-card').click();

    await expect(page).toHaveURL(/\/operations\/cerber$/);
    await expect(page.getByTestId('operation-title')).toHaveText('Битва за планету Цербер');
  });
});

test.describe('Игровые Кампании: кампания «Битва за планету Цербер»', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('заголовок, интро, карта Этап.1 по умолчанию и шесть вкладок под ней', async ({ page }) => {
    await page.goto(CERBER);
    await page.waitForLoadState('networkidle');

    await expect(page.getByRole('heading', { level: 1, name: 'Битва за планету Цербер' })).toBeVisible();
    await expect(page.getByTestId('operation-intro')).toContainText(
      'Боевые действия между войсками Империи «Полярис»',
    );
    await expect(page.getByTestId('battle-map-image')).toBeVisible();

    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(6);
    await expect(tabs).toHaveText(['Этап.1', 'Этап.2', 'Этап.3', 'Этап.4', 'Этап.5', 'Финал']);
    await expect(page.getByTestId('stage-tab-1')).toHaveAttribute('aria-selected', 'true');

    // Вкладки — под картой (по ТЗ заказчика).
    const map = (await page.getByTestId('battle-map-image').boundingBox())!;
    const bar = (await page.getByRole('tablist').boundingBox())!;
    expect(bar.y).toBeGreaterThanOrEqual(map.y + map.height - 1);
  });

  test('этап без карты — «машина времени»; возврат к Этап.1 возвращает карту', async ({ page }) => {
    await page.goto(CERBER);
    await page.waitForLoadState('networkidle');

    await page.getByTestId('stage-tab-3').click();
    await expect(page.getByTestId('stage-pending')).toHaveText(
      'Командир, мы еще не изобрели машину времени',
    );
    await expect(page.getByTestId('battle-map-image')).toHaveCount(0);

    await page.getByTestId('stage-tab-1').click();
    await expect(page.getByTestId('battle-map-image')).toBeVisible();
    await expect(page.getByTestId('stage-pending')).toHaveCount(0);
  });

  test('блок «Информация»: три «Изучить» ведут на правила, карту и участников', async ({ page }) => {
    await page.goto(CERBER);
    await page.waitForLoadState('networkidle');

    const routes: Array<[string, string]> = [
      ['rules', `${CERBER}/rules`],
      ['map', `${CERBER}/map`],
      ['players', `${CERBER}/players`],
    ];
    for (const [key, href] of routes) {
      const block = page.getByTestId(`info-block-${key}`);
      await expect(block).toHaveAttribute('href', href);
      await expect(block).toContainText('Изучить');
    }

    await page.getByTestId('info-block-rules').click();

    await expect(page).toHaveURL(/\/operations\/cerber\/rules$/);
    await expect(page.getByRole('heading', { level: 2, name: /Как начать бой/ })).toBeVisible();
    // Ящик для отчётов заказчика — рабочая ссылка mailto (санитайзер её пропускает).
    const mail = page.getByRole('link', { name: 'BP.OPER.CERBER@BK.RU' });
    await expect(mail).toBeVisible();
    await expect(mail).toHaveAttribute('href', 'mailto:BP.OPER.CERBER@BK.RU');

    // Требования к отчёту пронумерованы (1–7) — как в тексте заказчика.
    await expect(page.locator('article ol')).toHaveCSS('list-style-type', 'decimal');
    await expect(page.locator('article ol li')).toHaveCount(7);
  });
});

test.describe('Игровые Кампании: карта планеты', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('карта загружается; зум кнопками и колесом, сброс', async ({ page }) => {
    await page.goto(`${CERBER}/map`);
    await page.waitForLoadState('networkidle');

    const frame = page.getByTestId('planet-map-frame');
    const image = page.getByTestId('planet-map-image');
    await expect(image).toBeVisible();
    await expect
      .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
      .toBeGreaterThan(0);
    await expect(image).toHaveAttribute('style', /translate\(0px, 0px\) scale\(1\)/);

    await page.getByTestId('map-zoom-in').click();
    await expect(image).toHaveAttribute('style', /scale\(1\.25\)/);
    await page.getByTestId('map-zoom-in').click();
    await expect(image).toHaveAttribute('style', /scale\(1\.5625\)/);
    await page.getByTestId('map-zoom-out').click();
    await expect(image).toHaveAttribute('style', /scale\(1\.25\)/);

    await frame.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const box = (await frame.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.wheel(0, -100);
    await expect(image).toHaveAttribute('style', /scale\(1\.5625\)/);

    await page.getByTestId('map-zoom-reset').click();
    await expect(image).toHaveAttribute('style', /translate\(0px, 0px\) scale\(1\)/);
  });

  test('перетаскивание сдвигает карту и не выпускает её за рамку', async ({ page }) => {
    await page.goto(`${CERBER}/map`);
    await page.waitForLoadState('networkidle');

    await page.getByTestId('map-zoom-in').click();
    const frame = page.getByTestId('planet-map-frame');
    await frame.evaluate((el) => el.scrollIntoView({ block: 'start' }));
    const box = (await frame.boundingBox())!;
    const startX = box.x + box.width / 2;
    const startY = box.y + box.height / 2;

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX + 200, startY + 150, { steps: 4 });
    await page.mouse.up();

    // После зума к центру сдвиг отрицательный; тянем вправо-вниз за край → упор в 0.
    await expect(page.getByTestId('planet-map-image')).toHaveAttribute(
      'style',
      /translate\(0px, 0px\) scale\(1\.25\)/,
    );
  });
});

test.describe('Игровые Кампании: участники', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('пока нет боёв — пустое состояние со ссылкой на правила', async ({ page }) => {
    await page.goto(`${CERBER}/players`);
    await page.waitForLoadState('networkidle');

    await expect(page.getByText('Ура, ура, ура!')).toBeVisible();
    await expect(page.getByTestId('participants-empty')).toBeVisible();
    await expect(page.getByTestId('participants-table')).toHaveCount(0);

    await page.getByTestId('participants-rules-link').click();

    await expect(page).toHaveURL(/\/operations\/cerber\/rules$/);
  });
});

test.describe('Игровые Кампании: скрыто до запуска', () => {
  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('на лендинге нет входа в раздел', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('a[href^="/operations"]')).toHaveCount(0);
  });

  test('все пять страниц раздела закрыты от индексации', async ({ page }) => {
    for (const path of ['/operations', CERBER, `${CERBER}/rules`, `${CERBER}/map`, `${CERBER}/players`]) {
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    }
  });
});

test.describe('Игровые Кампании — mobile viewport', () => {
  test.use({ viewport: { width: 375, height: 667 } });

  test.beforeEach(async ({ page }) => {
    await clearStorage(page);
  });

  test('хаб: карточки стопкой, «ЦЕРБЕР» — столбиком', async ({ page }) => {
    await page.goto('/operations');
    await page.waitForLoadState('networkidle');

    const card = (await page.getByTestId('operations-hub-card').boundingBox())!;
    const first = (await page.getByTestId('operations-hub-placeholder').first().boundingBox())!;
    expect(card.width).toBeLessThanOrEqual(375);
    expect(Math.abs(card.x - first.x)).toBeLessThan(2); // одна колонка
    expect(first.y).toBeGreaterThan(card.y + card.height);

    const label = page.getByTestId('operations-hub-label');
    await expect(label).toHaveText('ЦЕРБЕР');
    await expect(label).toHaveCSS('writing-mode', 'vertical-rl');
  });

  test('кампания: шесть вкладок в пределах экрана с тап-зоной ≥ 44px; «Изучить» — тоже', async ({ page }) => {
    await page.goto(CERBER);
    await page.waitForLoadState('networkidle');

    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(6);
    for (const tab of await tabs.all()) {
      const box = (await tab.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(375);
    }

    const button = page.getByTestId('info-block-rules').getByText('Изучить');
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  });
});
