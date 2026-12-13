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
