import { useRef, useState, type KeyboardEvent } from 'react';
import { amostra, validarVisual, VISUAL_PADRAO, type Visual } from '../game/player/aparencia';
import { CATEGORIAS, escolher, liberada, opcoesDe, PREVIAS, provar, recompensasDe, semBloqueados, sortear, type Grupo, type Opcao, type Valor } from '../game/player/catalogo';
import { ITENS } from '../features/inventory/itens';
import { Moldura, temSprite, Visitante } from './Moldura';
import { fechar, preferir } from './acoes';
import { useEstado } from '../shared/estado';
import { emitir } from '../shared/eventos';
import { tr } from '../shared/idioma';

const VISTAS = [{ q: 0, nome: 'Frente' }, { q: 4, nome: 'Lado' }, { q: 8, nome: 'Costas' }] as const;
const igual = (a: Visual, b: Visual) => JSON.stringify(a) === JSON.stringify(b);

/** Um grupo de opções: amostras de cor ou miniaturas do próprio personagem com a opção aplicada. */
/** Dica de onde achar a lembrança que libera a opção. */
const dica = (o: Opcao) => { const i = ITENS.find(x => x.id === o.recompensa); return i ? tr('Ache a lembrança “{nome}” para liberar. Dica: {pista}', { nome: tr(i.nome), pista: tr(i.pista) }) : '' };
function GrupoOpcoes({ g, v, itens, mudar, travada }: { g: Grupo; v: Visual; itens: string[]; mudar: (g: Grupo, valor: Valor) => void; travada: (o: Opcao) => void }) {
  const ops = opcoesDe(g, temSprite), atual = v[g.campo], escolhida = ops.find(o => o.valor === atual);
  if (ops.length < 2 && g.tipo === 'sprite') return null;
  const previa = g.previa ? PREVIAS[g.previa] : PREVIAS.corpo;
  return (
    <section className="grupo">
      <h3 id={`grupo-${g.id}`}>{tr(g.titulo)}{escolhida && g.tipo === 'cor' && <small>{tr(escolhida.nome)}</small>}</h3>
      <div className={g.tipo === 'cor' ? 'amostras' : 'miniaturas'} role="group" aria-labelledby={`grupo-${g.id}`}>
        {ops.map(o => g.tipo === 'cor'
          ? <button key={String(o.valor)} className="amostra" aria-pressed={o.valor === atual} aria-label={tr(o.nome)} title={tr(o.nome)} onClick={() => mudar(g, o.valor)}>
              <i style={{ background: amostra(g.parte!, o.valor as string) }} />
            </button>
          : liberada(o, itens)
            ? <button key={String(o.valor)} className="miniatura" aria-pressed={o.valor === atual} onClick={() => mudar(g, o.valor)}>
                <span className="moldura-mini"><Visitante visual={escolher(v, g.campo, o.valor).visual} quadro={previa.q} escala={previa.escala} recorte={previa} /></span>
                <span>{tr(o.nome)}</span>
              </button>
            : <button key={String(o.valor)} className="miniatura trancada" aria-disabled="true" title={dica(o)} aria-label={`${tr(o.nome)}: ${tr('bloqueado')}. ${dica(o)}`} onClick={() => travada(o)}>
                <span className="moldura-mini"><Visitante visual={escolher(v, g.campo, o.valor).visual} quadro={previa.q} escala={previa.escala} recorte={previa} /><b aria-hidden="true">🔒</b></span>
                <span>{tr(o.nome)}</span>
              </button>)}
      </div>
    </section>
  );
}

