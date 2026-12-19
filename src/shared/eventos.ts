/** Barramento tipado: a única ligação entre o jogo (Phaser) e a interface (React). */
import type { AreaId } from './tipos';
export type Som = 'passo' | 'abrir' | 'fechar' | 'porta' | 'falar' | 'item' | 'conquista';
interface Eventos { acao: void; viajar: AreaId; iniciar: { continuar: boolean }; titulo: void; som: Som }
const mapa = new Map<keyof Eventos, Set<(d: never) => void>>();
export function ouvir<K extends keyof Eventos>(k: K, f: (d: Eventos[K]) => void) {
  if (!mapa.has(k)) mapa.set(k, new Set());
  mapa.get(k)!.add(f as (d: never) => void);
  return () => { mapa.get(k)!.delete(f as (d: never) => void) };
}
export function emitir<K extends keyof Eventos>(k: K, ...d: Eventos[K] extends void ? [] : [Eventos[K]]) { mapa.get(k)?.forEach(f => (f as (x: unknown) => void)(d[0])) }
