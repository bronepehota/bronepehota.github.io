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
