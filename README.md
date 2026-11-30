# Chronos · Crônicas do Vale

RPG educacional em pixel art 2D. Esta edição contém a prévia **Visual Fidelity 14.0** sobre a base Project Infinity 13.0.

## Jogar

[Baixe o ZIP para Windows](https://github.com/nogxzzy/jogoeducativo/raw/refs/heads/main/dist/Chronos-Visual-Fidelity.zip), extraia os arquivos e abra **Chronos Visual Fidelity.html**.

Abra [dist/chronos.html](dist/chronos.html) no Chrome ou Edge. O jogo funciona offline. Use **WASD** para andar, **E** para interagir, **M** para abrir o mapa e **Esc** para pausar.

Use **Marcar Pedra da Cheia** no guia inicial para seguir a rota até a primeira investigação dos Ecos de Chronos. Lá, examine as memórias do **Passado** e do **Presente** e compare as evidências antes de registrar a interpretação.

O mapa inclui rotas, pontos de descanso e uma travessia de barca. O códice reúne cartas, fotografias e o acervo. Para transferir o progresso entre o site e o arquivo local, use **Exportar partida** e **Importar partida**.

[História original](HISTORIA) · [Código do protótipo original](CODIGO%20HTML%20DO%20GAME)

## Desenvolvimento

Execute `npm run build` com Python 3 e Node.js disponíveis. Para preparar os testes, execute `npm install` e `npx playwright install chromium`. `npm test` roda as suítes e `npm run test:visual` executa a verificação gráfica.

A referência da comparação está em [backup/visual-v13.html](backup/visual-v13.html). Para reproduzir as imagens, execute:

```bash
CHRONOS_FRAME_CLOCK=1 npm run test:visual -- ./capturas ./backup/visual-v13.html
```

As versões usadas pelos benchmarks históricos estão em [backup](backup/). Veja a [galeria de comparações](docs/galeria/antes-e-depois.html), o [relatório técnico](docs/visual-fidelity.md), as [referências visuais](docs/referencias-visuais.tsv) e a [matriz dos 100 sistemas](docs/matriz-infinity.tsv).
