/**
 * Aparência do visitante. Sem Phaser, para servir também às janelas.
 *
 * Como o desenho é montado (ver tools/arte/gerar_jogo.py):
 * 1. uma folha de base por corpo, modelo e textura do cabelo (`visitante_<corpo>_<modelo>_<textura>_<quadro>`);
 * 2. camadas de roupa, rosto e acessórios por cima (`visitante_camada_<nome>_<quadro>`), já recortadas;
 *    um pixel na cor `apaga` remove o que havia embaixo (ex.: a saia afina as pernas);
 * 3. as cores de base de cada parte são trocadas pelas escolhidas, pixel a pixel.
 * Para uma opção nova: gere o sprite no gerador, registre a cor ou a camada aqui e a opção em catalogo.ts.
 */
export type Corpo = 'mulher' | 'homem';
export type Modelo = 'curto' | 'medio' | 'comprido' | 'rabo' | 'coque';
export type Textura = 'liso' | 'ondulado' | 'cacheado';
export type Baixo = 'calca' | 'saia' | 'bermuda';
export type Chapeu = 'nenhum' | 'gorro' | 'bone' | 'palha';
export type Oculos = 'nenhum' | 'redondos' | 'escuros';
export interface Visual {
  corpo: Corpo; pele: string;
  /** Modelo e comprimento do cabelo (o nome `cabelo` vem dos salvamentos antigos). */
  cabelo: Modelo; textura: Textura; corCabelo: string;
  olhos: string; bochechas: boolean; sardas: boolean;
  /** Cor da blusa (o nome `roupa` vem dos salvamentos antigos). */
  roupa: string; baixo: Baixo; corBaixo: string; sapatos: string;
  chapeu: Chapeu; corChapeu: string; oculos: Oculos; corOculos: string; laco: boolean; corLaco: string; mochila: boolean; corMochila: string;
}
export const MODELOS: Modelo[] = ['curto', 'medio', 'comprido', 'rabo', 'coque'];
export const TEXTURAS: Textura[] = ['liso', 'ondulado', 'cacheado'];
export const BAIXOS: Baixo[] = ['calca', 'saia', 'bermuda'];
export const CHAPEUS: Chapeu[] = ['nenhum', 'gorro', 'bone', 'palha'];
export const OCULOS: Oculos[] = ['nenhum', 'redondos', 'escuros'];

/** Cada parte que troca de cor e o campo do visual que guarda a escolha. */
export const PARTES = {
  cabelo: 'corCabelo', pele: 'pele', roupa: 'roupa', olhos: 'olhos', baixo: 'corBaixo', sapato: 'sapatos',
  mochila: 'corMochila', chapeu: 'corChapeu', oculos: 'corOculos', laco: 'corLaco',
} as const satisfies Record<string, keyof Visual>;
export type Parte = keyof typeof PARTES;

export const VISUAL_PADRAO: Visual = {
  corpo: 'mulher', pele: 'morena', cabelo: 'curto', textura: 'liso', corCabelo: 'preto', olhos: 'castanhos', bochechas: true, sardas: false,
  roupa: 'azul', baixo: 'calca', corBaixo: 'jeans', sapatos: 'marrom',
  chapeu: 'nenhum', corChapeu: 'palha', oculos: 'nenhum', corOculos: 'preto', laco: false, corLaco: 'vermelho', mochila: true, corMochila: 'terracota',
};

interface Cores {
  base: Record<Parte, string[]>; opcoes: Record<Parte, Record<string, string[]>>;
  apaga?: string; camadas?: Record<string, ([number, number] | null)[]>; usos?: Record<string, Record<string, string>>;
}
let cores: Cores | null = null;
export async function carregarCores(url: string) { const r = await fetch(url); if (r.ok) definirCores(await r.json() as Cores) }
/** Usado também nos testes, com o JSON lido do disco. */
export function definirCores(c: Cores) { cores = c; cache.clear() }
export const opcoes = (p: Parte) => Object.keys(cores?.opcoes[p] ?? {});
/** Cor que representa a opção na tela (o tom principal). */
export const amostra = (p: Parte, id: string) => cores?.opcoes[p]?.[id]?.[p === 'cabelo' || p === 'roupa' ? 1 : 0] ?? '#000';

