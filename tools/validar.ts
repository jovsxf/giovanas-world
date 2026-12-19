import { carregarConteudo, COLECOES, semTraducao } from './conteudo.ts';
try {
  const p = carregarConteudo(process.cwd());
  console.log('Conteúdo válido.'); for (const c of COLECOES) console.log(`  ${c}: ${p[c].length}`);
  const semUrl = p.links.filter(l => !l.url); if (semUrl.length) console.log(`Links ainda sem endereço: ${semUrl.map(l => l.rotulo).join(', ')}`);
  const falta = semTraducao(p); if (falta.length) { console.log(`${falta.length} textos ainda sem versão em inglês (content/traducoes/en.json); no modo inglês eles aparecem em português:`); for (const f of falta.slice(0, 20)) console.log(`  - ${f.slice(0, 90)}`) }
} catch (e) { console.error((e as Error).message); process.exit(1) }
