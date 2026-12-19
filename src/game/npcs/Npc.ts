import type Phaser from 'phaser';
import { Boneco } from '../player/Player';
import type { Ponto } from '../world/Tilemaps';

const UNICOS = new Set(['robo', 'gato', 'cachorro_dorme']);
/** Morador: passeia em um trecho curto e para quando a jogadora chega perto. */
export class Npc extends Boneco {
  readonly fala: string;
  private origem: number; private rota: number; private destino: number; private pausa = 1 + Math.random() * 3;
  constructor(cena: Phaser.Scene, p: Ponto & { rota: number }) {
    super(cena, p.tipo, p.x, p.y, UNICOS.has(p.tipo));
    this.fala = p.nome; this.origem = this.destino = p.x; this.rota = p.rota;
  }
  atualizar(dt: number, j: { x: number; y: number }, parado: boolean, z: number) {
    let ritmo = 0;
    if (Math.hypot(j.x - this.x, j.y - this.y) < 30) this.olhar(j.x - this.x, j.y - this.y);
    else if (this.rota && !parado) ritmo = this.passear(dt);
    this.animar(dt, ritmo, z);
  }
  private passear(dt: number) {
    if (this.pausa > 0) {
      this.pausa -= dt; if (this.pausa <= 0) this.destino = this.origem + (Math.random() - .5) * this.rota;
      return 0;
    }
    const d = this.destino - this.x;
    if (Math.abs(d) < 1) { this.pausa = 2 + Math.random() * 4; if (!UNICOS.has(this.folha)) this.dir = 'baixo'; return 0 }
    this.x += Math.sign(d) * Math.min(Math.abs(d), 22 * dt); this.olhar(d, 0);
    return .55;
  }
}
