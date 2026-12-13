/**
 * Реестр игровых кампаний (спека 2026-12-13-operations-game-campaigns-design.md).
 * Паттерн tournaments-registry: compile-time JSON-импорт → типизированный массив →
 * функции доступа. Статический экспорт бандлит JSON на билде; новый этап/участник
 * = правка JSON + PR.
 */
import cerberJson from '@/data/operations/cerber.json';
import type {
  Operation,
  OperationParticipant,
  OperationStage,
} from './operation-types';

// Новая кампания = новый файл + строка в этом списке (как sources-registry).
const operations: Operation[] = [cerberJson].map((o) => o as unknown as Operation);

export function getAllOperations(): Operation[] {
  return [...operations];
}

export function getOperation(id: string): Operation | undefined {
  return operations.find((o) => o.id === id);
}

/** Параметры для generateStaticParams всех страниц /operations/[id]/… (static export). */
export function operationParams(): Array<{ id: string }> {
  return operations.map((o) => ({ id: o.id }));
}

export function getStage(operation: Operation, stageId: number): OperationStage | undefined {
  return operation.stages.find((s) => s.id === stageId);
}

/** Участники по числу боёв по убыванию; при равенстве — порядок файла (сортировка устойчивая). */
export function getSortedParticipants(operation: Operation): OperationParticipant[] {
  return [...operation.participants].sort((a, b) => b.battles - a.battles);
}
