/** Leitura dos mapas no formato Tiled (.tmj) e grade de colisão. Sem dependência do Phaser, para ser testável. */
import type { TipoInteracao } from '../../shared/tipos';

interface ObjTiled { name: string; type: string; x: number; y: number; width: number; height: number; properties?: { name: string; value: unknown }[] }
export interface Tmj { width: number; height: number; tilewidth: number; tileheight: number; layers: { name: string; objects?: ObjTiled[] }[] }
export interface Ponto { nome: string; tipo: string; x: number; y: number }
export interface Retangulo { nome: string; x: number; y: number; w: number; h: number }
export interface Mapa {
  largura: number; altura: number;
  objetos: (Ponto & { z: number })[];
  interacoes: { tipo: TipoInteracao; alvo: string; x: number; y: number; raio: number }[];
  moradores: (Ponto & { rota: number })[];
  entradas: Map<string, Ponto>; portas: Retangulo[]; grade: GradeColisao;
}

export const CORPO = { meia: 5, altura: 6 };
const CEL = 4;

export class GradeColisao {
  private colunas: number; private linhas: number; private g: Uint8Array;
  constructor(largura: number, altura: number, rets: Retangulo[]) {
    this.colunas = Math.ceil(largura / CEL); this.linhas = Math.ceil(altura / CEL); this.g = new Uint8Array(this.colunas * this.linhas);
    for (const r of rets)
      for (let y = Math.max(0, Math.floor(r.y / CEL)); y < Math.min(this.linhas, Math.ceil((r.y + r.h) / CEL)); y++)
        for (let x = Math.max(0, Math.floor(r.x / CEL)); x < Math.min(this.colunas, Math.ceil((r.x + r.w) / CEL)); x++) this.g[y * this.colunas + x] = 1;
  }
  bloqueado(px: number, py: number) {
    const x = Math.floor(px / CEL), y = Math.floor(py / CEL);
    return x < 0 || y < 0 || x >= this.colunas || y >= this.linhas || this.g[y * this.colunas + x] === 1;
  }
  /** Testa o corpo (10 x 6 px) apoiado nos pés da personagem. */
  livre(x: number, y: number) {
    const e = .01;
    for (const px of [x - CORPO.meia, x, x + CORPO.meia - e]) for (const py of [y - CORPO.altura, y - 3, y - e]) if (this.bloqueado(px, py)) return false;
    return true;
  }
  /** Move em passos curtos, deslizando nas paredes e contornando quinas. */
  mover(x: number, y: number, dx: number, dy: number) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 1.5)), sx = dx / n, sy = dy / n;
    for (let i = 0; i < n; i++) {
      const okX = sx !== 0 && this.livre(x + sx, y); if (okX) x += sx;
      const okY = sy !== 0 && this.livre(x, y + sy); if (okY) y += sy;
      if (okX || okY) continue;
      const desvio = this.quina(x, y, sx, sy); if (!desvio) break;
      x = desvio.x; y = desvio.y;
    }
    return { x, y };
  }
  private quina(x: number, y: number, sx: number, sy: number) {
    if (sx && sy) return null;
    const p = Math.hypot(sx, sy) * .8;
    for (const k of [2, 4, 6]) for (const s of [1, -1]) {
      if (sx && this.livre(x + sx, y + s * k) && this.livre(x, y + s * p)) return { x, y: y + s * p };
      if (sy && this.livre(x + s * k, y + sy) && this.livre(x + s * p, y)) return { x: x + s * p, y };
    }
    return null;
  }
  /** Ponto livre mais próximo: protege o Continue se o mapa mudar entre versões. */
  maisProximo(x: number, y: number) {
    if (this.livre(x, y)) return { x, y };
    for (let r = 4; r < 160; r += 4) for (let a = 0; a < 16; a++) {
      const nx = x + r * Math.cos(a * Math.PI / 8), ny = y + r * Math.sin(a * Math.PI / 8);
      if (this.livre(nx, ny)) return { x: nx, y: ny };
    }
    return null;
  }
}

const propNum = (o: ObjTiled, n: string, padrao: number) => { const v = o.properties?.find(p => p.name === n)?.value; return typeof v === 'number' ? v : padrao };
export function lerMapa(m: Tmj): Mapa {
  const cam = (n: string) => m.layers.find(l => l.name === n)?.objects ?? [];
  const pt = (o: ObjTiled): Ponto => ({ nome: o.name, tipo: o.type, x: o.x, y: o.y });
  const rt = (o: ObjTiled): Retangulo => ({ nome: o.name, x: o.x, y: o.y, w: o.width, h: o.height });
  const largura = m.width * m.tilewidth, altura = m.height * m.tileheight;
  return {
    largura, altura,
    objetos: cam('objetos').map(o => ({ ...pt(o), z: propNum(o, 'z', 0) })),
    interacoes: cam('interacoes').map(o => ({ tipo: o.type as TipoInteracao, alvo: o.name, x: o.x, y: o.y, raio: propNum(o, 'raio', 20) })),
    moradores: cam('moradores').map(o => ({ ...pt(o), rota: propNum(o, 'rota', 0) })),
    entradas: new Map(cam('entradas').map(o => [o.name, pt(o)])),
    portas: cam('portas').map(rt), grade: new GradeColisao(largura, altura, cam('colisoes').map(rt)),
  };
}
