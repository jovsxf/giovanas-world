import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';
import { carregarConteudo } from './tools/conteudo.ts';
import { painelLocal } from './tools/painel-servidor.ts';
import type { Texto } from './src/portfolio/esquemas.ts';

const raiz = import.meta.dirname, V = 'virtual:portfolio', R = `\0${V}`;
const t = (x: Texto | undefined) => !x ? '' : typeof x === 'string' ? x : x.pt;
const html = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

/** Valida content/ e entrega só os registros ativos ao jogo. Conteúdo inválido interrompe a publicação. */
function conteudo(): Plugin {
  return {
    name: 'conteudo', resolveId: id => id === V ? R : undefined,
    load(id) { if (id === R) return `export default ${JSON.stringify(carregarConteudo(raiz))}` },
    configureServer(s) {
      const pasta = resolve(raiz, 'content'); s.watcher.add(pasta);
      s.watcher.on('all', (_e, arq) => { if (!resolve(arq).startsWith(pasta)) return; const m = s.moduleGraph.getModuleById(R); if (m) { s.moduleGraph.invalidateModule(m); s.ws.send({ type: 'custom', event: 'conteudo' }) } });
    },
    transformIndexHtml(h) {
      const p = carregarConteudo(raiz), l = (i: string[]) => `<ul>${i.map(x => `<li>${x}</li>`).join('')}</ul>`;
      return h.replace('<!--portfolio-em-texto-->', [
        `<h1>${html(p.perfil.nome)}, ${html(t(p.perfil.titulo))}</h1>`, ...p.perfil.resumo.map(r => `<p>${html(t(r))}</p>`),
        '<h2>Projetos</h2>', l(p.projetos.map(x => html([t(x.nome), t(x.contexto), t(x.descricao)].filter(Boolean).join('. ')))),
        '<h2>Experiências</h2>', l(p.experiencias.map(x => html([t(x.nome), t(x.descricao)].filter(Boolean).join('. ')))),
        '<h2>Habilidades</h2>', l(p.habilidades.map(x => html(t(x.nome)))), '<h2>Formação</h2>', l(p.formacao.map(x => html([t(x.nome), t(x.instituicao)].filter(Boolean).join(', ')))),
        l(p.links.filter(x => x.url).map(x => `<a href="${html(x.url!)}">${html(x.rotulo)}</a>`)),
      ].join('\n'));
    },
  };
}
/** Política de segurança do site publicado: só roda o que vem do próprio site (o GitHub Pages não deixa mudar cabeçalhos). */
const CSP = ["default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'", "img-src 'self' data: blob:", "font-src 'self' data:", "connect-src 'self'",
  "media-src 'self' data: blob:", "worker-src 'self' blob:", "object-src 'none'", "base-uri 'self'", "form-action 'none'"].join('; ');
function seguranca(): Plugin {
  return { name: 'seguranca', apply: 'build', transformIndexHtml: h => h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="${CSP}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`) };
}
export default defineConfig(({ mode }) => ({
  base: './', plugins: [react(), conteudo(), seguranca(), ...(mode === 'painel' ? [painelLocal(raiz)] : [])],
  server: { host: '127.0.0.1', port: 5173 }, preview: { host: '127.0.0.1', port: 4173 },
  build: { target: 'es2022', chunkSizeWarningLimit: 1600 },
  test: { include: ['tests/**/*.test.ts'] },
}));
