# Recuperação do núcleo gráfico · edição 9

Base preservada: c86250e (edição 8), branch lab/render-core-edicao9. O protocolo recebido está integralmente em PROTOCOLO-9.md. Não há aceite de 120 FPS.

O diagnóstico nativo desta sessão continuou identificando SwiftShader, sem adaptador WebGPU. A cena mínima usa o mesmo RemasterScene, câmera, contexto e pipeline, com uma única geometria; herda recursos já carregados, portanto não é um ensaio de memória vazia. Mediu aproximadamente 46 FPS. O jogo completo, com simulação congelada para isolar renderização, ficou perto de 1,9 FPS nessa vista.

Retirar sólidos apenas no laboratório levou a 6,5 FPS; retirar terreno levou a 2,3 FPS. Substituir o fragment shader por cor simples levou a 8,5 FPS, com perda artística inaceitável; esse modo não será integrado. A remoção individual de amostragens de sombras, textura de material, conversão sRGB ou normais derivadas não trouxe melhoria robusta. Ordenar por proximidade aumentou chamadas sem ganho. Os controles completos inicial/final e as amostras brutas estão em evidencias/isolamento-*.json.

Próxima hipótese: o programa monolítico compila caminhos de água, clareira, reflexão e diferentes qualidades para todas as passagens. Investigar especialização de programas preservando a matemática e os dados. Somente integrar após A/B e comparação de pixels. O perfil amostral V8 será separado do benchmark por causa de seu overhead.
