import type { Metadata } from 'next';
import OperationsHub from '@/components/operations/OperationsHub';
import { getAllOperations } from '@/lib/operations-registry';
import { operationMetadata } from '@/lib/operations-meta';

const TITLE = 'Игровые Кампании — Бронепехота';
const DESCRIPTION = 'Игровые кампании сообщества «Бронепехоты»: выбор поля боя и правила участия.';

export const metadata: Metadata = operationMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: '/operations',
});

export default function OperationsPage() {
  // Данные бандлятся на билде (static export) — синхронный доступ.
  return <OperationsHub operations={getAllOperations()} />;
}
