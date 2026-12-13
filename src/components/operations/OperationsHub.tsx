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
