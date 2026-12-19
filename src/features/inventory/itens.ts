import { emitir } from '../../shared/eventos';
import { avisar, registrar } from '../achievements/progresso';
import { tr } from '../../shared/idioma';
import { recompensasDe } from '../../game/player/catalogo';
export const ITENS = [
  { id: 'petala', nome: 'Pétala de ipê', descricao: 'Cai devagar e ilumina o chão da praça.', pista: 'Perto do ipê amarelo, a oeste da praça' },
  { id: 'pedra', nome: 'Pedra do lago', descricao: 'Lisa e redonda. Ótima para explicar um problema em voz alta.', pista: 'Na ponta do deque' },
  { id: 'parafuso', nome: 'Parafuso reserva', descricao: 'Sempre sobra um. O projeto funciona mesmo assim.', pista: 'Ao lado das caixas da oficina' },
  { id: 'marcador', nome: 'Marcador de página', descricao: 'Para lembrar onde a curiosidade parou.', pista: 'No banco perto da biblioteca' },
  { id: 'bilhete', nome: 'Bilhete de trem', descricao: 'Destino em branco. Você escolhe.', pista: 'Na plataforma da estação' },
];
export function coletar(id: string) {
  const i = ITENS.find(x => x.id === id); if (!i) return; emitir('som', 'item');
  const novos = recompensasDe(id).map(o => tr(o.nome)).join(', ');
  avisar(tr('Lembrança: {nome}', { nome: tr(i.nome) }), tr(i.descricao), novos ? { rotulo: tr('Novo acessório liberado: {nome}!', { nome: novos }), janela: { tipo: 'personagem', provar: id } } : undefined); registrar({ item: id });
}
