import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { camadas, colar, definirCores, folhaVisitante, MODELOS, PARTES, TEXTURAS, validarVisual, VISUAL_PADRAO, type Visual } from '../src/game/player/aparencia';
import { CATEGORIAS, escolher, GRUPOS, liberada, NOMES, opcoesDe, provar, recompensasDe, REGRAS, semBloqueados, sortear, valido } from '../src/game/player/catalogo';
import { ITENS } from '../src/features/inventory/itens';
import { EN } from '../src/shared/idioma';
import { comentario } from '../src/features/dialogues/comentarios';

const cores = JSON.parse(readFileSync('public/assets/personagem.json', 'utf8'));
const frames = (JSON.parse(readFileSync('public/assets/atlas.json', 'utf8')) as { frames: Record<string, unknown> }).frames;
const temSprite = (n: string) => n in frames;
beforeAll(() => definirCores(cores));

/** Sorteio repetível. */
function semente(s: number) { return () => { s = (s * 1664525 + 1013904223) % 2 ** 32; return s / 2 ** 32 } }

describe('salvamentos', () => {
  it('converte o visual antigo sem mudar o desenho', () => {
    expect(validarVisual({ corpo: 'mulher', cabelo: 'longo', corCabelo: 'loiro', pele: 'clara', roupa: 'rosa', olhos: 'verdes' }))
      .toMatchObject({ cabelo: 'comprido', textura: 'liso', corCabelo: 'loiro', mochila: true, bochechas: true, baixo: 'calca', chapeu: 'nenhum' });
    expect(validarVisual({ corpo: 'homem', cabelo: 'cacheado' })).toMatchObject({ cabelo: 'medio', textura: 'cacheado', bochechas: false, mochila: true });
    expect(validarVisual({ corpo: 'homem', cabelo: 'curto' })).toMatchObject({ cabelo: 'curto', textura: 'liso' });
  });
  it('aceita lixo e devolve o padrão', () => {
    expect(validarVisual(null)).toEqual(VISUAL_PADRAO);
    expect(validarVisual({ textura: 'xadrez', corCabelo: 'verde-limao', chapeu: 'coroa', mochila: 'sim' })).toEqual(VISUAL_PADRAO);
  });
  it('o visual completo sobrevive a ida e volta', () => {
    const v: Visual = { ...VISUAL_PADRAO, cabelo: 'coque', textura: 'ondulado', sardas: true, baixo: 'saia', corBaixo: 'vinho', chapeu: 'palha', corChapeu: 'azul', oculos: 'escuros', mochila: false };
    expect(validarVisual(JSON.parse(JSON.stringify(v)))).toEqual(v);
  });
});

describe('sprites', () => {
  it('existe uma folha de 15 quadros para cada corpo, modelo e textura', () => {
    for (const corpo of ['mulher', 'homem'] as const) for (const cabelo of MODELOS) for (const textura of TEXTURAS)
      for (let i = 0; i < 15; i++) expect(temSprite(`${folhaVisitante({ corpo, cabelo, textura })}_${i}`), `${corpo} ${cabelo} ${textura} ${i}`).toBe(true);
  });
  it('toda camada citada no JSON está no atlas', () => {
    for (const [nome, quadros] of Object.entries(cores.camadas as Record<string, unknown[]>))
      quadros.forEach((q, i) => { if (q) expect(temSprite(`visitante_camada_${nome}_${i}`), `${nome} ${i}`).toBe(true) });
    for (const usos of Object.values(cores.usos as Record<string, Record<string, string>>)) for (const v of Object.values(usos)) expect(cores.camadas[v]).toBeTruthy();
  });
  it('cada opção de cor troca todas as cores de base da sua parte', () => {
    for (const p of Object.keys(PARTES)) {
      expect(cores.base[p], p).toBeTruthy();
      for (const [id, l] of Object.entries(cores.opcoes[p] as Record<string, string[]>)) expect(l.length, `${p} ${id}`).toBe(cores.base[p].length);
    }
  });
  it('as camadas seguem a ordem do gerador', () => {
    const v: Visual = { ...VISUAL_PADRAO, baixo: 'bermuda', sardas: true, oculos: 'redondos', chapeu: 'gorro' }, ordem = Object.keys(cores.camadas).filter(n => !n.includes('~'));
    const l = camadas(v); expect([...l].sort((a, b) => ordem.indexOf(a) - ordem.indexOf(b))).toEqual(l);
  });
  it('colar pinta por cima e a cor de apagar limpa o pixel', () => {
    const fonte = { width: 2, data: new Uint8ClampedArray([10, 20, 30, 255, 255, 0, 255, 255]) }, dest = { width: 2, data: new Uint8ClampedArray(8).fill(99) };
    colar(dest, fonte, { x: 0, y: 0, w: 2, h: 1 }, 0, 0, 0xff00ff);
    expect([...dest.data]).toEqual([10, 20, 30, 255, 0, 0, 0, 0]);
  });
});

