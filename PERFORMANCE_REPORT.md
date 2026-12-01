# Desempenho medido

Perfil exploratório da build final. A meta de 60–90 FPS permanece BLOQUEADA para aceitação em hardware de referência.

CPU AMD EPYC 9V74, duas threads disponíveis ao executor, 9,73 GiB de RAM do ambiente. Chromium headless 151, Linux, ANGLE/Vulkan SwiftShader, sem GPU física exposta.
Janela 1280 × 720, DPR 1. Cada preset teve um percurso de 30 segundos após aquecimento. O JSON registra o framebuffer efetivo por amostra e a identificação do renderizador.
A suíte de regressão também estava em execução durante parte do perfil. Os dados representam esse ambiente de teste compartilhado.

| Preset | FPS médio | 1% low | P95 ms | P99 ms | CPU P95 ms | GPU software P95 ms | Draw calls médios | Triângulos médios | Frames |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| low | 3.87 | 1.54 | 528.00 | 632.00 | 40.30 | 321.43 | 79.79 | 47415.44 | 116 |
| medium | 1.83 | 0.52 | 1573.90 | 1913.20 | 85.70 | 532.09 | 118.60 | 101052.33 | 55 |
| high | 1.80 | 0.56 | 1034.30 | 1783.00 | 20.40 | 609.00 | 123.69 | 112842.67 | 54 |
| ultra | 1.80 | 0.40 | 1440.30 | 2526.20 | 27.30 | 640.31 | 122.11 | 123037.74 | 54 |

O resultado ficou abaixo da meta no executor. O timer WebGL mede a implementação por software. A pequena amostra e a carga compartilhada limitam comparações quantitativas.
Os arquivos benchmark-antes.json, benchmark-depois.json e benchmark-final.json preservam amostras, memória, transições, percentis e erros. A duração e a concorrência diferem entre os perfis.
Não se atribui ganho percentual entre versões a esses dados. A taxa de 90 FPS depende também da frequência do monitor.

As otimizações implementadas incluem descarte de sprites inteiramente fora do viewport antes da rasterização, setores de árvores, cache de malhas e materiais, mipmaps e limites de resolução.
Instancing adicional, melhor agrupamento de detalhes arquitetônicos e perfil em GPU física permanecem pendentes.
