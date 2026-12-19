import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lerMapa, type Mapa, type Tmj } from '../src/game/world/Tilemaps';
import { alvoCamera, limitar, zoomIdeal } from '../src/game/engine/camera';
import { migrar, novoProgresso } from '../src/save/SaveSystem';
import { CONQUISTAS, novasConquistas } from '../src/features/achievements/conquistas';

const mapa = (a: string) => lerMapa(JSON.parse(readFileSync(`public/assets/${a}.tmj`, 'utf8')) as Tmj);
const INTERIORES = ['casa', 'biblioteca', 'oficina', 'centro', 'estacao'];

/** Anda pelo mapa com o corpo real da personagem, de 4 em 4 px. */
function alcance(m: Mapa, x0: number, y0: number) {
  const vis = new Map<string, number>([[`${x0},${y0}`, 0]]), fila: [number, number, number][] = [[x0, y0, 0]];
  for (let i = 0; i < fila.length; i++) {
    const [x, y, d] = fila[i]!;
    for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]] as const) {
      const k = `${x + dx},${y + dy}`; if (vis.has(k) || !m.grade.livre(x + dx, y + dy)) continue;
      vis.set(k, d + 4); fila.push([x + dx, y + dy, d + 4]);
    }
  }
  return fila;
}
describe('vilarejo', () => {
  const m = mapa('vila'), livres = alcance(m, 384, 304);
  it('tem cinco portas, todas alcançáveis em menos de 8 segundos', () => {
    expect(m.portas.map(p => p.nome).sort()).toEqual([...INTERIORES].sort());
    for (const p of m.portas) {
      const d = livres.filter(([x, y]) => x > p.x - 6 && x < p.x + p.w + 6 && y > p.y - 4 && y < p.y + p.h + 10).map(q => q[2]);
      expect(d.length, p.nome).toBeGreaterThan(0); expect(Math.min(...d) / 96, p.nome).toBeLessThan(8);
    }
  });
  it('permite chegar perto de toda interação', () => { for (const i of m.interacoes) expect(livres.some(([x, y]) => Math.hypot(x - i.x, y - i.y) <= i.raio), `${i.tipo}:${i.alvo}`).toBe(true) });
  it('não deixa atravessar a borda', () => { for (const [x, y] of livres) { expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(m.largura); expect(y).toBeLessThanOrEqual(m.altura) } });
});
describe.each(INTERIORES)('interior: %s', a => {
  const m = mapa(a), e = [...m.entradas.values()][0]!, livres = alcance(m, e.x, e.y);
  it('a entrada é livre, a saída e as interações são alcançáveis', () => {
    expect(m.grade.livre(e.x, e.y)).toBe(true);
    for (const i of m.interacoes) expect(livres.some(([x, y]) => Math.hypot(x - i.x, y - i.y) <= i.raio), `${i.tipo}:${i.alvo}`).toBe(true);
    for (const p of m.portas) expect(livres.some(([x, y]) => x > p.x - 6 && x < p.x + p.w + 6 && y > p.y - 10), p.nome).toBe(true);
  });
});
describe('colisão', () => {
  const m = mapa('vila');
  it('um passo longo não atravessa paredes', () => { const p = m.grade.mover(384, 304, 0, -60); expect(m.grade.livre(p.x, p.y)).toBe(true); expect(p.y).toBeGreaterThan(250) });
  it('encontra um ponto livre perto de um bloqueado', () => { const p = m.grade.maisProximo(384, 250)!; expect(m.grade.livre(p.x, p.y)).toBe(true) });
});
describe('câmera', () => {
  const vila = { largura: 768, altura: 512 };
  it.each([[1920, 1080, 1], [1366, 768, 1], [1366, 768, 1.25], [820, 1180, 2], [390, 844, 3], [844, 390, 3], [320, 568, 2]])('%ix%i @%s: zoom inteiro que cobre a tela', (w, h, dpr) => {
    const z = zoomIdeal({ w, h, dpr }, vila, true); expect(Number.isInteger(z)).toBe(true); expect(768 * z).toBeGreaterThanOrEqual(w * dpr); expect(512 * z).toBeGreaterThanOrEqual(h * dpr);
  });
  it('no notebook a praça mostra as cinco construções', () => {
    const z = zoomIdeal({ w: 1366, h: 768, dpr: 1 }, vila, true), v = { w: 1366 / z, h: 768 / z }, a = alvoCamera(384, 304, v, true), cx = limitar(a.x, v.w, 768), cy = limitar(a.y, v.h, 512);
    for (const p of mapa('vila').portas) { expect(Math.abs(p.x + p.w / 2 - cx)).toBeLessThan(v.w / 2); expect(Math.abs(p.y - cy)).toBeLessThan(v.h / 2) }
  });
});
describe('salvamento', () => {
  it('recusa lixo e aproveita o que é válido', () => {
    expect(migrar(null)).toBeNull(); expect(migrar('x')).toBeNull();
    const p = migrar({ area: 'castelo', x: NaN, visitados: ['casa', 'casa', 'lua', 3], itens: 'nada', passos: 'a' })!;
    expect(p).toMatchObject({ area: 'vila', x: 384, y: 304, visitados: ['casa'], itens: [], passos: 0 });
  });
  it('ida e volta sem perda', () => { const p = { ...novoProgresso(), visitados: ['oficina' as const], itens: ['flor'] }; expect(migrar(JSON.parse(JSON.stringify(p)))).toEqual(p) });
});
describe('conquistas', () => {
  it('são seis e começam bloqueadas', () => { expect(CONQUISTAS).toHaveLength(6); expect(novasConquistas(novoProgresso())).toEqual([]) });
  it('World Explorer pede as cinco construções e não repete', () => {
    const p = { ...novoProgresso(), visitados: ['casa', 'biblioteca', 'oficina', 'centro', 'estacao'] as never[] }, ids = novasConquistas(p).map(c => c.id);
    expect(ids).toEqual(expect.arrayContaining(['world-explorer', 'new-horizons'])); expect(novasConquistas({ ...p, conquistas: ids })).toEqual([]);
  });
});
