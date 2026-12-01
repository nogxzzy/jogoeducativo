# Recursos integrados

| Recurso | Origem | Integração |
|---|---|---|
| 23 modelos e 13 materiais em GLB | Malhas e pigmentos originais do motor | art/remaster-modelos.glb, com UV e texturas PNG |
| Casas, janelas, telhados, portas, chaminés e praça | Autoria procedural local | src/remaster-models.js |
| Árvores e samambaias | Autoria procedural local | src/remaster-models.js |
| 13 camadas de textura 128 × 128 | Pintura algorítmica original | src/remaster-materials.js |
| Atlas do elenco | Ilustração original em quatro direções | art/cast-atlas.png, art/figure.py |
| 130 habitantes com silhuetas distintas | Registro existente preservado | art/genesis-atlas.webp |
| Björn e Agnes protagonistas | Arte existente preservada | src/sprites.js, art/bjorn-remaster.png |
| HUD recolhível | HTML, CSS e controles locais | src/shell.html, src/zzzzzzzzzz-field.css |

A biblioteca GLB exporta as malhas que o motor constrói. A execução usa os buffers locais dessas mesmas funções.
Nenhum recurso de referência proprietário foi incorporado como asset do jogo.
