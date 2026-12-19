/** Lê e valida a pasta content/. Compartilhado por publicação, painel e testes. */
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, basename } from 'node:path';
import type { ZodType } from 'zod';
import { esquemas, esquemaLinks, esquemaMundo, esquemaPerfil, esquemaTraducoes, type Colecao, type Portfolio } from '../src/portfolio/esquemas.ts';

export const COLECOES = Object.keys(esquemas) as Colecao[];
export class ErroDeConteudo extends Error {}

function ler<T>(arquivo: string, esquema: ZodType<T>): T {
  let bruto: unknown;
  try { bruto = JSON.parse(readFileSync(arquivo, 'utf8')) } catch (e) { throw new ErroDeConteudo(`${arquivo}: JSON inválido. ${(e as Error).message}`) }
  const r = esquema.safeParse(bruto);
  if (!r.success) throw new ErroDeConteudo(r.error.issues.map(i => `${arquivo}: campo "${i.path.join('.') || '(raiz)'}": ${i.message}`).join('\n'));
  return r.data;
}

export function lerColecao(raiz: string, c: Colecao) {
  const pasta = join(raiz, 'content', c);
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter(a => a.endsWith('.json')).map(a => {
    const r = ler(join(pasta, a), esquemas[c] as ZodType<{ id: string; ordem: number; ativo: boolean }>);
    if (r.id !== basename(a, '.json')) throw new ErroDeConteudo(`${join(pasta, a)}: o id "${r.id}" precisa ser igual ao nome do arquivo`);
    return r;
  }).sort((a, b) => a.ordem - b.ordem || a.id.localeCompare(b.id));
}

/** Conteúdo público: somente registros ativos, já ordenados. */
export function carregarConteudo(raiz: string): Portfolio {
  const c = join(raiz, 'content');
  const colecoes = Object.fromEntries(COLECOES.map(k => [k, lerColecao(raiz, k).filter(r => r.ativo)]));
  const p = { perfil: ler(join(c, 'perfil.json'), esquemaPerfil), links: ler(join(c, 'links.json'), esquemaLinks), mundo: ler(join(c, 'mundo/falas.json'), esquemaMundo), traducoes: existsSync(join(c, 'traducoes/en.json')) ? ler(join(c, 'traducoes/en.json'), esquemaTraducoes) : {}, ...colecoes } as unknown as Portfolio;
  for (const arq of arquivosCitados(p)) if (!existsSync(join(raiz, 'public', arq))) throw new ErroDeConteudo(`O conteúdo cita "${arq}", mas public/${arq} não existe`);
  return p;
}
function arquivosCitados(p: Portfolio) {
  const s = new Set<string>(); const v = (u?: string | null) => { if (u?.startsWith('conteudo/')) s.add(u) };
  p.links.forEach(l => v(l.url)); p.projetos.forEach(x => { x.imagens.forEach(i => v(i.arquivo)); x.links.forEach(l => v(l.url)) }); p.experiencias.forEach(x => x.links.forEach(l => v(l.url)));
  for (const l of [p.formacao, p.cursos, p.certificacoes, p.premiacoes]) l.forEach(x => v(x.documento));
  return s;
}

/** Textos do conteúdo que ainda não têm versão em inglês. */
export function semTraducao(p: Portfolio) {
  const s = new Set<string>(), v = (x: unknown) => {
    if (typeof x === 'string') { if (x.trim() && !/^(https?:|mailto:|conteudo\/)/.test(x) && !p.traducoes[x]) s.add(x) }
    else if (Array.isArray(x)) x.forEach(v);
    else if (x && typeof x === 'object') { const o = x as Record<string, unknown>; if (typeof o.pt === 'string') { if (!o.en && !p.traducoes[o.pt]) s.add(o.pt) } else for (const [k, y] of Object.entries(o)) if (!['id', 'url', 'arquivo', 'documento', 'tipo', 'inicio', 'fim', 'tecnologias'].includes(k)) v(y) }
  };
  const { traducoes: _t, ...resto } = p; v(resto);
  return [...s];
}
