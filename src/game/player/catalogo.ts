/**
 * Catálogo da tela de personagem: categorias, grupos e opções, separados da apresentação.
 * A tela só percorre estes dados. Para uma opção nova:
 *  - cor: acrescente no gerador (tools/arte/gerar_jogo.py, PERS) e o nome em NOMES; ela aparece sozinha;
 *  - sprite: gere a folha ou a camada no gerador, registre em aparencia.ts e liste a opção no grupo aqui.
 * Opções cujo sprite não existe no atlas ficam de fora (ver `opcoesDe`).
 */
import { camadas, folhaVisitante, opcoes, validarVisual, CHAPEUS, MODELOS, OCULOS, TEXTURAS, BAIXOS, VISUAL_PADRAO, type Parte, type Visual } from './aparencia';

/** Recorte do quadro usado nas miniaturas: q é o quadro (0 frente, 4 lado, 8 costas), o resto em pixels do quadro. */
export interface Previa { q: number; x: number; y: number; w: number; h: number; escala: number }
export const PREVIAS = {
  corpo: { q: 0, x: 0, y: 0, w: 20, h: 32, escala: 2 },
  cabeca: { q: 0, x: 0, y: 0, w: 20, h: 18, escala: 3 },
  perfil: { q: 4, x: 0, y: 0, w: 20, h: 22, escala: 3 },
  rosto: { q: 0, x: 2, y: 6, w: 16, h: 12, escala: 4 },
  pernas: { q: 0, x: 0, y: 17, w: 20, h: 15, escala: 3 },
  mochila: { q: 4, x: 0, y: 8, w: 20, h: 18, escala: 3 },
} satisfies Record<string, Previa>;

export type Valor = string | boolean;
/** recompensa: id da lembrança escondida (features/inventory/itens.ts) que libera a opção. */
export interface Opcao { valor: Valor; nome: string; recompensa?: string }
export interface Grupo {
  id: string; titulo: string; campo: keyof Visual;
  /** cor: amostras da paleta do gerador. sprite: miniaturas do próprio personagem com a opção aplicada. */
  tipo: 'cor' | 'sprite';
  parte?: Parte; opcoes?: Opcao[]; previa?: keyof typeof PREVIAS;
  /** Só aparece quando faz sentido (ex.: cor do chapéu, se houver chapéu). */
  quando?: (v: Visual) => boolean;
  /** No sorteio: chance de escolher algo além da primeira opção ("nenhum"). Sem isso, todas têm a mesma chance. */
  chance?: number;
}
export interface Categoria { id: string; titulo: string; grupos: Grupo[] }

const sim = (nomeSem: string, nomeCom: string): Opcao[] => [{ valor: false, nome: nomeSem }, { valor: true, nome: nomeCom }];
const lista = <T extends string>(ids: readonly T[], nomes: Record<T, string>, recompensas: Partial<Record<T, string>> = {}): Opcao[] =>
  ids.map(valor => ({ valor, nome: nomes[valor], ...(recompensas[valor] ? { recompensa: recompensas[valor] } : {}) }));

