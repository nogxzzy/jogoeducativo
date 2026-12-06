# Recursos integrados · edição 6

O inventário com dimensões, SHA256, origem e integração está em docs/reconstrucao-6/assets.json.

| Recurso | Produção e integração verificadas |
|---|---|
| Biblioteca GLB | 40 malhas: todas as 28 casas e 12 elementos adicionais; UVs, 13 imagens incorporadas e 11 utilizadas. Importação verificada no Blender. O jogo constrói essas malhas localmente. |
| Arquitetura e cenário | Telhas, vigas, cantaria, janelas, portas, chaminés, praça, árvores, samambaias, montanhas, margens e nascente em src/remaster-models.js e módulos ambientais. |
| Materiais | 13 camadas de textura 128 × 128 produzidas localmente em src/remaster-materials.js. |
| Björn e Agnes | 1.664 poses de jogo, oito direções, 13 modos e oito quadros por modo/direção. Células 64 × 64; mestres próprios de inspeção 192 × 192. |
| Elenco e moradores | 30 NPCs narrativos e 130 moradores, com quatro direções e oito quadros por direção. Nomes e identidades anteriores preservados. |
| Inspeção dos habitantes | 640 vistas estáticas de 160 pessoas, células 144 × 156 em cinco páginas carregadas sob demanda. |
| Animais e criaturas | 1.480 quadros de 26 desenhos; células 80 × 80, cinco direções desenhadas e três espelhadas. Animais, inimigos e fauna ambiental integrados às entidades existentes. |
| Emblema IFPI | PNG oficial preservado; recorte do pictograma aplicado às capas e assinatura completa na inspeção. Fonte registrada em art/institucional/FONTE.md. |
| Interface | HUD compacto, rastreamento de missões e inspeção de trajes integrados ao código. |

Os recursos novos foram produzidos localmente com Python/Pillow e geometria do motor. Nenhuma referência proprietária foi incorporada como recurso jogável. Não houve geração paga de assets nesta edição. A aceitação artística integral continua pendente; exportação e integração não comprovam equivalência visual às referências.
