import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { estante } from '../src/portfolio/PortfolioData';
import { carregarConteudo } from '../tools/conteudo';
import { permitido, rotas } from '../tools/painel-servidor';

const copia = () => { const d = mkdtempSync(join(tmpdir(), 'gw-')); cpSync('content', join(d, 'content'), { recursive: true }); cpSync('public/conteudo', join(d, 'public/conteudo'), { recursive: true }); return d };
const buf = (v: unknown) => () => Promise.resolve(Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)));
const nada = buf('');
describe('conteúdo', { timeout: 30_000 }, () => {
  it('o conteúdo atual é válido', () => { const c = carregarConteudo(process.cwd()); expect(c.projetos.length).toBeGreaterThan(0) });
  it('um arquivo novo aparece sem mudar código; inativo some', () => {
    const d = copia(), arq = join(d, 'content/projetos/novo.json'), r = { id: 'novo', ativo: true, ordem: 1, nome: 'Novo' };
    writeFileSync(arq, JSON.stringify(r)); expect(carregarConteudo(d).projetos[0]!.id).toBe('novo');
    writeFileSync(arq, JSON.stringify({ ...r, ativo: false })); expect(carregarConteudo(d).projetos.some(p => p.id === 'novo')).toBe(false);
  });
  it('campo errado interrompe com o nome do arquivo', () => { const d = copia(); writeFileSync(join(d, 'content/projetos/ruim.json'), '{"id":"ruim","nome":5}'); expect(() => carregarConteudo(d)).toThrow(/ruim\.json/) });
  it('não há Lorem Ipsum nem nível de proficiência', () => {
    const tudo = readdirSync('content', { recursive: true }).map(String).filter(f => f.endsWith('.json')).map(f => readFileSync(join('content', f), 'utf8')).join('\n');
    expect(tudo).not.toMatch(/lorem ipsum|"nivel"|"proficiencia"|\d+ ?%/i);
  });
});
describe('estantes', () => {
  it.each([0, 2, 4, 11, 13])('%i categorias cabem nas quatro estantes, sem repetir nem faltar', n => {
    const p = { habilidades: Array.from({ length: n }, (_, i) => ({ categoria: `c${i}` })) } as never, e = [0, 1, 2, 3].map(i => estante(p, i));
    expect(e.flat()).toEqual(Array.from({ length: n }, (_, i) => `c${i}`)); if (n >= 4) expect(e.every(x => x.length)).toBe(true);
  });
});
describe('painel', () => {
  it('só aceita este computador, a própria página e o cabeçalho', () => {
    const ok = { host: '127.0.0.1:5173', 'x-painel': '1' };
    expect(permitido(ok, '127.0.0.1')).toBe(true); expect(permitido({ ...ok, origin: 'http://127.0.0.1:5173' }, '::1')).toBe(true);
    expect(permitido({ host: ok.host }, '127.0.0.1')).toBe(false); expect(permitido(ok, '192.168.0.9')).toBe(false);
    expect(permitido({ ...ok, origin: 'https://mal.example' }, '127.0.0.1')).toBe(false); expect(permitido({ ...ok, host: 'mal.example' }, '127.0.0.1')).toBe(false);
  });
  it('cria e exclui guardando cópia', async () => {
    const d = copia(), api = rotas(d);
    await api('PUT', '/registro/cursos/teste', buf({ id: 'teste', nome: 'Teste' })); expect(carregarConteudo(d).cursos).toHaveLength(1);
    await api('DELETE', '/registro/cursos/teste', nada); expect(carregarConteudo(d).cursos).toHaveLength(0); expect(readdirSync(join(d, '.lixeira'))).toHaveLength(1);
  });
  it('recusa caminhos e arquivos perigosos', async () => {
    const d = copia(), api = rotas(d);
    await expect(api('DELETE', '/registro/projetos/..%2Fperfil', nada)).rejects.toThrow(); await expect(api('PUT', '/registro/projetos/a', buf({ id: 'b', nome: 'x' }))).rejects.toThrow();
    await expect(api('POST', '/arquivo/a.html', buf('<script>'))).rejects.toThrow(); await expect(api('POST', '/arquivo/a.png', buf('falso'))).rejects.toThrow();
    const r = await api('POST', `/arquivo/${encodeURIComponent('../../Currículo Final.pdf')}`, buf('%PDF-1.4')) as { arquivo: string };
    expect(r.arquivo).toBe('conteudo/curriculo-final.pdf'); expect(existsSync(join(d, 'public', r.arquivo))).toBe(true);
  });
});
