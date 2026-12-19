import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { esquemas } from '../src/portfolio/esquemas';
it('os exemplos do COMO_ATUALIZAR_PORTFOLIO.md são válidos', () => {
  const ex = [...readFileSync('COMO_ATUALIZAR_PORTFOLIO.md', 'utf8').matchAll(/```json\r?\n(\{\r?\n[\s\S]*?)```/g)].map(m => JSON.parse(m[1]!) as Record<string, unknown>);
  expect(ex).toHaveLength(4);
  (['projetos', 'experiencias', 'habilidades', 'cursos'] as const).forEach((k, i) => expect(esquemas[k].safeParse(ex[i]).error).toBeUndefined());
});
