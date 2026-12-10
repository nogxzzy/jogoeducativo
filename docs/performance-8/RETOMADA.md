# Estado para retomada segura

Branch lab/performance-edicao8, base a98e3ee. Checkpoint de código 0ef6cfeaf449c80d875c6f261d68d0fd4056f894. HTML final dist/chronos.html com SHA256 65e0725167712789dc287fc7bcbd9d5c7ef2c2a2e44127383ed7b45841493e1e.

QA final: 20 grupos zero, 21 passagens de benchmark de 60 s. Complementos: cinco comandos zero, mesmo SHA. Nenhuma bateria está em execução. A candidata intermediária ede6 e a pré-passagem rejeitada estão preservadas; não misturar os dados com a final. A captura de UI foi repetida com 50 intervalos; o primeiro painel precoce não serve de medição. tools/relatorio-performance8.py gera relatórios sem alterar runtime; manter os dados brutos.

A candidata final deve constar em evidencias/implantacao.json. O Site privado é appgprj_6b153049c870819185a0f41af77900a6, checkout /workspace/sites/chronos-laboratorio7. Source final e72ba6675cc1a67d1845187c62d001b7510ca847. Não alterar a audiência privada nem o Site original. A confirmação GitHub fica em evidencias/entrega.json quando registrada; não fazer merge automático no main.

Próximos trabalhos fundamentais: medir no hardware do usuário com aceleração; investigar o custo dominante dos sólidos em GPU física e escolher uma otimização após A/B; concluir a remasterização artística exigida nos protocolos anteriores; executar as regressões afetadas. 120 FPS não aprovados. Esta etapa preservou os 11 recursos de arte; não os reconstruiu. Leia TECNOLOGIAS.md, CICLOS.md, GUIA-TESTER.md e a matriz, mantendo pendências visíveis.

Ferramentas realmente utilizadas: Git/GitHub, Superpowers, Context7, Playwright/Chromium, Python/openpyxl/Matplotlib e Sites. Nenhum crédito pago ou produção FAL/Adobe/Higgsfield/Figma/Canva/Replit/Vercel/PostHog nesta etapa. Não há subagentes novos. A suíte longa deve rodar sequencialmente, sem cargas gráficas concorrentes. Repetir apenas os testes pertinentes quando houver mudanças.
