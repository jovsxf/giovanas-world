import { formatarPeriodo, portfolio, t, ts, categorias } from '../portfolio/PortfolioData';
import { CONQUISTAS } from '../features/achievements/conquistas';
import { ITENS } from '../features/inventory/itens';
import { cronologica, ItemExperiencia } from '../features/experiences/Experiencias';
import { certificados } from '../features/certifications/Colecoes';
import { Elo, Lista, Moldura, Sprite, Visitante, url } from './Moldura';
import { abrir, preferir } from './acoes';
import { recompensasDe } from '../game/player/catalogo';
import { useEstado } from '../shared/estado';
import { emitir } from '../shared/eventos';
import { LOCAIS, type LocalId, type Progresso } from '../shared/tipos';
import { tr } from '../shared/idioma';

export const viajar = (id: LocalId) => emitir('viajar', id);
/** Objetivo principal de cada construção, na ordem sugerida de visita. */
const MISSOES: Record<LocalId, string> = {
  casa: 'Entre na Casa e descubra quem é a Giovana', biblioteca: 'Consulte os livros de habilidades na Biblioteca', oficina: 'Abra o arquivo de projetos na Oficina',
  centro: 'Leia a trajetória no Centro comunitário', estacao: 'Pegue os contatos e o currículo na Estação de trem',
};
export const concluidos = (p: Progresso) => LOCAIS.filter(l => p.visitados.includes(l.id)).length;

export function Idiomas() {
  const atual = useEstado(e => e.prefs.idioma);
  return (
    <div className="idiomas" role="group" aria-label={tr('Idioma')}>
      {([['pt', 'PT', 'Português'], ['en', 'EN', 'English']] as const).map(([id, sigla, nome]) => <button key={id} className="botao" lang={id === 'pt' ? 'pt-BR' : 'en'} aria-pressed={atual === id} aria-label={nome} title={nome} onClick={() => preferir({ idioma: id })}>{sigla}</button>)}
    </div>
  );
}

export function MapaJanela() {
  const p = useEstado(e => e.progresso), area = useEstado(e => e.area), visual = useEstado(e => e.prefs.visual), aqui = LOCAIS.find(l => l.id === area);
  const pos = area === 'vila' ? { x: p.x, y: p.y } : { x: aqui!.x, y: aqui!.y };
  return (
    <Moldura titulo={tr('Mapa do vilarejo')} subtitulo={tr('Escolha um lugar para ir direto')} cor="#2f6b46" larga>
      <div className="mapa">
        <img src={`${import.meta.env.BASE_URL}assets/mapa.png`} alt="" width="768" height="512" />
        {LOCAIS.map(l => <button key={l.id} className={p.visitados.includes(l.id) ? 'ponto' : 'ponto novo'} style={{ left: `${l.x / 7.68}%`, top: `${(l.y - 62) / 5.12}%` }} onClick={() => viajar(l.id)}>{tr(l.nome)}</button>)}
        <span className="voce" style={{ left: `${pos.x / 7.68}%`, top: `${pos.y / 5.12}%` }}><Visitante visual={visual} escala={1} /></span>
      </div>
      <ul className="lugares">{LOCAIS.map(l => <li key={l.id}><button className="cartao" onClick={() => viajar(l.id)} style={{ borderColor: l.cor }}><strong>{tr(l.nome)}</strong><span>{tr(l.tema)}</span><small>{tr(area === l.id ? 'Você está aqui' : p.visitados.includes(l.id) ? 'Visitado' : 'Ainda não visitado')}</small></button></li>)}</ul>
      {area !== 'vila' && <p className="botoes"><button className="botao" onClick={() => emitir('viajar', 'vila')}>{tr('Voltar para a vila')}</button></p>}
    </Moldura>
  );
}

