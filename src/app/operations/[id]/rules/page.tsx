import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterBody } from '@/components/encyclopedia/history/ChapterBody';
import OperationShell from '@/components/operations/OperationShell';
import { getOperationRules } from '@/lib/operations-content';
import { getOperation, operationParams } from '@/lib/operations-registry';
import { htmlToPlainText, metaDescription } from '@/lib/seo';
import { operationMetadata } from '@/lib/operations-meta';

interface PageProps {
  params: { id: string };
}

export function generateStaticParams() {
  return operationParams();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const operation = getOperation(params.id);
  const rules = await getOperationRules(params.id);
  if (!operation || !rules) return { title: 'Страница не найдена — Бронепехота' };
  return operationMetadata({
    title: `${rules.title} — Бронепехота`,
    description: metaDescription(htmlToPlainText(rules.bodyHtml)),
    path: `/operations/${operation.id}/rules`,
  });
}

export default async function RulesPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  const rules = await getOperationRules(params.id);
  if (!operation || !rules) {
    notFound();
  }

  return (
    <OperationShell operation={operation} kicker={'// ПРАВИЛА'} title={rules.title}>
      <article className="folded-paper military-corners px-5 py-6 md:px-8">
        {/* Build-time sanitized HTML (общий конвейер campaigns). */}
        <ChapterBody html={rules.bodyHtml} chapterNumber={null} chronicle className="campaign-body operation-rules" />
      </article>
    </OperationShell>
  );
}
