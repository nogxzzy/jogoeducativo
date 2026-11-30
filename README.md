# Chronos · Crônicas do Vale

RPG educacional em pixel art 2D. Esta branch contém a prévia **Visual Fidelity 14.0** sobre a base Project Infinity 13.0.

## Jogar

Abra [dist/chronos.html](dist/chronos.html) no Chrome ou Edge. O jogo funciona offline. Use **WASD** para andar, **E** para interagir, **M** para abrir o mapa e **Esc** para pausar.

A Pedra da Cheia, junto ao rio, abre a primeira investigação dos Ecos de Chronos. O mapa inclui rotas, pontos de descanso e uma travessia de barca. O códice reúne cartas, fotografias e o acervo. Para transferir o progresso entre o site e o arquivo local, use **Exportar partida** e **Importar partida**.

[História original](HISTORIA) · [Código do protótipo original](CODIGO%20HTML%20DO%20GAME)

## Desenvolvimento

Execute `npm run build` com Python 3 e Node.js disponíveis. Para preparar os testes, execute `npm install` e `npx playwright install chromium`. `npm test` roda as suítes e `npm run test:visual` executa a verificação gráfica.

A referência de comparação da V13 está no commit imediatamente anterior a este. Para reproduzir as imagens a partir do commit da Visual Fidelity, execute:

```bash
mkdir -p backup
git show HEAD^:dist/chronos.html > backup/visual-v13.html
CHRONOS_FRAME_CLOCK=1 npm run test:visual -- ./capturas ./backup/visual-v13.html
```

Os benchmarks históricos de outras edições precisam dos respectivos arquivos de backup. Veja o [relatório técnico](docs/visual-fidelity.md), as [referências visuais](docs/referencias-visuais.tsv) e a [matriz dos 100 sistemas](docs/matriz-infinity.tsv).
