import type { Idioma } from './idioma';
import type { Visual } from '../game/player/aparencia';
export type LocalId = 'casa' | 'biblioteca' | 'oficina' | 'centro' | 'estacao';
export type AreaId = 'vila' | LocalId;
export interface Local { id: LocalId; nome: string; tema: string; cor: string; clara: string; x: number; y: number; placaY: number }
/** Configuração do jogo: posição das portas na vila, em pixels do mapa. */
export const LOCAIS: Local[] = [
  { id: 'casa', nome: 'Casa', tema: 'Sobre mim', cor: '#8c3437', clara: '#fbbf83', x: 120, y: 168, placaY: 34 },
  { id: 'biblioteca', nome: 'Biblioteca', tema: 'Habilidades', cor: '#33326f', clara: '#b9c9ea', x: 384, y: 158, placaY: 22 },
  { id: 'oficina', nome: 'Oficina', tema: 'Projetos', cor: '#2f5a4a', clara: '#bdd68b', x: 628, y: 168, placaY: 46 },
  { id: 'centro', nome: 'Centro comunitário', tema: 'Experiências', cor: '#54275a', clara: '#e6a9bd', x: 128, y: 350, placaY: 194 },
  { id: 'estacao', nome: 'Estação de trem', tema: 'Contato', cor: '#1b5a68', clara: '#b2e6c9', x: 624, y: 372, placaY: 252 },
];
export const local = (id: LocalId) => LOCAIS.find(l => l.id === id)!;
export type Janela =
  | { tipo: 'sobre' | 'formacao' | 'experiencias' | 'certificados' | 'premiacoes' | 'mapa' | 'objetivos' | 'menu' | 'config' | 'texto' }
  | { tipo: 'personagem'; provar?: string } | { tipo: 'projetos'; id?: string } | { tipo: 'habilidades'; categoria?: string; livro?: string } | { tipo: 'contato'; id?: string };
export type TipoInteracao = 'porta' | 'fala' | 'janela' | 'item' | 'bancada' | 'estante' | 'link' | 'assento';
export interface Progresso { versao: 1; area: AreaId; x: number; y: number; visitados: LocalId[]; vistos: string[]; conversas: string[]; itens: string[]; conquistas: string[]; passos: number }
export interface Preferencias { musica: boolean; efeitos: boolean; volume: number; reduzir: boolean; idioma: Idioma; visual: Visual }
/** acao: botão no aviso que abre uma janela (ex.: experimentar o acessório que acabou de ser liberado). */
export interface Aviso { id: number; titulo: string; texto: string; acao?: { rotulo: string; janela: Janela } }
