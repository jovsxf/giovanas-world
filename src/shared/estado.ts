import { useSyncExternalStore } from 'react';
import type { AreaId, Aviso, Janela, Preferencias, Progresso } from './tipos';
import { carregarPreferencias, novoProgresso } from '../save/SaveSystem';

export interface Estado {
  tela: 'carregando' | 'titulo' | 'jogo'; erro: string | null; escuro: boolean;
  janela: Janela | null; /** Janelas abertas antes da atual: o X volta para a última. */ pilha: Janela[]; dialogo: { nome: string; falas: string[]; i: number } | null;
  dica: string | null; area: AreaId; avisos: Aviso[]; toque: boolean; sentado: boolean;
  progresso: Progresso; prefs: Preferencias;
}
let estado: Estado = {
  tela: 'carregando', erro: null, escuro: false, janela: null, pilha: [], dialogo: null, dica: null, area: 'vila', avisos: [], sentado: false,
  toque: typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches, progresso: novoProgresso(), prefs: carregarPreferencias(),
};
const ouvintes = new Set<() => void>();
export const ler = () => estado;
export function mudar(p: Partial<Estado>) {
  estado = { ...estado, ...p };
  if (p.janela === null && !p.pilha) estado.pilha = []; // fechar tudo esquece o caminho
  ouvintes.forEach(f => f());
}
export const observar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f) } };
export function useEstado<T>(sel: (e: Estado) => T): T { return useSyncExternalStore(observar, () => sel(estado)) }
/** O jogador só anda quando não há janela, diálogo ou transição. */
export const jogoLivre = () => estado.tela === 'jogo' && !estado.janela && !estado.dialogo && !estado.escuro;
