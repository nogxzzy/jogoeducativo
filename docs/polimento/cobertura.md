# Cobertura da revisão

A conformidade estrita documentada é **15 / 1372 = 1,09%**. O numerador inclui apenas critérios validados por uma verificação identificada. Os 1372 critérios aplicáveis têm a marca **SIM** na coluna **Conta no denominador**. Estão incluídos os aceites artísticos e as metas de desempenho que ainda dependem de medição ou do tester.

| Estado nos critérios contados | Quantidade |
|---|---:|
| PENDENTE | 1338 |
| EM IMPLEMENTAÇÃO | 0 |
| IMPLEMENTADO | 14 |
| EM TESTE | 0 |
| VALIDADO | 15 |
| REPROVADO | 0 |
| BLOQUEADO | 5 |

A matriz tem 1898 registros de origem. Foram preservados os 409 IDs do checkpoint e associados 38 registros equivalentes a um critério canônico. Índices históricos, enunciados-pai desdobrados, exemplos, registros equivalentes, critérios confirmados como inaplicáveis e condições com aplicabilidade a avaliar ficam fora do denominador. Um conceito repetido em obrigações diferentes pode exigir verificações distintas. A medida descreve a cobertura documental aferida desta versão. Um item pendente pode ter implementação no jogo e ainda carecer da prova individual pedida.

| Fonte | Registros, incluindo índices e referências |
|---|---:|
| Ultimate Studio Edition 2.0 | 499 |
| Extreme Graphics Remaster | 791 |
| Índice do documento em 4dafc17 | 222 |
| Absolute Execution Protocol | 279 |
| Extreme Graphics Reconstruction | 107 |

## Origem e limitações

O gerador lê os parágrafos, tabelas e relações de imagens em `word/document.xml` do DOCX. O localizador usa o índice do elemento no corpo XML, contado a partir de 1. O TXT tem 35 seções e cada item conserva número de linha, seção e instrução de contexto. Escopo, palavras condicionais, alternativas e exemplos permanecem visíveis.

Dos 409 IDs anteriores, M identifica o índice histórico do documento, P identifica o *Absolute Execution Protocol* de 16 seções e R identifica o *Extreme Graphics Reconstruction* de 22 seções. Os originais textuais desses dois protocolos de conversa não acompanham o checkout. As cláusulas P e R vêm dos inventários recuperados. A completude literal das 22 seções do segundo protocolo permanece indeterminada. Os hashes dos anexos e dos dois inventários estão em [totais.json](totais.json).

A coluna **Estado em 4dafc17** preserva contexto histórico. Para os arquivos novos, o gerador verifica conteúdo, identificadores, hashes e, no caso das capturas, a correspondência com o HTML construído. As inspeções do catálogo GLB e do pacote ZIP comprovam atributos do arquivo. Execução, qualidade visual ou segurança de uma rota precisam de testes próprios. A [rubrica do DOCX](rubrica-docx.md) mantém as 27 avaliações por vista na escala 0–4. A última nota depende do tester.

## Reprodução

Use Python 3 e openpyxl. A partir da raiz do repositório, execute o comando com os arquivos originais:

```sh
python3 tools/matriz-polimento.py caminho/RPG_2_5D_Prompt_Definitivo_Extreme_Studio_v2.docx "caminho/Texto colado.txt"
```

O script gera [TSV](requisitos.tsv), [planilha filtrável](requisitos.xlsx), [totais em JSON](totais.json), [registro das verificações](verificacoes-matriz.json) e este relatório. O argumento opcional `--out` direciona a saída para um diretório de conferência. Os testes de jogo têm registros próprios em [evidências](evidencias/).