export function Personagem({ provar: item }: { provar?: string } = {}) {
  const salvo = useEstado(e => e.prefs.visual), itens = useEstado(e => e.progresso.itens);
  const novo = item && itens.includes(item) ? recompensasDe(item) : [];
  const [v, setV] = useState<Visual>(() => { const b = semBloqueados(salvo, itens); return novo.length ? provar(b, item!) : b }), [aba, setAba] = useState(novo.length ? 'acessorios' : CATEGORIAS[0]!.id), [vista, setVista] = useState(0);
  const [aviso, setAviso] = useState(() => novo.length ? tr('Experimentando: {nome}. Gostou? É só salvar.', { nome: novo.map(o => tr(o.nome)).join(', ') }) : ''), abas = useRef<(HTMLButtonElement | null)[]>([]);
  const categoria = CATEGORIAS.find(c => c.id === aba)!, alterado = !igual(v, salvo);
  const mudar = (g: Grupo, valor: Valor) => { const r = escolher(v, g.campo, valor); setV(r.visual); setAviso(r.aviso ? tr(r.aviso) : '') };
  const girar = (d: number) => setVista(i => (i + d + VISTAS.length) % VISTAS.length);
  const salvar = () => { preferir({ visual: validarVisual(v) }); emitir('som', 'item'); fechar() };
  /** Setas, Home e End entre as abas (padrão de abas acessíveis). */
  const teclaAba = (e: KeyboardEvent, i: number) => {
    const n = CATEGORIAS.length, alvo = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : -1;
    if (alvo < 0) return; e.preventDefault(); setAba(CATEGORIAS[alvo]!.id); abas.current[alvo]?.focus();
  };
  const rodape = <>
    <button className="botao" onClick={() => { setV(sortear(temSprite, Math.random, itens)); setAviso(tr('Visual sorteado. Gostou? É só salvar.')) }}><span aria-hidden="true">⚄</span> {tr('Aleatório')}</button>
    <button className="botao" onClick={() => { setV(VISUAL_PADRAO); setAviso(tr('Aparência padrão restaurada.')) }} disabled={igual(v, VISUAL_PADRAO)}><span aria-hidden="true">↺</span> {tr('Redefinir')}</button>
    <span className="estado-salvo" aria-live="polite">{aviso || (alterado ? tr('Alterações não salvas') : tr('Tudo salvo'))}</span>
    <button className="botao principal" onClick={salvar}>{tr('Salvar personagem')}</button>
  </>;
  return (
    <Moldura titulo={tr('Personagem')} subtitulo={tr('Monte o visual de quem vai visitar a vila')} cor="#2f6b46" larga rodape={rodape}>
      <div className="criador">
        <section className="palco" aria-label={tr('Pré-visualização')}>
          <div className="cena">
            <button className="botao girar" onClick={() => girar(-1)} aria-label={tr('Girar para a esquerda')}><span aria-hidden="true">◀</span></button>
            <div className="destaque"><Visitante visual={v} quadro={VISTAS[vista]!.q} escala={1} /></div>
            <button className="botao girar" onClick={() => girar(1)} aria-label={tr('Girar para a direita')}><span aria-hidden="true">▶</span></button>
          </div>
          <p className="sr" aria-live="polite">{tr('Perspectiva')}: {tr(VISTAS[vista]!.nome)}</p>
        </section>
        <section className="ajustes">
          <div className="abas" role="tablist" aria-label={tr('Categorias')}>
            {CATEGORIAS.map((c, i) => <button key={c.id} ref={b => { abas.current[i] = b }} role="tab" id={`aba-${c.id}`} aria-selected={aba === c.id} aria-controls="painel-personagem"
              tabIndex={aba === c.id ? 0 : -1} className="aba" onClick={() => setAba(c.id)} onKeyDown={e => teclaAba(e, i)}>{tr(c.titulo)}</button>)}
          </div>
          <div className="painel" role="tabpanel" id="painel-personagem" aria-labelledby={`aba-${aba}`}>
            {categoria.grupos.filter(g => !g.quando || g.quando(v)).map(g => <GrupoOpcoes key={g.id} g={g} v={v} itens={itens} mudar={mudar} travada={o => setAviso(dica(o))} />)}
          </div>
        </section>
      </div>
    </Moldura>
  );
}
