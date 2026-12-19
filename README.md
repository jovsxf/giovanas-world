# Giovana’s World

Portfólio de Engenharia de Software em forma de jogo 2D de exploração. Arte, mapas, textos e sons são originais e gerados neste repositório.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Jogo em desenvolvimento |
| `npm run painel` | Jogo e painel administrativo, só neste computador |
| `npm run validar` | Confere os arquivos de `content/` |
| `npm test` | Testes de mapas, colisão, câmera, salvamento, conteúdo e painel |
| `npm run e2e` | Testes no navegador com Cypress |
| `npm run build` | Gera o site em `dist/` |
| `npm run arte` | Redesenha sprites e mapas (Python 3 com Pillow e NumPy) |

Para atualizar o conteúdo, leia [COMO_ATUALIZAR_PORTFOLIO.md](COMO_ATUALIZAR_PORTFOLIO.md).

## Organização

- `content/`: dados profissionais e falas, sem código.
- `src/portfolio/`: formato dos dados e leitura.
- `src/game/`: motor em Phaser (cenas, mapas, colisão, personagem, moradores, áudio).
- `src/features/`: projetos, habilidades, experiências, contato, conquistas, diálogos.
- `src/ui/`: interface em React sobre o jogo.
- `src/save/`: progresso no navegador do visitante.
- `admin/` e `tools/painel-servidor.ts`: painel local, fora do site publicado.
- `tools/arte/`: geração da arte e dos mapas no formato Tiled (`.tmj`).

Controles: WASD ou setas para andar, E para interagir, M para o mapa, J para o diário, Esc para o menu. No celular, joystick e botão na tela.

Fontes: Pixelify Sans, Jersey 15 e Nunito Sans, sob licença SIL Open Font.
