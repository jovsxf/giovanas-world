import { ler, mudar } from '../../shared/estado';
import { emitir } from '../../shared/eventos';
import type { AreaId, Aviso, LocalId, Progresso } from '../../shared/tipos';
import { salvarProgresso } from '../../save/SaveSystem';
import { novasConquistas } from './conquistas';
import { tr } from '../../shared/idioma';
type Registro = { visitado?: LocalId; visto?: string; conversa?: string; item?: string; passos?: number };
const unir = <T,>(l: T[], v?: T) => v === undefined || l.includes(v) ? l : [...l, v];
let seq = 0;
export const dispensar = (id: number) => mudar({ avisos: ler().avisos.filter(a => a.id !== id) });
/** Avisos com ação ficam mais tempo na tela, para dar tempo de clicar. */
export function avisar(titulo: string, texto: string, acao?: Aviso['acao']) {
  const id = ++seq; mudar({ avisos: [...ler().avisos, { id, titulo, texto, ...(acao ? { acao } : {}) }].slice(-3) });
  setTimeout(() => dispensar(id), acao ? 9000 : 5200);
}
export function registrar(r: Registro) {
  if (ler().tela !== 'jogo') return;
  const a = ler().progresso;
  let p: Progresso = { ...a, visitados: unir(a.visitados, r.visitado), vistos: unir(a.vistos, r.visto), conversas: unir(a.conversas, r.conversa), itens: unir(a.itens, r.item), passos: Math.max(a.passos, r.passos ?? 0) };
  const novas = novasConquistas(p); p = { ...p, conquistas: [...p.conquistas, ...novas.map(n => n.id)] };
  mudar({ progresso: p }); salvarProgresso(p);
  for (const n of novas) { avisar(tr('Conquista: {nome}', { nome: tr(n.nome) }), tr(n.descricao)); emitir('som', 'conquista') }
}
export function salvarPosicao(area: AreaId, x: number, y: number) { const p = { ...ler().progresso, area, x: Math.round(x), y: Math.round(y) }; mudar({ progresso: p }); salvarProgresso(p) }