export const CATEGORIAS: Categoria[] = [
  { id: 'pele', titulo: 'Pele', grupos: [
    { id: 'pele', titulo: 'Tom de pele', campo: 'pele', tipo: 'cor', parte: 'pele' },
  ] },
  { id: 'cabelo', titulo: 'Cabelo', grupos: [
    { id: 'modelo', titulo: 'Modelo e comprimento', campo: 'cabelo', tipo: 'sprite', previa: 'perfil',
      opcoes: lista(MODELOS, { curto: 'Curto', medio: 'Médio', comprido: 'Comprido', rabo: 'Rabo de cavalo', coque: 'Coque' }) },
    { id: 'textura', titulo: 'Textura', campo: 'textura', tipo: 'sprite', previa: 'cabeca', opcoes: lista(TEXTURAS, { liso: 'Liso', ondulado: 'Ondulado', cacheado: 'Cacheado' }) },
    { id: 'corCabelo', titulo: 'Cor do cabelo', campo: 'corCabelo', tipo: 'cor', parte: 'cabelo' },
  ] },
  { id: 'rosto', titulo: 'Rosto', grupos: [
    { id: 'olhos', titulo: 'Cor dos olhos', campo: 'olhos', tipo: 'cor', parte: 'olhos' },
    { id: 'bochechas', titulo: 'Bochechas', campo: 'bochechas', tipo: 'sprite', previa: 'rosto', opcoes: sim('Naturais', 'Coradas') },
    { id: 'sardas', titulo: 'Sardas', campo: 'sardas', tipo: 'sprite', previa: 'rosto', opcoes: sim('Sem sardas', 'Com sardas'), chance: .3 },
  ] },
  { id: 'roupas', titulo: 'Roupas', grupos: [
    { id: 'roupa', titulo: 'Blusa', campo: 'roupa', tipo: 'cor', parte: 'roupa' },
    { id: 'baixo', titulo: 'Calça ou saia', campo: 'baixo', tipo: 'sprite', previa: 'pernas', opcoes: lista(BAIXOS, { calca: 'Calça', saia: 'Saia', bermuda: 'Bermuda' }) },
    { id: 'corBaixo', titulo: 'Cor da peça de baixo', campo: 'corBaixo', tipo: 'cor', parte: 'baixo' },
    { id: 'sapatos', titulo: 'Sapatos', campo: 'sapatos', tipo: 'cor', parte: 'sapato' },
  ] },
  { id: 'acessorios', titulo: 'Acessórios', grupos: [
    { id: 'chapeu', titulo: 'Chapéu', campo: 'chapeu', tipo: 'sprite', previa: 'cabeca', chance: .35,
      opcoes: lista(CHAPEUS, { nenhum: 'Nenhum', gorro: 'Gorro', bone: 'Boné', palha: 'Chapéu de palha' }, { palha: 'petala', gorro: 'pedra', bone: 'bilhete' }) },
    { id: 'corChapeu', titulo: 'Cor do chapéu', campo: 'corChapeu', tipo: 'cor', parte: 'chapeu', quando: v => v.chapeu !== 'nenhum' },
    { id: 'oculos', titulo: 'Óculos', campo: 'oculos', tipo: 'sprite', previa: 'rosto', chance: .3, opcoes: lista(OCULOS, { nenhum: 'Nenhum', redondos: 'Redondos', escuros: 'De sol' }, { redondos: 'marcador', escuros: 'parafuso' }) },
    { id: 'corOculos', titulo: 'Cor da armação', campo: 'corOculos', tipo: 'cor', parte: 'oculos', quando: v => v.oculos !== 'nenhum' },
    { id: 'laco', titulo: 'Laço', campo: 'laco', tipo: 'sprite', previa: 'cabeca', chance: .25, opcoes: sim('Nenhum', 'Laço') },
    { id: 'corLaco', titulo: 'Cor do laço', campo: 'corLaco', tipo: 'cor', parte: 'laco', quando: v => v.laco },
    { id: 'mochila', titulo: 'Mochila', campo: 'mochila', tipo: 'sprite', previa: 'mochila', chance: .6, opcoes: sim('Nenhuma', 'Mochila') },
    { id: 'corMochila', titulo: 'Cor da mochila', campo: 'corMochila', tipo: 'cor', parte: 'mochila', quando: v => v.mochila },
  ] },
];
export const GRUPOS = CATEGORIAS.flatMap(c => c.grupos);

/** Nome de cada cor da paleta (o id vem do gerador). */
export const NOMES: Record<string, string> = {
  castanho: 'Castanho', castanho_claro: 'Castanho claro', preto: 'Preto', loiro: 'Loiro', ruivo: 'Ruivo', rosa: 'Rosa', azul: 'Azul', grisalho: 'Grisalho',
  castanhos: 'Castanhos', escuros: 'Escuros', verdes: 'Verdes', azuis: 'Azuis', cinzas: 'Cinzas', agua: 'Verde-água',
  porcelana: 'Porcelana', clara: 'Clara', bege: 'Bege', morena: 'Morena', canela: 'Canela', escura: 'Escura', retinta: 'Retinta',
  lilas: 'Lilás', verde: 'Verde', amarela: 'Amarela', vermelha: 'Vermelha', amarelo: 'Amarelo', vermelho: 'Vermelho', branco: 'Branco', marrom: 'Marrom',
  jeans: 'Jeans', caqui: 'Cáqui', grafite: 'Grafite', vinho: 'Vinho', terracota: 'Terracota', palha: 'Palha', cinza: 'Cinza', dourado: 'Dourado',
};

