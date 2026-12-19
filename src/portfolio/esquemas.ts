/** Contrato do conteúdo profissional. Usado só na publicação, no painel e nos testes: não vai para o navegador. */
import { z } from 'zod';

/** Texto simples ou traduzido. Ex.: "Olá" ou { "pt": "Olá", "en": "Hello" } */
const texto = z.union([z.string(), z.object({ pt: z.string(), en: z.string().optional() })]).nullable().default(null);
const textoObrigatorio = z.union([z.string().min(1), z.object({ pt: z.string().min(1), en: z.string().optional() })]);
const lista = z.array(z.string()).default([]);
const data = z.string().regex(/^\d{4}(-(0[1-9]|1[0-2]))?$/, 'use AAAA ou AAAA-MM').nullable().default(null);
const periodo = z.object({ inicio: data, fim: data, atual: z.boolean().default(false) }).strict().default({ inicio: null, fim: null, atual: false });
export const urlSegura = z.string().regex(/^(https?:\/\/|mailto:|conteudo\/)\S+$/i, 'use https://, mailto: ou conteudo/arquivo');
const links = z.array(z.object({ rotulo: z.string().min(1), url: urlSegura }).strict()).default([]);
const imagens = z.array(z.object({ arquivo: z.string().regex(/^conteudo\/[\w./-]+$/, 'use conteudo/nome-do-arquivo.png'), descricao: z.string().min(1, 'descreva a imagem') }).strict()).default([]);
const base = { id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'use letras minúsculas, números e hífens'), ativo: z.boolean().default(true), destaque: z.boolean().default(false), ordem: z.number().default(100) };

export const esquemas = {
  projetos: z.object({ ...base, nome: textoObrigatorio, contexto: texto, disciplina: texto, periodo, objetivo: texto, descricao: texto, tecnologias: lista, participacao: texto, contribuicoes: lista, funcionalidades: lista, desafios: lista, aprendizados: lista, imagens, links, observacao: texto }).strict(),
  experiencias: z.object({ ...base, nome: textoObrigatorio, organizacao: texto, funcao: texto, tipo: z.enum(['academica', 'profissional']), periodo, descricao: texto, atividades: lista, responsabilidades: lista, aprendizados: lista, tecnologias: lista, links }).strict(),
  habilidades: z.object({ ...base, nome: textoObrigatorio, categoria: z.string().min(1), descricao: texto, contexto: texto }).strict(),
  formacao: z.object({ ...base, nome: textoObrigatorio, instituicao: texto, periodo, descricao: texto, documento: urlSegura.nullable().default(null) }).strict(),
  cursos: z.object({ ...base, nome: textoObrigatorio, instituicao: texto, data, cargaHoraria: texto, descricao: texto, documento: urlSegura.nullable().default(null) }).strict(),
  certificacoes: z.object({ ...base, nome: textoObrigatorio, instituicao: texto, data, validade: data, descricao: texto, documento: urlSegura.nullable().default(null) }).strict(),
  premiacoes: z.object({ ...base, nome: textoObrigatorio, instituicao: texto, data, descricao: texto, documento: urlSegura.nullable().default(null) }).strict(),
};
export const esquemaPerfil = z.object({ nome: z.string().min(1), titulo: textoObrigatorio, resumo: z.array(textoObrigatorio), interesses: lista }).strict();
export const esquemaLinks = z.array(z.object({ id: base.id, rotulo: z.string().min(1), descricao: texto, url: urlSegura.nullable().default(null) }).strict());
const fala = z.object({ nome: z.string(), falas: z.array(z.string().min(1)).min(1) }).strict();
export const esquemaMundo = z.record(z.string(), fala);
/** Traduções do conteúdo para o inglês: o texto em português é a chave. */
export const esquemaTraducoes = z.record(z.string(), z.string());

export type Colecao = keyof typeof esquemas;
export type Projeto = z.infer<typeof esquemas.projetos>;
export type Experiencia = z.infer<typeof esquemas.experiencias>;
export type Habilidade = z.infer<typeof esquemas.habilidades>;
export type Formacao = z.infer<typeof esquemas.formacao>;
export type Curso = z.infer<typeof esquemas.cursos>;
export type Certificacao = z.infer<typeof esquemas.certificacoes>;
export type Premiacao = z.infer<typeof esquemas.premiacoes>;
export type Perfil = z.infer<typeof esquemaPerfil>;
export type LinkProfissional = z.infer<typeof esquemaLinks>[number];
export type Fala = z.infer<typeof fala>;
export type Texto = string | { pt: string; en?: string } | null;
export interface Portfolio {
  perfil: Perfil; links: LinkProfissional[]; projetos: Projeto[]; experiencias: Experiencia[]; habilidades: Habilidade[];
  formacao: Formacao[]; cursos: Curso[]; certificacoes: Certificacao[]; premiacoes: Premiacao[]; mundo: Record<string, Fala>; traducoes: Record<string, string>;
}
