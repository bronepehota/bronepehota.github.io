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

  it('этапы без карты помечены пунктиром — видно, где кампания сейчас', () => {
    render(<BattleStageMap operation={operation} />);

    expect(screen.getByTestId('stage-tab-1')).not.toHaveClass('border-dashed');
    expect(screen.getByTestId('stage-tab-3')).toHaveClass('border-dashed');
    expect(screen.getByTestId('stage-tab-6')).toHaveClass('border-dashed');
  });
});
