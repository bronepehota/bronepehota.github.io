# «Игровые Кампании» — раздел комьюнити-кампаний (Implementation Plan)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Собрать раздел «Игровые Кампании» — хаб и кампанию «Битва за планету Цербер» (карта этапов, правила, карта планеты с зумом, участники), скрытый до запуска.

**Architecture:** Static export Next.js 14. Структурные данные кампании — JSON + реестр (паттерн «Турниров»); текст правил — Markdown через общий санитизирующий конвейер `campaigns.ts`; 5 маршрутов `/operations…` с `generateStaticParams`. Зум карты — чистые функции + один клиентский компонент.

**Tech Stack:** Next.js 14.2 (App Router, `output: 'export'`), React 18, TypeScript, Tailwind, gray-matter + remark/rehype (уже в зависимостях), Jest + Testing Library, Playwright. Новых зависимостей нет.

**Spec:** `docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md` — читать вместе с планом. Тексты кампании берутся из Приложений А/Б спеки.

**При исполнении добавлены шаги 10b и 13** (10b — дизайн-полировка по чек-листу `frontend-design` после задачи 10; 13 — волна правок по финальному ревью ветки): итог — 49 юнит-тестов и 12 e2e.

**План проверен прогоном** (одноразовый worktree, 2026-12-13): код задач 1–10 извлечён из этого файла и прогнан — `tsc` чист, 44 юнит-теста зелёные, линт чист, 11/11 e2e на дев-сервере. Ожидаемые числа в шагах — из этого прогона.

## Global Constraints

- **Ветка:** `feat/operations-game-campaigns` (уже существует, в ней коммиты спеки; база — `origin/main` `fdb7d61`). Не коммитить в `main`.
- **Коммитить только именованные пути.** В рабочем дереве ~100 неотслеживаемых PNG-скринов и чужая правка `tools/card_matcher_gen.py` — `git add -A` / `git add .` запрещены. После каждого коммита сверять `git show --stat --format= HEAD`.
- **Тексты — дословно от заказчика** (Артём Леваков). Правятся только очевидные ошибки из Приложения Б спеки: никакой стилистической правки, никаких сокращений. Спорные фрагменты (Приложение В) не переписывать.
- **Скрыто до запуска** (решение владельца 2026-12-13): нет входа с лендинга, нет строк в `sitemap.ts`, нет analytics-событий, `robots: noindex` на всех 5 страницах.
- Внутренние ссылки — `next/link`; картинки — `GitHubPagesImage` (пути `/images/…`, без basePath).
- Dossier-подписи `// …` в JSX — в фигурных скобках: `{'// ИГРОВЫЕ КАМПАНИИ'}` (иначе `react/jsx-no-comment-textnodes`).
- Тап-зоны ≥ 44px задавать явно (`min-h-[44px]`).
- Все 4 страницы под `/operations/[id]/…` экспортируют `generateStaticParams` (static export).
- В Jest вызывать только sync-функции загрузчика (`getOperationRulesMeta`); `getOperationRules` (remark) — никогда.
- В tsconfig `target` ниже es2015 и без `downlevelIteration`: итераторы (`Map.values()` и т.п.) не растягивать спредом `[...]` — только `Array.from(...)`.
- `/sitemap.xml` в `next dev` отдаёт 500 (`output: 'export'` + metadata-роут) — не проверять HTTP-запросом в e2e; содержимое sitemap проверяется юнит-тестом (импорт `sitemap()`).
- Не запускать `npm run build` и не давать Playwright самому поднимать webServer на переднем плане (harness убивает). E2e локально — через отдельный фоновый сервер (Task 11).
- Типы — верить `npm run type-check` (LSP показывает ложные ошибки в `e2e/`).
- Одиночный тест: `npx jest <путь>`. Коммит: сообщение в стиле репо (`feat(operations): …`), последняя строка `Co-Authored-By: Claude Code <noreply@anthropic.com>`.

## Структура файлов

| Файл | Ответственность |
|---|---|
| `public/images/operations/*` (10 файлов) | Оптимизированные ассеты из архива заказчика |
| `src/lib/operation-types.ts` | Типы `Operation`, `OperationStage`, `OperationParticipant`… |
| `src/lib/operations-registry.ts` | Compile-time JSON → `getAllOperations`, `getOperation`, `getStage`, `getSortedParticipants`, `operationParams` |
| `src/data/operations/cerber.json` | Данные кампании: этапы, инфоблоки, участники, тексты-строки |
| `src/lib/operations-content.ts` | Лоадер `rules.md`: sync-фронтматтер + async HTML через `renderMarkdownToSanitizedHtml` |
| `src/content/operations/cerber/rules.md` | Правила кампании (генерируется из Приложений А+Б спеки) |
| `src/lib/operations-meta.ts` | `operationMetadata()` — общий `Metadata` страниц: canonical + OG + `noindex` до запуска |
| `src/lib/map-zoom.ts` | Чистая математика зума: `clampScale`, `clampOffset`, `zoomAround`, `pinchScale` |
| `src/components/operations/operationsUi.ts` | Общие классы раздела (`BACK_LINK_CLASS`, `KICKER_CLASS`) |
| `src/components/operations/OperationsHub.tsx` | Хаб: карточки-планеты |
| `src/components/operations/OperationPage.tsx` | Главная кампании: шапка, интро, этапы, «Информация» |
| `src/components/operations/BattleStageMap.tsx` | Клиент: карта этапа + вкладки + плашка «машина времени» |
| `src/components/operations/OperationShell.tsx` | Оболочка подстраниц (назад, реквизит, заголовок, подводка) |
| `src/components/operations/PlanetMapZoom.tsx` | Клиент: карта планеты с зумом |
| `src/components/operations/ParticipantsTable.tsx` | Ведомость участников / пустое состояние |
| `src/app/operations/**/page.tsx` (5 шт.) | Маршруты: metadata + `generateStaticParams` |
| `src/app/globals.css` (правка) | Маркеры и нумерация списков в правилах (`.history-body.operation-rules`) |
| `src/__tests__/lib/operations-*.test.ts`, `map-zoom.test.ts` | Юнит-тесты данных, лоадера, метаданных, математики |
| `src/__tests__/components/operations/*.test.tsx` | Юнит-тесты компонентов |
| `e2e/operations.spec.ts` | E2E: хаб, кампания, подстраницы, «скрыто до запуска», мобайл |

---

### Task 1: Ассеты кампании

**Files:**
- Create: `public/images/operations/` (10 файлов: `planet-cerber-half.jpg`, `planet-unknown-half.jpg`, `planet-cerber-logo.jpg`, `battle-map-stage1.jpg`, `map-cerber.jpg`, `planet-rules.jpg`, `planet-players.jpg`, `planet-map.jpg`, `logo-imper.png`, `logo-prot.png`)

**Interfaces:**
- Consumes: архив заказчика `/home/atuzov/Downloads/files.zip` (исходники 65 МБ; в git не попадают).
- Produces: пути `/images/operations/<имя>` — их читает `cerber.json` (Task 2), хаб (Task 6) и тест реестра «все картинки лежат в public/».

Исходники тяжелые (карта 35 МБ PNG) — в `public/` кладём только пережатые копии. Скрипт одноразовый, в репо не коммитится.

- [ ] **Step 1: Распаковать архив в чистый scratch-каталог**

```bash
rm -rf /tmp/bp-files-zip && mkdir -p /tmp/bp-files-zip
unzip -q /home/atuzov/Downloads/files.zip -d /tmp/bp-files-zip
ls /tmp/bp-files-zip | wc -l   # → 13
```

- [ ] **Step 2: Пережать и разложить ассеты**

Запускать из корня репо. `-I` (изолированный Python) — потому что скрипт читает сторонний архив; пути передаются аргументами.

```bash
python3 -I - /tmp/bp-files-zip public/images/operations <<'PY'
"""Ассеты раздела «Игровые Кампании»: ресайз + пережатие исходников из архива
заказчика. Аргументы: каталог исходников, каталог назначения."""
import io, os, sys
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)

def fit(im, width):                       # по ширине, пропорции сохраняются
    return im.resize((width, round(im.size[1] * width / im.size[0])), Image.LANCZOS)

def save(im, name, **opts):
    buf = io.BytesIO()
    im.save(buf, **opts)
    with open(os.path.join(dst, name), 'wb') as f:
        f.write(buf.getvalue())
    print(f'{name:26s} {im.size[0]}x{im.size[1]:<5d} {len(buf.getvalue()) / 1024:6.0f} KB')

def jpg(source, name, width, quality=85):
    save(fit(Image.open(f'{src}/{source}').convert('RGB'), width), name, format='JPEG',
         quality=quality, optimize=True, progressive=True)

def png(source, name, height):            # лого: обрезка по альфе, прозрачность сохраняется
    im = Image.open(f'{src}/{source}').convert('RGBA')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox())
    save(fit(im, round(im.size[0] * height / im.size[1])), name, format='PNG', optimize=True)

jpg('planet-cerber-half.jpg',        'planet-cerber-half.jpg',  820)
jpg('planet-unknown-half.jpg',       'planet-unknown-half.jpg', 820)
jpg('planet-cerber-logo.jpg',        'planet-cerber-logo.jpg',  600)
jpg('platet-cerber-battle-map1.png', 'battle-map-stage1.jpg',  2000)
jpg('map-cerber.png',                'map-cerber.jpg',         3200, quality=82)
jpg('planet-rules.jpg',              'planet-rules.jpg',        800)
jpg('planet-players.jpg',            'planet-players.jpg',      800)
jpg('planet-map.png',                'planet-map.jpg',          700)
png('logo-imper.png',                'logo-imper.png',          128)
png('logo-prot.png',                 'logo-prot.png',           128)
PY
```

- [ ] **Step 3: Проверить результат**

```bash
ls -la public/images/operations
du -sh public/images/operations
```

Expected: 10 файлов; размеры по строкам скрипта примерно такие —
`planet-cerber-half` 820x1288 ≈156 KB, `planet-unknown-half` 820x1270 ≈138 KB, `planet-cerber-logo` 600x338 ≈39 KB,
`battle-map-stage1` 2000x1200 ≈512 KB, `map-cerber` 3200x1800 ≈922 KB, `planet-rules` 800x498 ≈81 KB,
`planet-players` 800x562 ≈118 KB, `planet-map` 700x460 ≈52 KB, логотипы высотой 128 px ≈55 KB на двоих.
Итого `du -sh` ≈ **2,1M** (бюджет спеки — меньше 5 МБ).

- [ ] **Step 4: Закоммитить**

```bash
git add public/images/operations
git commit -m "feat(operations): ассеты кампании «Битва за планету Цербер»

Пережатые копии из архива заказчика (files.zip): карты, планеты, логотип,
арты инфоблоков, знаки сторон. Исходники 65 МБ в репо не входят.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # ровно 10 новых файлов в public/images/operations
```

---

### Task 2: Типы, реестр и данные кампании

**Files:**
- Create: `src/lib/operation-types.ts`
- Create: `src/lib/operations-registry.ts`
- Create: `src/data/operations/cerber.json`
- Test: `src/__tests__/lib/operations-registry.test.ts`

**Interfaces:**
- Consumes: ассеты Task 1 (тест проверяет их наличие по путям из JSON).
- Produces:
  - `type ParticipantSide = 'polaris' | 'protectorate' | 'draw'`, `interface Operation`, `OperationStage`, `OperationInfoBlock`, `OperationMapPage`, `OperationParticipant` (`@/lib/operation-types`)
  - `getAllOperations(): Operation[]`, `getOperation(id: string): Operation | undefined`, `operationParams(): Array<{ id: string }>`, `getStage(operation: Operation, stageId: number): OperationStage | undefined`, `getSortedParticipants(operation: Operation): OperationParticipant[]` (`@/lib/operations-registry`)

Сторона участника названа фракцией приложения (`polaris` = Империя «Полярис», `protectorate` = Протекторат), а не «imperium» — чтобы совпадать с остальным кодом. Строки в JSON — дословные тексты заказчика с правками опечаток (Приложение А.1 + Б спеки).

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/lib/operations-registry.test.ts`:

```ts
import fs from 'fs';
import path from 'path';
import {
  getAllOperations,
  getOperation,
  getSortedParticipants,
  getStage,
  operationParams,
} from '@/lib/operations-registry';
import type { Operation } from '@/lib/operation-types';

/** Все строки-пути /images/… внутри объекта (любая глубина). */
function imagePaths(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.startsWith('/images/')) found.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => imagePaths(item, found));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => imagePaths(item, found));
  }
  return found;
}

