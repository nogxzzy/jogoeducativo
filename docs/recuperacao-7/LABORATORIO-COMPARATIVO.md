# Alternativas de renderização investigadas

A branch lab/recuperacao-edicao7 é isolada da versão anterior. O projeto usa WebGL 2 próprio, mundo de malhas 3D e personagens 2D em atlas; não usa Three.js. Não foi feita uma migração definitiva nem criado outro jogo.

| Alternativa | O que existe e foi testado | Qualidade / custo / limite |
|---|---|---|
| A · HD-2.5D atual otimizado | Implementado: indexação, lotes durante movimento e uploads antes das passagens. Três cenas comparadas pixel a pixel; movimento controlado. | Imagem preservada nos ensaios de otimização; buffers geométricos 40–50% menores e 60→12 chamadas. Resultado de FPS separado, sem extrapolação. Mantém funcionalidades e arquitetura. |
| B · Sprites pré-renderizados | Personagens já usam atlas pré-renderizados. Uma pré-renderização integral dos cenários não foi implementada. | Reduzir o mundo a fundos exigiria uma solução nova para profundidade, recortes, estações, interiores, reflexos e vento. Não há protótipo que comprove um ganho superior sem perda artística/funcional. Estado PENDENTE. |
| C · Mundo 3D estilizado eficiente | O mundo atual já é 3D estilizado, agora com buffers indexados e lotes. Não há uma versão nova com personagens 3D nem nova engine. | Comparação de migração completa não demonstrada. Não há benefício comprovado que autorize integrar outra arquitetura. Estado PENDENTE. |
| D · WebGPU | Probe de contexto seguro file:, sem flags de seleção de software: navigator.gpu disponível, requestAdapter null. | Não há adaptador WebGPU utilizável na execução observada. Backend alternativo não implementado. Estado BLOQUEADO nesta nuvem, sem afirmar limitação no computador do usuário. |

Experimentos rejeitados: ordenação de opacos não comprovou ganho e alterou um pixel no teste; willReadFrequently no atlas não resolveu o desempenho. Nenhum dos dois foi adotado. Os ensaios intermediários foram preservados. A redução de draw calls/bytes é evidência de redução de desperdício; não é aprovação de 60–90 FPS.
