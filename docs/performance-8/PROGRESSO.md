# Progresso verificável · edição 8

Base: a98e3ee, branch lab/performance-edicao8. O protocolo recebido foi preservado integralmente em PROTOCOLO-8.md. A meta é 120 FPS em hardware compatível; nenhuma aprovação física foi atribuída.

Implementado na candidata: buffers reutilizáveis para sombras de contato e sprites; cache da parte estática das sombras de contato; limites de 30/60/90/120/144/165/240 FPS e sem limite; perfis Performance 120, Competitivo e Econômico; orçamento adaptativo calculado a partir do limite escolhido; painel opcional de percentis, lows, geometria, entidades, memória e driver; benchmark integrado com 12 vistas e dados por cena. O cenário, a qualidade Ultra, as texturas institucionais e as entidades foram preservados.

A pré-passagem de profundidade foi experimentada e rejeitada para integração por resultado inconclusivo. A comparação A/B contrabalanceada registrou 1,30 e 1,55 FPS sem a pré-passagem, 1,50 e 1,55 com ela. A ampliação das draw calls não teve benefício consistente. A receita e testes do laboratório permanecem preservados; não estão ativos na build de entrega.

A revisão inicial observou CPU de submissão após aquecimento abaixo do custo total entre apresentações. As consultas assíncronas por passagem identificaram maior tempo observado no desenho de sólidos neste SwiftShader. Isso não mede uma GPU física nem prova que a mesma distribuição de custo exista no computador do usuário.

Validação final concluída para o SHA256 65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e: 20 grupos com código zero e cinco ensaios complementares também com código zero. O benchmark registrou sete perfis × três passagens × 60 s, com 8 s de aquecimento. Faixa real 1,63–4,42 FPS por SwiftShader; alvo de 120 FPS reprovado neste ambiente e não validado em GPU física.

O ensaio nativo sem forçar SwiftShader continuou por software e não obteve adaptador WebGPU. O A/B curto de buffers não demonstrou ganho global consistente; a redução de alocações não é certificação de FPS. O benchmark integrado percorreu 12 vistas em 60 s e verificou o download real do JSON; 135 intervalos, 2,28 FPS, simulação pausada. A captura do painel foi refeita após 50 intervalos. Relatórios e dados brutos ficam em RELATORIO.md, PERFORMANCE_REPORT.md e evidencias/.

As pendências artísticas e abrangentes dos protocolos anteriores permanecem abertas. A candidata não está mesclada no main. A GPU do usuário é necessária para avaliar desempenho físico; backends novos, streaming amplo e cinco LODs gerais não foram implementados sem evidências de benefício.
