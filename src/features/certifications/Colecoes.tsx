import { useState } from 'react';
import { formatarData, formatarPeriodo, portfolio, t } from '../../portfolio/PortfolioData';
import { Elo, Filtros, Moldura } from '../../ui/Moldura';
import { tr } from '../../shared/idioma';

interface Registro { id: string; tipo: string; nome: string; instituicao: string; quando: string; descricao: string; documento: string | null }
export function certificados(): Registro[] {
  const p = portfolio();
  return [
    ...p.certificacoes.map(c => ({ id: c.id, tipo: 'Certificações', nome: t(c.nome), instituicao: t(c.instituicao), quando: [formatarData(c.data), c.validade && tr('válida até {data}', { data: formatarData(c.validade) })].filter(Boolean).join(', '), descricao: t(c.descricao), documento: c.documento })),
    ...p.cursos.map(c => ({ id: c.id, tipo: 'Cursos', nome: t(c.nome), instituicao: t(c.instituicao), quando: [formatarData(c.data), t(c.cargaHoraria)].filter(Boolean).join(', '), descricao: t(c.descricao), documento: c.documento })),
  ];
}
const Album = ({ lista }: { lista: Registro[] }) => (
  <ul className="cartoes">{lista.map(r => <li key={r.tipo + r.id} className="cartao parado"><strong>{r.nome}</strong><span>{[r.instituicao, r.quando].filter(Boolean).join(', ')}</span>{r.descricao && <p>{r.descricao}</p>}{r.documento && <Elo className="botao" href={r.documento}>{tr('Ver documento')}</Elo>}</li>)}</ul>
);
export function Certificados() {
  const todos = certificados(), [f, filtrar] = useState('Todos'), [busca, buscar] = useState(''), q = busca.trim().toLowerCase();
  const lista = todos.filter(r => (f === 'Todos' || r.tipo === f) && (!q || `${r.nome} ${r.instituicao} ${r.quando}`.toLowerCase().includes(q)));
  return (
    <Moldura titulo={tr('Vitrine de certificados')} subtitulo={tr('Cursos e certificações')} cor="#33326f" icone="item_marcador" larga>
      {!todos.length ? <p className="vazio">{tr('A vitrine está limpa e pronta. Os primeiros cursos e certificações aparecem aqui assim que forem cadastrados.')}</p> : <>
        <Filtros nome={tr('Tipo')} itens={['Todos', 'Certificações', 'Cursos']} rotulo={tr} atual={f} mudar={filtrar} />
        {todos.length > 6 && <label className="busca">{tr('Buscar por nome, instituição ou ano')}<input id="busca-certificados" value={busca} onChange={e => buscar(e.target.value)} /></label>}
        {lista.length ? <Album lista={lista} /> : <p className="vazio">{tr('Nenhum registro encontrado com esse filtro.')}</p>}
      </>}
    </Moldura>
  );
}
export function Premiacoes() {
  const l = portfolio().premiacoes.map(c => ({ id: c.id, tipo: 'p', nome: t(c.nome), instituicao: t(c.instituicao), quando: formatarData(c.data), descricao: t(c.descricao), documento: c.documento }));
  return <Moldura titulo={tr('Estante de prêmios')} cor="#54275a" icone="item_petala">{l.length ? <Album lista={l} /> : <p className="vazio">{tr('Prateleiras polidas, à espera da primeira conquista.')}</p>}</Moldura>;
}
export function Formacao() {
  return (
    <Moldura titulo={tr('Formação acadêmica')} cor="#8c3437" icone="item_pedra">
      <ol className="linha-tempo">{portfolio().formacao.map(f => <li key={f.id}><h3>{t(f.nome)}</h3><p className="contexto">{[t(f.instituicao), formatarPeriodo(f.periodo)].filter(Boolean).join(', ')}</p><p>{t(f.descricao)}</p>{f.documento && <Elo className="botao" href={f.documento}>{tr('Ver documento')}</Elo>}</li>)}</ol>
    </Moldura>
  );
}
