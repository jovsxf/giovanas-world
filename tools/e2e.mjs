// Gera uma versão de teste, serve localmente e roda o Cypress nela.
import { build, preview } from 'vite';
import cypress from 'cypress';
let terminou = false;
process.on('exit', c => { if (!terminou) { console.error(`Os testes não chegaram ao fim (código ${c}). Rode de novo.`); process.exitCode = 1 } });
const outDir = 'node_modules/.teste-e2e';
await build({ mode: 'teste', logLevel: 'warn', build: { outDir, emptyOutDir: true } });
const s = await preview({ mode: 'teste', build: { outDir }, preview: { port: 4180, strictPort: true } });
const r = await cypress.run();
await s.close();
for (const run of r.runs ?? []) for (const t of run.tests) console.log(t.state, '-', t.title.join(' > '), t.displayError ? `\n   ${t.displayError.slice(0, 600)}` : '');
console.log(`Total ${r.totalTests ?? 0}, passaram ${r.totalPassed ?? 0}, falharam ${r.totalFailed ?? r.failures}`, r.message ?? '');
terminou = true;
process.exitCode = r.totalPassed > 0 && r.totalPassed === r.totalTests ? 0 : 1;
