# Comparação visual de Chronos

A corresponde à captura arquivada de 08d00a2 em docs/ultimate-studio-2/capturas/depois.
B corresponde às nove imagens fornecidas no documento do usuário, incluídas exclusivamente para avaliação visual em docs/reconstrucao/referencias.
C corresponde a screenshots reais em docs/reconstrucao/capturas, gerados por tests/reconstrucao-capturas.cjs.
A galeria offline docs/reconstrucao/comparacao.html permite examinar A, B e C para cada uma das nove referências.

Praça e residencial mantêm centro e horário da captura anterior, a 1280 × 800. A câmera foi alterada para 36 graus de elevação e 16 graus de azimute.
O enquadramento C portanto reflete a mudança de projeção. O relatório capturas.json registra posição, horário, clima, hash do HTML e framebuffer.
O framebuffer de software usa 820 × 513 e é apresentado na janela 1280 × 800. Esta limitação é explicitada para evitar confundir tamanho da captura com resolução interna.
Os recortes sem HUD usam a mesma imagem efetivamente renderizada, com a interface ocultada.

As notas abaixo são avaliações artísticas subjetivas, em escala de 0 a 10. Avaliam as capturas da praça, residencial e floresta. O conjunto B funciona como padrão de direção artística.

| Critério | A | C | Evidência e diferença ainda observável |
|---|---:|---:|---|
| Arquitetura | 3 | 6 | Fachadas receberam cantaria, vigas, ferragens e volumes de janela. B tem arquitetura mais elaborada e orgânica. |
| Modelos | 3 | 6 | Telhas em relevo e empenas substituem volumes lisos. Árvores ainda revelam sua construção geométrica. |
| Texturas | 3 | 5 | Pedra, cerâmica e madeira têm desenho próprio. B possui maior detalhe e variedade em escala próxima. |
| Materiais | 3 | 5 | Treze camadas compartilham acabamento e rugosidade. Resposta especular e superfícies continuam simplificadas. |
| Iluminação | 4 | 6 | Luz solar e preenchimento mais contrastantes, variação espacial na clareira. B tem direção e contraste mais precisos. |
| Sombras | 4 | 5 | Sombra projetada e contato existentes, definição ainda limitada pela resolução e técnica empregadas. |
| Profundidade | 3 | 6 | A diagonal revela fachadas e sobreposição. Fundo e relevo ainda pouco articulados em várias regiões. |
| Perspectiva | 4 | 7 | Base ortonormal com azimute, sem roll. Fachadas mais visíveis. A composição de B continua superior. |
| Vegetação | 3 | 5 | Copas irregulares e ramificações novas. Folhagem ainda abaixo da densidade e variedade natural de B. |
| Densidade | 4 | 5 | Vegetação e detalhes de fachada aumentaram. Quantidade de casas desta revisão permanece 20. |
| Personagens | 3 | 5 | Elenco e habitantes ilustrados novamente. Protagonistas preservam a arte anterior e há mistura de acabamento. |
| Animações | 4 | 5 | Novas poses articuladas nos atlas do elenco. Oito quadros e quatro direções ainda limitam fluidez. |
| Interface | 4 | 7 | HUD compacto com painéis e comandos recolhíveis. Aceitação em dispositivos reais permanece com o tester. |
| Atmosfera | 4 | 6 | Água, clareira, névoa e vegetação criam planos. Feixes e pós-processamento continuam simplificados. |
| Acabamento | 3 | 5 | Evolução de arquitetura e terreno comprovável. Ainda precisa de harmonização artística e polimento por região. |

A etapa demonstra evolução estrutural, com novas malhas, materiais, atlas, câmera e interface.
A máxima equivalência às referências permanece EM TESTE. A aceitação final do usuário continua pendente.
