# Portões de recuperação

A candidata é isolada para testes. Aprovação funcional não concede aceite artístico ou de FPS, nem autoriza migração do projeto principal.

| Portão | Estado | Evidência e limite |
|---|---|---|
| A · Diagnóstico | VALIDADO nos ensaios descritos | DIAGNOSTICO.md, perfil, ablações e identificação SwiftShader/ausência de GPU física. |
| B · Gargalos | EM IMPLEMENTAÇÃO | Lotes móveis 60→12; buffers geométricos aproximadamente 40–50% menores, zero pixels divergentes nos ensaios. A meta de FPS continua sem solução comprovada. |
| C · Personagens | EM IMPLEMENTAÇÃO | Vetor oficial aplicado aos atlas, fallback e inspeção. Identidades/poses preservadas. Redesenho integral de todos os personagens não concluído. |
| D · NPCs, monstros e animais | PENDENTE | Arte e animações da edição 6 preservadas; sem nova reconstrução integral deste grupo nesta etapa. |
| E · Ambiente | EM IMPLEMENTAÇÃO | Oito casas e duas famílias de árvores reconstruídas. Terreno, rios, montanhas e demais regiões ainda requerem produção e revisão. |
| F · Integração | VALIDADO para os recursos descritos | Código ativo no HTML por hash, capturas reais, marca e GLB verificados. Não abrange recursos ainda não produzidos. |
| G · Colisão e navegação | VALIDADO nos cenários automatizados | Movimento, paredes/varreduras, fauna, portas, pontes e rio nos testes de reconstrução. Sem afirmação de cobertura absoluta. |
| H · Comparação visual | REPROVADO como aceite integral | comparacao.html e AVALIACAO-VISUAL.md; mudança estrutural local, acabamento global abaixo das referências. |
| I · Desempenho | REPROVADO no ambiente medido | SwiftShader abaixo de 60 FPS. Validação em GPU física BLOQUEADA pela indisponibilidade do hardware; benchmark local pronto. |
| J · Regressões | VALIDADO nas asserções executadas | resultados.json da build final: comandos, SHA256 e códigos. Não prova ausência absoluta de bugs. |

Os estados de F/G/J só se aplicam à build final identificada em resultados.json quando todos os respectivos grupos terminam com código zero. As versões intermediárias permanecem preservadas. Esta candidata não substitui automaticamente a versão anterior.