const Marca = ({ ok }: { ok: boolean }) => <span className={ok ? 'marca ok' : 'marca'} aria-hidden="true">{ok ? '✓' : ''}</span>;
export function Objetivos() {
  const p = useEstado(e => e.progresso), feitos = concluidos(p);
  return (
    <Moldura titulo={tr('Objetivos')} subtitulo={tr('{n} de {total} concluídos', { n: feitos, total: LOCAIS.length })} cor="#86403f" larga>
      <div className="progresso" role="progressbar" aria-valuemin={0} aria-valuemax={LOCAIS.length} aria-valuenow={feitos} aria-label={tr('Conheça a Giovana')}><i style={{ width: `${feitos / LOCAIS.length * 100}%` }} /></div>
      <h3>{tr('Conheça a Giovana')}</h3>
      <ol className="missoes">{LOCAIS.map(l => { const ok = p.visitados.includes(l.id); return (
        <li key={l.id} className={ok ? 'feita' : ''}><Marca ok={ok} /><div><strong>{tr(MISSOES[l.id])}</strong><span>{tr(l.tema)}{ok && <>{' · '}{tr('Concluído')}</>}</span></div></li>) })}</ol>
      <h3>{tr('Desafios extras')}</h3>
      <ul className="missoes">{CONQUISTAS.map(c => { const n = Math.min(c.meta, c.atual(p)), ok = p.conquistas.includes(c.id); return (
        <li key={c.id} className={ok ? 'feita' : ''}><Marca ok={ok} /><div><strong>{tr(c.nome)}</strong><span>{tr(c.descricao)}</span></div><small>{ok ? tr('Concluído') : `${n}/${c.meta}`}</small></li>) })}</ul>
      <h3>{tr('Lembranças escondidas')}</h3>
      <ul className="cartoes">{ITENS.map(i => { const tem = p.itens.includes(i.id), r = recompensasDe(i.id); const miolo = <><Sprite nome={`item_${i.id}`} escala={4} apagado={!tem} /><div><strong>{tr(tem ? i.nome : 'Ainda não encontrada')}</strong><span>{tr(tem ? i.descricao : i.pista)}</span>{r.map(o => <small key={String(o.valor)}>{tr(tem ? 'Liberou: {nome}' : 'Libera: {nome}', { nome: tr(o.nome) })}</small>)}{tem && r.length > 0 && <small className="experimentar">{tr('Experimentar')} →</small>}</div></>;
        return tem && r.length ? <li key={i.id}><button className="cartao item feito" onClick={() => abrir({ tipo: 'personagem', provar: i.id })}>{miolo}</button></li> : <li key={i.id} className={tem ? 'cartao parado item feito' : 'cartao parado item'}>{miolo}</li> })}</ul>
    </Moldura>
  );
}

const Teclas = () => <><kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> {tr('ou setas')} </>;
export function Menu() {
  const [antes, resto] = tr('para andar, {e} para interagir, {esc} para o menu. O progresso é salvo sozinho.').split('{e}'), [meio, depois] = resto!.split('{esc}');
  return (
    <Moldura titulo={tr('Menu')} cor="#3d2430">
      <div className="menu">
        <button className="botao grande" onClick={() => abrir({ tipo: 'mapa' })}>{tr('Mapa')} <kbd>M</kbd></button>
        <button className="botao grande" onClick={() => abrir({ tipo: 'objetivos' })}>{tr('Objetivos')} <kbd>O</kbd></button>
        <button className="botao grande" onClick={() => abrir({ tipo: 'personagem' })}>{tr('Personagem')}</button>
        <button className="botao grande" onClick={() => abrir({ tipo: 'texto' })}>{tr('Portfólio em texto')}</button>
        <button className="botao grande" onClick={() => abrir({ tipo: 'config' })}>{tr('Configurações')}</button>
        <button className="botao grande" onClick={() => emitir('titulo')}>{tr('Tela inicial')}</button>
      </div>
      <div className="opcao"><span>{tr('Idioma')}</span><Idiomas /></div>
      <p className="ajuda"><Teclas />{antes}<kbd>E</kbd>{meio}<kbd>Esc</kbd>{depois}</p>
    </Moldura>
  );
}

