# Compatibilidade das tecnologias avaliadas

A avaliação abaixo é de arquitetura e custo de integração. Não representa benchmarks de engines que não foram implementadas. O projeto usa WebGL 2 nativo, atlas de sprites e Canvas 2D como alternativa.

| Tecnologia | Decisão fundamentada nesta etapa |
|---|---|
| WebGL 2 | Mantido; API e buffers atuais reaproveitados. Instrumentação assíncrona por passagens, pixel comparisons e regressão disponíveis. |
| Three.js / WebGPURenderer | Não adicionados. InstancedMesh é API de outra biblioteca; a adoção exigiria reconstruir materiais, projeção, recortes e estado. Sem protótipo que comprove benefício sobre o motor existente. |
| WebGPU | Teste de adaptador em contexto seguro registrado separadamente. Sem backend implementado ou alegação de desempenho. |
| Babylon.js | Sem migração. Custo de reimplementar regras de oclusão, colisão e materiais não justificado por medição própria. |
| PixiJS / Phaser | Renderização de sprites poderia ajudar um jogo 2D; substituir o mundo 3D existente exigiria recursos e soluções de profundidade novos. Sem benchmark comparativo implementado. |
| Rapier / Cannon-es | Colisões do jogo já usam formas simplificadas e consultas espaciais. Não foi identificado um custo dominante de física que justificasse substituir o sistema. |
| Recast Navigation | Rotas e navegação existentes preservadas. Reconstruir navmeshes não resolve o custo de rasterização observado. |
| WebAssembly | Código de submissão aquecido ficou muito abaixo do custo total observado; portar lógica sem localizar um hot loop não comprova ganho. |
| Workers | Avaliados para geração/rotas. Não implementados: transferência e sincronização exigem separar dependências do mundo, e não há medição que justifique paralelizar o hot path atual. |
| OffscreenCanvas | Não implementado como novo backend; mover a submissão de thread não comprova redução do custo de rasterização por software. |
| Meshopt / Draco | Malhas são geradas por funções do projeto e indexadas no upload. Compressão do GLB de intercâmbio não afetaria o jogo, que não carrega esse GLB. |
| KTX2 / Basis | Exigiriam pipeline e suporte de transcodificação novos. A marca vetorial e os atlas HD permanecem preservados. Sem alegação de compressão de VRAM não implementada. |
| GPU instancing / batching | Batching já existe e foi verificado na edição 7. Nesta etapa, reutilização dos buffers dinâmicos; não se atribui a isso a implementação de instancing massivo. |
| LOD / culling | LOD de vegetação, culling de malhas e consultas espaciais existentes preservados. Não foram adicionados cinco níveis de LOD para todas as classes. |
| Sombras / água | O mapa de sombras já usa chave de cache com vento/luz/câmera. A nova mudança trata os buffers das sombras de contato; não foi reduzida a frequência de reflexos nem retirada a água detalhada. |
| Resolução dinâmica | A adaptação existente foi preservada. Novo controlador com limites/histerese e sprites em composição independente não implementado, para não introduzir perda visual sem validação. |

A meta depende de hardware e monitor adequados. Consultas WebGL por software, testes headless e limites configuráveis não comprovam 120 FPS físicos. Nenhum pacote de engine foi instalado para apenas constar no inventário.

A integração do ambiente expõe alterações de rede, repositórios e bindings, mas não oferece uma operação de alocação de GPU nesta sessão. O catálogo não foi usado para afirmar uma indisponibilidade universal. Nenhum ambiente pago foi contratado.

A estratégia bufferSubData tem comportamento dependente do driver e pode sincronizar uma escrita com leituras ainda em voo. A validação de desempenho em GPU física permanece necessária; redução de realocações na CPU não prova superioridade universal sobre orphaning via bufferData. O teste A/B de buffers registra o alcance da observação por software.
