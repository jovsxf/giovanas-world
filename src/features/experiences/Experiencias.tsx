import { useState } from 'react';
import { formatarPeriodo, portfolio, t, ts } from '../../portfolio/PortfolioData';
import type { Experiencia } from '../../portfolio/esquemas';
import { Elo, Filtros, Lista, Moldura } from '../../ui/Moldura';
import { tr } from '../../shared/idioma';

const NOMES = { academica: 'Acadêmicas', profissional: 'Profissionais' } as const;
/** Ordem cronológica quando há datas; sem data, vale a ordem definida no conteúdo. */
export const cronologica = (l: Experiencia[]) => l.every(e => e.periodo.inicio) ? [...l].sort((a, b) => a.periodo.inicio!.localeCompare(b.periodo.inicio!)) : l;
export function ItemExperiencia({ e }: { e: Experiencia }) {
  return (
    <li>
      <h3>{t(e.nome)}</h3>
      <p className="contexto">{[t(e.funcao), t(e.organizacao), formatarPeriodo(e.periodo), tr(e.tipo === 'academica' ? 'Experiência acadêmica' : 'Experiência profissional')].filter(Boolean).join(', ')}</p>
      <p>{t(e.descricao)}</p>
      <Lista titulo={tr('Atividades')} itens={ts(e.atividades)} /><Lista titulo={tr('Responsabilidades')} itens={ts(e.responsabilidades)} /><Lista titulo={tr('Aprendizados')} itens={ts(e.aprendizados)} />
      {e.tecnologias.length > 0 && <ul className="etiquetas" aria-label={tr('Tecnologias')}>{e.tecnologias.map(x => <li key={x}>{t(x)}</li>)}</ul>}
      {e.links.map(l => <Elo key={l.url} className="botao" href={l.url}>{t(l.rotulo)}</Elo>)}
    </li>
  );
}
export function Experiencias() {
  const todas = cronologica(portfolio().experiencias), [f, filtrar] = useState('Todas');
  const lista = todas.filter(e => f === 'Todas' || NOMES[e.tipo] === f), nomes = ['Todas', 'Acadêmicas', 'Profissionais'];
  return (
    <Moldura titulo={tr('Mural de experiências')} subtitulo={tr('Trajetória acadêmica e profissional')} cor="#54275a" icone="item_petala" larga>
      <Filtros nome={tr('Tipo de experiência')} itens={nomes} rotulo={tr} atual={f} mudar={filtrar} />
      <ol className="linha-tempo">{lista.map(e => <ItemExperiencia key={e.id} e={e} />)}</ol>
    </Moldura>
  );
}
