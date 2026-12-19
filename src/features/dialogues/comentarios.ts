import type { Visual } from '../../game/player/aparencia';
import { tr } from '../../shared/idioma';

/** O que cada morador repara no visual de quem visita. Vale a primeira regra que combinar; a fala entra no fim da conversa. */
type Regra = [(v: Visual) => boolean, () => string];
const COMENTARIOS: Record<string, Regra[]> = {
  giovana: [[v => v.chapeu !== 'nenhum' || v.oculos !== 'nenhum' || v.laco, () => tr('Adorei o seu visual! Achou os acessórios pelo vilarejo?')]],
  iris: [
    [v => v.chapeu === 'palha', () => tr('Que chapéu de palha bonito! Estamos combinando, igual girassol e sol.')],
    [v => v.chapeu !== 'nenhum', () => tr('Belo chapéu! Mas, para jardinagem, nada vence um de palha.')],
  ],
  luna: [[v => v.laco, () => tr('Adorei o seu laço! Agora somos o clube do laço.')]],
  teo: [[v => v.chapeu === 'bone', () => tr('Boné maneiro! Já pode entrar para o time do boné.')]],
  nina: [
    [v => v.chapeu === 'gorro', () => tr('Gorro quentinho! Perfeito para pescar bugs de madrugada.')],
    [v => v.sardas, () => tr('Sardas! Igual às minhas. Dizem que dão sorte na pescaria.')],
  ],
  caio: [[v => v.oculos === 'escuros', () => tr('Óculos escuros! Você tem cara de quem já viajou o mundo.')]],
  bento: [[v => v.oculos === 'redondos', () => tr('Óculos redondos... sinal de quem lê bastante. Já é de casa aqui.')]],
  marina: [[v => v.cabelo === 'coque', () => tr('Que coque bonito! É o penteado oficial de quem estuda história.')]],
  davi: [[v => v.oculos === 'redondos' && v.chapeu === 'gorro', () => tr('Óculos redondos e gorro? Ei, esse visual é meu!')]],
  helena: [[v => v.chapeu === 'bone', () => tr('Boné na cabeça e bilhete na mão: pronto para viajar!')]],
};

export function comentario(id: string, v: Visual): string | null {
  return COMENTARIOS[id]?.find(([quando]) => quando(v))?.[1]() ?? null;
}
