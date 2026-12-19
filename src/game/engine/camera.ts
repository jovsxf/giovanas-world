/** Regras de enquadramento. Zoom sempre inteiro em pixels físicos: a arte nunca borra. */
export function zoomIdeal(css: { w: number; h: number; dpr: number }, mapa: { largura: number; altura: number }, vila: boolean) {
  const W = css.w * css.dpr, H = css.h * css.dpr, celular = Math.min(css.w, css.h) < 600;
  const minimo = Math.ceil((celular ? (css.w < css.h ? 2 : 1.6) : 1) * css.dpr);
  if (!vila) return Math.max(1, minimo, Math.floor(Math.min(W / (mapa.largura + 4), H / (mapa.altura + 6))));
  return Math.max(1, minimo, Math.floor(W / 620), Math.ceil(W / mapa.largura), Math.ceil(H / mapa.altura));
}
/** Na praça, telas largas enquadram mais ao norte para mostrar as cinco construções. */
export function alvoCamera(x: number, y: number, visivel: { w: number; h: number }, vila: boolean) {
  const segue = { x, y: y - 14 };
  if (!vila || visivel.w < 560) return segue;
  // perto do centro a câmera fica parada; na borda da praça ela passa a seguir aos poucos, sem salto
  const d = Math.sqrt(((x - 384) / 136) ** 2 + ((y - 250) / 92) ** 2), k = Math.min(1, Math.max(0, (d - .55) / .7)), p = k * k * (3 - 2 * k);
  return { x: 384 + (segue.x - 384) * p, y: 205 + (segue.y - 205) * p };
}
export const limitar = (c: number, vis: number, total: number) => vis >= total ? total / 2 : Math.min(Math.max(c, vis / 2), total - vis / 2);
