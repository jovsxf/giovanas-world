// Gera public/conteudo/curriculo-giovana-fonseca.pdf a partir de tools/curriculo/curriculo.html com o Edge ou o Chrome sem janela.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const navegadores = [
  process.env.NAVEGADOR,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/microsoft-edge',
].filter(Boolean);
const nav = navegadores.find(n => existsSync(n));
if (!nav) { console.error('Não achei o Edge nem o Chrome. Indique o caminho em NAVEGADOR.'); process.exit(1); }

const fonte = pathToFileURL(resolve('tools/curriculo/curriculo.html')).href;
const saida = resolve('public/conteudo/curriculo-giovana-fonseca.pdf');
execFileSync(nav, ['--headless', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=8000', `--print-to-pdf=${saida}`, fonte], { stdio: 'ignore' });
console.log(`Currículo salvo em ${saida}. Confira se ficou em uma página.`);
