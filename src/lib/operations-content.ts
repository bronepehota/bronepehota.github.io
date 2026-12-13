import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { renderMarkdownToSanitizedHtml } from './campaigns';

/**
 * Правила игровой кампании — Markdown в src/content/operations/<id>/rules.md.
 * Паттерн campaigns.ts: sync-фронтматтер (Jest-safe) + async-рендер через общий
 * санитизирующий конвейер (remark импортируется динамически внутри него).
 */
export interface OperationRulesMeta {
  id: string;
  title: string;
}

export interface OperationRules extends OperationRulesMeta {
  bodyHtml: string;
}

const RULES_DIR = path.join(process.cwd(), 'src', 'content', 'operations');

function rulesPath(id: string): string {
  return path.join(RULES_DIR, id, 'rules.md');
}

/** Sync: только фронтматтер. Безопасно вызывать в Jest. */
export function getOperationRulesMeta(id: string): OperationRulesMeta | null {
  const fullPath = rulesPath(id);
  if (!fs.existsSync(fullPath)) return null;
  const { data } = matter(fs.readFileSync(fullPath, 'utf8'));
  return { id, ...(data as { title: string }) };
}

/** Async: Markdown → sanitized HTML. Только на билде (server components). */
export async function getOperationRules(id: string): Promise<OperationRules | null> {
  const meta = getOperationRulesMeta(id);
  if (!meta) return null;
  const { content } = matter(fs.readFileSync(rulesPath(id), 'utf8'));
  const bodyHtml = await renderMarkdownToSanitizedHtml(content);
  return { ...meta, bodyHtml };
}