/** Garante uma escolha válida, mesmo vinda de um salvamento antigo ou danificado. */
export function validarVisual(v: unknown): Visual {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>, P = VISUAL_PADRAO;
  const cor = (p: Parte, x: unknown, padrao: string) => typeof x === 'string' && (!cores || x in (cores.opcoes[p] ?? {})) ? x : padrao;
  const de = <T,>(lista: readonly T[], x: unknown, padrao: T) => lista.includes(x as T) ? x as T : padrao;
  const sim = (x: unknown, padrao: boolean) => typeof x === 'boolean' ? x : padrao;
  const corpo: Corpo = o.corpo === 'homem' ? 'homem' : 'mulher';
  // Antes de existir a textura, o cabelo era um corte só: longo, curto ou cacheado; e todo visitante tinha mochila.
  const antigo = !('textura' in o), corte = o.cabelo === 'longo' ? 'comprido' : o.cabelo === 'cacheado' ? 'medio' : o.cabelo;
  return {
    corpo, pele: cor('pele', o.pele, P.pele),
    cabelo: de(MODELOS, corte, P.cabelo), textura: antigo && o.cabelo === 'cacheado' ? 'cacheado' : de(TEXTURAS, o.textura, P.textura), corCabelo: cor('cabelo', o.corCabelo, P.corCabelo),
    olhos: cor('olhos', o.olhos, P.olhos), bochechas: sim(o.bochechas, antigo ? corpo === 'mulher' : P.bochechas), sardas: sim(o.sardas, P.sardas),
    roupa: cor('roupa', o.roupa, P.roupa), baixo: de(BAIXOS, o.baixo, P.baixo), corBaixo: cor('baixo', o.corBaixo, P.corBaixo), sapatos: cor('sapato', o.sapatos, P.sapatos),
    chapeu: de(CHAPEUS, o.chapeu, P.chapeu), corChapeu: cor('chapeu', o.corChapeu, P.corChapeu), oculos: de(OCULOS, o.oculos, P.oculos), corOculos: cor('oculos', o.corOculos, P.corOculos),
    laco: sim(o.laco, P.laco), corLaco: cor('laco', o.corLaco, P.corLaco), mochila: sim(o.mochila, antigo ? true : P.mochila), corMochila: cor('mochila', o.corMochila, P.corMochila),
  };
}
export const folhaVisitante = (v: Pick<Visual, 'corpo' | 'cabelo' | 'textura'>) => `visitante_${v.corpo}_${v.cabelo}_${v.textura}`;
/** Camadas por cima da base, na ordem de desenho (igual à do gerador). */
export function camadas(v: Visual): string[] {
  const l: string[] = [];
  if (v.baixo !== 'calca') l.push(v.baixo);
  if (v.mochila) l.push('mochila');
  if (v.bochechas) l.push('bochechas');
  if (v.sardas) l.push('sardas');
  if (v.oculos !== 'nenhum') l.push(`oculos_${v.oculos}`);
  if (v.laco) l.push('laco');
  if (v.chapeu !== 'nenhum') l.push(v.chapeu);
  return l;
}
/** Algumas camadas têm variante para certos cabelos (ex.: mochila com cabelo nos ombros). */
const variante = (nome: string, v: Visual) => cores?.usos?.[nome]?.[folhaVisitante(v).slice('visitante_'.length)] ?? nome;

