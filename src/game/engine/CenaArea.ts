import Phaser from 'phaser';
import { lerMapa, type Mapa, type Tmj } from '../world/Tilemaps';
import { Edificios } from '../world/Buildings';
import { Ambiente } from '../world/Ambiente';
import { lerAssento, Player } from '../player/Player';
import { idioma } from '../../shared/idioma';
import { Npc } from '../npcs/Npc';
import { executar, rotulo, variante } from '../interactions/Interactions';
import { alvoCamera, limitar, zoomIdeal } from './camera';
import { jogoLivre, ler, mudar } from '../../shared/estado';
import { emitir, ouvir } from '../../shared/eventos';
import type { AreaId, TipoInteracao } from '../../shared/tipos';
import { registrar, salvarPosicao } from '../../features/achievements/progresso';

export interface DadosArea { area: AreaId; entrada?: string; x?: number; y?: number }
interface Interativo { tipo: TipoInteracao; alvo: string; x: number; y: number; raio: number; npc?: Npc; sprite?: Phaser.GameObjects.Image }

/** Uma única cena desenha a vila e os interiores: o que muda é o mapa carregado. */
export class CenaArea extends Phaser.Scene {
  area: AreaId = 'vila'; mapa!: Mapa; jogador!: Player; zoom = 2;
  private dados!: DadosArea; private npcs: Npc[] = []; private inter: Interativo[] = []; private foco: Interativo | null = null;
  private cam = { x: 0, y: 0 }; private altos: { s: Phaser.GameObjects.Image; y: number }[] = [];
  private edificios?: Edificios; private ambiente!: Ambiente; private relogio = 0; private salvo = 0; private lingua = idioma();
  constructor() { super('area') }

