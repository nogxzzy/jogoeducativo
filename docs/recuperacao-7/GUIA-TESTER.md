# Jogar e testar a recuperação 7

Esta é uma candidata de laboratório do mesmo Chronos, ainda sem aceite integral de arte ou de 60–90 FPS. O Site privado anterior permanece disponível. Laboratório privado: https://chronos-laboratorio-recuperacao-7.cloudlesscucumber64.chatgpt.site. O hash e a confirmação da implantação ficam em evidencias/implantacao.json.

1. Abra o endereço do laboratório usando a mesma conta ChatGPT proprietária, ou extraia Chronos-Edicao7-Jogavel.zip e abra o HTML no Chrome/Edge. A build é autocontida e funciona offline.
2. Para continuar uma partida antiga em outro endereço: abra a versão anterior, use Configurações → Exportar partida, guarde esse arquivo e depois use Importar partida no laboratório. Cada endereço tem armazenamento próprio; o primeiro acesso vazio não apaga o save do outro endereço. Mantenha o arquivo exportado como cópia.
3. Escolha Björn, Agnes ou a dupla. Use WASD para mover, E para interagir, M para mapa e Esc para menu. Confira os atalhos exibidos no jogo para os demais sistemas preservados.
4. Visite a Casa do Ancião, o Mercado da Lira, a padaria e o setor dos ateliês; compare fachadas, pavimentos, telhados e portas. Ande atrás de casas altas e verifique se o protagonista continua visível. Teste a praça, as ruas residenciais e a trilha da floresta.
5. Abra a inspeção de trajes e confira o símbolo do IFPI em aproximação. Ele usa o vetor institucional; na gameplay, a nitidez ainda depende do tamanho do sprite e da resolução selecionada.
6. Teste inventário, equipamento, talentos, missões, conversa com NPCs, companheiros, combate, transições de mapas e salvamento. Exporte novamente e reimporte para conferir sua partida. Não é necessário apagar dados para testar.
7. Em Configurações, selecione o renderizador WebGL e o preset desejado, mantendo a mesma resolução entre comparações. Ative a aceleração gráfica do navegador se seu computador a oferecer. Para investigar 90 FPS, use monitor compatível e limite de quadros adequado; o Baixo mantém o limite original de 30 FPS.
8. Escolha Medir desempenho durante exploração e jogue durante cerca de um minuto. O jogo segue com simulação e IA. O status fica nas Configurações, sem um painel permanente cobrindo controles. Ao terminar, use Baixar última medição JSON. O arquivo fica local até você optar por compartilhá-lo.
9. Separadamente, escolha Medir percurso de câmera. Esse modo pausa a simulação e percorre quatro vistas para facilitar comparações; não mede o custo de IA durante exploração. Repita cada preset pelo menos duas vezes após o carregamento inicial.
10. Ao relatar um problema, informe região/posição, personagem, traje, ação, resolução, preset, navegador e se a partida foi importada. Anexe o JSON de benchmark e uma captura real quando forem pertinentes. Não inclua arquivos pessoais sem relação com o jogo.

Os testes na nuvem usam SwiftShader e não validam sua GPU. Não há garantia de 60–90 FPS nesta candidata. A reconstrução de todos os personagens, animais, monstros e regiões permanece pendente; ASSETS.md distingue arte nova da arte preservada.

Para executar a partir das fontes: instale Python 3 e Node.js compatíveis, execute npm ci, npm run build e abra dist/chronos.html. Para QA automatizado, instale o Chromium do Playwright e execute npm run test:release e npm run test:recovery. tools/qa-recuperacao7.py registra resultados sequencialmente e exige o navegador disponível. A extração/reprodução do vetor oficial usa PyMuPDF; a produção de atlas usa Pillow. A biblioteca GLB pode ser importada no Blender.
