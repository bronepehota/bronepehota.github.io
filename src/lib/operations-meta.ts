import type { Metadata } from 'next';
import { pageOpenGraph } from './seo';

interface OperationMetadataInput {
  title: string;
  description: string;
  /** Canonical route path (no basePath). */
  path: string;
}

/**
 * Метаданные страниц раздела «Игровые Кампании».
 *
 * ДО ЗАПУСКА раздел скрыт (решение владельца 2026-12-13): нет входа с лендинга и
 * нет строк в sitemap; `noindex` держит страницы вне поисковой выдачи, даже если
 * кто-то поделится прямой ссылкой.
 *
 * Запуск — мини-PR по этому чек-листу (иначе краснеет CI):
 * 1. Убрать `robots` здесь и тест «до запуска … noindex» в `operations-meta.test.ts`.
 * 2. Строки в `sitemap.ts` — и снять охрану «раздела нет в sitemap» в том же тесте.
 * 3. Модуль на лендинге; обновить e2e «на лендинге нет входа» и e2e «все пять страниц
 *    закрыты от индексации» (`operations.spec.ts`, «скрыто до запуска»).
 * 4. (опционально) событие `campaign_open`.
 *
 * Почта для отчётов заказчика уже стоит в правилах (п. 6, ссылка `mailto`, 2026-12-31).
 * Сменить адрес: правка Приложения Б.37 спеки → перегенерировать `rules.md`
 * (генератор — план, Task 3 Step 3) → обновить юнит-тест `operations-content`
 * и e2e страницы правил (оба проверяют адрес).
 *
 * OG собирается через pageOpenGraph — голый `{ title, description }` заменил бы
 * набор layout целиком и слетел бы og:image.
 */
export function operationMetadata({ title, description, path }: OperationMetadataInput): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    robots: { index: false, follow: true },
    openGraph: pageOpenGraph({ title, description, path }),
  };
}
