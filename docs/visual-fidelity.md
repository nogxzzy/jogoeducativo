# Chronos · Visual Fidelity

## Arquitetura

A edição em desenvolvimento vem da árvore Project Infinity 13.0. A compilação continua usando Canvas 2D, HTML autocontido e os mesmos dados de mapa, salvamento e missões. O Orbe segue removido. O README mostra como extrair a referência executável V13 do commit anterior para `backup/visual-v13.html`.

Os novos materiais são compostos por rampas de cor e formas em pixel art. Os módulos de arte e luz desenham as camadas no renderizador de produção. O projeto usa a perspectiva e a escala existentes. Ele mantém as referências originais de Björn e Agnes e acrescenta quadros com tronco, ombros, mãos, botas, cabelo, capa e equipamento tratados separadamente nas passadas em combate.

Os telhados e fachadas mudam por tipo de uso e estação. Os pinheiros nevados da V13 foram preservados depois que a comparação demonstrou perda de legibilidade da neve no desenho experimental. A ponte central ganhou alvenaria sobre o mesmo tabuleiro transitável. As embarcações, o cais, as margens do rio, o lago e o moinho foram pintados com materiais próprios. A roda do moinho alterna 24 quadros em cache. O recorte dos reflexos usa a geometria de água do jogo. As sombras de contato e a direção solar respondem ao horário. As luzes locais usam texturas radiais reutilizáveis, enquanto vegetação e névoa conferem profundidade.

O efeito de cor da fotografia conserva o mapa e os controles atuais. Ultra Cinematográfico, Alto, Equilibrado, Desempenho e Automático Adaptativo usam os controles existentes. O automático inicia com orçamento de 60 FPS e usa os intervalos de estabilização da V13. Com carga sustentada, a qualidade secundária cai antes dos sprites.

## Correções funcionais

- Antes, o alerta dos inimigos alimentava o mesmo estado que autorizava os disparos de Agnes. Agora os disparos exigem o primeiro acerto de Björn. A arqueira age autonomamente durante o encontro, usa a ordem e as recargas existentes e volta à exploração. Os comandos manuais de apoio seguem disponíveis.
- Em telas estreitas, os controles de toque interceptavam o botão Configurações quando o menu estava aberto. O menu passa a ter prioridade e os controles reaparecem ao fechá-lo.
- O modo foto escondia o contêiner do HUD, mas a barra de atalhos tinha visibilidade própria. A regra inclui a barra e seus controles.

## Pontos de revisão

| # | Revisão | Evidência | Limitação |
|---|---|---|---|
| 1 | Arquitetura | Renderizador 2D testado, cache de atlas e HTML único | API de GPU direta fora desta etapa |
| 2 | Referências | 108 materiais da Steam inspecionados em cinco folhas de contato, além de imagens públicas e documentação | A análise de movimento concentrou-se nas animações de Chronos |
| 3 | Identidade | Janela, pedra, cobre, madeira, verde e turquesa comparados no cais | Critério artístico subjetivo |
| 4 | Sprites e texturas | Variações de copas, movimento dos atlas, pinheiros antigos mantidos | Elenco inteiro sem novo atlas |
| 5 | Iluminação | Planos e bordas capturados em horas e climas distintos | Iluminação indireta aproximada |
| 6 | Sombras | Azimute e extensão variam entre manhã, meio-dia e tarde | Sombras físicas por lâmpada ausentes |
| 7 | Materiais | Alvenaria, telhas, madeira, areia, água, neve, vidro e tecido têm tratamento visual próprio | Normal maps, rugosidade e metal reativo pendentes |
| 8 | Reflexos | Recorte da água, árvores, personagens, barcos, brilho lunar e silhuetas de telhados | Silhueta de construção aproximada |
| 9 | Água | 1.199 amostras e três pontes verificadas. Margens e correnteza comparadas | Fonte e cachoeiras conservam animação anterior |
| 10 | Vegetação | Copas em camadas e tufos cedem à proximidade | Fauna e física foliar avançadas pendentes |
| 11 | Clima | Chuva, neblina, neve e noite capturadas com efeitos do jogo | Fases lunares e arco-íris sem implementação nova |
| 12 | Corpo | Oito variações de passo da arqueira no ensaio de pixels | Passadas novas aplicadas ao combate |
| 13 | Batalha | Quadros de golpe, espera, arco e passo, e regressão de evento único | Cadências completas de todas as criaturas por revisar |
| 14 | Agnes | Nenhuma flecha por alerta. Primeiro acerto, continuidade, modo manual, recargas e retorno testados | Ensaios em navegador |
| 15 | Arquitetura e mapa | Ponte e cais refeitos sobre as mesmas coordenadas, com fachadas em variações | Entornos e interiores restantes sem reconstrução integral |
| 16 | Câmera e UI | HUD, modal, foco e menu de toque verificados | Profundidade de campo e transições especiais pendentes |
| 17 | CPU, GPU e memória | Tempo de envio Canvas 2D por cena e heap JS | GPU e memória total sem perfil separado |
| 18 | 60 FPS | Cadência real medida no Chromium de teste | Verificação em Windows, Safari e celulares físicos pendente |
| 19 | Regressões | Suíte ampliada, teste de saves e colisões | Cobertura dos 100 sistemas mantém a matriz da V13 |
| 20 | Comparação final | Onze cenas, interface, quadros e sequências de movimento | A direção completa precisa de refinamento em áreas que ainda se parecem com a V13 |