/** Regras de combinação: o que uma escolha desfaz para o desenho continuar correto. */
interface Regra { se: (v: Visual, campo: keyof Visual) => boolean; ajuste: Partial<Visual>; aviso: string }
export const REGRAS: Regra[] = [
  // o chapéu cobre a parte de cima da cabeça inteira: o laço ficaria escondido
  { se: (v, c) => c === 'chapeu' && v.chapeu !== 'nenhum' && v.laco, ajuste: { laco: false }, aviso: 'O laço saiu para o chapéu caber.' },
  { se: (v, c) => c === 'laco' && v.laco && v.chapeu !== 'nenhum', ajuste: { chapeu: 'nenhum' }, aviso: 'O chapéu saiu para o laço aparecer.' },
];

/** Aplica uma escolha e as regras de combinação. */
export function escolher(v: Visual, campo: keyof Visual, valor: Valor): { visual: Visual; aviso?: string } {
  let n = { ...v, [campo]: valor } as Visual, aviso: string | undefined;
  for (const r of REGRAS) if (r.se(n, campo)) { n = { ...n, ...r.ajuste }; aviso = r.aviso }
  return { visual: n, aviso };
}
/** Sem conflitos, para qualquer ordem de escolha (usado no sorteio e na checagem). */
export const valido = (v: Visual) => !(v.laco && v.chapeu !== 'nenhum');

/** Opções do grupo que existem de fato: cores da paleta carregada e sprites presentes no atlas. */
export function opcoesDe(g: Grupo, temSprite: (nome: string) => boolean = () => true): Opcao[] {
  if (g.tipo === 'cor') return opcoes(g.parte!).map(id => ({ valor: id, nome: NOMES[id] ?? id }));
  return (g.opcoes ?? []).filter(o => {
    if (g.campo === 'cabelo') return temSprite(`${folhaVisitante({ corpo: 'mulher', cabelo: o.valor as Visual['cabelo'], textura: 'liso' })}_0`);
    if (g.campo === 'textura') return temSprite(`${folhaVisitante({ corpo: 'mulher', cabelo: 'curto', textura: o.valor as Visual['textura'] })}_0`);
    if (g.campo === 'corpo') return temSprite(`${folhaVisitante({ corpo: o.valor as Visual['corpo'], cabelo: 'curto', textura: 'liso' })}_0`);
    const teste = { ...VISUAL_PADRAO, baixo: 'calca', mochila: false, bochechas: false, [g.campo]: o.valor } as Visual, l = camadas(teste);
    return l.every(c => temSprite(`visitante_camada_${c}_0`) || temSprite(`visitante_camada_${c}_4`) || temSprite(`visitante_camada_${c}_8`));
  });
}

/** A opção já foi liberada? (sem recompensa, está sempre liberada) */
export const liberada = (o: Opcao, itens: readonly string[]) => !o.recompensa || itens.includes(o.recompensa);
/** Tira o que ainda não foi liberado, voltando cada peça para a primeira opção do grupo (nenhum). */
export function semBloqueados(v: Visual, itens: readonly string[]): Visual {
  const n = { ...v } as Record<keyof Visual, Valor>;
  for (const g of GRUPOS) { const o = g.opcoes?.find(x => x.valor === v[g.campo]); if (o && !liberada(o, itens)) n[g.campo] = g.opcoes![0]!.valor }
  return n as unknown as Visual;
}
/** O que cada lembrança libera, para o aviso ao pegar e a lista de objetivos. */
export const recompensasDe = (item: string) => GRUPOS.flatMap(g => (g.opcoes ?? []).filter(o => o.recompensa === item));
/** Veste o que a lembrança liberou, seguindo as regras de combinação (usado para experimentar a partir dos objetivos). */
export function provar(v: Visual, item: string): Visual {
  let n = v;
  for (const g of GRUPOS) for (const o of g.opcoes ?? []) if (o.recompensa === item) n = escolher(n, g.campo, o.valor).visual;
  return n;
}

/** Aparência aleatória, só com opções disponíveis, já liberadas e em combinações válidas. */
export function sortear(temSprite?: (nome: string) => boolean, acaso: () => number = Math.random, itens?: readonly string[]): Visual {
  const um = <T,>(l: T[]) => l[Math.floor(acaso() * l.length)]!;
  const v = { ...VISUAL_PADRAO } as Record<keyof Visual, Valor>;
  for (const g of GRUPOS) {
    const ops = opcoesDe(g, temSprite).filter(o => !itens || liberada(o, itens)); if (!ops.length) continue;
    v[g.campo] = g.chance === undefined || ops.length < 2 ? um(ops).valor : acaso() < g.chance ? um(ops.slice(1)).valor : ops[0]!.valor;
  }
  const n = validarVisual(v);
  return valido(n) ? n : { ...n, laco: false };
}