export function Configuracoes() {
  const c = useEstado(e => e.prefs);
  const chave = (id: string, rotulo: string, v: boolean, f: (v: boolean) => void) => <label className="opcao" htmlFor={id}><span>{tr(rotulo)}</span><input id={id} type="checkbox" role="switch" checked={v} onChange={e => f(e.target.checked)} /></label>;
  return (
    <Moldura titulo={tr('Configurações')} cor="#3d2430">
      <div className="opcao"><span>{tr('Idioma')}</span><Idiomas /></div>
      {chave('musica', 'Música ambiente', c.musica, musica => preferir({ musica }))}
      {chave('efeitos', 'Efeitos sonoros', c.efeitos, efeitos => preferir({ efeitos }))}
      <label className="opcao" htmlFor="volume"><span>{tr('Volume')}</span><input id="volume" type="range" min="0" max="1" step="0.05" value={c.volume} disabled={!c.musica && !c.efeitos} onChange={e => preferir({ volume: Number(e.target.value) })} /></label>
      {chave('reduzir', 'Reduzir animações', c.reduzir, reduzir => preferir({ reduzir }))}
    </Moldura>
  );
}

/** Todo o portfólio em uma página de texto: acesso rápido, impressão e leitores de tela. Endereço direto: #texto */
export function PortfolioTexto() {
  const p = portfolio(), cert = certificados(), pdf = p.links.find(l => l.id === 'curriculo')?.url;
  const baixar = pdf && <a className="botao principal baixar" href={url(pdf)} download target="_blank" rel="noopener noreferrer" aria-label={tr('Baixar currículo em PDF')} title={tr('Baixar currículo em PDF')}><span aria-hidden="true">⬇</span> {tr('Baixar PDF')}</a>;
  return (
    <Moldura titulo={tr('Portfólio em texto')} subtitulo={`${p.perfil.nome}, ${t(p.perfil.titulo)}`} cor="#3d2430" larga acoes={baixar}>
      <div className="texto">
        <h3>{tr('Sobre mim')}</h3>{p.perfil.resumo.map((r, i) => <p key={i}>{t(r)}</p>)}
        <h3>{tr('Projetos')}</h3>{p.projetos.map(x => <article key={x.id} className="projeto-texto"><h4>{t(x.nome)}</h4><p className="contexto">{[t(x.contexto), t(x.disciplina) && tr('Disciplina: {nome}', { nome: t(x.disciplina) }), formatarPeriodo(x.periodo)].filter(Boolean).join(', ')}</p>{[x.objetivo, x.descricao, x.participacao].map(t).filter(Boolean).map(y => <p key={y}>{y}</p>)}{x.tecnologias.length > 0 && <p>{tr('Tecnologias')}: {ts(x.tecnologias).join(', ')}</p>}<Lista titulo={tr('Contribuições')} itens={ts(x.contribuicoes)} /><Lista titulo={tr('Funcionalidades')} itens={ts(x.funcionalidades)} /><Lista titulo={tr('Desafios')} itens={ts(x.desafios)} /><Lista titulo={tr('Aprendizados')} itens={ts(x.aprendizados)} />{x.links.map(l => <Elo key={l.url} href={l.url}>{t(l.rotulo)}</Elo>)}{t(x.observacao) && <p>{t(x.observacao)}</p>}</article>)}
        <h3>{tr('Experiências')}</h3><ol className="linha-tempo">{cronologica(p.experiencias).map(e => <ItemExperiencia key={e.id} e={e} />)}</ol>
        <h3>{tr('Habilidades')}</h3>{categorias(p).map(c => <p key={c}><strong>{t(c)}:</strong> {p.habilidades.filter(h => h.categoria === c).map(h => t(h.nome)).join(', ')}</p>)}
        <h3>{tr('Formação')}</h3>{p.formacao.map(f => <p key={f.id}><strong>{t(f.nome)}</strong>, {[t(f.instituicao), formatarPeriodo(f.periodo)].filter(Boolean).join(', ')}</p>)}
        {cert.length > 0 && <><h3>{tr('Cursos e certificações')}</h3><ul>{cert.map(c => <li key={c.tipo + c.id}>{[c.nome, c.instituicao, c.quando].filter(Boolean).join(', ')}</li>)}</ul></>}
        {p.premiacoes.length > 0 && <><h3>{tr('Premiações')}</h3><ul>{p.premiacoes.map(c => <li key={c.id}>{[t(c.nome), t(c.instituicao)].filter(Boolean).join(', ')}</li>)}</ul></>}
        {p.links.some(l => l.url) && <><h3>{tr('Contato')}</h3><ul>{p.links.filter(l => l.url).map(l => <li key={l.id}><Elo href={l.url!}>{t(l.rotulo)}</Elo></li>)}</ul></>}
      </div>
    </Moldura>
  );
}
