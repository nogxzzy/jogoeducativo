# Portões de qualidade · edição 9

Os estados finais dependem de evidências e não de menções neste arquivo. A meta de 120 FPS permanece sem aprovação física.

| Portão | Evidência exigida | Limite |
|---|---|---|
| A · ambiente | grafica-nativa-final.json, dispositivos.json e hardware nos benchmarks | SwiftShader; sem GPU física exposta; não representa o computador do usuário |
| B · gargalo | isolamento-render.json, isolamento-shaders.json e cpu-antes.cpuprofile | vista e condições indicadas; nem todos os 20 sistemas isolados |
| C · implementação | src/remaster-programs.js, renderer/shaders e testes | cache limitado, fallback, consulta de recorte; sem migração de engine |
| D · ganho | seis passagens em ab-completo, três de 60 s por versão | somente o ganho realmente medido; não extrapolar à GPU do usuário |
| E · imagem | sete comparações do framebuffer e capturas reais | zero divergência nos casos verificados; arte anterior ainda pendente de aceite |
| F · sistemas | hashes artísticos, saves, missões, NPCs, colisões e regressões | validade limitada aos testes executados |
| G · regressões | resultados.json e logs de npm test/reconstrução/studio/mira | falhas reais devem permanecer visíveis e ser corrigidas |
| H · benchmark | 21 passagens finais, 7 perfis × 3 × 60 s, mais percurso integrado com exportação | cenários de simulação ativa e pausada são distintos |
| I · 120 FPS | hardware de referência, média ≥120, lows, P95, memória e qualidade | BLOQUEADO para validação física; REPROVADO nas medições por software |

Não há aprovação global dos protocolos anteriores. Streaming completo, LODs gerais novos, alternativas executáveis de engine e reconstrução ampla de IA/física permanecem pendentes; não foram inseridos sem evidência de benefício.
