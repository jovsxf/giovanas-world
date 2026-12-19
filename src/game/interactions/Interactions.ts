/** Traduz o que o mapa pede ("abrir bancada 2") no conteúdo que existir hoje. */
import { estante, portfolio, projetosEmExposicao, t } from '../../portfolio/PortfolioData';
import { local, type Janela, type LocalId, type TipoInteracao } from '../../shared/tipos';
import { abrir } from '../../ui/acoes';
import { falar } from '../../features/dialogues/dialogo';
import { coletar, ITENS } from '../../features/inventory/itens';
import { tr } from '../../shared/idioma';

const NOMES: Partial<Record<Janela['tipo'], string>> = {
  sobre: 'Ligar o computador', formacao: 'Ver o diploma', projetos: 'Abrir o arquivo de projetos', habilidades: 'Consultar o catálogo',
  certificados: 'Olhar a vitrine', experiencias: 'Ler o mural', premiacoes: 'Ver a estante de prêmios', contato: 'Ver todos os contatos',
};
const MORADORES = new Set(['giovana', 'iris', 'luna', 'teo', 'nina', 'caio', 'bento', 'faisca', 'marina', 'davi', 'helena']);
const curto = (s: string) => s.length > 34 ? `${s.slice(0, 32).trimEnd()}...` : s;

export function rotulo(tipo: TipoInteracao, alvo: string): string {
  const p = portfolio();
  switch (tipo) {
    case 'porta': return tr('Entrar: {lugar}', { lugar: tr(local(alvo as LocalId).nome) });
    case 'fala': {
      if (MORADORES.has(alvo)) return tr('Conversar com {nome}', { nome: t(p.mundo[alvo]?.nome) });
      if (alvo.startsWith('gato') || alvo.startsWith('cachorro')) return tr('Fazer carinho');
      return alvo === 'placa' ? tr('Ler a placa') : tr('Observar: {nome}', { nome: t(p.mundo[alvo]?.nome ?? alvo) });
    }
    case 'item': { const i = ITENS.find(x => x.id === alvo); return tr('Pegar: {nome}', { nome: i ? tr(i.nome) : alvo }) }
    case 'bancada': { const x = projetoDaBancada(alvo); return x ? tr('Projeto: {nome}', { nome: curto(t(x.nome)) }) : tr('Bancada livre') }
    case 'estante': { const c = estante(p, Number(alvo)); return c.length ? tr('Livros: {lista}', { lista: c.map(x => t(x)).join(', ') }) : tr('Estante reservada') }
    case 'link': { const l = p.links.find(x => x.id === alvo); return l ? t(l.rotulo) : tr('Portão fechado') }
    case 'janela': return tr(NOMES[alvo as Janela['tipo']] ?? 'Abrir');
    case 'assento': return tr('Sentar');
  }
}
/** As bancadas são numeradas a partir de 1, na ordem dos projetos em exposição. */
const projetoDaBancada = (alvo: string) => projetosEmExposicao(portfolio())[Number(alvo) - 1];
export function executar(tipo: TipoInteracao, alvo: string) {
  const p = portfolio();
  if (tipo === 'fala') falar(alvo, MORADORES.has(alvo));
  else if (tipo === 'item') coletar(alvo);
  else if (tipo === 'janela') abrir({ tipo: alvo } as Janela);
  else if (tipo === 'link') abrir({ tipo: 'contato', id: alvo });
  else if (tipo === 'bancada') { const x = projetoDaBancada(alvo); if (x) abrir({ tipo: 'projetos', id: x.id }); else falar('bancada-vazia') }
  else if (tipo === 'estante') { const [c] = estante(p, Number(alvo)); if (c) abrir({ tipo: 'habilidades', categoria: c }); else falar('estante-vazia') }
}
/** Objetos cuja aparência depende do conteúdo: ficam vazios se não houver registros. */
export function variante(nome: string) {
  const p = portfolio();
  if (nome === 'VITRINE') return p.certificacoes.length + p.cursos.length ? nome : 'VITRINE_vazia';
  if (nome === 'TROFEUS') return p.premiacoes.length ? nome : 'TROFEUS_vazia';
  if (nome.startsWith('estante_bib')) return estante(p, Number(nome.slice(11))).length ? nome : 'estante_vazia';
  if (nome.startsWith('BANCADA')) return projetoDaBancada(nome.slice(7)) ? nome : 'BANCADA_vazia';
  return nome;
}
