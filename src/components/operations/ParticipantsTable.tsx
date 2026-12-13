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
            <th scope="col" className="py-2 pr-2 font-normal">Игрок</th>
            <th scope="col" className="py-2 pr-2 font-normal">Боёв сыграно</th>
            <th scope="col" className="py-2 pr-2 font-normal">Чаще побеждал за</th>
            <th scope="col" className="py-2 font-normal hidden md:table-cell">*Примечание</th>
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
