# Chronos · Crônicas do Vale

RPG educacional em pixel art 2D. Esta é a edição Project Infinity 13.0.

## Jogar

Abra [dist/chronos.html](dist/chronos.html) no Chrome ou Edge. O arquivo reúne o jogo e seus recursos e funciona offline. Use **WASD** para andar, **E** para interagir, **M** para abrir o mapa e **Esc** para pausar. Veja também a [história original](HISTORIA) e o [código do protótipo original](CODIGO%20HTML%20DO%20GAME).

A Pedra da Cheia, junto ao rio, abre a primeira investigação dos Ecos de Chronos. O mapa inclui rotas, pontos de descanso e uma travessia de barca. O códice reúne cartas, fotografias e o acervo.

## Desenvolvimento

Execute `npm run build` com Python 3 e Node.js disponíveis. Para rodar as suítes, execute `npm install`, `npx playwright install chromium` e `npm test`. Os benchmarks históricos que comparam edições anteriores precisam dos respectivos arquivos de backup.

A [matriz do Project Infinity](docs/matriz-infinity.tsv) registra o estado e as pendências dos 100 sistemas. Use **Exportar partida** e **Importar partida** para transferir o progresso entre o site e o arquivo local.
