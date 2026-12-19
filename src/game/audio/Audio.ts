/** Som original por síntese (Web Audio). Começa desligado e só toca após um gesto do visitante. */
import { ler, observar } from '../../shared/estado';
import { ouvir, type Som } from '../../shared/eventos';
let ctx: AudioContext | null = null, geral: GainNode, musica: GainNode, agenda: ReturnType<typeof setInterval> | null = null, proximo = 0, passo = 0;
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);
// progressão original em sol maior: acordes e melodia pentatônica esparsa
const ACORDES = [[43, 59, 62, 67], [40, 59, 64, 67], [48, 60, 64, 67], [50, 57, 62, 66]];
const MELODIA = [74, 0, 71, 0, 67, 0, 0, 69, 71, 0, 74, 0, 76, 0, 0, 0, 79, 0, 76, 0, 74, 0, 71, 0, 69, 0, 0, 71, 69, 0, 66, 0];
function nota(f: number, t: number, dur: number, vol: number, tipo: OscillatorType, saida: AudioNode, ate?: number) {
  const o = ctx!.createOscillator(), g = ctx!.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g).connect(saida); o.start(t); o.stop(t + dur + .02);
}
function tocarAgenda() {
  if (!ctx || ctx.state !== 'running') return; if (proximo < ctx.currentTime) proximo = ctx.currentTime + .05;
  while (proximo < ctx.currentTime + .4) {
    const c = ACORDES[Math.floor(passo / 8) % 4]!, q = passo % 8;
    if (q === 0) nota(hz(c[0]!), proximo, 1.9, .16, 'triangle', musica);
    if (q % 2 === 0) nota(hz(c[1 + (q / 2) % 3]!), proximo, .8, .06, 'triangle', musica);
    const m = MELODIA[passo % 32]!; if (m && Math.floor(passo / 32) % 3 !== 2) nota(hz(m), proximo, 1.1, .075, 'sine', musica);
    if (passo % 48 === 45) [0, .09, .2].forEach(d => nota(2500, proximo + d, .07, .018, 'sine', musica, 3200));
    proximo += .31; passo++;
  }
}
function garantir() {
  if (!ctx) { ctx = new AudioContext(); geral = ctx.createGain(); geral.connect(ctx.destination); musica = ctx.createGain(); musica.connect(geral) }
  if (ctx.state === 'suspended' && !document.hidden) void ctx.resume();
  return ctx;
}
function sincronizar() {
  const { musica: m, efeitos: e, volume } = ler().prefs; if (!m && !e) { if (ctx?.state === 'running') void ctx.suspend(); if (agenda) { clearInterval(agenda); agenda = null } return }
  const c = garantir(); geral.gain.setTargetAtTime(volume, c.currentTime, .05); musica.gain.setTargetAtTime(m ? .8 : 0, c.currentTime, .2);
  if (m && !agenda) agenda = setInterval(tocarAgenda, 120); if (!m && agenda) { clearInterval(agenda); agenda = null }
}
function efeito(s: Som) {
  if (!ler().prefs.efeitos) return; const c = garantir(), t = c.currentTime + .005, n = (f: number, d: number, dur: number, v: number, tp: OscillatorType = 'triangle', ate?: number) => nota(f, t + d, dur, v, tp, geral, ate);
  if (s === 'passo') n(150 + Math.random() * 30, 0, .05, .06, 'triangle', 80);
  if (s === 'abrir') { n(392, 0, .1, .12); n(587, .06, .14, .12) } if (s === 'fechar') { n(587, 0, .09, .1); n(392, .06, .12, .1) }
  if (s === 'porta') { n(180, 0, .16, .18, 'triangle', 110); n(90, .13, .12, .2) } if (s === 'falar') { n(520, 0, .06, .08, 'square'); n(620, .07, .06, .06, 'square') }
  if (s === 'item') [659, 784, 988].forEach((f, i) => n(f, i * .07, .16, .12)); if (s === 'conquista') [523, 659, 784, 1047].forEach((f, i) => n(f, i * .1, .34, .13));
}
export function iniciarAudio() {
  let ultimo = ler().prefs, liberado = false; ouvir('som', s => { if (liberado) efeito(s) });
  const liberar = () => { liberado = true; sincronizar() }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, liberar, { once: true });
  observar(() => { if (ler().prefs !== ultimo) { ultimo = ler().prefs; if (liberado) sincronizar() } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) void ctx?.suspend(); else if (liberado) sincronizar() });
}
