/**
 * API do painel administrativo. Só existe com `npm run painel`, só responde a este computador
 * e nunca entra no site publicado (o build usa apenas index.html e este plugin é de servidor).
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import type { Plugin } from 'vite';
import { COLECOES, lerColecao } from './conteudo.ts';
import { esquemaLinks, esquemaPerfil, esquemas, type Colecao } from '../src/portfolio/esquemas.ts';

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/, EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.pdf']), LIMITE = 12 * 1024 * 1024;
const ASSINATURA: Record<string, (b: Buffer) => boolean> = { '.png': b => b.subarray(1, 4).toString() === 'PNG', '.jpg': b => b[0] === 0xff && b[1] === 0xd8, '.jpeg': b => b[0] === 0xff && b[1] === 0xd8, '.webp': b => b.subarray(8, 12).toString() === 'WEBP', '.pdf': b => b.subarray(0, 4).toString() === '%PDF' };
class Recusa extends Error { constructor(readonly status: number, m: string) { super(m) } }
const corpo = (req: IncomingMessage) => new Promise<Buffer>((ok, erro) => { const p: Buffer[] = []; let n = 0; req.on('data', (c: Buffer) => { n += c.length; if (n > LIMITE) { erro(new Recusa(413, 'Arquivo maior que 12 MB.')); req.destroy() } else p.push(c) }); req.on('end', () => ok(Buffer.concat(p))); req.on('error', erro) });
const gravar = (arq: string, v: unknown) => { const tmp = `${arq}.tmp`; writeFileSync(tmp, `${JSON.stringify(v, null, 2)}\n`, 'utf8'); renameSync(tmp, arq) };

export function rotas(raiz: string) {
  const c = join(raiz, 'content'), ler = (a: string) => JSON.parse(readFileSync(join(c, a), 'utf8')) as unknown;
  const validar = (r: { success: true; data: unknown } | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } }) => { if (!r.success) throw new Recusa(400, r.error.issues.map(i => `${i.path.join('.') || 'registro'}: ${i.message}`).join('\n')); return r.data };
  return async (metodo: string, caminho: string, dados: () => Promise<Buffer>): Promise<unknown> => {
    const [tipo, a, b] = caminho.split('/').filter(Boolean).map(decodeURIComponent), json = async () => { try { return JSON.parse((await dados()).toString('utf8')) as unknown } catch { throw new Recusa(400, 'JSON inválido.') } };
    if (metodo === 'GET' && tipo === 'tudo') return { perfil: ler('perfil.json'), links: ler('links.json'), ...Object.fromEntries(COLECOES.map(k => [k, lerColecao(raiz, k)])) };
    if (metodo === 'PUT' && tipo === 'perfil') { gravar(join(c, 'perfil.json'), validar(esquemaPerfil.safeParse(await json()))); return { ok: true } }
    if (metodo === 'PUT' && tipo === 'links') { gravar(join(c, 'links.json'), validar(esquemaLinks.safeParse(await json()))); return { ok: true } }
    if (tipo === 'registro' && COLECOES.includes(a as Colecao) && b && ID.test(b)) {
      const k = a as Colecao, arq = join(c, k, `${b}.json`);
      if (metodo === 'PUT') { const d = validar(esquemas[k].safeParse(await json())) as { id: string }; if (d.id !== b) throw new Recusa(400, 'O id não corresponde ao endereço.'); mkdirSync(join(c, k), { recursive: true }); gravar(arq, d); return { ok: true } }
      if (metodo === 'DELETE') { if (!existsSync(arq)) throw new Recusa(404, 'Registro não encontrado.'); const lixo = join(raiz, '.lixeira'); mkdirSync(lixo, { recursive: true }); renameSync(arq, join(lixo, `${k}-${b}-${Date.now()}.json`)); return { ok: true } }
    }
    if (metodo === 'POST' && tipo === 'arquivo' && a) {
      const ext = extname(a).toLowerCase(), nome = a.slice(0, -ext.length).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (!EXT.has(ext) || !nome) throw new Recusa(400, 'Use um arquivo PNG, JPG, WEBP ou PDF.');
      const d = await dados(); if (!ASSINATURA[ext]!(d)) throw new Recusa(400, 'O conteúdo do arquivo não corresponde à extensão.');
      const pasta = join(raiz, 'public', 'conteudo'); mkdirSync(pasta, { recursive: true }); writeFileSync(join(pasta, nome + ext), d); return { arquivo: `conteudo/${nome}${ext}` };
    }
    throw new Recusa(404, 'Endereço desconhecido.');
  };
}
const LOCAL = /^(127\.0\.0\.1|localhost)(:\d+)?$/;
/** Recusa outras máquinas, outros sites abertos no navegador e DNS rebinding. */
export function permitido(h: { host?: string; origin?: string; 'x-painel'?: string | string[] }, remoto?: string) {
  const origem = h.origin ? h.origin.replace(/^https?:\/\//, '') : h.host;
  return LOCAL.test(h.host ?? '') && origem === h.host && h['x-painel'] === '1' && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(remoto ?? '');
}
export function painelLocal(raiz: string): Plugin {
  const atender = rotas(raiz);
  return {
    name: 'painel-local', apply: 'serve',
    configureServer(s) {
      s.middlewares.use('/api/painel', (req: IncomingMessage, res: ServerResponse) => {
        const responder = (st: number, v: unknown) => { res.statusCode = st; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(v)) };
        if (!permitido(req.headers, req.socket.remoteAddress)) { responder(403, { erro: 'Acesso negado.' }); return }
        atender(req.method ?? 'GET', (req.url ?? '/').split('?')[0]!, () => corpo(req)).then(v => responder(200, v), (e: unknown) => responder(e instanceof Recusa ? e.status : 500, { erro: e instanceof Error ? e.message : 'Erro inesperado.' }));
      });
    },
  };
}
