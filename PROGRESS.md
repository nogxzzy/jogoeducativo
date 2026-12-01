# Progresso verificável

A branch local é remaster/reconstrucao-grafica, baseada em 08d00a2.
A reconstrução inclui fachadas, telhados, praça, árvores, materiais, luz, câmera, sprites do elenco, 130 habitantes e HUD compacto.
As malhas do motor foram exportadas para GLB com UV e 13 texturas. O jogo continua com WebGL 2 e fallback Canvas.

A documentação mestre foi extraída e suas nove imagens foram examinadas localmente.
A matriz foi ampliada para 409 linhas e distingue implementação de validação.
As validações históricas foram reabertas para evitar transportar aceite automático à nova edição.

Foram identificados e corrigidos o estouro de pilha na floresta, a adaptação incompleta da entrada à câmera diagonal e o comando ausente de expansão dos atalhos.
A versão foi executada com capturas reais das regiões existentes. Testes específicos e regressões estão em TEST_REPORT.md.

GitHub foi consultado para metadados e origem, e o histórico e diff foram inspecionados localmente.
Context7 foi consultado para documentação MDN/WebGL. Superpowers orientou inspeção, revisão e divisão de tarefas.
fal foi consultado para seleção de modelos sem orçamento pago e Higgsfield para estimativa de custo.
A geração paga permanece bloqueada pela instrução do usuário. Os novos recursos desta revisão foram produzidos localmente.
O protótipo Figma e as operações Adobe pertencem à etapa anterior, registrados em docs/ultimate-studio-2/plugins.tsv.
Canva e Drive tiveram transferência de material rejeitada pela revisão automática na etapa anterior. Não foi refeita.
Replit não tinha instância correspondente verificada e Vercel retornou 403 na consulta anterior.
PostHog, Gmail, Calendar e Contacts não foram usados nesta revisão. O diagnóstico permanece local.
Documents e Spreadsheets têm relatórios Markdown e matriz XLSX locais.

Pendências prioritárias incluem equivalência artística, maior densidade arquitetônica com acesso comprovado, harmonização dos protagonistas com os novos atlas,
polimento específico de todos os mapas e medição em hardware físico. A reconstrução completa permanece em andamento.
