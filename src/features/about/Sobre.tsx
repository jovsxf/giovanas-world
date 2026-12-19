import { portfolio, t } from '../../portfolio/PortfolioData';
import { Moldura, Sprite } from '../../ui/Moldura';
import { abrir } from '../../ui/acoes';
import { tr } from '../../shared/idioma';

/** Primeiro e último nome: "Giovana Emanuely Fonseca" vira "Giovana Fonseca". */
const nomeCurto = (n: string) => { const p = n.trim().split(/\s+/); return p.length > 2 ? `${p[0]} ${p[p.length - 1]}` : n };
export function Sobre() {
  const { perfil } = portfolio();
  return (
    <Moldura titulo={tr('Oi, eu sou {nome}', { nome: nomeCurto(perfil.nome) })} subtitulo={t(perfil.titulo)} cor="#8c3437" larga>
      <div className="sobre">
        <div className="retrato"><Sprite nome="giovana_0" escala={5} /></div>
        <div>
          {perfil.resumo.map((r, i) => <p key={i}>{t(r)}</p>)}
          {perfil.interesses.length > 0 && <><h3>{tr('Interesses')}</h3><ul className="etiquetas">{perfil.interesses.map(i => <li key={i}>{t(i)}</li>)}</ul></>}
          <p className="botoes"><button className="botao" onClick={() => abrir({ tipo: 'formacao' })}>{tr('Formação')}</button><button className="botao" onClick={() => abrir({ tipo: 'projetos' })}>{tr('Projetos')}</button><button className="botao" onClick={() => abrir({ tipo: 'contato' })}>{tr('Contato')}</button></p>
        </div>
      </div>
    </Moldura>
  );
}
