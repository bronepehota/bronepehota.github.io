import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { getAllOperations } from '@/lib/operations-registry';
import { getOperationRulesMeta } from '@/lib/operations-content';

// Файл читаем напрямую: getOperationRules (remark) в Jest не вызываем.
const RAW = fs.readFileSync(
  path.join(process.cwd(), 'src', 'content', 'operations', 'cerber', 'rules.md'),
  'utf8',
);

describe('operations-content: загрузчик правил', () => {
  it('фронтматтер читается синхронно (Jest-safe)', () => {
    expect(getOperationRulesMeta('cerber')).toEqual({
      id: 'cerber',
      title: 'Правила кампании «Битва за планету Цербер»',
    });
  });

  it('нет файла — null, не бросает', () => {
    expect(getOperationRulesMeta('nope')).toBeNull();
  });

  it('у каждой кампании из реестра есть rules.md', () => {
    for (const operation of getAllOperations()) {
      expect(getOperationRulesMeta(operation.id)).not.toBeNull();
    }
  });
});

describe('rules.md — текст автора + только правки из Приложения Б спеки', () => {
  const { content } = matter(RAW);

  it('структура: обращение и три раздела', () => {
    expect(content).toContain('## Как начать бой?');
    expect(content).toContain('## Отчет');
    expect(content).toContain('## Какова цель?');
  });

  it('правки-опечатки внесены', () => {
    expect(content).toContain('просит вас принять участие');
    expect(content).toContain('вдвоём, втроём или даже вчетвером');
    expect(content).toContain('\\*Допускается указать ваш «ник», если вы не хотите указывать');
  });

  it('п. 6: ящик для отчётов заказчика — ссылкой mailto', () => {
    expect(content).toContain(
      'адрес электронной почты [BP.OPER.CERBER@BK.RU](mailto:BP.OPER.CERBER@BK.RU).',
    );
  });

  it('исходных опечаток и заглушек больше нет', () => {
    for (const typo of [
      'приять', 'предлогаю', 'двоем', 'очета', 'в двое', 'продлиться',
      'пренадлежать', 'нарротивно', 'сочинать', 'СОЗДАТЬ ПОЧТУ', 'адрес появится позже',
    ]) {
      expect(content).not.toContain(typo);
    }
  });

  it('правки заказчика (2026-12-31) внесены в п. 4 и п. 7', () => {
    expect(content).toContain('Затем несколько фото с интересными панорамами/сценками');
    expect(content).toContain('на указанный адрес почты ссылку');
    expect(content).not.toContain('почти ссылку');
    expect(content).not.toContain('несколько и интересными');
  });
});
