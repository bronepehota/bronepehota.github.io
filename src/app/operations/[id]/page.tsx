import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationPage from '@/components/operations/OperationPage';
import { getOperation, operationParams } from '@/lib/operations-registry';
import { metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  // Реестр бандлится на билде (static export) — синхронный доступ.
  return operationParams();
}

export function generateMetadata({ params }: PageProps): Metadata {
  const operation = getOperation(params.id);
  if (!operation) return { title: 'Кампания не найдена — Бронепехота' };
  return operationMetadata({
    title: `${operation.name} — Игровые Кампании — Бронепехота`,
    description: metaDescription(operation.intro),
    path: `/operations/${operation.id}`,
  });
}

export default function Page({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }
  return <OperationPage operation={operation} />;
}
