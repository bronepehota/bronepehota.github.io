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
