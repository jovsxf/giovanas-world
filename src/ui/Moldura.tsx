import { useEffect, useRef, useState, type ReactNode } from 'react';
import { carregarCores, folhaPintada, QUADRO, type Visual } from '../game/player/aparencia';
import { fechar, fecharTudo } from './acoes';
import { tr } from '../shared/idioma';

/** Sprite do atlas desenhado em HTML, para usar a mesma arte dentro das janelas. */
interface Quadro { x: number; y: number; w: number; h: number }
let atlas: { f: Record<string, { frame: Quadro }>; w: number; h: number } | null = null;
let imagem: Promise<HTMLImageElement> | null = null;
const imagemAtlas = () => imagem ??= new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = `${import.meta.env.BASE_URL}assets/atlas.png` });
export async function carregarAtlas() {
  await carregarCores(`${import.meta.env.BASE_URL}assets/personagem.json`).catch(() => undefined);
  const r = await fetch(`${import.meta.env.BASE_URL}assets/atlas.json`); if (!r.ok) return;
  const j = await r.json() as { frames: Record<string, { frame: Quadro }>; meta: { size: { w: number; h: number } } };
  atlas = { f: j.frames, w: j.meta.size.w, h: j.meta.size.h };
}
export function Sprite({ nome, escala = 2, apagado = false }: { nome: string; escala?: number; apagado?: boolean }) {
  const q = atlas?.f[nome]?.frame; if (!atlas || !q) return null;
  return <span aria-hidden="true" className={apagado ? 'sprite apagado' : 'sprite'} style={{
    width: q.w * escala, height: q.h * escala, backgroundImage: `url(${import.meta.env.BASE_URL}assets/atlas.png)`,
    backgroundSize: `${atlas.w * escala}px ${atlas.h * escala}px`, backgroundPosition: `-${q.x * escala}px -${q.y * escala}px`,
  }} />;
}

/** O atlas tem este sprite? (as opções da tela de personagem só aparecem se o desenho existir) */
export const temSprite = (nome: string) => !!atlas?.f[nome];
interface Props { titulo: string; subtitulo?: string; cor: string; icone?: string; larga?: boolean; children: ReactNode; aoVoltar?: () => void; rodape?: ReactNode; acoes?: ReactNode }
interface Recorte { x: number; y: number; w: number; h: number }
/** O visitante com a aparência escolhida. quadro: 0 frente, 4 lado, 8 costas. recorte: pedaço do quadro (miniaturas). */
export function Visitante({ visual, quadro = 0, escala = 4, recorte }: { visual: Visual; quadro?: number; escala?: number; recorte?: Recorte }) {
  const ref = useRef<HTMLCanvasElement>(null), [pronta, setPronta] = useState<HTMLImageElement | null>(null);
  const { x, y, w, h } = recorte ?? { x: 0, y: 0, ...QUADRO }, chave = JSON.stringify(visual);
  useEffect(() => { let vivo = true; imagemAtlas().then(i => { if (vivo) setPronta(i) }).catch(() => undefined); return () => { vivo = false } }, []);
  useEffect(() => {
    if (!pronta || !atlas || !ref.current) return;
    const folha = folhaPintada(pronta, n => atlas!.f[n]?.frame, visual), c = ref.current.getContext('2d')!;
    c.imageSmoothingEnabled = false; c.clearRect(0, 0, w * escala, h * escala);
    c.drawImage(folha, quadro * QUADRO.w + x, y, w, h, 0, 0, w * escala, h * escala);
  }, [pronta, chave, quadro, escala, x, y, w, h]);
  return <canvas ref={ref} className="visitante" width={w * escala} height={h * escala} aria-hidden="true" />;
}

/** Janela modal nativa: prende o foco, fecha com Esc e devolve o foco ao sair. */
export function Moldura({ titulo, subtitulo, cor, icone, larga, children, aoVoltar, rodape, acoes }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close() }, []);
  return (
    <dialog ref={ref} className={larga ? 'janela larga' : 'janela'} aria-labelledby="titulo-janela" style={{ '--cor': cor } as React.CSSProperties}
      onCancel={e => { e.preventDefault(); if (aoVoltar) aoVoltar(); else fechar() }} onClick={e => { if (e.target === ref.current) fecharTudo() }}>
      <div className="corpo-janela">
        <header>
          {icone && <Sprite nome={icone} />}
          <div className="titulos"><h2 id="titulo-janela" tabIndex={-1} autoFocus>{titulo}</h2>{subtitulo && <p>{subtitulo}</p>}</div>
          {aoVoltar && <button className="botao" onClick={aoVoltar}>{tr('Voltar')}</button>}
          {acoes}
          <button className="botao fechar" onClick={fechar} aria-label={tr('Fechar janela')} title={tr('Fechar')}><span aria-hidden="true">✕</span></button>
        </header>
        <div className="conteudo" tabIndex={0} role="region" aria-labelledby="titulo-janela">{children}</div>
        {rodape && <footer className="rodape-janela">{rodape}</footer>}
      </div>
    </dialog>
  );
}
/** Botões de filtro. O valor fica em português; `rotulo` traduz o que aparece na tela. */
export const Filtros = ({ nome, itens, atual, mudar, rotulo = x => x }: { nome: string; itens: string[]; atual: string; mudar: (v: string) => void; rotulo?: (v: string) => string }) => (
  <div className="filtros" role="group" aria-label={nome}>{itens.map(i => <button key={i} className="chip" aria-pressed={i === atual} onClick={() => mudar(i)}>{rotulo(i)}</button>)}</div>
);
export const Lista = ({ titulo, itens }: { titulo: string; itens: string[] }) => itens.length ? <section><h3>{titulo}</h3><ul>{itens.map(i => <li key={i}>{i}</li>)}</ul></section> : null;
export const Trecho = ({ titulo, texto }: { titulo: string; texto: string }) => texto ? <section><h3>{titulo}</h3><p>{texto}</p></section> : null;
export const url = (u: string) => u.startsWith('conteudo/') ? import.meta.env.BASE_URL + u : u;
export const Elo = ({ href, children, className }: { href: string; children: ReactNode; className?: string }) =>
  <a className={className} href={url(href)} {...(href.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{children}</a>;
