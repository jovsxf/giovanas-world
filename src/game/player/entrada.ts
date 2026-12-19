/** Teclado e toque convertidos em um único eixo. */
import { emitir } from '../../shared/eventos';
import { jogoLivre, ler, mudar } from '../../shared/estado';
import { avancarDialogo } from '../../features/dialogues/dialogo';
import { abrir } from '../../ui/acoes';

const TECLAS: Record<string, [number, number]> = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const premidas = new Set<string>();
export const joystick = { x: 0, y: 0 };
export function eixo() {
  let x = joystick.x, y = joystick.y;
  for (const k of premidas) { x += TECLAS[k]![0]; y += TECLAS[k]![1] }
  const m = Math.hypot(x, y);
  return m > 1 ? { x: x / m, y: y / m } : { x, y };
}
export function ligarEntrada() {
  addEventListener('keydown', e => {
    const st = ler();
    if (st.tela !== 'jogo' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (st.janela) return; // a janela modal cuida do próprio teclado
    if (st.dialogo) {
      if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code)) { e.preventDefault(); if (!e.repeat) avancarDialogo() }
      return;
    }
    if (TECLAS[e.code]) { premidas.add(e.code); e.preventDefault(); return }
    if (e.repeat) return;
    const emBotao = (e.target as HTMLElement).closest?.('button,a');
    if (e.code === 'KeyE' || ((e.code === 'Enter' || e.code === 'Space') && !emBotao)) { e.preventDefault(); if (jogoLivre()) emitir('acao') }
    else if (e.code === 'Escape') { e.preventDefault(); abrir({ tipo: 'menu' }) }
    else if (e.code === 'KeyM') abrir({ tipo: 'mapa' });
    else if (e.code === 'KeyO' || e.code === 'KeyJ') abrir({ tipo: 'objetivos' });
  });
  addEventListener('keyup', e => { premidas.delete(e.code) });
  const soltar = () => { premidas.clear(); joystick.x = joystick.y = 0 };
  addEventListener('blur', soltar);
  document.addEventListener('visibilitychange', soltar);
  addEventListener('touchstart', () => { if (!ler().toque) mudar({ toque: true }) }, { passive: true, once: true });
}
