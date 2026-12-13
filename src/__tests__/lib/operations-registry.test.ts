import fs from 'fs';
import path from 'path';
import {
  getAllOperations,
  getOperation,
  getSortedParticipants,
  getStage,
  operationParams,
} from '@/lib/operations-registry';
import type { Operation } from '@/lib/operation-types';

/** Все строки-пути /images/… внутри объекта (любая глубина). */
function imagePaths(value: unknown, found: string[] = []): string[] {
  if (typeof value === 'string') {
    if (value.startsWith('/images/')) found.push(value);
  } else if (Array.isArray(value)) {
    value.forEach((item) => imagePaths(item, found));
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach((item) => imagePaths(item, found));
  }
  return found;
}

describe('operations-registry', () => {
  it('сид: одна кампания — Цербер; id уникальны', () => {
    const all = getAllOperations();
    expect(all.map((o) => o.id)).toEqual(['cerber']);
    expect(new Set(all.map((o) => o.id)).size).toBe(all.length);
  });

  it('getOperation: hit и miss (не бросает)', () => {
    expect(getOperation('cerber')?.name).toBe('Битва за планету Цербер');
    expect(getOperation('nope')).toBeUndefined();
  });

  it('operationParams отдаёт { id } для generateStaticParams', () => {
    expect(operationParams()).toEqual([{ id: 'cerber' }]);
  });

  it('шесть этапов: Этап.1 … Этап.5, Финал; карта есть только у Этап.1', () => {
    const operation = getOperation('cerber')!;
    expect(operation.stages.map((s) => s.label)).toEqual([
      'Этап.1', 'Этап.2', 'Этап.3', 'Этап.4', 'Этап.5', 'Финал',
    ]);
    expect(operation.stages.filter((s) => s.map !== null).map((s) => s.id)).toEqual([1]);
    expect(getStage(operation, operation.defaultStageId)?.map).toBeTruthy();
  });

  it('getStage: этап без карты → null, этапа нет → undefined', () => {
    const operation = getOperation('cerber')!;
    expect(getStage(operation, 3)?.map).toBeNull();
    expect(getStage(operation, 99)).toBeUndefined();
  });

  it('инфоблоки: правила → карта планеты → участники; ключ задаёт маршрут', () => {
    expect(getOperation('cerber')!.infoBlocks.map((b) => b.key)).toEqual(['rules', 'map', 'players']);
  });

  it('все картинки кампании лежат в public/ (нет битых путей после правки JSON)', () => {
    for (const operation of getAllOperations()) {
      const paths = imagePaths(operation);
      expect(paths.length).toBeGreaterThan(5);
      for (const imagePath of paths) {
        expect(fs.existsSync(path.join(process.cwd(), 'public', imagePath))).toBe(true);
      }
    }
  });

  it('getSortedParticipants: по боёв по убыванию, при равенстве — порядок файла', () => {
    const operation: Operation = {
      ...getOperation('cerber')!,
      participants: [
        { name: 'Вася Пупкин', battles: 4, side: 'draw' },
        { name: 'Степа «Эль»', battles: 7, side: 'polaris', note: 'Мастер пера' },
        { name: 'Neo', battles: 5, side: 'protectorate' },
        { name: 'Лакустов Федя', battles: 4, side: 'polaris' },
      ],
    };
    expect(getSortedParticipants(operation).map((p) => p.name)).toEqual([
      'Степа «Эль»', 'Neo', 'Вася Пупкин', 'Лакустов Федя',
    ]);
    expect(operation.participants[0].name).toBe('Вася Пупкин'); // исходник не мутирует
  });

  it('сид: участников пока нет', () => {
    expect(getSortedParticipants(getOperation('cerber')!)).toEqual([]);
  });

  it('строки — дословно от автора, только правки опечаток (Приложения А.1 и Б спеки)', () => {
    const operation = getOperation('cerber')!;
    expect(operation.intro).toBe(
      'Боевые действия между войсками Империи «Полярис» и Торгового Протектората перекинулись на окраины исследованного космоса. Одним из центров столкновений стала малонаселенная планета Цербер в секторе малых Тильмид. Кто сможет установить контроль над планетой? Войска высажены. Сражение за Цербер начинается. Определитесь, кто Вы — имперский десантник или волонтёр Протектората — и в бой!',
    );
    expect(operation.sectorHeading).toBe(
      'Командир, выберите сектор атаки, и мы начнем высадку!',
    );
    expect(operation.timeMachineMessage).toBe('Командир, мы еще не изобрели машину времени');
    expect(operation.infoBlocks.map((b) => b.text)).toEqual([
      'Командир, здесь вы можете прочесть краткий брифинг и правила данной Игровой Кампании',
      'Командир, вы можете в любой момент детально изучить карту планеты',
      'Командир, если мы примем участие в данной битве, наши имена попадут в историю',
    ]);
    expect(operation.mapPage.intro).toBe(
      'К нам в руки попала карта этой планеты, кропотливо и с любовью нарисованная каким-то неизвестным художником. Здесь обозначены все города, шахты, основные дороги и особые географические особенности',
    );
    expect(operation.playersPage.intro).toBe(
      'Любой, кто одержал победу или был сражен хотя бы раз, — навсегда останется в истории. Мы не забудем никогда наших доблестных командиров! Ура, ура, ура!',
    );
  });
});

describe('operations-registry: целостность сида (JSON правят руками на каждом этапе)', () => {
  it('id этапов уникальны, defaultStageId ведёт на этап с картой, стороны участников допустимы', () => {
    for (const operation of getAllOperations()) {
      const ids = operation.stages.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      expect(getStage(operation, operation.defaultStageId)?.map).toBeTruthy();
      for (const participant of operation.participants) {
        expect(['polaris', 'protectorate', 'draw']).toContain(participant.side);
      }
    }
  });
});
