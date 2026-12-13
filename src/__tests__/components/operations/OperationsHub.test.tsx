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