const num = (h: string) => parseInt(h.slice(1), 16);
function trocas(v: Visual) {
  const m = new Map<number, number>(); if (!cores) return m;
  for (const [p, campo] of Object.entries(PARTES) as [Parte, keyof Visual][])
    cores.base[p]?.forEach((b, i) => { const n = cores!.opcoes[p]?.[v[campo] as string]?.[i]; if (n) m.set(num(b), num(n)) });
  return m;
}
/** Troca as cores de base pelas escolhidas, direto nos pixels. */
export function recolorir(img: ImageData, v: Visual) {
  const m = trocas(v), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    const n = m.get((d[i]! << 16) | (d[i + 1]! << 8) | d[i + 2]!); if (n === undefined) continue;
    d[i] = n >> 16; d[i + 1] = (n >> 8) & 255; d[i + 2] = n & 255;
  }
  return img;
}
/** Tamanho de cada quadro das folhas de personagens (igual ao gerador de arte). */
export const QUADRO = { w: 20, h: 32 };
export interface Quadro { x: number; y: number; w: number; h: number }
type Pixels = { data: Uint8ClampedArray; width: number };
/** Copia um pedaço do atlas para a folha; com `apaga`, aquela cor limpa o pixel em vez de pintar. */
export function colar(dest: Pixels, fonte: Pixels, q: Quadro, dx: number, dy: number, apaga?: number) {
  for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) {
    const s = ((q.y + y) * fonte.width + q.x + x) * 4, a = fonte.data[s + 3]; if (!a) continue;
    const t = ((dy + y) * dest.width + dx + x) * 4, cor = (fonte.data[s]! << 16) | (fonte.data[s + 1]! << 8) | fonte.data[s + 2]!;
    if (cor === apaga) { dest.data[t] = dest.data[t + 1] = dest.data[t + 2] = dest.data[t + 3] = 0; continue }
    for (let k = 0; k < 4; k++) dest.data[t + k] = fonte.data[s + k]!;
  }
}
/** Monta os 15 quadros (base + camadas), sem trocar as cores ainda. */
export function montar(dest: Pixels, fonte: Pixels, quadro: (nome: string) => Quadro | undefined, v: Visual) {
  const { w } = QUADRO, apaga = cores?.apaga ? num(cores.apaga) : undefined;
  for (let i = 0; i < 15; i++) { const q = quadro(`${folhaVisitante(v)}_${i}`); if (q) colar(dest, fonte, q, i * w, 0) }
  for (const c of camadas(v)) {
    const nome = variante(c, v), pos = cores?.camadas?.[nome]; if (!pos) continue;
    pos.forEach((p, i) => { const q = p && quadro(`visitante_camada_${nome}_${i}`); if (p && q) colar(dest, fonte, q, i * w + p[0], p[1], apaga) });
  }
}

const pixels = new WeakMap<object, ImageData>();
function pixelsDo(atlas: CanvasImageSource & { width: number; height: number }) {
  let p = pixels.get(atlas);
  if (!p) {
    const c = document.createElement('canvas'); c.width = atlas.width; c.height = atlas.height;
    const ctx = c.getContext('2d', { willReadFrequently: true })!; ctx.drawImage(atlas, 0, 0); p = ctx.getImageData(0, 0, c.width, c.height); pixels.set(atlas, p);
  }
  return p;
}
/** Desenha os 15 quadros do visitante, lado a lado, já com as cores escolhidas. */
export function pintarFolha(ctx: CanvasRenderingContext2D, atlas: HTMLImageElement | HTMLCanvasElement, quadro: (nome: string) => Quadro | undefined, v: Visual) {
  const { w, h } = QUADRO, folha = ctx.createImageData(w * 15, h);
  montar(folha, pixelsDo(atlas), quadro, v);
  ctx.clearRect(0, 0, w * 15, h); ctx.putImageData(recolorir(folha, v), 0, 0);
}

/** Folhas já pintadas, para as janelas não repintarem a mesma aparência várias vezes (miniaturas). */
const cache = new Map<string, HTMLCanvasElement>();
export function folhaPintada(atlas: HTMLImageElement, quadro: (nome: string) => Quadro | undefined, v: Visual) {
  const k = JSON.stringify(v); let c = cache.get(k);
  if (!c) {
    c = document.createElement('canvas'); c.width = QUADRO.w * 15; c.height = QUADRO.h;
    pintarFolha(c.getContext('2d')!, atlas, quadro, v); cache.set(k, c);
    if (cache.size > 120) cache.delete(cache.keys().next().value!);
  } else { cache.delete(k); cache.set(k, c) }
  return c;
}