describe('operations-registry', () => {
  it('сид: одна кампания — Цербер; id уникальны', () => {
    const all = getAllOperations();
    expect(all.map((o) => o.id)).toEqual(['cerber']);
    expect(new Set(all.map((o) => o.id)).size).toBe(all.length);
  });

  it('getOperation: hit и miss (не бросает)', () => {
    expect(getOperation('cerber')?.name).toBe('Битва за планету Цербер');
    expect(getOperation('nope')).toBeUndefined();
  });

  it('operationParams отдаёт { id } для generateStaticParams', () => {
    expect(operationParams()).toEqual([{ id: 'cerber' }]);
  });

  it('шесть этапов: Этап.1 … Этап.5, Финал; карта есть только у Этап.1', () => {
    const operation = getOperation('cerber')!;
    expect(operation.stages.map((s) => s.label)).toEqual([
      'Этап.1', 'Этап.2', 'Этап.3', 'Этап.4', 'Этап.5', 'Финал',
    ]);
    expect(operation.stages.filter((s) => s.map !== null).map((s) => s.id)).toEqual([1]);
    expect(getStage(operation, operation.defaultStageId)?.map).toBeTruthy();
  });

  it('getStage: этап без карты → null, этапа нет → undefined', () => {
    const operation = getOperation('cerber')!;
    expect(getStage(operation, 3)?.map).toBeNull();
    expect(getStage(operation, 99)).toBeUndefined();
  });

  it('инфоблоки: правила → карта планеты → участники; ключ задаёт маршрут', () => {
    expect(getOperation('cerber')!.infoBlocks.map((b) => b.key)).toEqual(['rules', 'map', 'players']);
  });

  it('все картинки кампании лежат в public/ (нет битых путей после правки JSON)', () => {
    for (const operation of getAllOperations()) {
      const paths = imagePaths(operation);
      expect(paths.length).toBeGreaterThan(5);
      for (const imagePath of paths) {
        expect(fs.existsSync(path.join(process.cwd(), 'public', imagePath))).toBe(true);
      }
    }
  });

  it('getSortedParticipants: по боёв по убыванию, при равенстве — порядок файла', () => {
    const operation: Operation = {
      ...getOperation('cerber')!,
      participants: [
        { name: 'Вася Пупкин', battles: 4, side: 'draw' },
        { name: 'Степа «Эль»', battles: 7, side: 'polaris', note: 'Мастер пера' },
        { name: 'Neo', battles: 5, side: 'protectorate' },
        { name: 'Лакустов Федя', battles: 4, side: 'polaris' },
      ],
    };
    expect(getSortedParticipants(operation).map((p) => p.name)).toEqual([
      'Степа «Эль»', 'Neo', 'Вася Пупкин', 'Лакустов Федя',
    ]);
    expect(operation.participants[0].name).toBe('Вася Пупкин'); // исходник не мутирует
  });

  it('сид: участников пока нет', () => {
    expect(getSortedParticipants(getOperation('cerber')!)).toEqual([]);
  });

  it('строки — дословно от автора, только правки опечаток (Приложения А.1 и Б спеки)', () => {
    const operation = getOperation('cerber')!;
    expect(operation.intro).toBe(
      'Боевые действия между войсками Империи «Полярис» и Торгового Протектората перекинулись на окраины исследованного космоса. Одним из центров столкновений стала малонаселенная планета Цербер в секторе малых Тильмид. Кто сможет установить контроль над планетой? Войска высажены. Сражение за Цербер начинается. Определитесь, кто Вы — имперский десантник или волонтёр Протектората — и в бой!',
    );
    expect(operation.sectorHeading).toBe(
      'Командир, выберите сектор атаки, и мы начнем высадку!',
    );
    expect(operation.timeMachineMessage).toBe('Командир, мы еще не изобрели машину времени');
    expect(operation.infoBlocks.map((b) => b.text)).toEqual([
      'Командир, здесь вы можете прочесть краткий брифинг и правила данной Игровой Кампании',
      'Командир, вы можете в любой момент детально изучить карту планеты',
      'Командир, если мы примем участие в данной битве, наши имена попадут в историю',
    ]);
    expect(operation.mapPage.intro).toBe(
      'К нам в руки попала карта этой планеты, кропотливо и с любовью нарисованная каким-то неизвестным художником. Здесь обозначены все города, шахты, основные дороги и особые географические особенности',
    );
    expect(operation.playersPage.intro).toBe(
      'Любой, кто одержал победу или был сражен хотя бы раз, — навсегда останется в истории. Мы не забудем никогда наших доблестных командиров! Ура, ура, ура!',
    );
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/lib/operations-registry.test.ts`
Expected: FAIL — `Cannot find module '@/lib/operations-registry'`.

- [ ] **Step 3: Написать типы**

`src/lib/operation-types.ts`:

```ts
/**
 * Типы раздела «Игровые Кампании» (спека 2026-12-13-operations-game-campaigns-design.md).
 * Данные — JSON в src/data/operations/, текст правил — src/content/operations/<id>/rules.md.
 */

/** Сторона участника: фракция приложения (polaris = Империя «Полярис») либо «ничья». */
export type ParticipantSide = 'polaris' | 'protectorate' | 'draw';

export interface OperationStage {
  id: number;
  label: string;
  /** Карта боевых действий этапа; null = этап ещё не наступил (плашка «машина времени»). */
  map: string | null;
  modifiers: string[];
}

/** Ключ инфоблока = последний сегмент маршрута: /operations/<id>/<key>. */
export type InfoBlockKey = 'rules' | 'map' | 'players';

export interface OperationInfoBlock {
  key: InfoBlockKey;
  title: string;
  image: string;
  text: string;
}

export interface OperationMapPage {
  title: string;
  intro: string;
  image: string;
  /** Размеры исходника (px) — пропорции рамки до загрузки файла. */
  width: number;
  height: number;
  /** URL встраивания видео (iframe); null = слот пуст. */
  video: string | null;
}

export interface OperationParticipant {
  name: string;
  battles: number;
  side: ParticipantSide;
  /** Титул («Мастер пера», «Кровожадный»…) — заполняется по итогам этапа. */
  note?: string | null;
}

export interface Operation {
  id: string;
  name: string;
  /** Вертикальная надпись на карточке хаба. */
  hubLabel: string;
  logo: string;
  hubImage: string;
  intro: string;
  sectorHeading: string;
  defaultStageId: number;
  stages: OperationStage[];
  timeMachineMessage: string;
  infoBlocks: OperationInfoBlock[];
  mapPage: OperationMapPage;
  playersPage: { title: string; intro: string };
  participants: OperationParticipant[];
}
```

- [ ] **Step 4: Написать реестр**

`src/lib/operations-registry.ts`:

```ts
/**
 * Реестр игровых кампаний (спека 2026-12-13-operations-game-campaigns-design.md).
 * Паттерн tournaments-registry: compile-time JSON-импорт → типизированный массив →
 * функции доступа. Статический экспорт бандлит JSON на билде; новый этап/участник
 * = правка JSON + PR.
 */
import cerberJson from '@/data/operations/cerber.json';
import type {
  Operation,
  OperationParticipant,
  OperationStage,
} from './operation-types';

// Новая кампания = новый файл + строка в этом списке (как sources-registry).
const operations: Operation[] = [cerberJson].map((o) => o as unknown as Operation);

export function getAllOperations(): Operation[] {
  return [...operations];
}

export function getOperation(id: string): Operation | undefined {
  return operations.find((o) => o.id === id);
}

/** Параметры для generateStaticParams всех страниц /operations/[id]/… (static export). */
export function operationParams(): Array<{ id: string }> {
  return operations.map((o) => ({ id: o.id }));
}

export function getStage(operation: Operation, stageId: number): OperationStage | undefined {
  return operation.stages.find((s) => s.id === stageId);
}

/** Участники по числу боёв по убыванию; при равенстве — порядок файла (сортировка устойчивая). */
export function getSortedParticipants(operation: Operation): OperationParticipant[] {
  return [...operation.participants].sort((a, b) => b.battles - a.battles);
}
```

- [ ] **Step 5: Написать данные кампании**

`src/data/operations/cerber.json` (JSON без комментариев; правки — только через PR):

```json
{
  "id": "cerber",
  "name": "Битва за планету Цербер",
  "hubLabel": "ЦЕРБЕР",
  "logo": "/images/operations/planet-cerber-logo.jpg",
  "hubImage": "/images/operations/planet-cerber-half.jpg",
  "intro": "Боевые действия между войсками Империи «Полярис» и Торгового Протектората перекинулись на окраины исследованного космоса. Одним из центров столкновений стала малонаселенная планета Цербер в секторе малых Тильмид. Кто сможет установить контроль над планетой? Войска высажены. Сражение за Цербер начинается. Определитесь, кто Вы — имперский десантник или волонтёр Протектората — и в бой!",
  "sectorHeading": "Командир, выберите сектор атаки, и мы начнем высадку!",
  "defaultStageId": 1,
  "stages": [
    { "id": 1, "label": "Этап.1", "map": "/images/operations/battle-map-stage1.jpg", "modifiers": [] },
    { "id": 2, "label": "Этап.2", "map": null, "modifiers": [] },
    { "id": 3, "label": "Этап.3", "map": null, "modifiers": [] },
    { "id": 4, "label": "Этап.4", "map": null, "modifiers": [] },
    { "id": 5, "label": "Этап.5", "map": null, "modifiers": [] },
    { "id": 6, "label": "Финал", "map": null, "modifiers": [] }
  ],
  "timeMachineMessage": "Командир, мы еще не изобрели машину времени",
  "infoBlocks": [
    {
      "key": "rules",
      "title": "Правила",
      "image": "/images/operations/planet-rules.jpg",
      "text": "Командир, здесь вы можете прочесть краткий брифинг и правила данной Игровой Кампании"
    },
    {
      "key": "map",
      "title": "Карта Планеты",
      "image": "/images/operations/planet-map.jpg",
      "text": "Командир, вы можете в любой момент детально изучить карту планеты"
    },
    {
      "key": "players",
      "title": "Участники",
      "image": "/images/operations/planet-players.jpg",
      "text": "Командир, если мы примем участие в данной битве, наши имена попадут в историю"
    }
  ],
  "mapPage": {
    "title": "Карта Планеты",
    "intro": "К нам в руки попала карта этой планеты, кропотливо и с любовью нарисованная каким-то неизвестным художником. Здесь обозначены все города, шахты, основные дороги и особые географические особенности",
    "image": "/images/operations/map-cerber.jpg",
    "width": 3200,
    "height": 1800,
    "video": null
  },
  "playersPage": {
    "title": "Участники",
    "intro": "Любой, кто одержал победу или был сражен хотя бы раз, — навсегда останется в истории. Мы не забудем никогда наших доблестных командиров! Ура, ура, ура!"
  },
  "participants": []
}
```

- [ ] **Step 6: Прогнать тест и типы**

Run: `npx jest src/__tests__/lib/operations-registry.test.ts && npm run type-check`
Expected: 10 passed; type-check без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/lib/operation-types.ts src/lib/operations-registry.ts src/data/operations/cerber.json src/__tests__/lib/operations-registry.test.ts
git commit -m "feat(operations): типы, реестр и данные кампании «Битва за планету Цербер»

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 4 файла
```

---

### Task 3: Правила кампании — rules.md и загрузчик

**Files:**
- Create: `src/content/operations/cerber/rules.md` (генерируется скриптом, руками не набивать)
- Create: `src/lib/operations-content.ts`
- Test: `src/__tests__/lib/operations-content.test.ts`

**Interfaces:**
- Consumes: `renderMarkdownToSanitizedHtml` из `@/lib/campaigns` (уже существует: remark → remark-rehype → rehype-sanitize → rehype-stringify).
- Produces: `getOperationRulesMeta(id: string): OperationRulesMeta | null` (sync, Jest-safe), `getOperationRules(id: string): Promise<OperationRules | null>` (async); `interface OperationRulesMeta { id: string; title: string }`, `interface OperationRules extends OperationRulesMeta { bodyHtml: string }` (`@/lib/operations-content`).

`rules.md` не пишется руками: скрипт берёт дословный текст автора из Приложения А.2 спеки и применяет ровно правки из Приложения Б. Если строка «было» встречается в тексте не ровно один раз — скрипт падает. Так в файле не может оказаться ничего, кроме перечисленных правок.

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/lib/operations-content.test.ts`:

```ts
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { getAllOperations } from '@/lib/operations-registry';
import { getOperationRulesMeta } from '@/lib/operations-content';

// Файл читаем напрямую: getOperationRules (remark) в Jest не вызываем.
const RAW = fs.readFileSync(
  path.join(process.cwd(), 'src', 'content', 'operations', 'cerber', 'rules.md'),
  'utf8',
);

describe('operations-content: загрузчик правил', () => {
  it('фронтматтер читается синхронно (Jest-safe)', () => {
    expect(getOperationRulesMeta('cerber')).toEqual({
      id: 'cerber',
      title: 'Правила кампании «Битва за планету Цербер»',
    });
  });

  it('нет файла — null, не бросает', () => {
    expect(getOperationRulesMeta('nope')).toBeNull();
  });

  it('у каждой кампании из реестра есть rules.md', () => {
    for (const operation of getAllOperations()) {
      expect(getOperationRulesMeta(operation.id)).not.toBeNull();
    }
  });
});

describe('rules.md — текст автора + только правки из Приложения Б спеки', () => {
  const { content } = matter(RAW);

  it('структура: обращение и три раздела', () => {
    expect(content).toContain('## Как начать бой?');
    expect(content).toContain('## Отчет');
    expect(content).toContain('## Какова цель?');
  });

  it('правки-опечатки внесены', () => {
    expect(content).toContain('просит вас принять участие');
    expect(content).toContain('вдвоём, втроём или даже вчетвером');
    expect(content).toContain('адрес электронной почты *(адрес появится позже)*');
    expect(content).toContain('\\*Допускается указать ваш «ник», если вы не хотите указывать');
  });

  it('исходных опечаток больше нет', () => {
    for (const typo of [
      'приять', 'предлогаю', 'двоем', 'очета', 'в двое', 'продлиться',
      'пренадлежать', 'нарротивно', 'сочинать', 'СОЗДАТЬ ПОЧТУ',
    ]) {
      expect(content).not.toContain(typo);
    }
  });

  it('спорные места (Приложение В) оставлены как у автора — до его ответа', () => {
    expect(content).toContain('Затем несколько и интересными панорамами/сценками');
    expect(content).toContain('на указанный адрес почти ссылку');
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/lib/operations-content.test.ts`
Expected: FAIL — `Cannot find module '@/lib/operations-content'`.

- [ ] **Step 3: Сгенерировать rules.md из спеки**

Запускать из корня репо. Скрипт читает спеку и пишет файл; одноразовый, в репо не коммитится (он записан здесь и нужен снова, только если Приложение А/Б спеки изменится — тогда перегенерировать файл этим же скриптом).

```bash
cat > /tmp/bp-gen-rules.py <<'PY'
# Генератор rules.md: Приложение А.2 спеки (дословный текст автора) + правки из
# Приложения Б. Гарантирует, что в тексте нет ничего, кроме перечисленных правок.
#   запись:    python3 bp-gen-rules.py <путь к rules.md>
#   сверка:    python3 bp-gen-rules.py --check <путь>   → IDENTICAL / DIFF
import re, sys, pathlib

SPEC = 'docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md'
FRONTMATTER = '---\ntitle: "Правила кампании «Битва за планету Цербер»"\n---\n\n'

args = sys.argv[1:]
check = bool(args and args[0] == '--check')
target = pathlib.Path(args[1] if check else args[0])

spec = pathlib.Path(SPEC).read_text(encoding='utf-8')
body = spec.split('```markdown')[1].split('```')[0].strip('\n') + '\n'
short = spec.split('### А.1.')[1].split('### А.2.')[0]
table = spec.split('## Приложение Б.')[1].split('**Не трогаем')[0]

for line in table.split('\n'):
    if not re.match(r'\| \d+ \|', line):
        continue
    cells = [c.strip() for c in line.strip().strip('|').split('|')]
    n, old, new = int(cells[0]), cells[1], cells[2]
    if n <= 4:  # короткие строки — их место в JSON, не в rules.md
        assert short.count(old) == 1, (n, old)
        continue
    pairs = (list(zip(old.split(' / '), new.split(' / '))) if n == 9   # 4 пункта списка
             else [('*Допускается', '\\*Допускается')] if n == 45      # экранирование «*»
             else [(old, new)])
    for o, w in pairs:
        assert body.count(o) == 1, ('ожидался ровно один раз', n, o, body.count(o))
        body = body.replace(o, w)

expected = FRONTMATTER + body
if check:
    actual = target.read_text(encoding='utf-8')
    print('IDENTICAL' if actual == expected else 'DIFF')
    sys.exit(0 if actual == expected else 1)
target.parent.mkdir(parents=True, exist_ok=True)
target.write_text(expected, encoding='utf-8')
print('written', target, len(expected), 'chars')
PY
python3 /tmp/bp-gen-rules.py src/content/operations/cerber/rules.md
```

Expected: `written src/content/operations/cerber/rules.md 4598 chars`.

- [ ] **Step 4: Сверить файл со спекой**

Тот же файл скрипта, первым аргументом `--check`.

Run: `python3 /tmp/bp-gen-rules.py --check src/content/operations/cerber/rules.md`
Expected: `IDENTICAL`, код выхода 0 (у испорченной копии файла — `DIFF` и код 1).

- [ ] **Step 5: Написать загрузчик**

`src/lib/operations-content.ts`:

```ts
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { renderMarkdownToSanitizedHtml } from './campaigns';

/**
 * Правила игровой кампании — Markdown в src/content/operations/<id>/rules.md.
 * Паттерн campaigns.ts: sync-фронтматтер (Jest-safe) + async-рендер через общий
 * санитизирующий конвейер (remark импортируется динамически внутри него).
 */
export interface OperationRulesMeta {
  id: string;
  title: string;
}

export interface OperationRules extends OperationRulesMeta {
  bodyHtml: string;
}

const RULES_DIR = path.join(process.cwd(), 'src', 'content', 'operations');

function rulesPath(id: string): string {
  return path.join(RULES_DIR, id, 'rules.md');
}

/** Sync: только фронтматтер. Безопасно вызывать в Jest. */
export function getOperationRulesMeta(id: string): OperationRulesMeta | null {
  const fullPath = rulesPath(id);
  if (!fs.existsSync(fullPath)) return null;
  const { data } = matter(fs.readFileSync(fullPath, 'utf8'));
  return { id, ...(data as { title: string }) };
}

/** Async: Markdown → sanitized HTML. Только на билде (server components). */
export async function getOperationRules(id: string): Promise<OperationRules | null> {
  const meta = getOperationRulesMeta(id);
  if (!meta) return null;
  const { content } = matter(fs.readFileSync(rulesPath(id), 'utf8'));
  const bodyHtml = await renderMarkdownToSanitizedHtml(content);
  return { ...meta, bodyHtml };
}
```

- [ ] **Step 6: Прогнать тест и типы**

Run: `npx jest src/__tests__/lib/operations-content.test.ts && npm run type-check`
Expected: 7 passed; type-check без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/content/operations/cerber/rules.md src/lib/operations-content.ts src/__tests__/lib/operations-content.test.ts
git commit -m "feat(operations): правила кампании — rules.md (дословный текст заказчика + правки опечаток) и загрузчик

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 3 файла
```

---

### Task 4: Метаданные страниц раздела (noindex до запуска)

**Files:**
- Create: `src/lib/operations-meta.ts`
- Test: `src/__tests__/lib/operations-meta.test.ts`

**Interfaces:**
- Consumes: `pageOpenGraph({ title, description, path })` из `@/lib/seo` и `sitemap()` из `@/app/sitemap` (уже существуют).
- Produces: `operationMetadata({ title: string; description: string; path: string }): Metadata` (`@/lib/operations-meta`) — используют все 5 страниц (Tasks 6–10). Тест задачи заодно охраняет «раздела нет в sitemap».

Одна точка, где «скрытость» раздела выражена в коде: убрать `robots` при запуске — одна правка здесь. Это добавление к спеке (в спеке было «метаданные обычные»): без `noindex` поисковики проиндексируют страницы по чужим ссылкам раньше запуска — прямо против замысла «никто раньше времени не изучал».

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/lib/operations-meta.test.ts`:

```ts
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
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/lib/operations-meta.test.ts`
Expected: FAIL — `Cannot find module '@/lib/operations-meta'`.

- [ ] **Step 3: Написать хелпер**

`src/lib/operations-meta.ts`:

```ts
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
```

- [ ] **Step 4: Прогнать тест и типы**

Run: `npx jest src/__tests__/lib/operations-meta.test.ts && npm run type-check`
Expected: 3 passed; type-check без ошибок.

- [ ] **Step 5: Закоммитить**

```bash
git add src/lib/operations-meta.ts src/__tests__/lib/operations-meta.test.ts
git commit -m "feat(operations): метаданные страниц — noindex до запуска раздела

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 2 файла
```

---

### Task 5: Математика зума карты

**Files:**
- Create: `src/lib/map-zoom.ts`
- Test: `src/__tests__/lib/map-zoom.test.ts`

**Interfaces:**
- Produces (`@/lib/map-zoom`):
  - `interface Point { x: number; y: number }`, `interface Size { width: number; height: number }`, `interface ZoomState { scale: number; x: number; y: number }`
  - `MIN_SCALE = 1`, `MAX_SCALE = 4`
  - `clampScale(scale: number): number`
  - `clampOffset(state: ZoomState, viewport: Size): ZoomState`
  - `zoomAround(state: ZoomState, nextScale: number, focus: Point, viewport: Size): ZoomState`
  - `pinchScale(startScale: number, startDistance: number, currentDistance: number): number`

Модель: картинка вписана в рамку по ширине (масштаб 1) и рисуется как `translate(x, y) scale(s)` от верхнего левого угла. `viewport` — размеры рамки в px. При `s > 1` сдвиг держат в пределах, при которых картинка всегда закрывает рамку целиком.

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/lib/map-zoom.test.ts`:

```ts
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
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/lib/map-zoom.test.ts`
Expected: FAIL — `Cannot find module '@/lib/map-zoom'`.

- [ ] **Step 3: Написать реализацию**

`src/lib/map-zoom.ts`:

```ts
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
```

- [ ] **Step 4: Прогнать тест и типы**

Run: `npx jest src/__tests__/lib/map-zoom.test.ts && npm run type-check`
Expected: 10 passed; type-check без ошибок.

- [ ] **Step 5: Закоммитить**

```bash
git add src/lib/map-zoom.ts src/__tests__/lib/map-zoom.test.ts
git commit -m "feat(operations): математика зума карты планеты

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 2 файла
```

---

### Task 6: Хаб «Игровые Кампании»

**Files:**
- Create: `src/components/operations/operationsUi.ts`
- Create: `src/components/operations/OperationsHub.tsx`
- Create: `src/app/operations/page.tsx`
- Test: `src/__tests__/components/operations/OperationsHub.test.tsx`

**Interfaces:**
- Consumes: `Operation` (Task 2), `getAllOperations()` (Task 2), `operationMetadata()` (Task 4), `GitHubPagesImage` (`@/components/GitHubPagesImage`), `TacticalFrame` (`@/components/tournaments/TacticalFrame`, default export).
- Produces: `BACK_LINK_CLASS: string`, `KICKER_CLASS: string` (`@/components/operations/operationsUi`) — используют Tasks 7–8; `OperationsHub({ operations: Operation[] })`.

Референс карточки — `planet-cerber-half-primer.jpg` из архива заказчика: планета слева, «ЦЕРБЕР» столбиком (буквы upright) справа, тонкая золотая рамка. Контраст 50% → 100% при наведении — только на устройствах с hover; на таче картинка всегда контрастная. Фильтр вешается на `<img>`, а не на карточку — надпись не должна мигать вместе с картинкой.

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/components/operations/OperationsHub.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import OperationsHub from '@/components/operations/OperationsHub';
import { getAllOperations } from '@/lib/operations-registry';

describe('OperationsHub', () => {
  it('сид: карточка Цербера — ссылка на кампанию, остальные две — заглушки без ссылок', () => {
    render(<OperationsHub operations={getAllOperations()} />);

    const card = screen.getByTestId('operations-hub-card');
    expect(card).toHaveAttribute('href', '/operations/cerber');
    expect(screen.getByTestId('operations-hub-label')).toHaveTextContent('ЦЕРБЕР');

    const placeholders = screen.getAllByTestId('operations-hub-placeholder');
    expect(placeholders).toHaveLength(2);
    placeholders.forEach((placeholder) => expect(placeholder.querySelector('a')).toBeNull());
  });

  it('кампаний три — заглушек нет; больше трёх — лишние карточки не режутся', () => {
    const operation = getAllOperations()[0];
    render(
      <OperationsHub
        operations={[operation, { ...operation, id: 'b' }, { ...operation, id: 'c' }, { ...operation, id: 'd' }]}
      />,
    );

    expect(screen.getAllByTestId('operations-hub-card')).toHaveLength(4);
    expect(screen.queryByTestId('operations-hub-placeholder')).toBeNull();
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/components/operations/OperationsHub.test.tsx`
Expected: FAIL — `Cannot find module '@/components/operations/OperationsHub'`.

- [ ] **Step 3: Написать общие классы раздела**

`src/components/operations/operationsUi.ts`:

```ts
/** Общие классы раздела «Игровые Кампании» (досье-стиль: mono-телеграф, рамки). */

/** Ссылка «← назад» — моно-строка с тап-зоной 44px (как в турнирном разделе). */
export const BACK_LINK_CLASS =
  'font-ibm-mono text-[10px] uppercase tracking-[0.25em] text-military-rust hover:text-military-amber transition-colors no-underline inline-block min-h-[44px] leading-[44px]';

/** Строка-реквизит «// …» над заголовком. */
export const KICKER_CLASS =
  'font-ibm-mono text-[10px] uppercase tracking-[0.25em] text-military-rust';
```

- [ ] **Step 4: Написать хаб**

`src/components/operations/OperationsHub.tsx`:

```tsx
import Link from 'next/link';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import TacticalFrame from '@/components/tournaments/TacticalFrame';
import type { Operation } from '@/lib/operation-types';
import { BACK_LINK_CLASS, KICKER_CLASS } from './operationsUi';

/** Карточек в ряд по ТЗ заказчика три: реальные кампании + заглушки «на будущее». */
const HUB_CARD_COUNT = 3;
/** Формулировки заказчика — не переиначивать. */
const HUB_TITLE = 'Игровые Кампании';
const HUB_SUBTITLE = 'выбор поля боя и правила участия';
const PLACEHOLDER_IMAGE = '/images/operations/planet-unknown-half.jpg';
const PLACEHOLDER_NOTE = '// ДАННЫЕ ЗАСЕКРЕЧЕНЫ';

/** Хаб «Игровые Кампании»: вертикальные карточки-планеты в ряд по центру. */
export default function OperationsHub({ operations }: { operations: Operation[] }) {
  const placeholders = Math.max(0, HUB_CARD_COUNT - operations.length);

  return (
    <div className="min-h-screen bg-military-dark text-military-sand">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/" data-testid="operations-back" className={BACK_LINK_CLASS}>
          ← НА ГЛАВНУЮ
        </Link>

        <TacticalFrame stripes className="mt-2 px-5 py-5 md:px-8 md:py-6">
          <div data-testid="operations-title" className={KICKER_CLASS}>
            {'// ИГРОВЫЕ КАМПАНИИ'}
          </div>
          <h1 className="font-russo text-2xl md:text-3xl uppercase tracking-wider mt-1">
            {HUB_TITLE}
          </h1>
          <p className="font-ibm-mono text-xs text-military-taupe mt-2">{HUB_SUBTITLE}</p>
        </TacticalFrame>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 max-w-3xl mx-auto">
          {operations.map((operation) => (
            <Link
              key={operation.id}
              href={`/operations/${operation.id}`}
              data-testid="operations-hub-card"
              aria-label={operation.name}
              className="group relative block aspect-[5/8] overflow-hidden border border-military-amber/60 hover:border-military-amber transition-colors no-underline"
            >
              {/* Контраст 50% → 100% при наведении — только там, где есть hover
                  (на таче картинка всегда контрастная). Фильтр на <img>, а не на
                  карточке: надпись «ЦЕРБЕР» не должна мигать вместе с картинкой. */}
              <GitHubPagesImage
                src={operation.hubImage}
                alt=""
                fill
                className="object-cover transition-[filter] duration-300 motion-reduce:transition-none [@media(hover:hover)]:contrast-50 [@media(hover:hover)]:group-hover:contrast-100"
              />
              <span className="absolute inset-y-0 right-0 flex items-center pr-2 sm:pr-3">
                <span
                  data-testid="operations-hub-label"
                  className="font-russo leading-none text-[2.5rem] tracking-[0.3em] text-military-sand [writing-mode:vertical-rl] [text-orientation:upright]"
                >
                  {operation.hubLabel}
                </span>
              </span>
            </Link>
          ))}
          {Array.from({ length: placeholders }, (_, i) => (
            <div
              key={`placeholder-${i}`}
              data-testid="operations-hub-placeholder"
              aria-disabled="true"
              className="relative aspect-[5/8] overflow-hidden border border-military-steel/40"
            >
              <GitHubPagesImage
                src={PLACEHOLDER_IMAGE}
                alt=""
                fill
                className="object-cover opacity-60 grayscale"
              />
              <span className="absolute inset-x-0 bottom-0 bg-military-dark/80 px-3 py-2 font-ibm-mono text-[9px] uppercase tracking-[0.2em] text-military-taupe">
                {PLACEHOLDER_NOTE}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Написать страницу хаба**

`src/app/operations/page.tsx`:

```tsx
import type { Metadata } from 'next';
import OperationsHub from '@/components/operations/OperationsHub';
import { getAllOperations } from '@/lib/operations-registry';
import { operationMetadata } from '@/lib/operations-meta';

const TITLE = 'Игровые Кампании — Бронепехота';
const DESCRIPTION = 'Игровые кампании сообщества «Бронепехоты»: выбор поля боя и правила участия.';

export const metadata: Metadata = operationMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/operations',
});

export default function OperationsPage() {
  // Данные бандлятся на билде (static export) — синхронный доступ.
  return <OperationsHub operations={getAllOperations()} />;
}
```

- [ ] **Step 6: Прогнать тест и типы**

Run: `npx jest src/__tests__/components/operations/OperationsHub.test.tsx && npm run type-check`
Expected: 2 passed; type-check без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/components/operations/operationsUi.ts src/components/operations/OperationsHub.tsx src/app/operations/page.tsx src/__tests__/components/operations/OperationsHub.test.tsx
git commit -m "feat(operations): хаб «Игровые Кампании» — карточки-планеты

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 4 файла
```

---

### Task 7: Страница кампании — карта этапов и «Информация»

**Files:**
- Create: `src/components/operations/BattleStageMap.tsx` (клиентский)
- Create: `src/components/operations/OperationPage.tsx`
- Create: `src/app/operations/[id]/page.tsx`
- Test: `src/__tests__/components/operations/BattleStageMap.test.tsx`

**Interfaces:**
- Consumes: `Operation`, `OperationStage` (Task 2); `getOperation`, `operationParams` (Task 2); `operationMetadata` (Task 4); `BACK_LINK_CLASS` (Task 6); `metaDescription` (`@/lib/seo`).
- Produces: `BattleStageMap({ operation: Operation })` — default export `@/components/operations/BattleStageMap`.

По ТЗ заказчика вкладки «Этап.1 … Финал» стоят **под** картой; клик по этапу без карты заменяет карту плашкой «Командир, мы еще не изобрели машину времени».

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/components/operations/BattleStageMap.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BattleStageMap from '@/components/operations/BattleStageMap';
import { getOperation } from '@/lib/operations-registry';

const operation = getOperation('cerber')!;

describe('BattleStageMap', () => {
  it('по умолчанию — карта Этап.1 и шесть вкладок', () => {
    render(<BattleStageMap operation={operation} />);

    expect(screen.getByTestId('battle-map-image')).toHaveAttribute(
      'src',
      '/images/operations/battle-map-stage1.jpg',
    );
    expect(screen.getAllByRole('tab')).toHaveLength(6);
    expect(screen.getByTestId('stage-tab-1')).toHaveAttribute('aria-selected', 'true');
    expect(screen.queryByTestId('stage-pending')).toBeNull();
  });

  it('этап без карты — плашка «машина времени» вместо карты', async () => {
    const user = userEvent.setup();
    render(<BattleStageMap operation={operation} />);

    await user.click(screen.getByTestId('stage-tab-3'));

    expect(screen.queryByTestId('battle-map-image')).toBeNull();
    expect(screen.getByTestId('stage-pending')).toHaveTextContent(
      'Командир, мы еще не изобрели машину времени',
    );
    expect(screen.getByTestId('stage-tab-3')).toHaveAttribute('aria-selected', 'true');
  });

  it('возврат на этап с картой убирает плашку', async () => {
    const user = userEvent.setup();
    render(<BattleStageMap operation={operation} />);

    await user.click(screen.getByTestId('stage-tab-6'));
    expect(screen.getByTestId('stage-pending')).toBeInTheDocument();

    await user.click(screen.getByTestId('stage-tab-1'));
    expect(screen.getByTestId('battle-map-image')).toBeInTheDocument();
    expect(screen.queryByTestId('stage-pending')).toBeNull();
  });

  it('модификаторы этапа выводятся списком под картой', () => {
    const withModifier = {
      ...operation,
      stages: operation.stages.map((stage) =>
        stage.id === 1 ? { ...stage, modifiers: ['Туман: стрельба дальше 30 см запрещена'] } : stage,
      ),
    };
    render(<BattleStageMap operation={withModifier} />);

    expect(screen.getByTestId('stage-modifiers')).toHaveTextContent(
      'Туман: стрельба дальше 30 см запрещена',
    );
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/components/operations/BattleStageMap.test.tsx`
Expected: FAIL — `Cannot find module '@/components/operations/BattleStageMap'`.

- [ ] **Step 3: Написать BattleStageMap**

`src/components/operations/BattleStageMap.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import type { Operation, OperationStage } from '@/lib/operation-types';

interface BattleStageMapProps {
  operation: Operation;
}

const TAB_CLASS =
  'min-h-[44px] px-3 border border-military-steel/50 font-ibm-mono text-xs uppercase tracking-[0.15em] text-military-taupe hover:border-military-steel hover:text-military-sand aria-selected:border-military-amber aria-selected:text-military-amber transition-colors touch-manipulation';

/**
 * Карта боевых действий выбранного этапа + переключатель этапов под ней.
 * Этап без файла карты (ещё не наступил) — плашка «машина времени» на месте карты;
 * модификаторы этапа — списком под картой.
 */
export default function BattleStageMap({ operation }: BattleStageMapProps) {
  const [stageId, setStageId] = useState(operation.defaultStageId);
  const stage: OperationStage | undefined = operation.stages.find((s) => s.id === stageId);

  return (
    <section>
      <h2 className="font-russo text-lg md:text-xl uppercase tracking-wider">
        {operation.sectorHeading}
      </h2>

      <div
        id="battle-stage-panel"
        role="tabpanel"
        aria-labelledby={`stage-tab-${stageId}`}
        className="mt-4"
      >
        {stage?.map ? (
          <GitHubPagesImage
            data-testid="battle-map-image"
            src={stage.map}
            alt={`Карта боевых действий: ${stage.label}`}
            width={2000}
            height={1200}
            className="block h-auto w-full border border-military-steel/40"
          />
        ) : (
          <p
            data-testid="stage-pending"
            className="border border-dashed border-military-steel/50 bg-military-charcoal/40 px-5 py-14 text-center font-oswald text-lg md:text-xl text-military-amber"
          >
            {operation.timeMachineMessage}
          </p>
        )}
      </div>

      <div role="tablist" aria-label="Этапы кампании" className="mt-3 flex flex-wrap gap-2">
        {operation.stages.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            id={`stage-tab-${s.id}`}
            aria-selected={s.id === stageId}
            aria-controls="battle-stage-panel"
            data-testid={`stage-tab-${s.id}`}
            onClick={() => setStageId(s.id)}
            className={TAB_CLASS}
          >
            {s.label}
          </button>
        ))}
      </div>

      {stage && stage.modifiers.length > 0 && (
        <ul data-testid="stage-modifiers" className="mt-4 space-y-2">
          {stage.modifiers.map((modifier) => (
            <li
              key={modifier}
              className="border-l-2 border-military-rust pl-3 font-ibm-mono text-xs leading-relaxed text-military-taupe"
            >
              {modifier}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
```

- [ ] **Step 4: Написать страницу кампании**

`src/components/operations/OperationPage.tsx`:

```tsx
import Link from 'next/link';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import TacticalFrame from '@/components/tournaments/TacticalFrame';
import BattleStageMap from './BattleStageMap';
import { BACK_LINK_CLASS } from './operationsUi';
import type { Operation } from '@/lib/operation-types';

/** Формулировки заказчика — не переиначивать. */
const INFO_TITLE = 'Информация';
const INFO_BUTTON_LABEL = 'Изучить';

/** Главная страница кампании: логотип + заголовок, интро, карта этапов, «Информация». */
export default function OperationPage({ operation }: { operation: Operation }) {
  return (
    <div className="min-h-screen bg-military-dark text-military-sand">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link href="/operations" data-testid="operation-back" className={BACK_LINK_CLASS}>
          ← ИГРОВЫЕ КАМПАНИИ
        </Link>

        {/* Логотип кампании слева, крупный заголовок правее (по ТЗ заказчика). */}
        <header className="mt-2 flex items-center gap-4 md:gap-6">
          <GitHubPagesImage
            src={operation.logo}
            alt=""
            width={600}
            height={338}
            className="w-24 md:w-40 h-auto shrink-0 border border-military-steel/40"
          />
          <h1
            data-testid="operation-title"
            className="font-russo text-2xl md:text-4xl uppercase tracking-wider military-text-gradient"
          >
            {operation.name}
          </h1>
        </header>

        <p
          data-testid="operation-intro"
          className="mt-6 max-w-[65ch] font-oswald text-lg md:text-xl leading-relaxed text-military-sand/90"
        >
          {operation.intro}
        </p>

        <div className="military-divider my-8" />

        <BattleStageMap operation={operation} />

        <section className="mt-12">
          <div className="military-divider" />
          <h2 className="font-russo text-lg uppercase tracking-wider mt-6">{INFO_TITLE}</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {operation.infoBlocks.map((block) => (
              <TacticalFrame key={block.key} className="h-full">
                <Link
                  href={`/operations/${operation.id}/${block.key}`}
                  data-testid={`info-block-${block.key}`}
                  className="group flex h-full flex-col no-underline text-military-sand"
                >
                  <GitHubPagesImage
                    src={block.image}
                    alt=""
                    width={800}
                    height={500}
                    className="block w-full aspect-[8/5] object-cover"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="font-russo text-base uppercase tracking-wider transition-colors group-hover:text-military-amber">
                      {block.title}
                    </h3>
                    <p className="mt-2 font-ibm-mono text-xs leading-relaxed text-military-taupe">
                      {block.text}
                    </p>
                    <span className="mt-auto pt-4">
                      <span className="inline-flex min-h-[44px] items-center justify-center border-2 border-military-rust px-5 font-russo text-xs uppercase tracking-wider text-military-rust transition-colors group-hover:border-military-amber group-hover:text-military-amber">
                        {INFO_BUTTON_LABEL}
                      </span>
                    </span>
                  </div>
                </Link>
              </TacticalFrame>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Написать маршрут**

`src/app/operations/[id]/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationPage from '@/components/operations/OperationPage';
import { getOperation, operationParams } from '@/lib/operations-registry';
import { metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  // Реестр бандлится на билде (static export) — синхронный доступ.
  return operationParams();
}

export function generateMetadata({ params }: PageProps): Metadata {
  const operation = getOperation(params.id);
  if (!operation) return { title: 'Кампания не найдена — Бронепехота' };
  return operationMetadata({
    title: `${operation.name} — Игровые Кампании — Бронепехота`,
    description: metaDescription(operation.intro),
    path: `/operations/${operation.id}`,
  });
}

export default function Page({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }
  return <OperationPage operation={operation} />;
}
```

- [ ] **Step 6: Прогнать тест и типы**

Run: `npx jest src/__tests__/components/operations/BattleStageMap.test.tsx && npm run type-check`
Expected: 4 passed; type-check без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/components/operations/BattleStageMap.tsx src/components/operations/OperationPage.tsx "src/app/operations/[id]/page.tsx" src/__tests__/components/operations/BattleStageMap.test.tsx
git commit -m "feat(operations): страница кампании — карта этапов и блок «Информация»

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 4 файла
```

---

### Task 8: Оболочка подстраниц и страница правил

**Files:**
- Create: `src/components/operations/OperationShell.tsx`
- Create: `src/app/operations/[id]/rules/page.tsx`
- Modify: `src/app/globals.css` (вставка блока `.history-body.operation-rules` перед комментарием drop cap)
- Test: `src/__tests__/components/operations/OperationShell.test.tsx`

**Interfaces:**
- Consumes: `Operation` (Task 2); `getOperation`, `operationParams` (Task 2); `getOperationRules` (Task 3); `operationMetadata` (Task 4); `BACK_LINK_CLASS`, `KICKER_CLASS` (Task 6); `ChapterBody` (`@/components/encyclopedia/history/ChapterBody`, named export); `htmlToPlainText`, `metaDescription` (`@/lib/seo`).
- Produces: `OperationShell({ operation, kicker, title, intro?, children })` — default export `@/components/operations/OperationShell`; используют Tasks 9–10.

Типографика правил — та же, что у хроник войн: `ChapterBody` + класс `campaign-body` (подзаголовки `h2` получают префикс «//» из `globals.css`).

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/components/operations/OperationShell.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import OperationShell from '@/components/operations/OperationShell';
import { getOperation } from '@/lib/operations-registry';

describe('OperationShell', () => {
  it('«← назад» ведёт на страницу кампании; реквизит, заголовок, подводка и содержимое на месте', () => {
    render(
      <OperationShell
        operation={getOperation('cerber')!}
        kicker={'// ПРАВИЛА'}
        title="Правила"
        intro="Подводка"
      >
        <p>Содержимое страницы</p>
      </OperationShell>,
    );

    expect(screen.getByTestId('operation-back')).toHaveAttribute('href', '/operations/cerber');
    expect(screen.getByTestId('operation-subpage-title')).toHaveTextContent('Правила');
    expect(screen.getByText('// ПРАВИЛА')).toBeInTheDocument();
    expect(screen.getByText('Подводка')).toBeInTheDocument();
    expect(screen.getByText('Содержимое страницы')).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/components/operations/OperationShell.test.tsx`
Expected: FAIL — `Cannot find module '@/components/operations/OperationShell'`.

- [ ] **Step 3: Написать оболочку**

`src/components/operations/OperationShell.tsx`:

```tsx
import Link from 'next/link';
import type { ReactNode } from 'react';
import TacticalFrame from '@/components/tournaments/TacticalFrame';
import type { Operation } from '@/lib/operation-types';
import { BACK_LINK_CLASS, KICKER_CLASS } from './operationsUi';

interface OperationShellProps {
  operation: Operation;
  /** Строка-реквизит над заголовком: '// ПРАВИЛА'. */
  kicker: string;
  title: string;
  /** Подводка заказчика под заголовком. */
  intro?: string;
  children: ReactNode;
}

/** Оболочка подстраниц кампании (правила / карта / участники): «← назад» + шапка-ведомость. */
export default function OperationShell({ operation, kicker, title, intro, children }: OperationShellProps) {
  return (
    <div className="min-h-screen bg-military-dark text-military-sand">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Link
          href={`/operations/${operation.id}`}
          data-testid="operation-back"
          className={BACK_LINK_CLASS}
        >
          {`← ${operation.name.toUpperCase()}`}
        </Link>

        <TacticalFrame stripes className="mt-2 px-5 py-5 md:px-8 md:py-6">
          <div className={KICKER_CLASS}>{kicker}</div>
          <h1
            data-testid="operation-subpage-title"
            className="font-russo text-2xl md:text-3xl uppercase tracking-wider mt-1"
          >
            {title}
          </h1>
          {intro && (
            <p className="mt-3 max-w-[65ch] font-oswald text-base md:text-lg leading-relaxed text-military-taupe">
              {intro}
            </p>
          )}
        </TacticalFrame>

        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Написать страницу правил**

`src/app/operations/[id]/rules/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterBody } from '@/components/encyclopedia/history/ChapterBody';
import OperationShell from '@/components/operations/OperationShell';
import { getOperationRules } from '@/lib/operations-content';
import { getOperation, operationParams } from '@/lib/operations-registry';
import { htmlToPlainText, metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  return operationParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const operation = getOperation(params.id);
  const rules = await getOperationRules(params.id);
  if (!operation || !rules) return { title: 'Страница не найдена — Бронепехота' };
  return operationMetadata({
    title: `${rules.title} — Бронепехота`,
    description: metaDescription(htmlToPlainText(rules.bodyHtml)),
    path: `/operations/${operation.id}/rules`,
  });
}

export default async function RulesPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  const rules = await getOperationRules(params.id);
  if (!operation || !rules) {
    notFound();
  }

  return (
    <OperationShell operation={operation} kicker={'// ПРАВИЛА'} title={rules.title}>
      <article className="folded-paper military-corners px-5 py-6 md:px-8">
        {/* Build-time sanitized HTML (общий конвейер campaigns). */}
        <ChapterBody html={rules.bodyHtml} chapterNumber={null} chronicle className="campaign-body operation-rules" />
      </article>
    </OperationShell>
  );
}
```

- [ ] **Step 5: Вернуть спискам маркеры и нумерацию**

Preflight Tailwind сбрасывает `list-style`, и в `.history-body` списки правил рендерятся без маркеров — а текст заказчика опирается на нумерацию (требования к отчёту 1–7). Инструментом Edit вставить блок **перед** комментарием drop cap в `src/app/globals.css` (вхождение единственное).

old:
```
/* Drop cap on the first paragraph of CHRONICLE chapters (no group).
```
new:
```
/* Списки в правилах игровых кампаний (/operations/<id>/rules): preflight сбрасывает
   маркеры, а текст заказчика опирается на нумерацию (требования к отчёту 1–7). */
.history-body.operation-rules ul,
.history-body.operation-rules ol {
  padding-left: 1.5rem;
}
.history-body.operation-rules ul {
  list-style: disc;
}
.history-body.operation-rules ol {
  list-style: decimal;
}
.history-body.operation-rules li {
  padding-left: 0.25rem;
}
.history-body.operation-rules li + li {
  margin-top: 0.4em;
}
.history-body.operation-rules li::marker {
  color: #ea580c;
  font-family: var(--font-ibm-mono), monospace;
}

/* Drop cap on the first paragraph of CHRONICLE chapters (no group).
```

- [ ] **Step 6: Прогнать тест и типы**

Run: `npx jest src/__tests__/components/operations/OperationShell.test.tsx && npm run type-check`
Expected: 1 passed; type-check без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/components/operations/OperationShell.tsx "src/app/operations/[id]/rules/page.tsx" src/__tests__/components/operations/OperationShell.test.tsx src/app/globals.css
git commit -m "feat(operations): страница правил кампании и оболочка подстраниц

Списки в правилах — с маркерами и нумерацией (preflight их сбрасывает).

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 4 файла
```

---

### Task 9: Карта планеты с зумом

**Files:**
- Create: `src/components/operations/PlanetMapZoom.tsx` (клиентский)
- Create: `src/app/operations/[id]/map/page.tsx`
- Test: `src/__tests__/components/operations/PlanetMapZoom.test.tsx`

**Interfaces:**
- Consumes: `Operation` (Task 2); `getOperation`, `operationParams` (Task 2); `operationMetadata` (Task 4); `OperationShell` (Task 8); `Point`, `Size`, `ZoomState`, `clampOffset`, `pinchScale`, `zoomAround` (Task 5); `metaDescription` (`@/lib/seo`).
- Produces: `PlanetMapZoom({ src: string; alt: string; width: number; height: number })` — default export `@/components/operations/PlanetMapZoom`.

Гоччи, учтённые в коде:
- **Колесо** — нативный слушатель `{ passive: false }` через `ref`: React регистрирует `onWheel` как passive, и `preventDefault()` там не срабатывает (страница скроллится вместо зума).
- **Щипок** — Pointer Events + `touch-action: none` на рамке (в `viewport` сайта `userScalable: false`, браузерный жест отключён).
- **Размер рамки** — по монтированию и `resize` окна; без `ResizeObserver` (в jsdom его нет).

Перетаскивание и щипок проверяются e2e и на устройстве (Task 11): jsdom 26 не реализует `PointerEvent` и `setPointerCapture`.

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/components/operations/PlanetMapZoom.test.tsx`:

```tsx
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
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/components/operations/PlanetMapZoom.test.tsx`
Expected: FAIL — `Cannot find module '@/components/operations/PlanetMapZoom'`.

- [ ] **Step 3: Написать PlanetMapZoom**

`src/components/operations/PlanetMapZoom.tsx`:

```tsx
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

const HINT = 'колесо · перетаскивание · щипок';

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
      e.preventDefault();
      const rect = frame.getBoundingClientRect();
      setView((v) =>
        zoomAround(
          v,
          e.deltaY < 0 ? v.scale * STEP : v.scale / STEP,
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
        <span className="ml-auto font-ibm-mono text-[10px] uppercase tracking-[0.2em] text-military-taupe">
          {HINT}
        </span>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Прогнать тест компонента**

Run: `npx jest src/__tests__/components/operations/PlanetMapZoom.test.tsx`
Expected: 4 passed.

- [ ] **Step 5: Написать страницу карты**

`src/app/operations/[id]/map/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationShell from '@/components/operations/OperationShell';
import PlanetMapZoom from '@/components/operations/PlanetMapZoom';
import { getOperation, operationParams } from '@/lib/operations-registry';
import { metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  return operationParams();
}

export function generateMetadata({ params }: PageProps): Metadata {
  const operation = getOperation(params.id);
  if (!operation) return { title: 'Страница не найдена — Бронепехота' };
  return operationMetadata({
    title: `${operation.mapPage.title} — ${operation.name} — Бронепехота`,
    description: metaDescription(operation.mapPage.intro),
    path: `/operations/${operation.id}/map`,
  });
}

export default function MapPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }
  const { title, intro, image, width, height, video } = operation.mapPage;

  return (
    <OperationShell operation={operation} kicker={'// КАРТА ПЛАНЕТЫ'} title={title} intro={intro}>
      <PlanetMapZoom src={image} alt={title} width={width} height={height} />
      {/* Слот под видео об истории планеты: заполнится, когда заказчик пришлёт ссылку. */}
      {video && (
        <div className="mt-6 aspect-video border border-military-steel/40">
          <iframe
            data-testid="operation-video"
            src={video}
            title={title}
            className="h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      )}
    </OperationShell>
  );
}
```

- [ ] **Step 6: Прогнать типы**

Run: `npm run type-check`
Expected: без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/components/operations/PlanetMapZoom.tsx "src/app/operations/[id]/map/page.tsx" src/__tests__/components/operations/PlanetMapZoom.test.tsx
git commit -m "feat(operations): карта планеты с зумом (колесо, перетаскивание, щипок)

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 3 файла
```

---

### Task 10: Страница участников — ведомость

**Files:**
- Create: `src/components/operations/ParticipantsTable.tsx`
- Create: `src/app/operations/[id]/players/page.tsx`
- Test: `src/__tests__/components/operations/ParticipantsTable.test.tsx`

**Interfaces:**
- Consumes: `OperationParticipant`, `ParticipantSide` (Task 2); `getOperation`, `getSortedParticipants`, `operationParams` (Task 2); `operationMetadata` (Task 4); `OperationShell` (Task 8); `metaDescription` (`@/lib/seo`).
- Produces: `ParticipantsTable({ participants: OperationParticipant[]; rulesHref: string })` — default export `@/components/operations/ParticipantsTable`. Сортировку делает реестр (`getSortedParticipants`); таблица рисует переданный порядок.

Колонки — по ТЗ: Игрок · Боёв сыграно · Чаще побеждал за · *Примечание. «Чаще побеждал за» — знак стороны (`logo-imper.png` = Империя, `logo-prot.png` = Протекторат; имена файлов — от заказчика) или текст «ничья».

- [ ] **Step 1: Написать падающий тест**

`src/__tests__/components/operations/ParticipantsTable.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react';
import ParticipantsTable from '@/components/operations/ParticipantsTable';
import type { OperationParticipant } from '@/lib/operation-types';

// Намеренно не отсортирован: порядок задаёт реестр, таблица его не меняет.
const ROWS: OperationParticipant[] = [
  { name: 'Вася Пупкин', battles: 4, side: 'draw' },
  { name: 'Степа «Эль»', battles: 7, side: 'polaris', note: 'Мастер пера' },
  { name: 'Neo', battles: 5, side: 'protectorate' },
];

describe('ParticipantsTable', () => {
  it('строки в переданном порядке: имя, боёв, знак стороны или «ничья»', () => {
    render(<ParticipantsTable participants={ROWS} rulesHref="/operations/cerber/rules" />);

    const rows = screen.getAllByTestId('participant-row');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Вася Пупкин');
    expect(rows[0]).toHaveTextContent('ничья');
    expect(rows[1]).toHaveTextContent('Степа «Эль»');
    expect(rows[1]).toHaveTextContent('7');
    expect(screen.getByAltText('Империя')).toHaveAttribute('src', '/images/operations/logo-imper.png');
    expect(screen.getByAltText('Протекторат')).toHaveAttribute('src', '/images/operations/logo-prot.png');
  });

  it('шапка — четыре колонки по ТЗ; примечание показывается в строке', () => {
    render(<ParticipantsTable participants={ROWS} rulesHref="/operations/cerber/rules" />);

    const head = screen.getByTestId('participants-table').querySelector('thead')!;
    expect(head).toHaveTextContent('Игрок');
    expect(head).toHaveTextContent('Боёв сыграно');
    expect(head).toHaveTextContent('Чаще побеждал за');
    expect(head).toHaveTextContent('*Примечание');
    expect(screen.getAllByTestId('participant-row')[1]).toHaveTextContent('Мастер пера');
  });

  it('нет участников — пустое состояние со ссылкой на правила вместо таблицы', () => {
    render(<ParticipantsTable participants={[]} rulesHref="/operations/cerber/rules" />);

    expect(screen.getByTestId('participants-empty')).toHaveTextContent('Пока ни одного боя');
    expect(screen.getByTestId('participants-rules-link')).toHaveAttribute('href', '/operations/cerber/rules');
    expect(screen.queryByTestId('participants-table')).toBeNull();
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx jest src/__tests__/components/operations/ParticipantsTable.test.tsx`
Expected: FAIL — `Cannot find module '@/components/operations/ParticipantsTable'`.

- [ ] **Step 3: Написать таблицу**

`src/components/operations/ParticipantsTable.tsx`:

```tsx
import Link from 'next/link';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import type { OperationParticipant, ParticipantSide } from '@/lib/operation-types';

const SIDE_META: Record<Exclude<ParticipantSide, 'draw'>, { label: string; icon: string }> = {
  polaris: { label: 'Империя', icon: '/images/operations/logo-imper.png' },
  protectorate: { label: 'Протекторат', icon: '/images/operations/logo-prot.png' },
};

const DRAW_LABEL = 'ничья';
const EMPTY_TEXT = 'Пока ни одного боя. Станьте первыми — карта ждет своих героев!';

interface ParticipantsTableProps {
  participants: OperationParticipant[];
  /** Ссылка на правила из пустого состояния. */
  rulesHref: string;
}

/** Ведомость участников кампании (по образцу таблицы «Турниров»). */
export default function ParticipantsTable({ participants, rulesHref }: ParticipantsTableProps) {
  if (participants.length === 0) {
    return (
      <div
        data-testid="participants-empty"
        className="border border-dashed border-military-steel/50 bg-military-charcoal/40 p-6 text-center"
      >
        <p className="font-oswald text-lg leading-relaxed text-military-sand">{EMPTY_TEXT}</p>
        <Link
          href={rulesHref}
          data-testid="participants-rules-link"
          className="mt-2 inline-block min-h-[44px] leading-[44px] font-ibm-mono text-[10px] uppercase tracking-[0.25em] text-military-rust transition-colors hover:text-military-amber no-underline"
        >
          {'// КАК НАЧАТЬ БОЙ'}
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table data-testid="participants-table" className="w-full border-collapse font-ibm-mono text-sm">
        <thead>
          <tr className="border-b-2 border-military-steel/40 text-left text-[10px] uppercase tracking-[0.2em] text-military-taupe">
            <th className="py-2 pr-2 font-normal">Игрок</th>
            <th className="py-2 pr-2 font-normal">Боёв сыграно</th>
            <th className="py-2 pr-2 font-normal">Чаще побеждал за</th>
            <th className="py-2 font-normal hidden md:table-cell">*Примечание</th>
          </tr>
        </thead>
        <tbody>
          {participants.map((participant, i) => {
            const side = participant.side === 'draw' ? null : SIDE_META[participant.side];
            return (
              <tr
                key={`${i}-${participant.name}`}
                data-testid="participant-row"
                className="border-b border-military-steel/20 hover:bg-military-charcoal/60 transition-colors"
              >
                <td className="py-2.5 pr-2 font-russo text-sm uppercase text-military-sand">
                  {participant.name}
                </td>
                <td className="py-2.5 pr-2 tabular-nums">{participant.battles}</td>
                <td className="py-2.5 pr-2">
                  {side ? (
                    <span className="inline-flex items-center gap-2">
                      <GitHubPagesImage
                        src={side.icon}
                        alt={side.label}
                        width={28}
                        height={28}
                        className="h-7 w-7 object-contain"
                      />
                      <span>{side.label}</span>
                    </span>
                  ) : (
                    DRAW_LABEL
                  )}
                </td>
                <td className="py-2 hidden md:table-cell text-military-taupe">
                  {participant.note ?? ''}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

- [ ] **Step 4: Прогнать тест компонента**

Run: `npx jest src/__tests__/components/operations/ParticipantsTable.test.tsx`
Expected: 3 passed.

- [ ] **Step 5: Написать страницу участников**

`src/app/operations/[id]/players/page.tsx`:

```tsx
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationShell from '@/components/operations/OperationShell';
import ParticipantsTable from '@/components/operations/ParticipantsTable';
import { getOperation, getSortedParticipants, operationParams } from '@/lib/operations-registry';
import { metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  return operationParams();
}

export function generateMetadata({ params }: PageProps): Metadata {
  const operation = getOperation(params.id);
  if (!operation) return { title: 'Страница не найдена — Бронепехота' };
  return operationMetadata({
    title: `${operation.playersPage.title} — ${operation.name} — Бронепехота`,
    description: metaDescription(operation.playersPage.intro),
    path: `/operations/${operation.id}/players`,
  });
}

export default function PlayersPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }

  return (
    <OperationShell
      operation={operation}
      kicker={'// УЧАСТНИКИ'}
      title={operation.playersPage.title}
      intro={operation.playersPage.intro}
    >
      <ParticipantsTable
        participants={getSortedParticipants(operation)}
        rulesHref={`/operations/${operation.id}/rules`}
      />
    </OperationShell>
  );
}
```

- [ ] **Step 6: Прогнать типы**

Run: `npm run type-check`
Expected: без ошибок.

- [ ] **Step 7: Закоммитить**

```bash
git add src/components/operations/ParticipantsTable.tsx "src/app/operations/[id]/players/page.tsx" src/__tests__/components/operations/ParticipantsTable.test.tsx
git commit -m "feat(operations): участники кампании — ведомость и пустое состояние

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 3 файла
```

---

### Task 10b: Дизайн-полировка (добавлено при исполнении)

**Why:** по CLAUDE.md новые страницы проходят навык `frontend-design`; его чек-лист прогнан по собранным экранам — три правки ниже, всё остальное в этих файлах не менять.**Files:**
- Modify: `src/components/operations/BattleStageMap.tsx`
- Modify: `src/components/operations/PlanetMapZoom.tsx`
- Test: `src/__tests__/components/operations/BattleStageMap.test.tsx` (добавить один `it`)

## Что меняется и почему

1. **Вкладки этапов кодируют состояние.** Этапы — настоящая последовательность, и в данных
   у каждого есть состояние (`map`: карта есть / `null` — ещё не наступил). Сейчас все
   вкладки выглядят одинаково. Этапы без карты получают пунктирную рамку и более тихий
   текст — видно, где кампания находится, без клика.
2. **Плашка «машина времени»** — самый характерный момент страницы, а нарисована как типовая
   «пустышка» (пунктирная рамка). Заменяется на поле с диагональной штриховкой и угловыми
   скобками сайта (`TacticalFrame stripes`) — и, главное, той же пропорции 5:3, что карта:
   сейчас при клике на «ненаступивший» этап плашка ниже карты, и вкладки прыгают вверх.
3. **Подсказка под картой планеты** — «колесо · перетаскивание · щипок»: строка через средние
   точки, капсом с разрядкой — штамп из чек-листа навыка. Заменяется обычным предложением.

## Шаг 1. Добавить падающий тест

В `src/__tests__/components/operations/BattleStageMap.test.tsx`, внутрь `describe('BattleStageMap', …)`,
последним блоком:

```tsx
  it('этапы без карты помечены пунктиром — видно, где кампания сейчас', () => {
    render(<BattleStageMap operation={operation} />);

    expect(screen.getByTestId('stage-tab-1')).not.toHaveClass('border-dashed');
    expect(screen.getByTestId('stage-tab-3')).toHaveClass('border-dashed');
    expect(screen.getByTestId('stage-tab-6')).toHaveClass('border-dashed');
  });
```

Run: `npx jest src/__tests__/components/operations/BattleStageMap.test.tsx`
Expected: FAIL — 1 failed (у `stage-tab-3` нет класса `border-dashed`), 4 passed.

## Шаг 2. `BattleStageMap.tsx`

2a. Импорт — добавить строку после импорта `GitHubPagesImage`:

```tsx
import TacticalFrame from '@/components/tournaments/TacticalFrame';
```

2b. Заменить константу `TAB_CLASS` (всю, дословно) на четыре:

было:
```tsx
const TAB_CLASS =
  'min-h-[44px] px-3 border border-military-steel/50 font-ibm-mono text-xs uppercase tracking-[0.15em] text-military-taupe hover:border-military-steel hover:text-military-sand aria-selected:border-military-amber aria-selected:text-military-amber transition-colors touch-manipulation';
```
стало:
```tsx
const TAB_BASE =
  'min-h-[44px] px-3 border font-ibm-mono text-xs uppercase tracking-[0.15em] transition-colors touch-manipulation';
/** Этап с картой. */
const TAB_OPEN =
  'border-military-steel/50 text-military-taupe hover:border-military-steel hover:text-military-sand';
/** Этап ещё не наступил (карты нет) — пунктир: видно, где кампания сейчас. */
const TAB_PENDING =
  'border-dashed border-military-steel/40 text-military-taupe/60 hover:border-military-steel/70 hover:text-military-taupe';
const TAB_ACTIVE = 'aria-selected:border-military-amber aria-selected:text-military-amber';
```

2c. У кнопки вкладки заменить `className={TAB_CLASS}` на:

```tsx
            className={`${TAB_BASE} ${s.map ? TAB_OPEN : TAB_PENDING} ${TAB_ACTIVE}`}
```

2d. Плашку (ветка `) : (` элемента `stage?.map ? … : …`) заменить целиком:

было:
```tsx
          <p
            data-testid="stage-pending"
            className="border border-dashed border-military-steel/50 bg-military-charcoal/40 px-5 py-14 text-center font-oswald text-lg md:text-xl text-military-amber"
          >
            {operation.timeMachineMessage}
          </p>
```
стало:
```tsx
          {/* Та же пропорция, что у карты (5:3): вкладки под ней не прыгают при переключении этапа. */}
          <TacticalFrame stripes className="flex aspect-[5/3] items-center justify-center px-5">
            <p
              data-testid="stage-pending"
              className="text-center font-oswald text-lg md:text-xl text-military-amber"
            >
              {operation.timeMachineMessage}
            </p>
          </TacticalFrame>
```

`data-testid="stage-pending"` и текст плашки не меняются — на них опираются e2e и существующий юнит-тест.

## Шаг 3. `PlanetMapZoom.tsx`

3a. Константу:

было: `const HINT = 'колесо · перетаскивание · щипок';`
стало: `const HINT = 'Приближайте колесом мыши или щипком, двигайте карту перетаскиванием.';`

3b. В блоке кнопок удалить `<span className="ml-auto font-ibm-mono text-[10px] uppercase tracking-[0.2em] text-military-taupe">{HINT}</span>`
(вместе с ним) и сразу **после закрывающего `</div>` этого блока** добавить:

```tsx
      <p className="mt-2 font-oswald text-sm leading-relaxed text-military-taupe">{HINT}</p>
```

## Шаг 4. Проверка

```bash
npx jest src/__tests__/components/operations/BattleStageMap.test.tsx src/__tests__/components/operations/PlanetMapZoom.test.tsx
npm run type-check
npx next lint --file src/components/operations/BattleStageMap.tsx --file src/components/operations/PlanetMapZoom.tsx --file src/__tests__/components/operations/BattleStageMap.test.tsx
```

Expected: BattleStageMap 5 passed, PlanetMapZoom 4 passed; type-check и линт чистые.

## Шаг 5. Коммит

```bash
git add src/components/operations/BattleStageMap.tsx src/components/operations/PlanetMapZoom.tsx src/__tests__/components/operations/BattleStageMap.test.tsx
git commit -m "style(operations): этапы — пунктир для ненаступивших, плашка без прыжка вёрстки, подсказка карты предложением

Дизайн-полировка по чек-листу frontend-design: состояние этапов видно из данных,
плашка «машина времени» той же пропорции, что карта (вкладки не прыгают),
подсказка зума — обычным предложением вместо строки через средние точки.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 3 файла
```

Примечание контроллера: JSX-комментарий в «стало» для плашки нельзя ставить первой строкой внутри ветки `) : (` тернарника (контекст выражения) — он ставится строкой выше, в JSX-потомках панели, сразу перед условием. Так и сделано в коммите `6aa00cb`.

---

### Task 11: E2E — operations.spec.ts

**Files:**
- Create: `e2e/operations.spec.ts`

**Interfaces:**
- Consumes: все страницы Tasks 6–10; хелпер `clearStorage` (`./helpers/setup`); на лендинге — отсутствие ссылок на раздел (Global Constraints).
- Produces: 11 тестов (2 хаб, 3 кампания, 2 карта, 1 участники, 1 «скрыто до запуска», 2 мобайл). (после Task 13 — 12: добавлен тест `noindex`).

`/sitemap.xml` HTTP-ом не проверяем: в `next dev` при `output: 'export'` metadata-роут отдаёт 500 (та же среда и в CI). Охрана «раздела нет в sitemap» — юнит-тест в Task 4.

Селекторы — `getByTestId` → `getByRole` → `getByText`. Без `waitForTimeout`: авто-ожидания Playwright сами поллят до 5 с. Селектор приоритет и правила — в CLAUDE.md (`E2E test conventions`).

- [ ] **Step 1: Написать спек**

`e2e/operations.spec.ts`:

```ts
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
    await expect(page.getByText('адрес появится позже')).toBeVisible();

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
  test('на лендинге нет входа в раздел', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('a[href^="/operations"]')).toHaveCount(0);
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
```

- [ ] **Step 2: Прогнать локально (свой дев-сервер на :3001)**

CI — источник истины, но локально сюит гоняется (~1–2 мин) так. Порядок строгий: сервер — отдельной фоновой командой; пока он не готов, сюит не стартует.

```bash
# 0) чей сервер на :3001? Соседние сессии делят порты 3000–3003.
pid=$(lsof -ti:3001 || true); [ -n "$pid" ] && ls -l /proc/$pid/cwd
```

Если там чужой репозиторий — все шаги ниже с `E2E_PORT=3002` (и `:3002` в curl).

```bash
# 1) ФОНОВОЙ командой (run_in_background), отдельным вызовом — не в одном вызове с pkill/rm:
npm run dev:e2e
```

```bash
# 2) Дождаться готовности и прогреть маршруты (первая компиляция — 30–60 с на маршрут):
for path in / /operations /operations/cerber /operations/cerber/rules /operations/cerber/map /operations/cerber/players; do
  printf '%-36s %s\n' "$path" "$(curl -s -o /dev/null -w '%{http_code}' --max-time 120 "http://localhost:3001$path")"
done
```

Expected: везде `200`.

```bash
# 3) Сюит — на переднем плане (timeout вызова ≥ 300000 мс):
npx playwright test e2e/operations.spec.ts
```

Expected: `11 passed` (после Task 13 — `12 passed`).

```bash
# 4) Остановить свой дев-сервер (шаблон [n]ext — чтобы pkill не убил собственный шелл):
pkill -9 -f "[n]ext dev"
```

- [ ] **Step 3: Проверить руками на телефоне щипок (не автоматизируется в этом окружении)**

Открыть `http://<ip-машины>:3000/operations/cerber/map` с телефона: два пальца — зум к середине щипка, один палец — панорама, страница при этом не скроллится и не масштабируется браузером. Найти и записать в отчёт о выполнении; если поведение неверное — чинить в `PlanetMapZoom.tsx` (математика покрыта юнит-тестами Task 5).

- [ ] **Step 4: Закоммитить**

```bash
git add e2e/operations.spec.ts
git commit -m "test(e2e): Игровые Кампании — operations.spec.ts

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 1 файл
```

---

### Task 12: Документация и финальная приёмка

**Files:**
- Modify: `CLAUDE.md` (три правки: строка E2E-таблицы, устаревшее упоминание `remark-html`, новый абзац о разделе)

**Interfaces:**
- Consumes: всё, что собрано в Tasks 1–11.
- Produces: актуальная карта раздела для будущих сессий.

- [ ] **Step 1: Поправить устаревшее упоминание конвейера markdown**

В `CLAUDE.md` абзац `**Campaigns (Хроники войн)**` говорит про `remark-html` — его в проекте нет (реальный конвейер — `renderMarkdownToSanitizedHtml` в `campaigns.ts`; раздел кампаний его переиспользует). Инструментом Edit, ровно это вхождение:

old:
```
via **dynamically-imported** `remark`/`remark-gfm`/`remark-html` (dynamic import keeps the module Jest-importable
```
new:
```
via **dynamically-imported** `remark`/`remark-gfm` → `remark-rehype` → `rehype-sanitize` → `rehype-stringify` (`renderMarkdownToSanitizedHtml`; dynamic import keeps the module Jest-importable
```

- [ ] **Step 2: Добавить абзац о разделе**

Инструментом Edit: найти единственное вхождение конца абзаца про Campaigns и дописать после него новый абзац.

old:
```
in-app content must live under `src/` and be build-imported.
```
new:
```
in-app content must live under `src/` and be build-imported.

**Игровые Кампании (`/operations`)** — community campaigns hub (спека `docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md`). Data: `src/data/operations/<id>.json` + `operations-registry.ts` (`getAllOperations`, `getOperation`, `getStage`, `getSortedParticipants`, `operationParams` — for `generateStaticParams` on every `[id]` page); этап с `map: null` = «ещё не наступил» (плашка «машина времени»). Rules: `src/content/operations/<id>/rules.md` via `operations-content.ts` (reuses `renderMarkdownToSanitizedHtml`; unit-test only the sync `getOperationRulesMeta`). Routes: `/operations`, `/operations/[id]`, `/operations/[id]/{rules,map,players}`; components in `src/components/operations/`; map-zoom math in `src/lib/map-zoom.ts`. **Скрыто до запуска** (владелец, 2026-12-13): no landing link, no `sitemap.ts` rows, `robots: noindex` from `operations-meta.ts`. Запуск = модуль на лендинге + строки в sitemap + убрать `robots` (+ обновить e2e «скрыто до запуска» в `operations.spec.ts`). **Тексты — дословно от заказчика** (Артём Леваков): правятся только очевидные ошибки, канон правок — Приложения А/Б спеки. Новые карты этапов = файл в `public/images/operations/` + правка `map` в JSON. Гоччи: в `tsconfig` `target: es5` без `downlevelIteration` — итераторы (`Map.values()`) не растягивать спредом, только `Array.from`; `/sitemap.xml` в `next dev` отдаёт 500 (`output: 'export'` + metadata-роут) — содержимое sitemap проверять юнит-тестом (импорт `sitemap()`), не HTTP.
```

- [ ] **Step 3: Добавить строку в таблицу E2E-покрытия**

Инструментом Edit, ровно это вхождение:

old:
```
| Campaigns (Хроники войн) | `campaigns.spec.ts` | 3 |
```
new:
```
| Campaigns (Хроники войн) | `campaigns.spec.ts` | 3 |
| Game campaigns (Игровые Кампании) | `operations.spec.ts` | 12 |
```

- [ ] **Step 4: Финальная проверка**

```bash
npm run validate
```

Expected: `type-check` без ошибок, `lint` без ошибок и предупреждений от новых файлов, все юнит-тесты зелёные. Новые юнит-тесты: 11 (registry) + 7 (content) + 3 (meta + охрана sitemap) + 10 (map-zoom) + 2 (hub) + 5 (stage map) + 1 (shell) + 7 (zoom) + 3 (table) = **49** (после Task 13; на момент задачи — 45).

- [ ] **Step 5: Сверить, что в ветке нет лишнего**

```bash
git diff --stat origin/main...HEAD
git status --short | grep -v '^??' | grep -v card_matcher_gen || true
```

Expected: в диффе против `origin/main` — только файлы раздела (ассеты, `src/lib/operation*`, `src/lib/map-zoom.ts`, `src/data/operations`, `src/content/operations`, `src/components/operations`, `src/app/operations`, `src/app/globals.css`, тесты, `e2e/operations.spec.ts`, `CLAUDE.md`, спека и план). **Не должно быть:** `src/app/sitemap.ts`, `src/components/landing/*`, `src/lib/analytics*`. Единственная незакоммиченная правка вне раздела — чужая `tools/card_matcher_gen.py`.

- [ ] **Step 6: Закоммитить**

```bash
git add CLAUDE.md
git commit -m "docs: CLAUDE.md — раздел «Игровые Кампании»; актуальный конвейер markdown

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git show --stat --format= HEAD   # 1 файл
```

---

### Task 13: Волна правок по финальному ревью (добавлено при исполнении)

Финальное ревью всей ветки вернуло «к слиянию — с правками». Здесь — всё, что решено чинить,
одной волной. Ничего кроме перечисленного не менять.

**Files:**
- Modify: `src/components/operations/PlanetMapZoom.tsx` — обработчик колеса
- Modify: `src/components/operations/BattleStageMap.tsx` — `overflow-hidden` у плашки
- Modify: `src/components/operations/ParticipantsTable.tsx` — `scope="col"` у `<th>`
- Modify: `src/lib/operations-meta.ts` — только docstring (чек-лист запуска)
- Test: `src/__tests__/components/operations/PlanetMapZoom.test.tsx` (+3 `it`), `src/__tests__/lib/operations-registry.test.ts` (+1 `it`), `e2e/operations.spec.ts` (+`beforeEach`, +1 `test`)
- Docs: `CLAUDE.md`, `docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md`, `docs/superpowers/plans/2026-12-13-operations-game-campaigns.md`

**Что чиним и почему (номера — из отчёта финального ревью):**
- Important 1 — рецепт запуска в документации неполный: при запуске (или раньше, с приходом почты) краснеют юнит-тест `operations-meta`, юнит-тест `operations-content` и e2e правил.
- Important 2 — `noindex` пяти страниц никак не проверен тестом.
- Important 3 — зум колесом: фиксированный шаг на событие; трекпад шлёт десятки мелких событий, и жест прыгает к потолку. Заодно закрывает мелочь «`deltaY === 0` зумит».
- Minor 5 — JSON кампании правят руками на каждом этапе, а приведение `as unknown as Operation` не проверяет форму: добавляем тест целостности сида.
- Minor 12/13 — расхождение спеки с реализацией после полировки; отсутствие указателя на генератор `rules.md`; `scope="col"`; `overflow-hidden`.

**НЕ трогать Приложения А, Б, В спеки** — от них зависит генератор `rules.md`.

#### Шаг 1. Тесты (сначала красные)

1a. `src/__tests__/components/operations/PlanetMapZoom.test.tsx` — сразу после строки

```ts
const transform = () => screen.getByTestId('planet-map-image').getAttribute('style') ?? '';
```

добавить:

```ts
const scaleOf = () => Number(/scale\(([^)]+)\)/.exec(transform())![1]);
```

и последними блоками внутри `describe('PlanetMapZoom', …)` (после теста «сброс возвращает исходный вид»):

```tsx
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
```

1b. `src/__tests__/lib/operations-registry.test.ts` — в конец файла (новый `describe`):

```ts

describe('operations-registry: целостность сида (JSON правят руками на каждом этапе)', () => {
  it('id этапов уникальны, defaultStageId ведёт на этап с картой, стороны участников допустимы', () => {
    for (const operation of getAllOperations()) {
      const ids = operation.stages.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(getStage(operation, operation.defaultStageId)?.map).toBeTruthy();
      for (const participant of operation.participants) {
        expect(['polaris', 'protectorate', 'draw']).toContain(participant.side);
      }
    }
  });
});
```

1c. Run: `npx jest src/__tests__/components/operations/PlanetMapZoom.test.tsx src/__tests__/lib/operations-registry.test.ts`

Expected: PlanetMapZoom — 2 failed (трекпад: старый код даст `1.25^4 = 2.44…`; строки: старый код игнорирует величину), 5 passed; registry — 11 passed (тест целостности сразу зелёный: он охраняет будущие правки JSON, RED-фазы у него нет).

#### Шаг 2. Обработчик колеса — `src/components/operations/PlanetMapZoom.tsx`

было:
```ts
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = frame.getBoundingClientRect();
      setView((v) =>
        zoomAround(
          v,
          e.deltaY < 0 ? v.scale * STEP : v.scale / STEP,
          { x: e.clientX - rect.left, y: e.clientY - rect.top },
          { width: rect.width, height: rect.height },
        ),
      );
    };
```
стало:
```ts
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
```

Run: `npx jest src/__tests__/components/operations/PlanetMapZoom.test.tsx`
Expected: 7 passed.

#### Шаг 3. Две мелочи в разметке

3a. `src/components/operations/BattleStageMap.tsx`:
было `<TacticalFrame stripes className="flex aspect-[5/3] items-center justify-center px-5">`
стало `<TacticalFrame stripes className="flex aspect-[5/3] items-center justify-center overflow-hidden px-5">`

3b. `src/components/operations/ParticipantsTable.tsx`: у всех четырёх `<th>` добавить `scope="col"` сразу после `<th`:
`<th className="py-2 pr-2 font-normal">` → `<th scope="col" className="py-2 pr-2 font-normal">` (три вхождения) и
`<th className="py-2 font-normal hidden md:table-cell">` → `<th scope="col" className="py-2 font-normal hidden md:table-cell">`.

Run: `npx jest src/__tests__/components/operations` → 18 passed (BattleStageMap 5, OperationShell 1, OperationsHub 2, PlanetMapZoom 7, ParticipantsTable 3).

#### Шаг 4. E2E — `e2e/operations.spec.ts`

было:
```ts
test.describe('Игровые Кампании: скрыто до запуска', () => {
  test('на лендинге нет входа в раздел', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    await expect(page.locator('a[href^="/operations"]')).toHaveCount(0);
  });

});
```
стало:
```ts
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
```

Прогон локально — протокол тот же, что в задаче 11, с одним уточнением по остановке:

1. `ss -ltnH 'sport = :3001' | wc -l` и `curl -s -o /dev/null -w '%{http_code}' --max-time 3 http://localhost:3001/` — порт должен быть свободен (curl выходит с кодом 7). Если там чужой сервер — остановиться и сообщить.
2. Запустить сервер **отдельной фоновой командой**: `timeout 900 npm run dev:e2e` (упадёт сам через 15 минут).
3. Прогреть маршруты циклом curl (как в плане), все — 200.
4. `npx playwright test e2e/operations.spec.ts` — Expected: **12 passed**.
5. Остановить сервер **по PID**, не по имени: `pid=$(ss -ltnpH 'sport = :3001' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)`; далее вверх по цепочке родителей (`ps -o ppid= -p <pid>`), пока cmdline процесса — это `next-server`, `node …/.bin/next dev`, `sh -c … next dev`, `npm run dev:e2e` или `timeout 900 …`; перед каждым `kill -9` сохранять ppid. **Запрещено** `pkill -f next` и любые команды, ищущие текст «next dev» в командных строках: они сматчат собственный шелл и убьют его. `lsof -ti:3001` в этом окружении слеп — использовать `ss`. После — убедиться, что порт свободен.

#### Шаг 5. Документация

5a. `src/lib/operations-meta.ts` — заменить docstring целиком.

было:
```ts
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
```
стало:
```ts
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
 * 4. Почта в `rules.md`: правка Приложения Б.37 спеки → перегенерировать `rules.md`
 *    (генератор — план, Task 3 Step 3) → обновить юнит-тест `operations-content`
 *    и e2e страницы правил (оба ждут «адрес появится позже»). Может прийти раньше запуска.
 * 5. (опционально) событие `campaign_open`.
 *
 * OG собирается через pageOpenGraph — голый `{ title, description }` заменил бы
 * набор layout целиком и слетел бы og:image.
 */
```

5b. `CLAUDE.md`, два вхождения:
- `| Game campaigns (Игровые Кампании) | \`operations.spec.ts\` | 11 |` → `… | 12 |`
- в абзаце «**Игровые Кампании (`/operations`)**» заменить предложение

  `Запуск = модуль на лендинге + строки в sitemap + убрать \`robots\` (+ обновить e2e «скрыто до запуска» в \`operations.spec.ts\`).`

  на

  `Запуск — по чек-листу в docstring \`operationMetadata()\` (\`src/lib/operations-meta.ts\`): снять \`robots\`, строки в sitemap, модуль на лендинге, почта в \`rules.md\`; при этом переворачиваются юнит-тесты \`operations-meta\` / \`operations-content\` и e2e «скрыто до запуска». \`rules.md\` руками не редактировать: он генерируется из Приложений А.2 + Б спеки (генератор — план, Task 3 Step 3; \`--check\` → \`IDENTICAL\`).`

5c. Спека `docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md` (Приложения А/Б/В не трогать):

- (блок «Тесты») заменить всё от строки `**Юнит — 44 теста, 9 файлов:**` до конца абзаца, кончающегося `щипок — проверка на устройстве.`, на:

```
**Юнит — 49 тестов, 9 файлов:**
- `lib/operations-registry.test.ts` (11) — сид, hit/miss, `operationParams`, 6 этапов (карта
  только у Этап.1), инфоблоки, все картинки из JSON лежат в `public/`, сортировка участников,
  строки — дословно, целостность сида (id этапов уникальны, `defaultStageId` ведёт на этап
  с картой, стороны участников допустимы).
- `lib/operations-content.test.ts` (7) — sync-фронтматтер, miss → null, структура `rules.md`,
  правки внесены, исходных опечаток нет, спорные места не тронуты.
- `lib/operations-meta.test.ts` (3) — `noindex`, canonical + OG, охрана «раздела нет в sitemap»
  (прямой вызов `sitemap()`: в `next dev` `/sitemap.xml` отдаёт 500).
- `lib/map-zoom.test.ts` (10) — clampScale [1,4] и NaN; пределы сдвига; зум к курсору; щипок.
- `components/operations/*` (18) — хаб 2 (карточка + заглушки), вкладки этапов 5 («машина
  времени», пунктир ненаступивших), оболочка подстраниц 1, карта 7 (кнопки; колесо: щелчок,
  жест трекпада, горизонталь, строки; сброс), ведомость участников 3.

**E2E `e2e/operations.spec.ts` — 12 тестов:** хаб 2, кампания 3, карта 2 (зум кнопками и
колесом, перетаскивание), участники 1, «скрыто до запуска» 2 (нет входа с лендинга; все пять
страниц с `noindex`), мобайл 375px 2. Жесты — только e2e (jsdom без `PointerEvent`); щипок —
проверка на устройстве.
```

- (блок «UI», пункт про «Сектор атаки») заменить шесть строк, начинающиеся `- Блок «Сектор атаки»: заголовок \`sectorHeading\`, карта текущего этапа (по умолчанию` и кончающиеся `списком под картой (сейчас пусто — поле готово).`, на:

```
- Блок «Сектор атаки»: заголовок `sectorHeading`, карта текущего этапа (по умолчанию
  Этап.1) в рамке; под картой в строку табы «Этап.1…Этап.5, Финал» (`flex-wrap`,
  mono-метки, активный подсвечен). Этапы без карты — пунктирной рамкой и тише: видно, где
  кампания сейчас. Клик по этапу без карты — плашка `timeMachineMessage` на месте карты:
  поле диагональной штриховки с угловыми скобками в той же пропорции 5:3, что карта, —
  вкладки под ней не прыгают. Клик по этапу с картой — карта меняется. `modifiers[]` этапа
  рендерятся списком под картой (сейчас пусто — поле готово).
```

- `: арка-картинка + заголовок + текст +` → `: картинка 8:5 + заголовок + текст +`
- `таблица в стиле \`RatingTable\` (туры-фреймы, mono-цифры):` → `таблица в стиле \`RatingTable\` (mono-цифры; без рамок туров):`
- в разделе про карту планеты после подстроки `кнопки + / − / «Сброс» как тач-фоллбек.` (вхождение единственное) добавить в той же строке: ` Подсказка под кнопками — обычным предложением. Колесо: непрерывный множитель \`1.25^(−Δ/100)\` (Δ в px; строки Firefox — за 16 px), чтобы жест трекпада не прыгал к потолку; горизонтальная прокрутка не зумит.`
- после предложения `«НАРИСОВАТЬ» / «ПРИДУМАТЬ» — это заполнители; замена = новый файл с тем же именем.` добавить: ` Карты этапов — 5:3 (2000×1200): под эту пропорцию подогнана плашка «машина времени»; карта иного размера в \`stages[].map\` сломает «вкладки не прыгают».`
- после `страницах (\`operationMetadata()\` — при запуске \`robots\` снимается в одном месте).` добавить: ` \`noindex\` всех пяти страниц охраняет e2e-тест. Полный чек-лист запуска — в docstring \`operationMetadata()\` (\`src/lib/operations-meta.ts\`).`

5d. План `docs/superpowers/plans/2026-12-13-operations-game-campaigns.md`:
- строку, начинающуюся `**При исполнении добавлен шаг 10b**`, заменить целиком на:
  `**При исполнении добавлены шаги 10b и 13** (10b — дизайн-полировка по чек-листу \`frontend-design\` после задачи 10; 13 — волна правок по финальному ревью ветки): итог — 49 юнит-тестов и 12 e2e.`
- `- Produces: 11 тестов (2 хаб, 3 кампания, 2 карта, 1 участники, 1 «скрыто до запуска», 2 мобайл).` → той же строкой + ` (после Task 13 — 12: добавлен тест \`noindex\`).`
- `Expected: \`11 passed\`.` → `Expected: \`11 passed\` (после Task 13 — \`12 passed\`).`
- в строке Task 12 Step 4 заменить хвост `Новые юнит-тесты: 10 (registry) + 7 (content) + 3 (meta + охрана sitemap) + 10 (map-zoom) + 2 (hub) + 5 (stage map) + 1 (shell) + 4 (zoom) + 3 (table) = **45**.` на `Новые юнит-тесты: 11 (registry) + 7 (content) + 3 (meta + охрана sitemap) + 10 (map-zoom) + 2 (hub) + 5 (stage map) + 1 (shell) + 7 (zoom) + 3 (table) = **49** (после Task 13; на момент задачи — 45).`
- в блоке old/new задачи 12 Step 3 строку `| Game campaigns (Игровые Кампании) | \`operations.spec.ts\` | 11 |` (та, что в `new:`) → `… | 12 |`; в таблице «Финальная приёмка» `| 11 passed |` → `| 12 passed |`.
- перед заголовком `## Финальная приёмка` вставить раздел `### Task 13: Волна правок по финальному ревью (добавлено при исполнении)` с телом — содержимым этого брифа (шаги 1–7, без первой строки-заголовка).

#### Шаг 6. Проверка

```bash
npx jest src/__tests__/lib src/__tests__/components/operations   # все зелёные; тесты раздела: 11+7+3+10+18 = 49
npm run validate                                                   # exit 0: 171 набор / 1931 тест
npx next lint --file src/components/operations/PlanetMapZoom.tsx --file src/components/operations/BattleStageMap.tsx --file src/components/operations/ParticipantsTable.tsx --file src/lib/operations-meta.ts --file src/__tests__/components/operations/PlanetMapZoom.test.tsx --file src/__tests__/lib/operations-registry.test.ts --file e2e/operations.spec.ts
```

Сверка генератора (спека правилась — убедиться, что приложения не задеты): извлечь скрипт из блока `cat > /tmp/bp-gen-rules.py <<'PY' … PY` плана (Task 3, Step 3) в `/tmp/bp-gen-rules.py` и выполнить
`python3 /tmp/bp-gen-rules.py --check src/content/operations/cerber/rules.md` → `IDENTICAL`, код 0.

Числа в документации (49 / 12 / 1931) обязаны совпасть с фактическим выводом; если не совпали — остановиться и сообщить, какое число получилось.

#### Шаг 7. Коммиты (два, только именованные пути)

```bash
git add src/components/operations/PlanetMapZoom.tsx src/components/operations/BattleStageMap.tsx src/components/operations/ParticipantsTable.tsx src/__tests__/components/operations/PlanetMapZoom.test.tsx src/__tests__/lib/operations-registry.test.ts e2e/operations.spec.ts
git commit -m "fix(operations): по финальному ревью — зум колеса для трекпада, noindex под охраной e2e, целостность сида

Колесо: непрерывный множитель 1.25^(-Δ/100) вместо фиксированного шага — жест трекпада
больше не прыгает к потолку; строки Firefox — за 16 px; горизонтальная прокрутка не зумит.
E2E: все пять страниц закрыты от индексации до запуска. Юнит-тест целостности сида
(JSON кампании правят руками). scope=\"col\" у таблицы, overflow-hidden у плашки.

Co-Authored-By: Claude Code <noreply@anthropic.com>"
```

```bash
git add src/lib/operations-meta.ts CLAUDE.md docs/superpowers/specs/2026-12-13-operations-game-campaigns-design.md docs/superpowers/plans/2026-12-13-operations-game-campaigns.md
git commit -m "docs(operations): чек-лист запуска и указатель на генератор rules.md; спека и план — итоговые состояния и счётчики

Co-Authored-By: Claude Code <noreply@anthropic.com>"
git log --oneline -2; git status --short | grep -v '^??'
```

---

## Финальная приёмка

| # | Что проверяем | Как | Ожидание |
|---|---|---|---|
| 1 | Типы, линт, юнит-тесты | `npm run validate` | Всё зелёное |
| 2 | E2E раздела | `npx playwright test e2e/operations.spec.ts` (свой сервер на :3001) или CI | 12 passed |
| 3 | Раздел скрыт | Открыть `/` — нет ссылки на `/operations`; в HTML страниц `<meta name="robots" content="noindex, follow">`; «sitemap без `/operations`» охраняет юнит-тест (в dev `/sitemap.xml` отдаёт 500) | Всё так |
| 4 | Хаб | `/operations`: три карточки в ряд на десктопе, стопкой на 375px; hover на Цербере «проявляет» картинку | Как референс `planet-cerber-half-primer.jpg` |
| 5 | Кампания | `/operations/cerber`: карта Этап.1, вкладки под ней, «Этап.3» → «машина времени», три «Изучить» | По ТЗ |
| 6 | Правила | `/operations/cerber/rules`: читабельный длинный текст, заголовки разделов с «//», списки с маркерами, требования к отчёту пронумерованы 1–7, в п. 6 — «*(адрес появится позже)*» | Текст = Приложение А.2 + Б |
| 7 | Карта | `/operations/cerber/map`: колесо к курсору, drag, кнопки, сброс; на телефоне — щипок | Зум 1–4, без выхода за рамку |
| 8 | Участники | `/operations/cerber/players`: пустое состояние + ссылка на правила | По спеке |
| 9 | Дифф чистый | `git diff --stat origin/main...HEAD` | Только файлы раздела (см. Task 12, Step 5) |

После приёмки — ветка готова к PR (`feat/operations-game-campaigns` → `main`). Пуш — через `git -c credential.helper='!gh auth git-credential' push` (обычный `git push` в этом окружении падает).

