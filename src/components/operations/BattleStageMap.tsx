'use client';

import { useState } from 'react';
import { GitHubPagesImage } from '@/components/GitHubPagesImage';
import TacticalFrame from '@/components/tournaments/TacticalFrame';
import type { Operation, OperationStage } from '@/lib/operation-types';

interface BattleStageMapProps {
  operation: Operation;
}

const TAB_BASE =
  'min-h-[44px] px-3 border font-ibm-mono text-xs uppercase tracking-[0.15em] transition-colors touch-manipulation';
/** Этап с картой. */
const TAB_OPEN =
  'border-military-steel/50 text-military-taupe hover:border-military-steel hover:text-military-sand';
/** Этап ещё не наступил (карты нет) — пунктир: видно, где кампания сейчас. */
const TAB_PENDING =
  'border-dashed border-military-steel/40 text-military-taupe/60 hover:border-military-steel/70 hover:text-military-taupe';
const TAB_ACTIVE = 'aria-selected:border-military-amber aria-selected:text-military-amber';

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
        {/* Та же пропорция, что у карты (5:3): вкладки под ней не прыгают при переключении этапа. */}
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
          <TacticalFrame stripes className="flex aspect-[5/3] items-center justify-center overflow-hidden px-5">
            <p
              data-testid="stage-pending"
              className="text-center font-oswald text-lg md:text-xl text-military-amber"
            >
              {operation.timeMachineMessage}
            </p>
          </TacticalFrame>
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
            className={`${TAB_BASE} ${s.map ? TAB_OPEN : TAB_PENDING} ${TAB_ACTIVE}`}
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
