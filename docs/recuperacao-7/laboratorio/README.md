# Laboratório preservado

A branch lab/recuperacao-edicao7 conserva o motor HD-2.5D original. As alternativas implementadas foram comparadas com flags de controle no mesmo motor: envio antecipado de atlas, lotes estáveis em movimento e geometria indexada. tests/early-upload.cjs, moving-batches.cjs e indexed-render.cjs reproduzem os ensaios de equivalência visual e recursos. A indexação mantém a ordem dos triângulos e todos os atributos de vértice.

A ordenação antecipada dos opacos e a alteração willReadFrequently não apresentaram benefício comprovado de FPS e não foram adotadas. Os resultados intermediários ficam em evidencias. O arquivo historico-gerar-indexed.py.txt é a receita histórica aplicada a uma build anterior; não é um comando para modificar a fonte já indexada. indexed-helper.js também é uma cópia histórica, não a fonte ativa.

floresta/ documenta o seletor inicial que não atingiu as coníferas convertidas pelo gerador. floresta-corrigida/ usa a seleção corrigida, antes da redução final de repetição de ramos e restauração da paleta. fir.js é o estudo, enquanto src/recovery-botany.js é a implementação final usada na build.

Os scripts diagnostic de combate preservam a investigação de uma fixture que podia derrotar o alvo com um crítico antes de testar Agnes. A correção ativa está em tests/combat-evolution.cjs e o ensaio de 12 sementes em tests/combat-seeds.cjs. Não se tratava de um defeito do comando de combate.

Alternativa B: sprites de personagens já são pré-renderizados e agrupados em atlas. Pré-renderizar todo o mundo exigiria reimplementar profundidade, recortes de oclusão, estações, reflexos, interiores e animação; não há protótipo funcional novo dessa alternativa. Alternativa C: o mundo atual já usa geometria 3D, agora indexada e com lotes reutilizáveis; não foi criado outro RPG em 3D. Alternativa D: consultar grafica-nativa.json; capacidade de API não equivale a um backend WebGPU implementado. Nenhuma migração para uma engine diferente foi integrada.
