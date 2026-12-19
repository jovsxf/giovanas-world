import { portfolio, t } from '../../portfolio/PortfolioData';
import { Elo, Moldura } from '../../ui/Moldura';
import { tr } from '../../shared/idioma';

export function Contato({ id }: { id?: string }) {
  const todos = portfolio().links, escolhido = todos.find(l => l.id === id), lista = escolhido ? [escolhido, ...todos.filter(l => l !== escolhido)] : todos;
  return (
    <Moldura titulo={tr('Quadro de destinos')} subtitulo={tr('Escolha para onde ir')} cor="#1b5a68" icone="item_bilhete">
      <ul className="destinos">{lista.map(l => <li key={l.id} className={l === escolhido ? 'escolhido' : ''}>
        <div><strong>{t(l.rotulo)}</strong><span>{t(l.descricao)}</span>{l.url?.startsWith('mailto:') && <span>{l.url.slice(7)}</span>}</div>
        {l.url ? <Elo className="botao" href={l.url}>{tr(l.url.startsWith('conteudo/') ? 'Baixar' : 'Embarcar')}</Elo> : <span className="em-breve">{tr('Em breve')}</span>}
      </li>)}</ul>
      <p className="despedida">{tr('Toda grande jornada começa em algum lugar. Talvez a nossa comece aqui.')}</p>
    </Moldura>
  );
}
