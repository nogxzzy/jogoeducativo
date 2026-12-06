# Recuperação 7 · diagnóstico

O ponto de partida é o commit local 554548d, sem descarte dos documentos ou sistemas anteriores. A branch lab/recuperacao-edicao7 mantém os experimentos separados da versão anterior.

A edição 6 realmente integrou atlas de Björn e Agnes, personagens narrativos, moradores, fauna, inspeção, missões e colisões contínuas. Os arquivos e o histórico permitem conferir essas alterações. A praça, as casas e a floresta das três vistas gerais, contudo, já tinham sua composição na revisão anterior. A comparação A/C quase idêntica não comprovava a reconstrução ambiental profunda. A matriz de requisitos não substituiu essa produção.

O motor é WebGL 2 próprio com personagens 2D e alternativa Canvas. Não utiliza Three.js. A adoção de InstancedMesh exigiria outra biblioteca; o motor já possui atlas de sprites, lotes de malhas, culling e setores espaciais. A auditoria encontra uma cadeia principal animate/requestAnimationFrame. A animação dos minijogos tem escopo próprio, com o mundo pausado pelo menu. Não foi encontrada uma segunda cadeia principal desenhando o jogo inteiro.

O teste disponível força WebGL sobre SwiftShader, com quatro amostras de MSAA, sem GPU física. Um novo percurso da build anterior registrou 1,60 FPS no Alto, P95 de 1266,3 ms e tempo de GPU P95 de 693,3 ms. Isso reproduz a lentidão da medição anterior nessa modalidade. Não estabelece o desempenho numa placa de vídeo física. O modo Automático também pode selecionar Canvas por compatibilidade; seu resultado não deve ser apresentado como desempenho do cenário WebGL.

O ensaio por supressão isolada registrou aproximadamente 0,87 FPS completo, 1,25 sem sprites e 7,75 sem desenho das malhas. As amostras curtas e a variação do ambiente impedem tratar esses números como previsão de ganho. Apontam a rasterização do mundo como custo dominante observado. As consultas de GPU podem se tornar indisponíveis quando o driver sinaliza disjoint; esses valores permanecem nulos.

O perfil síncrono de submissão após aquecimento registra custos de JavaScript muito menores que os intervalos entre quadros. Ele não equivale à duração total do quadro. Sua chamada finish não fornece aqui uma medição confiável do custo observado entre apresentações; a medição por intervalos e consultas do driver permanece separada.

Foi identificado desperdício de organização dos lotes: a formação dependia de igualdade exata da câmera, mesmo que o conjunto de malhas fosse estável. A correção permite aquecer e reutilizar esses conjuntos durante movimento, mantendo limites de memória. O ensaio controlado registrou 60 para 12 chamadas e zero pixels diferentes. Os lotes não são recriados continuamente após o aquecimento.

O atlas de sprites era enviado após o desenho do mundo. A separação da preparação e do desenho move o envio antes das passagens e conservou os pixels nas três cenas verificadas. A mudança de ordem de opacos versus terreno não demonstrou ganho de FPS e permanece desligada. Uma tentativa com willReadFrequently no atlas tampouco comprovou ganho e não foi adotada.

A análise da biblioteca encontrou 218826 referências de vértices para 77895 pares distintos de posição e cor, por material. O experimento de indexação preserva os atributos em bits, a ordem dos triângulos e a quantidade de polígonos. Sua integração depende do ensaio visual e de memória registrado separadamente.

A simulação, a IA e a colisão permanecem cobertas por testes próprios. Não foram removidos personagens, casas ou elementos essenciais para fabricar um resultado de desempenho. A biblioteca de materiais é criada na inicialização; os shaders não são recompilados a cada quadro. A geometria estática usa caches limitados; sprites e sombras de contato continuam com buffers dinâmicos. Essas atualizações são reais e ainda podem ser otimizadas, mas não devem ser chamadas de vazamento sem evidência.

A regressão de combate apresentou uma falha dependente do sorteio de dano. A semente 3 reproduziu um crítico com ATQ 36 que zerou os 58 HP de Triz antes do comando de Agnes. A linha de visão estava livre. O comportamento do jogo era adequado ao alvo derrotado; a fixture pressupunha que ele sobreviveria. Os ataques das etapas que exigem um alvo vivo passaram a controlar o sorteio de crítico, e um caso separado verifica a recusa de flecha contra um alvo derrotado. As falhas intermediárias e as repetições por semente estão preservadas.

O benchmark anterior também foi repetido com as consultas de GPU desligadas: 1,33 FPS no Alto na amostra curta. Isso não resolveu a lentidão por software e não sustenta atribuir todo o problema ao instrumento de medição.

A indexação foi integrada após equivalência de imagem nas três cenas ensaiadas. Os buffers de geometria efetivamente alocados diminuíram cerca de 40–50%, sem reduzir a quantidade de triângulos ou reutilizar atributos diferentes. A memória total da GPU não é inferida desses bytes. A opção usa índices de 16 ou 32 bits conforme necessário, e libera o buffer de índices nas expulsões de cache.

Os novos pavimentos revelaram uma causa raiz de oclusão: o shader só abria a visibilidade do herói quando a distância ao longo da câmera era menor que oito unidades. Telhados altos projetados sobre o jogador excediam esse alcance. A condição foi removida, preservando o teste de profundidade e a elipse projetada. Dois ensaios atrás das casas do ancião e do mercado passaram de 14–19% para mais de 99% dos pixels do herói visíveis, com o mesmo driver. O ensaio não pretende provar visibilidade universal em toda posição.

O painel inicial do benchmark durante exploração cobria aproximadamente 239 px numa tela 320×640. A versão corrigida usa avisos breves e mantém status, cancelamento e exportação em Configurações, sem painel sobre os controles. O teste verifica que a caixa sobreposta está ausente e que o cancelamento pelo menu funciona. O percurso guiado continua com painel porque pausa a simulação; o modo exploração mede a simulação real.
