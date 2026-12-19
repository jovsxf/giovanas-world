import type { Portfolio, Texto } from './esquemas';
import dados from 'virtual:portfolio';
import { idioma, tr } from '../shared/idioma';

/**
 * Única porta de entrada do conteúdo. Para migrar a um banco de dados, crie outra
 * implementação desta interface e troque a linha `repositorio` abaixo.
 */
export interface PortfolioRepository { carregar(): Promise<Portfolio> }
class RepositorioLocal implements PortfolioRepository { carregar() { return Promise.resolve(dados) } }
const repositorio: PortfolioRepository = new RepositorioLocal();

let atual: Portfolio | null = null;
export async function carregarPortfolio() { atual = await repositorio.carregar(); return atual }
export function portfolio(): Portfolio { if (!atual) throw new Error('Portfólio ainda não carregado'); return atual }

/** Texto do conteúdo no idioma escolhido. Sem tradução, fica o português. */
export function t(x: Texto | undefined): string {
  if (!x) return '';
  const pt = typeof x === 'string' ? x : x.pt;
  if (idioma() !== 'en') return pt;
  return (typeof x === 'string' ? undefined : x.en) || atual?.traducoes[pt] || pt;
}
export const ts = (l: string[]) => l.map(x => t(x));

/** Projetos que ocupam as bancadas: destaques primeiro, depois os demais, na ordem definida. */
export const projetosEmExposicao = (p: Portfolio) => [...p.projetos].sort((a, b) => Number(b.destaque) - Number(a.destaque)).slice(0, 5);
export const categorias = (p: Portfolio) => [...new Set(p.habilidades.map(h => h.categoria))];

/** A Biblioteca tem quatro estantes; com mais categorias, cada estante reúne um grupo delas. */
export const estante = (p: Portfolio, i: number) => {
  const c = categorias(p), n = Math.floor(c.length / 4), r = c.length % 4, ini = i * n + Math.min(i, r);
  return c.slice(ini, ini + n + (i < r ? 1 : 0));
};

const MES = { pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] };
export const formatarData = (d: string | null) => { if (!d) return ''; const [a, m] = d.split('-'); return m ? `${MES[idioma()][Number(m) - 1]} ${a}` : a! };
export const formatarPeriodo = (p: { inicio: string | null; fim: string | null; atual: boolean }) =>
  !p.inicio && !p.fim ? '' : p.atual ? `${formatarData(p.inicio)} ${idioma() === 'en' ? '–' : ''} ${tr('até hoje')}`.replace('  ', ' ') : [p.inicio, p.fim].filter(Boolean).map(d => formatarData(d)).join(idioma() === 'en' ? ' – ' : ' a ');
