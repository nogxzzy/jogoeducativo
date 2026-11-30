# Chronos · Crônicas do Vale

RPG educacional 2.5D em um vale medieval. O Remaster combina cenários tridimensionais com personagens em pixel art e mantém as investigações dos Ecos de Chronos.

## Jogar

[Baixe o pacote offline](dist/Chronos-Remaster-25D.zip), extraia os arquivos e abra **Chronos Remaster 2.5D.html** no Chrome ou Edge. Você também pode baixar [dist/chronos.html](dist/chronos.html) diretamente e abri-lo no navegador. Em **Esc › Gráficos**, escolha **Cenário › Remaster 2.5D** para testar WebGL 2. **Automático** usa a pixel art clássica quando o navegador recorre a renderização por software. Escolha o preset em **Qualidade**.

Use **WASD** para andar, **E** para interagir, **M** para abrir o mapa e **Esc** para pausar. Escolha **Marcar Pedra da Cheia** no guia inicial e compare as memórias do **Passado** e do **Presente** para começar a investigação. **Exportar partida** e **Importar partida** levam o progresso entre navegadores ou versões do arquivo.

- [Ultimate Studio Edition 2.0 · relatório, comparações e instruções de teste](docs/ultimate-studio-2/README.md)
- [Comparação visual do primeiro remaster](docs/remaster-25d/comparacao.html)
- [Relatório técnico e roteiro de teste](docs/remaster-25d/README.md)
- [História original](HISTORIA) · [Protótipo original](CODIGO%20HTML%20DO%20GAME)

## Desenvolvimento

Execute `npm run build` com Python 3 e Node.js. Dependências de testes são instaladas com `npm install` e `npx playwright install chromium`. `npm test` executa as 19 suítes da versão clássica. `npm run test:remaster` verifica o caminho WebGL 2 e pode capturar a comparação com uma edição anterior.

Use `npm run test:studio` para verificar fundações, entradas, migração das partidas, proporção e tela cheia. `npm run test:studio-aim` mede a precisão da mira em pisos, píeres e margens. `npm run bench:studio` registra quadros, transições, chamadas gráficas e memória. Use `STUDIO_GPU=native` para tentar o WebGL do seu computador.

```bash
git show 4a7b44e:dist/chronos.html > /tmp/chronos-base.html
npm run test:remaster -- ./capturas /tmp/chronos-base.html
node tools/export-remaster-models.cjs
```

A referência de Visual Fidelity pode ser comparada com `CHRONOS_FRAME_CLOCK=1 npm run test:visual -- ./capturas ./backup/visual-v13.html`. [Galeria da edição anterior](docs/galeria/antes-e-depois.html) · [Matriz dos sistemas](docs/matriz-infinity.tsv)
