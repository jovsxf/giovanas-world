import Phaser from 'phaser';
import { LOCAIS } from '../../shared/tipos';
import { ler } from '../../shared/estado';
import { tr } from '../../shared/idioma';

/** Placas com o nome das construções e marcador de não visitado. */
export class Edificios {
  private itens; private folga = 0; private medida = { zoom: 1, dpr: 1 };
  constructor(cena: Phaser.Scene) {
    this.itens = LOCAIS.map(l => {
      const borda = cena.add.rectangle(0, 0, 10, 10, 0x30213d), fundo = cena.add.rectangle(0, 0, 10, 10, 0xfff4d6);
      const texto = cena.add.text(0, 0, tr(l.nome), { fontFamily: '"Jersey 15", sans-serif', fontSize: '20px', color: '#30213d' }).setOrigin(.5);
      const marca = cena.add.image(l.x, l.y - 46, 'atlas', 'marcador').setOrigin(.5, 1).setDepth(5000);
      return { l, borda, fundo, texto, marca, h: 0, caixa: cena.add.container(l.x, l.placaY, [borda, fundo, texto]).setDepth(6000) };
    });
  }
  ajustar(zoom: number, dpr: number) {
    this.medida = { zoom, dpr };
    for (const i of this.itens) i.texto.setText(tr(i.l.nome));
    this.folga = 56 * dpr / zoom;
    for (const i of this.itens) {
      i.texto.setFontSize(Math.round(20 * dpr));
      const w = Math.ceil(i.texto.width + 18 * dpr), h = Math.ceil(i.texto.height + 2 * dpr);
      i.fundo.setSize(w, h).setOrigin(.5); i.borda.setSize(w + 4 * dpr, h + 4 * dpr).setOrigin(.5);
      i.caixa.setScale(1 / zoom); i.h = h / zoom;
    }
  }
  atualizar(t: number, v: Phaser.Geom.Rectangle, titulo: boolean) {
    const visitados = ler().progresso.visitados, calmo = ler().prefs.reduzir;
    if (this.itens[0] && this.itens[0].texto.text !== tr(this.itens[0].l.nome)) this.ajustar(this.medida.zoom, this.medida.dpr);
    for (const i of this.itens) {
      const novo = !visitados.includes(i.l.id);
      const y = Math.max(i.l.placaY, v.y + this.folga + i.h / 2);
      i.caixa.setVisible(!titulo && y < i.l.y - 24).setPosition(i.l.x, y);
      i.fundo.setFillStyle(novo ? 0xf9cc3d : 0xfff4d6);
      i.marca.setVisible(!titulo && novo).setY(i.l.y - 46 + (calmo ? 0 : Math.round(Math.sin(t * 4 + i.l.x) * 2)));
    }
  }
}
