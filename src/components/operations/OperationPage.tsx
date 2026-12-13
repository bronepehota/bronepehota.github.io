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
