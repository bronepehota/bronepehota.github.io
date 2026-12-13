/**
 * Типы раздела «Игровые Кампании» (спека 2026-12-13-operations-game-campaigns-design.md).
 * Данные — JSON в src/data/operations/, текст правил — src/content/operations/<id>/rules.md.
 */

/** Сторона участника: фракция приложения (polaris = Империя «Полярис») либо «ничья». */
export type ParticipantSide = 'polaris' | 'protectorate' | 'draw';

export interface OperationStage {
  id: number;
  label: string;
  /** Карта боевых действий этапа; null = этап ещё не наступил (плашка «машина времени»). */
  map: string | null;
  modifiers: string[];
}

/** Ключ инфоблока = последний сегмент маршрута: /operations/<id>/<key>. */
export type InfoBlockKey = 'rules' | 'map' | 'players';

export interface OperationInfoBlock {
  key: InfoBlockKey;
  title: string;
  image: string;
  text: string;
}

export interface OperationMapPage {
  title: string;
  intro: string;
  image: string;
  /** Размеры исходника (px) — пропорции рамки до загрузки файла. */
  width: number;
  height: number;
  /** URL встраивания видео (iframe); null = слот пуст. */
  video: string | null;
}

export interface OperationParticipant {
  name: string;
  battles: number;
  side: ParticipantSide;
  /** Титул («Мастер пера», «Кровожадный»…) — заполняется по итогам этапа. */
  note?: string | null;
}

export interface Operation {
  id: string;
  name: string;
  /** Вертикальная надпись на карточке хаба. */
  hubLabel: string;
  logo: string;
  hubImage: string;
  intro: string;
  sectorHeading: string;
  defaultStageId: number;
  stages: OperationStage[];
  timeMachineMessage: string;
  infoBlocks: OperationInfoBlock[];
  mapPage: OperationMapPage;
  playersPage: { title: string; intro: string };
  participants: OperationParticipant[];
}
