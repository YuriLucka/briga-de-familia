# Briga de Família

Jogo de luta em pixel art para celular deitado. Um jogador contra a máquina, com nove lutadores da família: Kaue, Kaue Otaku (de cosplay de monge guerreiro de anime), Véio, Yuri, Sirlei, Mona, Mona Plantão (o Mona como técnico de enfermagem), Ricari e Fran.

## Como jogar

Abra a página no navegador do celular, deite o aparelho e toque na tela. O jogo entra em tela cheia.

- Analógico (metade esquerda da tela, aparece onde o dedo encosta): andar para frente e para trás. Puxar para baixo serve para o especial de baixo.
- Soco, Chute e Defesa (segure para defender).
- Especial: sozinho, com frente ou com baixo, são três golpes diferentes por lutador.
- Final: acende quando a barra azul enche. É um supergolpe com animação própria.

O mouse não funciona no jogo: é só toque no celular ou teclado (com `?pc` no endereço). Teclado: setas andam, Z soco, X chute, C defesa, V especial, B final, Esc pausa. Nos menus: setas escolhem, D troca a dificuldade, Enter confirma, G abre os golpes, Esc volta.

Antes da luta: escolha o seu lutador (P1), depois o da máquina (CPU) e depois o mapa, numa tela de fliperama com o rosto de cada um. Toque duas vezes no rosto para escolher; o quadro "?" sorteia.

Melhor de 3 rounds de 99 segundos, com 3 dificuldades. No menu, toque de novo no lutador escolhido (ou em GOLPES) para ver a lista de golpes com animação, descrição e comando.

No iPhone o Safari não deixa sites entrarem em tela cheia. Use "Adicionar à Tela de Início" e abra pelo ícone.

## Arquivos

- `arte.js`: o motor de pixel art. Desenha lutadores, golpes, cenários, golpes finais e a capa.
- `som.js`: sons e música feitos na hora com Web Audio, sem arquivos de áudio. Cada mapa tem sua música, além de menu, vitória e derrota. Liga e desliga na pausa ou com a tecla M.
- `jogo.js`: o jogo (telas, luta, máquina, controles, tela cheia e orientação).
- `index.html`, `estilo.css`, `manifest.webmanifest`: a página.

Não tem etapa de build: os arquivos são servidos como estão. Para testar no computador, sirva a pasta e abra com `?pc` no fim do endereço. Teclas: setas, Z soco, X chute, C defesa, V especial, B final.
