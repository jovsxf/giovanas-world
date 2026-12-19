import { portfolio } from '../../portfolio/PortfolioData';
import { ler, mudar } from '../../shared/estado';
import { emitir } from '../../shared/eventos';
import { registrar } from '../achievements/progresso';
import { comentario } from './comentarios';
export function falar(id: string, morador = false) {
  const f = portfolio().mundo[id]; if (!f) return;
  const extra = morador ? comentario(id, ler().prefs.visual) : null;
  mudar({ dialogo: { nome: f.nome, falas: extra ? [...f.falas, extra] : f.falas, i: 0 } }); emitir('som', 'falar'); registrar(morador ? { conversa: id } : { visto: `objeto:${id}` });
}
/** O componente registra aqui como completar o texto que ainda está sendo escrito. */
export const escrita: { completar: (() => boolean) | null } = { completar: null };
export function avancarDialogo() {
  const d = ler().dialogo; if (!d || escrita.completar?.()) return;
  if (d.i + 1 < d.falas.length) { mudar({ dialogo: { ...d, i: d.i + 1 } }); emitir('som', 'falar') } else { mudar({ dialogo: null }); emitir('som', 'fechar') }
}
