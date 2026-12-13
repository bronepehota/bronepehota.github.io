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
