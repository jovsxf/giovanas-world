import { useEffect, useState } from 'react';
import { categorias, portfolio, t } from '../../portfolio/PortfolioData';
import type { Habilidade } from '../../portfolio/esquemas';
import { Filtros, Moldura } from '../../ui/Moldura';
import { abrir } from '../../ui/acoes';
import { registrar } from '../achievements/progresso';
import type { Janela } from '../../shared/tipos';
import { tr } from '../../shared/idioma';

const LOMBADAS = ['#8c3437', '#33326f', '#2f5a4a', '#54275a', '#1b5a68', '#86403f'];
/** Projetos e experiências que citam a mesma tecnologia são ligados automaticamente pelo nome. */
export function relacionados(nome: string) {
  const p = portfolio(), n = nome.toLowerCase(), usa = (l: string[]) => l.some(x => x.toLowerCase() === n);
  return { projetos: p.projetos.filter(x => usa(x.tecnologias)), experiencias: p.experiencias.filter(x => usa(x.tecnologias)) };
}
function Livro({ h, aqui }: { h: Habilidade; aqui: Janela }) {
  useEffect(() => registrar({ visto: `habilidade:${h.id}` }), [h.id]);
  const r = relacionados(typeof h.nome === 'string' ? h.nome : h.nome.pt), usos = !!t(h.contexto) || r.projetos.length + r.experiencias.length > 0;
  return (
    <article className={usos ? 'livro-aberto' : 'livro-aberto uma'} aria-live="polite">
      <div><h3>{t(h.nome)}</h3><p>{t(h.descricao)}</p></div>
      {usos && <div>
        {t(h.contexto) && <><h4>{tr('Onde usei')}</h4><p>{t(h.contexto)}</p></>}
        {r.projetos.length > 0 && <><h4>{tr('Projetos relacionados')}</h4><p className="botoes">{r.projetos.map(p => <button className="botao" key={p.id} onClick={() => abrir({ tipo: 'projetos', id: p.id }, aqui)}>{t(p.nome)}</button>)}</p></>}
        {r.experiencias.length > 0 && <><h4>{tr('Experiências relacionadas')}</h4><p>{r.experiencias.map(e => t(e.nome)).join(', ')}</p></>}
      </div>}
    </article>
  );
}
export function Habilidades({ categoria, livro }: { categoria?: string; livro?: string }) {
  const p = portfolio(), cs = categorias(p), [c, mudarC] = useState(categoria ?? cs[0] ?? ''), lista = p.habilidades.filter(h => h.categoria === c), [id, escolher] = useState<string | undefined>(livro ?? lista[0]?.id);
  const h = lista.find(x => x.id === id) ?? lista[0];
  return (
    <Moldura titulo={tr('Biblioteca de habilidades')} subtitulo={tr('Escolha um livro')} cor="#33326f" icone="item_marcador" larga>
      <Filtros nome={tr('Categorias')} itens={cs} rotulo={t} atual={c} mudar={v => { mudarC(v); escolher(undefined) }} />
      <ul className="prateleira">{lista.map((x, i) => <li key={x.id}><button className="lombada" aria-pressed={x.id === h?.id} style={{ '--lombada': LOMBADAS[i % LOMBADAS.length] } as React.CSSProperties} onClick={() => escolher(x.id)}>{t(x.nome)}</button></li>)}</ul>
      {h && <Livro h={h} aqui={{ tipo: 'habilidades', categoria: c, livro: h.id }} />}
    </Moldura>
  );
}
