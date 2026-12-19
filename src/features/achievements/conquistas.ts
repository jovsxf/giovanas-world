import type { Progresso } from '../../shared/tipos';
export interface Conquista { id: string; nome: string; descricao: string; meta: number; atual: (p: Progresso) => number }
const vistos = (p: Progresso, prefixo: string) => p.vistos.filter(v => v.startsWith(prefixo)).length;
export const CONQUISTAS: Conquista[] = [
  { id: 'first-steps', nome: 'Primeiros passos', descricao: 'Dê os primeiros passos na praça', meta: 1, atual: p => p.passos },
  { id: 'curious-mind', nome: 'Mente curiosa', descricao: 'Abra 3 livros de habilidades', meta: 3, atual: p => vistos(p, 'habilidade:') },
  { id: 'creative-builder', nome: 'Mão na massa', descricao: 'Conheça 2 projetos', meta: 2, atual: p => vistos(p, 'projeto:') },
  { id: 'community-member', nome: 'Boa vizinhança', descricao: 'Converse com 3 moradores', meta: 3, atual: p => p.conversas.length },
  { id: 'new-horizons', nome: 'Novos horizontes', descricao: 'Visite a estação de trem', meta: 1, atual: p => Number(p.visitados.includes('estacao')) },
  { id: 'world-explorer', nome: 'Explorador do vilarejo', descricao: 'Visite as cinco construções', meta: 5, atual: p => p.visitados.length },
];
export const novasConquistas = (p: Progresso) => CONQUISTAS.filter(c => !p.conquistas.includes(c.id) && c.atual(p) >= c.meta);
