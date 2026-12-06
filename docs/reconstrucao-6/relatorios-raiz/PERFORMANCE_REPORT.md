# Desempenho medido

Foram executadas 12 amostras, com três medições de 60 segundos por preset e oito segundos de aquecimento por amostra. O percurso reproduzível visita o centro, o cais, o bosque e as residências. A build medida tem SHA256 2bb01734a435dd7867eb42970703983e8df93d15be67af5d2ccd988045fb2b45.

A janela usa 1280 × 720 CSS pixels, DPR 1. O renderizador observado é ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver). A plataforma registra AMD EPYC 9V74 80-Core Processor, 2 threads disponíveis e 9.73 GiB de RAM. O navegador é Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/151.0.7922.34 Safari/537.36.

| Preset | FPS médio entre repetições | 1% low médio | P95 médio em ms | Framebuffer |
|---|---:|---:|---:|---|
| low | 3.66 | 1.59 | 518.5 | [504, 284] |
| medium | 2.02 | 0.87 | 871.8 | [705, 397] |
| high | 1.66 | 0.67 | 1158.9 | [754, 424] |
| ultra | 1.43 | 0.63 | 1379.7 | [820, 461] |

A taxa de quadros local ficou abaixo da meta de 60 FPS. A meta de 60–90 FPS em GPU física permanece BLOQUEADA para validação, pois o hardware de referência do jogador é desconhecido e o ambiente disponível usa rasterização por software.

O arquivo evidencias/benchmark.json contém as 12 medições, 1% lows, percentis, transições, chamadas de desenho, triângulos, amostras de heap e identificação do renderizador. A extensão de timer foi consultada quando disponível. O tempo de submissão inclui bloqueios do driver. O heap JavaScript exclui memória de imagens e VRAM. A VRAM física permanece sem medição.

Os limites internos de resolução e as configurações de cada preset estão registrados por amostra. O perfil Baixo conserva o limite selecionado de 30 FPS. Alto utiliza limite de 60 FPS e Ultra usa execução sem limite. O diagnóstico por software constitui um limite desta medição.

A otimização de batches e culling foi comparada com o envio original em seis cenas na mesma build. O teste exige zero pixels diferentes e registra a redução de chamadas em evidencias/render.log. Esse resultado comprova equivalência de imagem no ensaio executado.
