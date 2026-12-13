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
 * кто-то поделится прямой ссылкой. Запуск = убрать `robots` здесь, добавить модуль
 * на лендинге и строки в sitemap.ts (+ обновить e2e «скрыто до запуска»).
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
