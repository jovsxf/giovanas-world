import { createRoot } from 'react-dom/client';
import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/jersey-15/latin-400.css';
import '@fontsource/nunito-sans/latin-400.css';
import '@fontsource/nunito-sans/latin-700.css';
import '@fontsource/nunito-sans/latin-800.css';
import './ui/estilo.css';
import { App } from './ui/App';
import { carregarAtlas } from './ui/Moldura';
import { carregarPortfolio } from './portfolio/PortfolioData';
import { iniciarAudio } from './game/audio/Audio';
import { ler, mudar, observar } from './shared/estado';
import { definirIdioma, tr } from './shared/idioma';

definirIdioma(ler().prefs.idioma);

createRoot(document.getElementById('ui')!).render(<App />);
const marcarToque = () => document.documentElement.classList.toggle('toque', ler().toque); marcarToque(); observar(marcarToque);
iniciarAudio();
async function iniciar() {
  // o Phaser desenha texto no canvas: a fonte precisa estar pronta antes
  const [{ iniciarJogo }] = await Promise.all([import('./game/engine/GameEngine'), carregarPortfolio(), carregarAtlas(), document.fonts.load('16px "Jersey 15"', 'Estação').catch(() => undefined)]);
  iniciarJogo(document.getElementById('jogo')!);
}
iniciar().catch((e: unknown) => { console.error(e); mudar({ erro: tr('Não foi possível iniciar o jogo. Recarregue a página.') }) });
// em desenvolvimento, editar content/ recarrega o jogo (o painel não ouve este evento)
import.meta.hot?.on('conteudo', () => location.reload());
