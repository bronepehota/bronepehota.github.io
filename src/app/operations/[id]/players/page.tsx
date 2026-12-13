import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationShell from '@/components/operations/OperationShell';
import ParticipantsTable from '@/components/operations/ParticipantsTable';
import { getOperation, getSortedParticipants, operationParams } from '@/lib/operations-registry';
import { metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  return operationParams();
}

export function generateMetadata({ params }: PageProps): Metadata {
  const operation = getOperation(params.id);
  if (!operation) return { title: 'Страница не найдена — Бронепехота' };
  return operationMetadata({
    title: `${operation.playersPage.title} — ${operation.name} — Бронепехота`,
    description: metaDescription(operation.playersPage.intro),
    path: `/operations/${operation.id}/players`,
  });
}

export default function PlayersPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }

  return (
    <OperationShell
      operation={operation}
      kicker={'// УЧАСТНИКИ'}
      title={operation.playersPage.title}
      intro={operation.playersPage.intro}
    >
      <ParticipantsTable
        participants={getSortedParticipants(operation)}
        rulesHref={`/operations/${operation.id}/rules`}
      />
    </OperationShell>
  );
}
