import { useEffect, useRef, useState } from 'react';
import { useEstado } from '../shared/estado';
import { emitir } from '../shared/eventos';
import { LOCAIS, local, type Janela } from '../shared/tipos';
import { abrir, preferir } from './acoes';
import { dispensar } from '../features/achievements/progresso';
import { avancarDialogo, escrita } from '../features/dialogues/dialogo';
import { joystick } from '../game/player/entrada';
import { carregarProgresso } from '../save/SaveSystem';
import { Sprite } from './Moldura';
import { Configuracoes, Objetivos, MapaJanela, Menu, PortfolioTexto, Idiomas, concluidos } from './Menus';
import { Personagem } from './Personagem';
import { t } from '../portfolio/PortfolioData';
import { tr } from '../shared/idioma';
import { Projetos } from '../features/projects/Projetos';
import { Habilidades } from '../features/skills/Habilidades';
import { Experiencias } from '../features/experiences/Experiencias';
import { Certificados, Formacao, Premiacoes } from '../features/certifications/Colecoes';
import { Sobre } from '../features/about/Sobre';
import { Contato } from '../features/contact/Contato';

function JanelaAtual({ j }: { j: Janela }) {
  switch (j.tipo) {
    case 'sobre': return <Sobre />;
    case 'formacao': return <Formacao />;
    case 'projetos': return <Projetos key={j.id} id={j.id} />;
    case 'habilidades': return <Habilidades categoria={j.categoria} livro={j.livro} />;
    case 'experiencias': return <Experiencias />;
    case 'certificados': return <Certificados />;
    case 'premiacoes': return <Premiacoes />;
    case 'contato': return <Contato id={j.id} />;
    case 'mapa': return <MapaJanela />;
    case 'objetivos': return <Objetivos />;
    case 'personagem': return <Personagem provar={j.provar} />;
    case 'menu': return <Menu />;
    case 'config': return <Configuracoes />;
    case 'texto': return <PortfolioTexto />;
  }
}

function Titulo() {
  const [salvo] = useState(() => carregarProgresso() !== null), [confirmar, setConfirmar] = useState(false), prefs = useEstado(e => e.prefs), som = prefs.musica || prefs.efeitos;
  const novo = () => { if (salvo && !confirmar) setConfirmar(true); else emitir('iniciar', { continuar: false }) };
  return (
    <main className="titulo">
      <div className="placa-titulo"><h1>Giovana’s World</h1><p>{tr('Bem-vindo ao mundo da Giovana!')}<br />{tr('Toda jornada começa com um pouco de curiosidade.')}</p></div>
      <div className="botoes-titulo">
        {confirmar ? <>
          <p role="alert">{tr('Começar de novo apaga seu progresso salvo.')}</p>
          <button className="botao grande" onClick={novo} autoFocus>{tr('Começar de novo')}</button><button className="botao grande" onClick={() => setConfirmar(false)}>{tr('Cancelar')}</button>
        </> : <>
          {salvo && <button className="botao grande principal" onClick={() => emitir('iniciar', { continuar: true })}>{tr('Continuar')}</button>}
          <button className={salvo ? 'botao grande' : 'botao grande principal'} onClick={novo}>{tr('Novo jogo')}</button>
        </>}
        <div className="linha">
          <Idiomas />
          <button className="botao" aria-pressed={som} onClick={() => preferir({ musica: !som, efeitos: !som })}>{tr(som ? 'Som ligado' : 'Som desligado')}</button>
          <button className="botao" onClick={() => abrir({ tipo: 'config' })}>{tr('Configurações')}</button>
          <button className="botao" onClick={() => abrir({ tipo: 'texto' })}>{tr('Portfólio em texto')}</button>
        </div>
      </div>
    </main>
  );
}

function Dialogo() {
  const d = useEstado(e => e.dialogo)!, calmo = useEstado(e => e.prefs.reduzir), toque = useEstado(e => e.toque), texto = t(d.falas[d.i]!), [n, setN] = useState(0), ref = useRef(0);
  useEffect(() => {
    ref.current = calmo ? texto.length : 0; setN(ref.current);
    const i = setInterval(() => { if (ref.current >= texto.length) { clearInterval(i); return } ref.current += 2; setN(ref.current) }, 28);
    escrita.completar = () => { if (ref.current >= texto.length) return false; ref.current = texto.length; setN(texto.length); return true };
    return () => { clearInterval(i); escrita.completar = null };
  }, [texto, calmo]);
  return (
    <div className="dialogo" role="dialog" aria-label={t(d.nome)} onClick={avancarDialogo}>
      <strong className="quem">{t(d.nome)}</strong>
      <p className="sr" aria-live="assertive">{texto}</p>
      <p aria-hidden="true">{texto.slice(0, n)}<span className="oculto">{texto.slice(n)}</span></p>
      <button className="avancar" aria-label={d.i + 1 < d.falas.length ? undefined : tr('Fechar')} onClick={e => { e.stopPropagation(); avancarDialogo() }}>{d.i + 1 < d.falas.length ? tr('Continuar') : <span className="x" aria-hidden="true">✕</span>}{!toque && <> <kbd>E</kbd></>}</button>
    </div>
  );
}

