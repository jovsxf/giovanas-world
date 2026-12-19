import { useEffect, useState } from 'react';
import { formatarPeriodo, portfolio, t, ts } from '../../portfolio/PortfolioData';
import type { Projeto } from '../../portfolio/esquemas';
import { Elo, Filtros, Lista, Moldura, Trecho, url } from '../../ui/Moldura';
import { registrar } from '../achievements/progresso';
import { tr } from '../../shared/idioma';

const TODOS = 'Todos', COR = '#2f5a4a';
export const semDetalhes = (p: Projeto) => !t(p.descricao) && !t(p.objetivo) && !t(p.participacao) && !p.contribuicoes.length && !p.funcionalidades.length;

function Detalhe({ p }: { p: Projeto }) {
  useEffect(() => registrar({ visto: `projeto:${p.id}` }), [p.id]);
  return (
    <article className="detalhe">
      <p className="contexto">{[t(p.contexto), formatarPeriodo(p.periodo)].filter(Boolean).join(', ')}</p>
      {t(p.disciplina) && <p className="contexto">{tr('Disciplina: {nome}', { nome: t(p.disciplina) })}</p>}
      {p.tecnologias.length > 0 && <ul className="etiquetas" aria-label={tr('Tecnologias')}>{p.tecnologias.map(x => <li key={x}>{t(x)}</li>)}</ul>}
      {p.imagens.map(i => <img key={i.arquivo} src={url(i.arquivo)} alt={t(i.descricao)} loading="lazy" />)}
      <div className="duas">
        <Trecho titulo={tr('Objetivo')} texto={t(p.objetivo)} /><Trecho titulo={tr('Descrição')} texto={t(p.descricao)} />
        <Trecho titulo={tr('Minha participação')} texto={t(p.participacao)} /><Lista titulo={tr('Contribuições')} itens={ts(p.contribuicoes)} /><Lista titulo={tr('Funcionalidades')} itens={ts(p.funcionalidades)} />
        <Lista titulo={tr('Desafios')} itens={ts(p.desafios)} /><Lista titulo={tr('Aprendizados')} itens={ts(p.aprendizados)} />
      </div>
      {semDetalhes(p) && <p className="nota">{tr('Os detalhes deste projeto chegam em breve.')}</p>}
      {p.links.length > 0 && <section><h3>{tr('Links')}</h3><p className="botoes">{p.links.map(l => <Elo key={l.url} className="botao" href={l.url}>{t(l.rotulo)}</Elo>)}</p></section>}
      {t(p.observacao) && <p className="nota">{t(p.observacao)}</p>}
    </article>
  );
}
export function Projetos({ id }: { id?: string }) {
  const { projetos } = portfolio(), [aberto, abrir] = useState(id), [filtro, filtrar] = useState(TODOS);
  const p = projetos.find(x => x.id === aberto);
  if (p) return <Moldura key={p.id} titulo={t(p.nome)} cor={COR} icone="item_parafuso" larga aoVoltar={() => abrir(undefined)}><Detalhe p={p} /></Moldura>;
  // com muitas tecnologias, filtra só pelas que aparecem em mais de um projeto
  const todas = projetos.flatMap(x => x.tecnologias), unicas = [...new Set(todas)].sort(), tecs = unicas.length > 8 ? unicas.filter(x => todas.filter(y => y === x).length > 1) : unicas;
  const lista = projetos.filter(x => filtro === TODOS || x.tecnologias.includes(filtro));
  return (
    <Moldura key="lista" titulo={tr('Arquivo de projetos')} subtitulo={tr('{n} projetos', { n: projetos.length })} cor={COR} icone="item_parafuso" larga>
      {tecs.length > 1 && <Filtros nome={tr('Filtrar por tecnologia')} itens={[TODOS, ...tecs]} rotulo={x => x === TODOS ? tr(x) : t(x)} atual={filtro} mudar={filtrar} />}
      <ul className="cartoes">{lista.map(x => <li key={x.id}><button className="cartao" onClick={() => abrir(x.id)}><strong>{t(x.nome)}</strong><span>{t(x.contexto)}</span>{t(x.disciplina) && <span>{tr('Disciplina: {nome}', { nome: t(x.disciplina) })}</span>}{x.tecnologias.length > 0 && <small>{ts(x.tecnologias).join(', ')}</small>}</button></li>)}</ul>
    </Moldura>
  );
}
