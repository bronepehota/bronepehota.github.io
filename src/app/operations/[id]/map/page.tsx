import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import OperationShell from '@/components/operations/OperationShell';
import PlanetMapZoom from '@/components/operations/PlanetMapZoom';
import { getOperation, operationParams } from '@/lib/operations-registry';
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
    title: `${operation.mapPage.title} — ${operation.name} — Бронепехота`,
    description: metaDescription(operation.mapPage.intro),
    path: `/operations/${operation.id}/map`,
  });
}

export default function MapPage({ params }: PageProps) {
  const operation = getOperation(params.id);
  if (!operation) {
    notFound();
  }
  const { title, intro, image, width, height, video } = operation.mapPage;

  return (
    <OperationShell operation={operation} kicker={'// КАРТА ПЛАНЕТЫ'} title={title} intro={intro}>
      <PlanetMapZoom src={image} alt={title} width={width} height={height} />
      {/* Слот под видео об истории планеты: заполнится, когда заказчик пришлёт ссылку. */}
      {video && (
        <div className="mt-6 aspect-video border border-military-steel/40">
          <iframe
            data-testid="operation-video"
            src={video}
            title={title}
            className="h-full w-full"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      )}
    </OperationShell>
  );
}