describe('catálogo', () => {
  it('tem as cinco categorias, com o cabelo em modelo, textura e cor separados', () => {
    expect(CATEGORIAS.map(c => c.id)).toEqual(['pele', 'cabelo', 'rosto', 'roupas', 'acessorios']);
    expect(CATEGORIAS.find(c => c.id === 'cabelo')!.grupos.map(g => g.campo)).toEqual(['cabelo', 'textura', 'corCabelo']);
  });
  it('todas as opções existem de fato e cada grupo tem escolha', () => {
    for (const g of GRUPOS) { const ops = opcoesDe(g, temSprite); expect(ops.length, g.id).toBeGreaterThan(1); expect(ops.map(o => o.valor), g.id).toContain(VISUAL_PADRAO[g.campo]) }
  });
  it('esconde a opção cujo sprite não existe', () => {
    const semCoque = (n: string) => temSprite(n) && !n.includes('_coque_');
    expect(opcoesDe(GRUPOS.find(g => g.id === 'modelo')!, semCoque).map(o => o.valor)).not.toContain('coque');
  });
  it('chapéu e laço não ficam juntos, e o jogador é avisado', () => {
    const com = escolher({ ...VISUAL_PADRAO, laco: true }, 'chapeu', 'gorro');
    expect(com.visual).toMatchObject({ chapeu: 'gorro', laco: false }); expect(com.aviso).toBeTruthy();
    expect(escolher(com.visual, 'laco', true).visual).toMatchObject({ chapeu: 'nenhum', laco: true });
    expect(escolher(VISUAL_PADRAO, 'corCabelo', 'ruivo').aviso).toBeUndefined();
  });
  it('o sorteio só gera combinações válidas e varia de verdade', () => {
    const acaso = semente(7), vistos = new Set<string>();
    for (let i = 0; i < 300; i++) {
      const v = sortear(temSprite, acaso); expect(valido(v)).toBe(true); expect(validarVisual(v)).toEqual(v);
      expect(temSprite(`${folhaVisitante(v)}_0`)).toBe(true); vistos.add(`${v.cabelo}/${v.textura}/${v.chapeu}`);
    }
    expect(vistos.size).toBeGreaterThan(30);
  });
  it('todo texto do catálogo tem versão em inglês', () => {
    const textos = [...CATEGORIAS.map(c => c.titulo), ...GRUPOS.flatMap(g => [g.titulo, ...(g.opcoes ?? []).map(o => o.nome)]), ...Object.values(NOMES), ...REGRAS.map(r => r.aviso)];
    expect(textos.filter(t => !(t in EN))).toEqual([]);
    for (const p of Object.keys(PARTES)) expect(Object.keys(cores.opcoes[p]).filter(id => !(id in NOMES)), p).toEqual([]);
  });
  it('cada lembrança escondida libera um acessório, e o sorteio respeita o que falta achar', () => {
    const recompensas = GRUPOS.flatMap(g => (g.opcoes ?? []).flatMap(o => o.recompensa ? [o.recompensa] : []));
    expect([...recompensas].sort()).toEqual(ITENS.map(i => i.id).sort());
    for (const i of ITENS) expect(recompensasDe(i.id).length, i.id).toBe(1);
    const acaso = semente(3);
    for (let k = 0; k < 200; k++) {
      const v = sortear(temSprite, acaso, []); expect(v.chapeu).toBe('nenhum'); expect(v.oculos).toBe('nenhum');
    }
    const palha = GRUPOS.find(g => g.id === 'chapeu')!.opcoes!.find(o => o.valor === 'palha')!;
    expect(liberada(palha, [])).toBe(false); expect(liberada(palha, ['petala'])).toBe(true);
    expect(GRUPOS.flatMap(g => g.opcoes ?? []).filter(o => !o.recompensa).every(o => liberada(o, []))).toBe(true);
  });
  it('tira do visual o acessório que ainda não foi liberado', () => {
    const v: Visual = { ...VISUAL_PADRAO, chapeu: 'palha', oculos: 'redondos', laco: false, corCabelo: 'loiro' };
    expect(semBloqueados(v, [])).toEqual({ ...v, chapeu: 'nenhum', oculos: 'nenhum' });
    expect(semBloqueados(v, ['petala'])).toEqual({ ...v, oculos: 'nenhum' });
    expect(semBloqueados(v, ['petala', 'marcador'])).toEqual(v);
  });
});

describe('comentários dos moradores', () => {
  it('ficam em silêncio com o visual padrão e reparam nos acessórios', () => {
    for (const id of ['giovana', 'iris', 'luna', 'teo', 'nina', 'caio', 'bento', 'marina', 'davi', 'helena']) expect(comentario(id, VISUAL_PADRAO)).toBeNull();
    expect(comentario('iris', { ...VISUAL_PADRAO, chapeu: 'palha' })).toMatch(/palha/);
    expect(comentario('iris', { ...VISUAL_PADRAO, chapeu: 'gorro' })).toMatch(/Belo chapéu/);
    expect(comentario('luna', { ...VISUAL_PADRAO, laco: true })).toMatch(/laço/);
    expect(comentario('davi', { ...VISUAL_PADRAO, oculos: 'redondos' })).toBeNull();
    expect(comentario('davi', { ...VISUAL_PADRAO, oculos: 'redondos', chapeu: 'gorro' })).toMatch(/meu/);
    expect(comentario('faisca', { ...VISUAL_PADRAO, chapeu: 'palha' })).toBeNull();
  });
});

describe('experimentar a partir dos objetivos', () => {
  it('veste o acessório da lembrança e respeita as regras', () => {
    expect(provar(VISUAL_PADRAO, 'petala').chapeu).toBe('palha');
    expect(provar(VISUAL_PADRAO, 'parafuso').oculos).toBe('escuros');
    const comLaco = { ...VISUAL_PADRAO, laco: true };
    expect(provar(comLaco, 'pedra')).toMatchObject({ chapeu: 'gorro', laco: false });
    expect(provar(VISUAL_PADRAO, 'inexistente')).toEqual(VISUAL_PADRAO);
  });
});
