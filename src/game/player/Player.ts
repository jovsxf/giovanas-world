import Phaser from 'phaser';
import type { GradeColisao } from '../world/Tilemaps';

/** Lugar para sentar: posição dos pés sentada, lado para onde olha e profundidade de desenho. */
export interface Assento { dir: Direcao; x: number; y: number; z: number }
/** O alvo de um assento no mapa vem como "baixo@332,206,213". */
export function lerAssento(alvo: string): Assento | null {
  const m = /^(baixo|cima|esq|dir)@(-?[\d.]+),(-?[\d.]+),(-?[\d.]+)$/.exec(alvo);
  return m ? { dir: m[1] as Direcao, x: Number(m[2]), y: Number(m[3]), z: Number(m[4]) } : null;
}
import { eixo } from './entrada';
import { QUADRO } from './aparencia';
import { emitir } from '../../shared/eventos';

export const VELOCIDADE = 96;
const CICLO = [1, 0, 2, 0];
export type Direcao = 'baixo' | 'cima' | 'esq' | 'dir';
/** Quadros extras da folha: sentada de frente, de lado e de costas. */
const SENTADA: Record<Direcao, number> = { baixo: 12, esq: 13, dir: 13, cima: 14 };

/** Corpo animado em quatro direções, usado pela personagem e pelos moradores. */
export class Boneco {
  readonly sprite: Phaser.GameObjects.Image;
  private sombra: Phaser.GameObjects.Image;
  private t = 0;
  private piscar = Math.random() * 3;
  dir: Direcao = 'baixo';
  /** Sentada: lado para onde olha e profundidade do assento. */
  sentado: { dir: Direcao; z: number } | null = null;
  aoPisar?: () => void;
  constructor(cena: Phaser.Scene, readonly folha: string, public x: number, public y: number, private quadroUnico = false, textura = 'atlas') {
    this.sombra = cena.add.image(x, y, 'atlas', 'sombra').setDepth(-900);
    this.sprite = cena.add.image(x, y, textura, quadroUnico ? folha : `${folha}_0`).setOrigin(.5, quadroUnico ? 1 : (QUADRO.h - 1) / QUADRO.h);
  }
  olhar(dx: number, dy: number) {
    if (Math.abs(dx) > Math.abs(dy) * 1.05) this.dir = dx > 0 ? 'dir' : 'esq';
    else if (dy) this.dir = dy > 0 ? 'baixo' : 'cima';
  }
  animar(dt: number, ritmo: number, z: number) {
    let q = 0;
    if (ritmo > 0) {
      const antes = Math.floor(this.t); this.t += dt * 8.5 * ritmo; const agora = Math.floor(this.t);
      q = CICLO[agora % 4]!; if (agora !== antes && agora % 2 === 0) this.aoPisar?.();
    } else {
      this.t = 0; this.piscar -= dt;
      if (this.piscar < 0) q = 3;
      if (this.piscar < -.14) this.piscar = 2 + Math.random() * 3;
    }
    const base = this.dir === 'baixo' ? 0 : this.dir === 'cima' ? 8 : 4, s = this.sentado;
    if (!this.quadroUnico) this.sprite.setFrame(`${this.folha}_${s ? SENTADA[s.dir] : base + q}`);
    this.sprite.setFlipX((s?.dir ?? this.dir) === (this.quadroUnico ? 'dir' : 'esq'));
    const r = (v: number) => Math.round(v * z) / z;
    this.sprite.setPosition(r(this.x), r(this.y)).setDepth(s ? s.z : this.y);
    this.sombra.setPosition(r(this.x), r(this.y - 1)).setVisible(!s && this.folha !== 'gato_dorme' && this.folha !== 'cachorro_dorme');
  }
}

export class Player extends Boneco {
  distancia = 0; dx = 0; dy = 0;
  private volta = { x: 0, y: 0 };
  constructor(cena: Phaser.Scene, x: number, y: number) { super(cena, 'visitante', x, y, false, 'jogadora'); this.aoPisar = () => emitir('som', 'passo') }
  sentar(a: Assento, pe: { x: number; y: number }) { this.volta = pe; this.sentado = { dir: a.dir, z: a.z }; this.dir = a.dir; this.x = a.x; this.y = a.y }
  levantar() { if (!this.sentado) return; this.dir = this.sentado.dir === 'cima' ? 'baixo' : this.sentado.dir; this.sentado = null; this.x = this.volta.x; this.y = this.volta.y }
  /** Onde a personagem está de pé: sentada, vale o ponto de onde ela veio. */
  get pe() { return this.sentado ? this.volta : { x: this.x, y: this.y } }
  atualizar(dt: number, grade: GradeColisao, livre: boolean, z: number) {
    const e = livre ? eixo() : { x: 0, y: 0 }, m = Math.hypot(e.x, e.y);
    this.dx = this.dy = 0; let ritmo = 0;
    if (this.sentado && m > .5) this.levantar();
    if (m > .18 && !this.sentado) {
      const p = grade.mover(this.x, this.y, e.x * VELOCIDADE * dt, e.y * VELOCIDADE * dt), d = Math.hypot(p.x - this.x, p.y - this.y);
      this.x = p.x; this.y = p.y; this.dx = e.x; this.dy = e.y; this.olhar(e.x, e.y);
      this.distancia += d; ritmo = d > .01 ? Math.max(.55, m) : 0;
    }
    this.animar(dt, ritmo, z);
  }
}
