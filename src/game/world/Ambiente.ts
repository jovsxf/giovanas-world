import Phaser from 'phaser';
import { ler } from '../../shared/estado';
import type { AreaId } from '../../shared/tipos';

type Img = Phaser.GameObjects.Image;
/** Vida do cenário: vento, água, folhas, borboletas, fumaça e brilhos. Tudo para com "reduzir animações". */
export class Ambiente {
  private t = 0;
  private copas: { s: Img; nome: string; fase: number }[] = [];
  private ciclos: { s: Img; nome: string; vel: number }[] = [];
  private folhas: { s: Img; v: number; f: number; n: number }[] = [];
  private borboletas: { s: Img; x: number; y: number; f: number; n: number }[] = [];
  private fumacas: { s: Img; x: number; y: number; f: number }[] = [];
  private brilhos: { s: Img; dono: Img; f: number }[] = [];

  constructor(private cena: Phaser.Scene, area: AreaId) {
    if (area !== 'vila') return;
    const add = (n: string) => cena.add.image(0, 0, 'atlas', n);
    this.ciclos.push({ s: add('lago_0').setOrigin(0).setPosition(228, 350).setDepth(-950), nome: 'lago', vel: 2.4 });
    for (let i = 0; i < 22; i++) this.folhas.push({ s: add(`folha${i % 4}_0`).setDepth(4000).setPosition(Math.random() * 768, Math.random() * 512), v: 9 + Math.random() * 10, f: Math.random() * 9, n: i % 4 });
    ([[300, 330], [520, 210], [90, 250]] as const).forEach(([x, y], i) => this.borboletas.push({ s: add(`borboleta${i}_0`).setDepth(3900), x, y, f: i * 2.1, n: i }));
    for (const [x, y] of [[154, 52], [602, 32], [502, 384]] as const) for (let i = 0; i < 4; i++) this.fumacas.push({ s: add('fumaca0').setDepth(3000).setPosition(x, y - i * 6), x, y, f: i / 4 });
  }
  registrar(s: Img, nome: string) {
    if (nome.startsWith('arv_')) this.copas.push({ s, nome: nome.slice(0, -2), fase: s.x * .05 + s.y * .015 });
    if (nome === 'fonte_0') this.ciclos.push({ s, nome: 'fonte', vel: 6 });
    if (nome === 'engrenagens_0') this.ciclos.push({ s, nome: 'engrenagens', vel: 5 });
  }
  brilho(x: number, y: number, dono: Img) { this.brilhos.push({ s: this.cena.add.image(x + 4, y - 3, 'atlas', 'brilho_0').setDepth(y + 40), dono, f: Math.random() * 3 }) }

  atualizar(dt: number, v: Phaser.Geom.Rectangle) {
    const calmo = ler().prefs.reduzir; if (!calmo) this.t += dt; const t = this.t;
    for (const l of [this.folhas, this.borboletas]) for (const { s } of l) s.setVisible(!calmo);
    for (const b of this.brilhos) {
      const q = calmo ? 0 : Math.floor((t * 3 + b.f) % 4);
      b.s.setVisible(b.dono.active && q < 2).setFrame(`brilho_${q === 1 || calmo ? 0 : 1}`);
    }
    if (calmo) return;
    for (const c of this.copas) c.s.setFrame(`${c.nome}_${Math.sin(t * 1.3 - c.fase) > .35 ? 1 : 0}`);
    for (const c of this.ciclos) c.s.setFrame(`${c.nome}_${Math.floor(t * c.vel) % 4}`);
    for (const f of this.folhas) {
      f.s.x += (6 + Math.sin(t * 1.4 + f.f) * 12) * dt; f.s.y += f.v * dt; f.s.setFrame(`folha${f.n}_${Math.floor(t * 3 + f.f) % 2}`);
      if (f.s.y > v.bottom + 6 || f.s.x > v.right + 12 || f.s.x < v.x - 20) f.s.setPosition(v.x - 10 + Math.random() * v.width, v.y - 6 - Math.random() * 30);
    }
    for (const b of this.borboletas) b.s.setPosition(Math.round(b.x + Math.sin(t * .5 + b.f) * 34), Math.round(b.y + Math.sin(t * .9 + b.f) * 14 + Math.sin(t * 6) * 2)).setFrame(`borboleta${b.n}_${Math.floor(t * 7) % 2}`);
    for (const f of this.fumacas) {
      const p = (t * .22 + f.f) % 1;
      f.s.setPosition(Math.round(f.x + p * p * 26), Math.round(f.y - p * 34)).setFrame(`fumaca${Math.min(2, Math.floor(p * 3))}`).setAlpha(p < .1 ? p * 8 : .8 * (1 - p));
    }
  }
}
