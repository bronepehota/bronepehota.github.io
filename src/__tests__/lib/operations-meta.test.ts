import sitemap from '@/app/sitemap';
import { operationMetadata } from '@/lib/operations-meta';

describe('operationMetadata — метаданные страниц «Игровых Кампаний»', () => {
  const meta = operationMetadata({
    title: 'Игровые Кампании — Бронепехота',
    description: 'Описание страницы',
    path: '/operations',
  });

  it('до запуска раздел скрыт из поиска: noindex, follow', () => {
    expect(meta.robots).toEqual({ index: false, follow: true });
  });

  it('canonical и полный OG-набор (голый { title, description } слетел бы вместе с og:image)', () => {
    expect(meta.title).toBe('Игровые Кампании — Бронепехота');
    expect(meta.description).toBe('Описание страницы');
    expect(meta.alternates?.canonical).toBe('/operations');
    expect(meta.openGraph).toMatchObject({
      title: 'Игровые Кампании — Бронепехота',
      images: [expect.objectContaining({ url: expect.any(String) })],
    });
  });
});

describe('до запуска раздела нет в sitemap', () => {
  // В next dev /sitemap.xml отдаёт 500 (output: 'export' + metadata-роут) —
  // поэтому проверяем функцию напрямую, а не HTTP-запросом в e2e.
  it('sitemap() не отдаёт ни одного /operations', async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    expect(urls.length).toBeGreaterThan(0);
    expect(urls.filter((url) => url.includes('/operations'))).toEqual([]);
  });
});