  init(d: DadosArea) {
    this.dados = d; this.area = d.area; this.npcs = []; this.inter = []; this.foco = null; this.altos = []; this.edificios = undefined; this.relogio = this.salvo = 0;
  }
  create() {
    const vila = this.area === 'vila';
    this.mapa = lerMapa(this.cache.json.get(`mapa_${this.area}`) as Tmj);
    this.cameras.main.setBackgroundColor(vila ? '#2f6b46' : '#1c1430');
    this.add.image(0, 0, `fundo_${this.area}`).setOrigin(0).setDepth(-1000);
    this.ambiente = new Ambiente(this, this.area);
    for (const o of this.mapa.objetos) {
      const nome = variante(o.nome), s = this.add.image(o.x, o.y, 'atlas', nome).setOrigin(.5, 1).setDepth(o.y + o.z);
      this.ambiente.registrar(s, nome);
      if (vila && s.height > 56) this.altos.push({ s, y: o.y });
    }
    const e = this.mapa.entradas.get(this.dados.entrada ?? (vila ? 'inicio' : 'porta'))!;
    const salvo = this.dados.x !== undefined && this.dados.y !== undefined ? this.mapa.grade.maisProximo(this.dados.x, this.dados.y) : null;
    this.jogador = new Player(this, (salvo ?? e).x, (salvo ?? e).y);
    if (!vila) this.jogador.dir = 'cima';
    for (const m of this.mapa.moradores) {
      const npc = new Npc(this, m); this.npcs.push(npc);
      this.inter.push({ tipo: 'fala', alvo: m.nome, x: m.x, y: m.y, raio: m.nome === 'bento' ? 56 : 24, npc });
    }
    this.criarInteracoes();
    if (vila) this.edificios = new Edificios(this);
    this.events.once('shutdown', ouvir('acao', () => this.agir()));
    this.ajustar(); this.cam = this.alvo(); this.enquadrar();
    mudar({ area: this.area, dica: null, sentado: false });
  }
  private criarInteracoes() {
    const itens = ler().progresso.itens;
    for (const i of this.mapa.interacoes) {
      if (i.tipo !== 'item') { this.inter.push({ ...i }); continue }
      if (itens.includes(i.alvo)) continue;
      const sprite = this.add.image(i.x, i.y, 'atlas', `item_${i.alvo}`).setOrigin(.5, 1).setDepth(i.y);
      this.ambiente.brilho(i.x, i.y - 5, sprite); this.inter.push({ ...i, sprite });
    }
  }
  private get dpr() { return this.registry.get('dpr') as number }
  ajustar() {
    const dpr = this.dpr;
    this.zoom = zoomIdeal({ w: this.scale.width / dpr, h: this.scale.height / dpr, dpr }, this.mapa, this.area === 'vila');
    this.cameras.main.setSize(this.scale.width, this.scale.height).setZoom(this.zoom); this.edificios?.ajustar(this.zoom, dpr);
  }
  private visivel() { return { w: this.scale.width / this.zoom, h: this.scale.height / this.zoom } }
  private alvo() {
    const v = this.visivel(), passeio = ler().prefs.reduzir ? 0 : Math.sin(this.time.now / 9000) * 50;
    const t = ler().tela !== 'jogo' ? { x: 384 + passeio, y: 262 } : alvoCamera(this.jogador.x, this.jogador.y, v, this.area === 'vila');
    return { x: limitar(t.x, v.w, this.mapa.largura), y: limitar(t.y, v.h, this.mapa.altura) };
  }
  private enquadrar() {
    const r = (v: number) => Math.round(v * this.zoom) / this.zoom;
    this.cameras.main.setScroll(r(this.cam.x) - this.scale.width / 2, r(this.cam.y) - this.scale.height / 2);
  }
  update(_t: number, delta: number) {
    const dt = Math.min(delta, 50) / 1000, livre = jogoLivre(), j = this.jogador, titulo = ler().tela !== 'jogo', calmo = ler().prefs.reduzir;
    this.relogio += dt;
    j.atualizar(dt, this.mapa.grade, livre, this.zoom);
    for (const n of this.npcs) n.atualizar(dt, titulo ? { x: -99, y: -99 } : j, !!ler().dialogo || calmo, this.zoom);
    const a = this.alvo(), k = calmo ? 1 : 1 - Math.exp(-dt * 6);
    this.cam.x += (a.x - this.cam.x) * k; this.cam.y += (a.y - this.cam.y) * k; this.enquadrar();
    const v = this.visivel(), vista = new Phaser.Geom.Rectangle(this.cam.x - v.w / 2, this.cam.y - v.h / 2, v.w, v.h);
    this.ambiente.atualizar(dt, vista); this.edificios?.atualizar(this.relogio, vista, titulo);
    // copas e telhados ficam translúcidos quando cobrem a personagem
    for (const { s, y } of this.altos) {
      const cobre = j.y < y - 2 && Math.abs(j.x - s.x) < s.width / 2 - 2 && j.y > y - s.height + 10;
      s.setAlpha(Phaser.Math.Linear(s.alpha, cobre ? .42 : 1, Math.min(1, dt * 10)));
    }
    if (titulo) return;
    if (livre) { if (j.sentado) this.soltarFoco(); else { this.procurarFoco(); this.testarPortas() } if (j.distancia > 60 && !ler().progresso.passos) registrar({ passos: 1 }) }
    if (ler().sentado !== !!j.sentado) mudar({ sentado: !!j.sentado });
    this.salvo += dt; if (this.salvo > 2 && livre) { this.salvo = 0; const p = j.pe; salvarPosicao(this.area, p.x, p.y) }
  }
  private procurarFoco() {
    const j = this.jogador; let achado: Interativo | null = null, melhor = 1e9;
    for (const i of this.inter) {
      const d = Math.hypot((i.npc?.x ?? i.x) - j.x, ((i.npc?.y ?? i.y) - j.y) * 1.1);
      if (d < i.raio && d < melhor) { melhor = d; achado = i }
    }
    if (this.lingua !== idioma()) { this.lingua = idioma(); this.foco = null }
    if (achado !== this.foco) { this.foco = achado; mudar({ dica: achado ? rotulo(achado.tipo, achado.alvo) : null }) }
  }
  private soltarFoco() { if (this.foco) { this.foco = null; mudar({ dica: null }) } }
  private agir() {
    if (!jogoLivre()) return;
    if (this.jogador.sentado) { this.jogador.levantar(); return }
    const f = this.foco; if (!f) return;
    if (f.tipo === 'porta') { emitir('viajar', f.alvo as AreaId); return }
    if (f.tipo === 'assento') { const a = lerAssento(f.alvo); if (a) { this.jogador.sentar(a, { x: this.jogador.x, y: this.jogador.y }); this.soltarFoco() } return }
    if (f.tipo === 'item') { f.sprite?.destroy(); this.inter = this.inter.filter(i => i !== f); this.foco = null; mudar({ dica: null }) }
    executar(f.tipo, f.alvo);
  }
  private testarPortas() {
    const j = this.jogador, sentido = this.area === 'vila' ? -1 : 1;
    if (j.dy * sentido < .5) return;
    const p = this.mapa.portas.find(q => j.x > q.x - 1 && j.x < q.x + q.w + 1 && j.y > q.y - 3 && j.y < q.y + q.h + 3);
    if (p) emitir('viajar', p.nome as AreaId);
  }
  posicao() { return this.jogador.pe }
}
