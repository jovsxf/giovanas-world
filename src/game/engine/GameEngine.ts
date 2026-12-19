import Phaser from 'phaser';
import { CenaArea, type DadosArea } from './CenaArea';
import { ler, mudar, observar } from '../../shared/estado';
import { emitir, ouvir } from '../../shared/eventos';
import { LOCAIS, type AreaId } from '../../shared/tipos';
import { carregarProgresso, novoProgresso, salvarProgresso } from '../../save/SaveSystem';
import { registrar, salvarPosicao } from '../../features/achievements/progresso';
import { ligarEntrada } from '../player/entrada';
import { tr } from '../../shared/idioma';
import { pintarFolha, QUADRO, VISUAL_PADRAO } from '../player/aparencia';
import { semBloqueados } from '../player/catalogo';
import { abrir, preferir } from '../../ui/acoes';

const AREAS: AreaId[] = ['vila', ...LOCAIS.map(l => l.id)], BASE = import.meta.env.BASE_URL;

class CenaCarregar extends Phaser.Scene {
  constructor() { super('carregar') }
  preload() {
    this.load.on('loaderror', (f: { key: string }) => mudar({ erro: tr('Não foi possível carregar “{arquivo}”. Verifique a conexão e recarregue a página.', { arquivo: f.key }) }));
    this.load.atlas('atlas', `${BASE}assets/atlas.png`, `${BASE}assets/atlas.json`);
    for (const a of AREAS) { this.load.image(`fundo_${a}`, `${BASE}assets/${a}.png`); this.load.json(`mapa_${a}`, `${BASE}assets/${a}.tmj`) }
  }
  create() { if (!ler().erro) { criarJogadora(this); mudar({ tela: 'titulo' }); this.scene.start('area', { area: 'vila' } satisfies DadosArea) } }
}

/** O visitante ganha uma textura própria, repintada sempre que a aparência muda. */
function criarJogadora(cena: Phaser.Scene) {
  const { w, h } = QUADRO, tex = cena.textures.createCanvas('jogadora', w * 15, h)!, atlas = cena.textures.get('atlas');
  for (let i = 0; i < 15; i++) tex.add(`visitante_${i}`, 0, i * w, 0, w, h);
  const quadro = (n: string) => { if (!atlas.has(n)) return undefined; const f = atlas.get(n); return { x: f.cutX, y: f.cutY, w: f.cutWidth, h: f.cutHeight } };
  let ultimo = '';
  const pintar = () => { const v = ler().prefs.visual, k = JSON.stringify(v); if (k === ultimo) return; ultimo = k; pintarFolha(tex.context, atlas.getSourceImage() as HTMLImageElement, quadro, v); tex.refresh() };
  pintar(); observar(pintar);
}

/** Tamanho do canvas em pixels físicos, sempre par, para o zoom inteiro cair exato na tela. */
function medir() {
  const dpr = Math.min(window.devicePixelRatio || 1, 3), par = (n: number) => Math.max(2, Math.floor(n * dpr / 2) * 2);
  return { dpr, w: par(innerWidth), h: par(innerHeight) };
}

export function iniciarJogo(pai: HTMLElement) {
  let m = medir();
  const jogo = new Phaser.Game({
    type: Phaser.AUTO, parent: pai, pixelArt: true, banner: false, audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scale: { mode: Phaser.Scale.NONE, width: m.w, height: m.h, zoom: 1 / m.dpr },
    scene: [CenaCarregar, CenaArea], callbacks: { preBoot: g => { g.registry.set('dpr', m.dpr) } },
  });
  const cena = () => jogo.scene.getScene('area') as CenaArea;
  addEventListener('resize', () => {
    m = medir(); jogo.registry.set('dpr', m.dpr); jogo.scale.setZoom(1 / m.dpr); jogo.scale.resize(m.w, m.h);
    // o Phaser não atualiza o estilo quando a densidade é 1 (ex.: janela levada para outro monitor)
    Object.assign(jogo.canvas.style, { width: `${m.w / m.dpr}px`, height: `${m.h / m.dpr}px` });
    if (jogo.scene.isActive('area')) cena().ajustar();
  });
  ligarEntrada();

  const espera = () => new Promise(r => setTimeout(r, ler().prefs.reduzir ? 60 : 280));
  let trocando = false;
  async function ir(d: DadosArea, antes?: () => void) {
    if (trocando) return;
    trocando = true; mudar({ escuro: true, janela: null, dialogo: null }); emitir('som', 'porta'); await espera(); antes?.();
    const pronta = new Promise<void>(r => cena().events.once('create', () => r()));
    cena().scene.restart(d); await pronta;
    if (ler().tela === 'jogo') { const p = cena().posicao(); salvarPosicao(d.area, p.x, p.y) }
    await espera(); trocando = false; mudar({ escuro: false });
    if (d.area !== 'vila') registrar({ visitado: d.area });
  }
  ouvir('viajar', a => {
    if (a === ler().area) { mudar({ janela: null }); return }
    void ir({ area: a, entrada: a === 'vila' ? ler().area : 'porta' });
  });
  ouvir('iniciar', ({ continuar }) => {
    const p = (continuar && carregarProgresso()) || novoProgresso();
    void ir(continuar ? { area: p.area, x: p.x, y: p.y } : { area: 'vila' }, () => {
      mudar({ progresso: p, tela: 'jogo' }); salvarProgresso(p);
      // jogo novo começa com o visual padrão; ao continuar, só ficam os acessórios já liberados
      preferir({ visual: continuar ? semBloqueados(ler().prefs.visual, p.itens) : VISUAL_PADRAO });
    }).then(() => { if (!continuar) abrir({ tipo: 'personagem' }) });
  });
  ouvir('titulo', () => void ir({ area: 'vila' }, () => mudar({ tela: 'titulo' })));
  addEventListener('pagehide', () => {
    if (ler().tela === 'jogo' && !trocando) { const p = cena().posicao(); salvarPosicao(ler().area, p.x, p.y) }
  });
  if (import.meta.env.DEV || import.meta.env.MODE === 'teste') Object.assign(window, { __jogo: { cena, ler, mudar, emitir } });
  return jogo;
}