Os itens registram o que foi verificado e onde falta trabalho. A edição ainda não atende à exigência de vinte ciclos completos de correção e reteste, nem cobre integralmente todos os critérios AAA. A versão privada permanece na V13.

## Reproduzir

```bash
npm run build
npm test
CHRONOS_FRAME_CLOCK=1 npm run test:visual -- ./capturas ./backup/visual-v13.html
```

Os testes usam Chromium e Playwright. As capturas são produzidas pelo Canvas do jogo, com câmera, horário, clima e posições comparáveis. A animação de batalha registra uma sequência de passos da simulação. O benchmark por cena mede o tempo de chamadas de desenho na CPU e a amostra de cadência usa o loop real. Os materiais de outros jogos são referências de estudo. A arte implementada é produzida em Chronos e não usa sprites nem texturas de terceiros.

## Arquivos

- Arte e gráficos novos em `src/fidelity-art.js`, `src/fidelity-light.js` e `src/zzzzzzzz-fidelity.css`.
- Integração em `src/render.js`, `src/atmosphere.js`, `src/harbor-art.js`, `src/omega-terrain.js`, `src/omega-district.js`, `src/vibrant-scene.js` e `src/battle-art.js`.
- Ações e duplas em `src/combat-actions.js`, `src/combat-party.js`, `src/combat-poses.js`, `src/combat-projectiles.js` e `src/combat.js`.
- Configuração, HTML e build em `src/settings.js`, `src/shell.html`, `modules.txt` e `package.json`.
- Regressão e comparações em `tests/combat-evolution.cjs` e `tests/visual-fidelity.cjs`.
- Fontes visuais em `docs/referencias-visuais.tsv`. A matriz de requisitos anterior segue em `docs/matriz-infinity.tsv`.

## Medições comparativas

Chromium 156 em Linux, 1.280 × 800, modo dupla e o mesmo recorte do cais. Medianas de três rodadas de 132 intervalos no loop real. A versão de referência marcou 60,00 FPS e a visual 59,55 FPS. O p95 passou de 16,70 para 16,80 ms e o p99 ficou em 16,80 ms nas duas versões. O heap JS medido passou de aproximadamente 12,58 para 12,92 MiB. A amostra é curta e os números se referem a esse ambiente.

Em uma rodada separada comparando chamadas de desenho, o p95 das cenas da edição visual variou de 2,4 a 7,2 ms no navegador. No cais foi 4,6 ms, ante 1,9 ms na V13. A mudança aumenta o custo de composição. O recorte em cache e a remoção das ondulações duplicadas reduziram o custo depois da primeira tentativa. A carga de desenhar e a cadência do monitor são métricas distintas. A sessão curta de aproximadamente 60 FPS não é validação de todos os aparelhos.

As 19 suítes do comando `npm test` terminaram com código de saída zero na edição visual. A regressão acelerada de 7.200 segundos manteve estado finito, limite de caches e zero erros de execução. A reprodução direta comparou a sobreposição de toque e o ataque por alerta nas duas versões. A causa foi confirmada em ambas as correções.
