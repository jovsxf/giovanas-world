/** Progresso e preferências do visitante, guardados só no navegador dele. */
import type { Preferencias, Progresso } from '../shared/tipos';
import { idiomaDoNavegador } from '../shared/idioma';
import { validarVisual } from '../game/player/aparencia';
const CHAVE = 'giovanas-world:progresso', CHAVE_PREFS = 'giovanas-world:preferencias';
export const novoProgresso = (): Progresso => ({ versao: 1, area: 'vila', x: 384, y: 304, visitados: [], vistos: [], conversas: [], itens: [], conquistas: [], passos: 0 });

const AREAS = ['vila', 'casa', 'biblioteca', 'oficina', 'centro', 'estacao'];
const textos = (v: unknown) => Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string'))] : [];
const num = (v: unknown, padrao: number) => typeof v === 'number' && Number.isFinite(v) ? v : padrao;
/** Aceita progresso de versões anteriores ou danificado: aproveita o que for válido. */
export function migrar(bruto: unknown): Progresso | null {
  if (!bruto || typeof bruto !== 'object') return null;
  const b = bruto as Record<string, unknown>, n = novoProgresso(), conhecida = AREAS.includes(b.area as string);
  return {
    ...n, area: conhecida ? b.area as Progresso['area'] : 'vila', x: conhecida ? num(b.x, n.x) : n.x, y: conhecida ? num(b.y, n.y) : n.y,
    visitados: textos(b.visitados).filter(v => v !== 'vila' && AREAS.includes(v)) as Progresso['visitados'],
    vistos: textos(b.vistos), conversas: textos(b.conversas), itens: textos(b.itens), conquistas: textos(b.conquistas), passos: num(b.passos, 0),
  };
}
function get(k: string): unknown { try { return JSON.parse(localStorage.getItem(k) ?? 'null') } catch { return null } }
function set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* navegação privada: o jogo segue sem salvar */ } }
export const carregarProgresso = () => migrar(get(CHAVE));
export const salvarProgresso = (p: Progresso) => set(CHAVE, p);
export function carregarPreferencias(): Preferencias {
  const reduzir = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const p = { musica: false, efeitos: false, volume: .6, reduzir, idioma: idiomaDoNavegador(), ...(get(CHAVE_PREFS) as Partial<Preferencias> | null) };
  return { ...p, idioma: p.idioma === 'en' ? 'en' : 'pt', visual: validarVisual(p.visual) };
}
export const salvarPreferencias = (p: Preferencias) => set(CHAVE_PREFS, p);
