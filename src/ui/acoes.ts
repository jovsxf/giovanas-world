import { ler, mudar } from '../shared/estado';
import { emitir } from '../shared/eventos';
import type { Janela, Preferencias } from '../shared/tipos';
import { salvarPreferencias } from '../save/SaveSystem';
import { definirIdioma } from '../shared/idioma';
/** Abre uma janela. Se já havia outra aberta, ela fica guardada para o X voltar até ela; `atual` registra como ela estava. */
export function abrir(janela: Janela, atual?: Janela) {
  const e = ler(); if (e.escuro) return;
  const antes = atual ?? e.janela, pilha = antes && antes.tipo !== janela.tipo ? [...e.pilha, antes] : e.pilha;
  emitir('som', 'abrir'); mudar({ janela, pilha, dialogo: null });
}
/** Volta para a janela anterior; sem anterior, fecha. */
export function fechar() {
  const e = ler(); if (!e.janela) return; emitir('som', 'fechar');
  if (e.pilha.length) { mudar({ janela: e.pilha.at(-1)!, pilha: e.pilha.slice(0, -1) }); return }
  mudar({ janela: null }); if (location.hash === '#texto') history.replaceState(null, '', location.pathname) }
export function preferir(p: Partial<Preferencias>) { const n = { ...ler().prefs, ...p }; definirIdioma(n.idioma); mudar({ prefs: n }); salvarPreferencias(n) }
export function fecharTudo() { if (ler().janela) { emitir('som', 'fechar'); mudar({ janela: null }) } }
