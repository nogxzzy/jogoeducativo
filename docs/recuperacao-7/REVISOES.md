# Dez revisões técnicas e artísticas

Revisões de escopo distinto realizadas nesta recuperação. Não são dez aprovações automáticas, nem dez revisores humanos. Os comandos, hashes e resultados finais estão em evidencias/resultados.json; um resultado pendente/reprovado continua assim mesmo com testes funcionais aprovados.

| Revisão | Trabalho e evidência verificável | Resultado e alcance |
|---|---|---|
| 01 · Arquitetura | Leitura de AGENTS, módulos, histórico e renderer; DIAGNOSTICO.md; git diff --check; cadeias animate; caches e exclusão de índices. | Alterações isoladas na branch de laboratório. Sem migração ou segundo loop principal. Validade limitada à auditoria e testes executados. |
| 02 · Assets | Oito novas malhas, novas famílias de árvores, vetor IFPI com proveniência, exportação GLB e importação Blender. ASSETS.md e assets.json. | Integração verificável. Qualidade de todos os assets ainda PENDENTE; arte antiga de NPCs/fauna continua. |
| 03 · Cenários | Inspeção real das vistas praça/residencial/floresta e comparação A/C; teste de portas, varreduras e rio. | Mudança estrutural local. Reconstrução integral REPROVADA como entrega final. |
| 04 · Câmera | Projeção comum preservada; oclusão atrás de duas casas altas testada pixel a pixel; visibilidade >99% após correção. | Correção VALIDADA nos dois casos. Outros enquadramentos seguem disponíveis nas capturas, sem alegar cobertura universal. |
| 05 · Iluminação | Comparação de imagens, perfil sem sombras, materiais e shader de recorte; nenhuma pilha extra de pós-processamento. | Pipeline preservado. Iluminação comercial integral PENDENTE, sem atribuir qualidade nova a ajustes não feitos. |
| 06 · Personagens | Poses multidirecionais, trajes e marca institucional verificados; símbolo oficial e compensação de espelho. | Testes funcionais aprovados. Redesenho integral de todos os personagens PENDENTE. |
| 07 · Interface | Benchmark de exploração em 320×640 inicialmente cobria controles; painel removido, cancelamento/exportação via Configurações. | Correção VALIDADA no ensaio móvel; menus existentes preservados. Não é um redesenho completo de UI no Figma. |
| 08 · Desempenho | Perfil CPU/GPU software, ablações, lotes 60→12, indexação 40–50% menos buffers, dois percursos por preset. | Meta REPROVADA na nuvem; validação com GPU física BLOQUEADA. Nenhuma aprovação de 60–90 FPS. |
| 09 · Funcionalidades | npm test, reconstrução, studio, mira e regressões de floresta/menus na build final. | Resultado por comando em evidencias/resultados.json. A aprovação abrange as asserções executadas. |
| 10 · Fidelidade | Prancha A/B/C, nove referências incorporadas e 12 critérios em AVALIACAO-VISUAL.md. | Padrão completo das referências ainda REPROVADO. Candidata destinada a testes e continuidade, sem encerramento da remasterização. |

Falhas relevantes receberam correção e novo ensaio: oclusão, interface móvel e fixture de combate. A tentativa de ordenação de opacos sem benefício e o seletor inicial de pinheiros sem efeito foram rejeitados, com registros históricos preservados.