function Joystick() {
  const base = useRef<HTMLDivElement>(null), dedo = useRef<number | null>(null), [p, setP] = useState({ x: 0, y: 0 });
  const mover = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / (R * .72), y = (e.clientY - r.top - R) / (R * .72);
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m } joystick.x = x; joystick.y = y; setP({ x, y });
  };
  const soltar = () => { dedo.current = null; joystick.x = joystick.y = 0; setP({ x: 0, y: 0 }) };
  useEffect(() => soltar, []);
  return (
    <div ref={base} className="joystick" aria-hidden="true" onPointerDown={e => { if (dedo.current !== null) return; dedo.current = e.pointerId; mover(e); try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* ponteiro já solto */ } }}
      onPointerMove={e => { if (dedo.current === e.pointerId) mover(e) }} onPointerUp={e => { if (dedo.current === e.pointerId) soltar() }} onPointerCancel={soltar} onLostPointerCapture={soltar}>
      <i style={{ transform: `translate(${p.x * 34}px, ${p.y * 34}px)` }} />
    </div>
  );
}

function Hud() {
  const feitos = useEstado(e => concluidos(e.progresso)), dica = useEstado(e => e.dica), toque = useEstado(e => e.toque), area = useEstado(e => e.area), dialogo = useEstado(e => !!e.dialogo), janela = useEstado(e => !!e.janela), sentado = useEstado(e => e.sentado);
  return (
    <>
      <nav className="barra" aria-label={tr('Atalhos do jogo')}>
        <span />
        {area !== 'vila' ? <p className="onde">{tr(local(area).nome)}</p> : <span />}
        <div className="atalhos">
          <div><button className="botao" onClick={() => abrir({ tipo: 'mapa' })}>{tr('Mapa')}</button><button className="botao" onClick={() => abrir({ tipo: 'menu' })}>{tr('Menu')}</button></div>
          <button className="botao objetivos" onClick={() => abrir({ tipo: 'objetivos' })}>{tr('Objetivos')} <span>{feitos}/{LOCAIS.length}</span></button>
        </div>
      </nav>
      {dica && !dialogo && !janela && !toque && <button className="dica" onClick={() => emitir('acao')}><kbd>E</kbd> {dica}</button>}
      {toque && !dialogo && !janela && <><Joystick />{dica && <p className="dica alta">{dica}</p>}<button className={dica || sentado ? 'agir pronto' : 'agir'} onPointerDown={e => { e.preventDefault(); emitir('acao') }} onClick={e => { if (e.detail === 0) emitir('acao') }}>{tr(sentado ? 'Levantar' : 'Interagir')}</button></>}
    </>
  );
}

function Primeira() {
  const passos = useEstado(e => e.progresso.passos), toque = useEstado(e => e.toque);
  if (passos) return null;
  if (toque) return <p className="primeira">{tr('Arraste o círculo para andar. Siga os objetivos para conhecer a Giovana.')}</p>;
  const [antes, depois] = tr('ou setas para andar, {e} para interagir. Siga os objetivos para conhecer a Giovana.').split('{e}');
  return <p className="primeira"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> {antes}<kbd>E</kbd>{depois}</p>;
}

export function App() {
  useEstado(e => e.prefs.idioma); // trocar o idioma redesenha toda a interface
  const tela = useEstado(e => e.tela), janela = useEstado(e => e.janela), dialogo = useEstado(e => e.dialogo), escuro = useEstado(e => e.escuro), avisos = useEstado(e => e.avisos), erro = useEstado(e => e.erro), calmo = useEstado(e => e.prefs.reduzir), area = useEstado(e => e.area);
  useEffect(() => { document.documentElement.classList.toggle('calmo', calmo) }, [calmo]);
  useEffect(() => { if (tela === 'titulo' && location.hash === '#texto') abrir({ tipo: 'texto' }) }, [tela]);
  if (erro) return <div className="carregando" role="alert"><p>{erro}</p><button className="botao" onClick={() => location.reload()}>{tr('Recarregar')}</button></div>;
  if (tela === 'carregando') return <div className="carregando" role="status"><p>{tr('Preparando o vilarejo...')}</p></div>;
  return (
    <>
      {tela === 'titulo' && <Titulo />}
      {tela === 'jogo' && <><Hud />{area === 'vila' && !dialogo && !janela && <Primeira />}{dialogo && <Dialogo />}</>}
      <div className="avisos" role="status">{avisos.map(a => <div key={a.id} className="aviso"><Sprite nome="marcador" escala={2} /><div><strong>{a.titulo}</strong><span>{a.texto}</span>{a.acao && <button className="aviso-acao" onClick={() => { abrir(a.acao!.janela); dispensar(a.id) }}><b>{a.acao.rotulo}</b> <u>{tr('Experimentar')} →</u></button>}</div></div>)}</div>
      <div className={escuro ? 'cortina fechada' : 'cortina'} />
      {janela && <JanelaAtual key={JSON.stringify(janela)} j={janela} />}
    </>
  );
}
