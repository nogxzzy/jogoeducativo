# Escopo, ferramentas e limites

Foram usados Git e a integração GitHub para histórico e auditoria; Context7 para documentação WebGL; Superpowers para investigação e verificação; Python/Pillow para texturas de personagens; PyMuPDF para extrair o vetor oficial; Playwright para execução, ensaios e capturas; e as ferramentas do ambiente Cloud para diagnóstico.

As buscas de recursos do Chronos e de modelos 3D com o termo medieval na biblioteca fal não encontraram assets salvos. Não foi executada geração paga. A consulta ao laboratório 3D do Higgsfield retornou uma lista vazia de projetos e não apresentou workspace elegível selecionado. Não foi executada geração. Não foram atribuídos recursos novos a fal, Higgsfield, Adobe, Figma ou Canva. A edição usa produção local para as novas malhas, folhas e aplicação institucional. Integrações sem operação pertinente não são contabilizadas como produção artística.

Duas tentativas de leitura da pasta pública pela integração Google Drive não produziram uma resposta recuperável nesta sessão; isso não comprova uma falha definitiva do serviço. O acesso público pelo endereço indicado pelo site oficial permitiu obter o AI institucional. O arquivo original, a origem e as derivações ficam em art/institucional. Nenhum arquivo pessoal sem relação com o projeto foi consultado.

O hardware de referência do jogador continua desconhecido. Os ensaios WebGL anteriores forçavam SwiftShader. Na verificação posterior em contexto seguro file:, sem forçar SwiftShader, o navegador também retornou WebGL por SwiftShader. navigator.gpu existe, mas requestAdapter retornou null. Isso comprova a falta de um adaptador utilizável nessa execução; não a ausência universal de WebGPU. Evidência: evidencias/grafica-nativa.json.

O laboratório permanece na branch lab/recuperacao-edicao7. O motor atual já representa o mundo com malhas tridimensionais e personagens pré-renderizados. A alternativa de indexação conserva esse pipeline e a imagem nos testes executados. Uma migração integral para personagens 3D ou outra engine não foi realizada. A pré-renderização de todo o cenário ainda requer solução própria para profundidade, oclusão, estações, interiores e animação ambiental; não foi apresentada como alternativa pronta.

A paisagem recebeu novas construções e copas urbanas. A reconstrução integral da floresta, de todas as regiões e dos grupos de personagens não está aprovada. O teste funcional de um atlas não constitui aprovação artística. A meta de 60–90 FPS segue sem comprovação física e as medições por software devem ser lidas dentro de seu escopo.

Não há aprovação final automática nem substituição da versão principal por uma candidata com portões pendentes.

O Blender foi usado em modo headless para importar e conferir a biblioteca GLB: quantidade de malhas, imagens incorporadas usadas, UVs e coordenadas finitas. Não foi usado como uma engine de execução do jogo. Sites registra e hospeda uma candidata privada separada, preservando a audiência da versão anterior. Replit, Vercel e PostHog não receberam código nem instrumentação nesta recuperação; não são contabilizados como testes executados.
