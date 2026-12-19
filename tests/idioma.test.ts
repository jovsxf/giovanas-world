import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { EN } from '../src/shared/idioma';
import { CONQUISTAS } from '../src/features/achievements/conquistas';
import { ITENS } from '../src/features/inventory/itens';
import { LOCAIS } from '../src/shared/tipos';
import { carregarConteudo, semTraducao } from '../tools/conteudo';

it('todo texto da interface tem versão em inglês', () => {
  const codigo = readdirSync('src', { recursive: true }).map(String).filter(f => /\.tsx?$/.test(f)).map(f => readFileSync(join('src', f), 'utf8')).join('\n');
  const usados = [...codigo.matchAll(/\btr\('((?:[^'\\]|\\.)+)'/g)].map(m => m[1]!);
  const dados = [...CONQUISTAS.flatMap(c => [c.nome, c.descricao]), ...ITENS.flatMap(i => [i.nome, i.descricao, i.pista]), ...LOCAIS.flatMap(l => [l.nome, l.tema])];
  expect([...usados, ...dados].filter(s => !(s in EN))).toEqual([]);
});
it('o conteúdo atual está todo traduzido', () => { expect(semTraducao(carregarConteudo(process.cwd()))).toEqual([]) });
