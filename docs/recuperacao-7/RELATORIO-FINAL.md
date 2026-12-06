# Chronos · entrega de laboratório da recuperação 7

Esta etapa contém implementação real, executável e isolada. **A remasterização integral não está concluída.** Os portões artísticos e a meta de 60–90 FPS não receberam aprovação.

Build SHA256: `99d64bc1ea9c90bf2c77e2e5390d2b17cab9c0a32b7877bc7ed2e1b4e137a28f`. Base preservada: 554548da088d95392012f5b293c5558f0b64a1a2, branch lab/recuperacao-edicao7. A implantação privada fica em evidencias/implantacao.json. O Site anterior permanece separado. Checkpoint recuperável: consulte git log da branch e a entrega ZIP das fontes.

## Implementação entregue

- Oito casas reconstruídas: novos pavimentos, telhados cruzados, fachadas, vigas, alvenaria, janelas, varandas, chaminés e detalhes de comércio. O total de casas preservado é 28.
- Duas famílias de árvores reconstruídas: copas urbanas com folhas dobradas e coníferas com ramos em verticilos/frondes. Espécie e paleta sazonal preservadas.
- Símbolo IFPI extraído do AI oficial, aplicado aos atlas de Björn/Agnes, sprites de emergência e inspeção. Caminhos originais, proporções e orientação preservados nos ensaios.
- Geometria indexada sem alteração de atributos/triângulos, lotes estáveis reutilizados durante movimento e upload do atlas antes das passagens de desenho.
- Benchmark local exportável: exploração com simulação/IA, ou percurso guiado com simulação pausada. Nenhum envio de telemetria.
- Oclusão de telhados altos corrigida: mais de 99% dos pixels do herói visíveis nos dois casos testados, antes 14–19%. Painel de benchmark de exploração removido da área de controles no teste móvel.

As animações e os atlas de NPCs, moradores, fauna e monstros da edição 6 permanecem funcionais. Não são apresentados como produção artística nova da edição 7. O manifesto de hashes e ASSETS.md distinguem os grupos.

## Resultados verificáveis

16 grupos com código zero, incluindo 19 scripts da regressão geral, oito da reconstrução, studio, mira, novas regressões, capturas, exportação e medição. Consulte TEST_REPORT.md e evidencias/resultados.json para comandos e SHA256. O benchmark executar sem erro não significa que a meta de FPS passou.

O ensaio controlado de câmera em movimento registrou **60→12 draw calls**, com zero pixels divergentes. Nas três cenas do ensaio de indexação, os **buffers de geometria diminuíram aproximadamente 40–50%**, sem reduzir triângulos. Isso não mede VRAM total nem comprova aumento de FPS.

A nuvem registrou **1.20–3.07 FPS** nas doze amostras finais, quatro presets, três percursos de 60 s cada. Foi utilizado **SwiftShader**, sem GPU física, viewport 1280×720 e DPR 1. Frame time médio, 1% lows, P95/P99, draw calls, heap e dados por cena ficam em PERFORMANCE_REPORT.md e benchmark.json. A meta de 60–90 FPS foi reprovada neste ambiente e permanece sem validação no computador do usuário.

As capturas reais abrangem 19 vistas/regiões. comparacao.html mostra A (edição 6), B (nove referências do documento) e C (build final). A/C usam os mesmos enquadramentos. AVALIACAO-VISUAL.md contém 12 avaliações artísticas, explicitamente subjetivas. Mudança local demonstrada; acabamento ambiental completo ainda reprovado.

## Conformidade e pendências

A matriz da edição 7 tem 236 enunciados, incluindo 9 contextos fora do denominador e 227 requisitos aplicáveis. Estados: {"VALIDADO": 23, "PENDENTE": 187, "IMPLEMENTADO": 4, "BLOQUEADO": 2, "EM IMPLEMENTAÇÃO": 11}. Conformidade documentada por validação individual: **10.13%**. O percentual é conservador e não certifica os protocolos anteriores. As matrizes/fontes históricas foram preservadas; a vinculação semântica completa de todos os protocolos continua pendente.

Pendências prioritárias: redesenho integral de personagens/NPCs/monstros/animais; construções restantes; terreno, margens, pontes e montanhas; composição regional; aceite artístico; benchmark em GPU física. As alternativas de engine não implementadas são descritas no laboratório. Não houve migração do projeto principal.

## Ferramentas e arquivos

Operações reais: Git local e auditoria pelo GitHub; documentação Context7; investigação/verificação Superpowers; buscas da biblioteca fal sem assets encontrados; consulta do laboratório Higgsfield sem projetos disponíveis; tentativas de leitura pública Google Drive sem resposta recuperável, seguidas do download público oficial; Python/Pillow/PyMuPDF para produção e vetor; Playwright para testes/capturas; Blender para importação GLB; Sites para hospedagem privada de laboratório. Não houve geração paga. Adobe, Figma, Canva, Replit, Vercel e PostHog não são contabilizados como operações executadas nesta recuperação. Não houve envio de mensagens a outras pessoas.

Arquivos de código/recursos alterados estão em arquivos-modificados.txt; os principais são src/remaster-renderer.js, remaster-shaders.js, recovery-architecture.js, recovery-botany.js, local-benchmark.js, input.js, sprites.js, shell.html, build.py, modules.txt e os atlas institucionais. assets.json registra bytes e SHA256. A biblioteca GLB exporta as mesmas funções do motor para intercâmbio; não é carregada pelo jogo. Importação no Blender: evidencias/glb-blender.json.

Bugs corrigidos e ensaios rejeitados constam de DIAGNOSTICO.md. A falha de combate era uma fixture dependente de crítico, corrigida sem alterar indevidamente o comando do jogo; 12 sementes foram verificadas. As evidências das falhas anteriores foram preservadas. Dez revisões técnicas/artísticas, com seus limites, constam de REVISOES.md.

## Para o tester

Leia GUIA-TESTER.md. Jogue no laboratório privado ou extraia o ZIP e abra o HTML offline. Antes de trocar de endereço, exporte sua partida na versão anterior e importe no laboratório. Para medir seu computador: Configurações → Medir desempenho durante exploração; ao terminar, Baixar última medição JSON. O percurso guiado é uma medição separada que pausa a simulação. A revisão humana ainda é necessária para a arte, o comportamento durante exploração e a meta física de FPS.
