# Mundo Prisma v0.9.49 — Editor de controles

- Abra **Pausa → Ajustar controles de toque**. Arraste o movimento ou as ações e use os controles de tamanho e opacidade para o grupo selecionado. O contorno dourado identifica o grupo ativo.
- Cada orientação tem ajustes próprios. Gire o celular para editar o outro layout. O tamanho aplicado pode ser limitado para manter espaço para o outro grupo e para a barra rápida.
- **Salvar** guarda os dois layouts neste navegador. **Padrão** zera os ajustes da orientação atual e **Cancelar** descarta o que mudou desde a abertura do editor. A inversão dos lados e o tipo de direcional seguem em **Opções**.

# Mundo Prisma v0.9.48 — Controles de toque

- Uma folha de ícones de 40 × 40 px por item atende à mochila, receitas, barra rápida e itens segurados. A mão ganhou punho de couro, manga e dedos separados. Vida, fome e ar têm barras próprias, e ferramentas mostram o desgaste.
- Na mochila, toque numa pilha e escolha **Dividir** para transferir metade para um espaço vazio.
- Deslize entre as oito direções para andar ou mudar de rumo. Toque duas vezes para frente para correr. No dragão, o mesmo gesto ativa o turbo.
- Toque no centro a pé para agachar e evitar sair de uma borda sem apoio. Toque de novo para levantar. Pular permite sair da borda.
- Arraste na tela para mirar, toque para usar ou colocar e segure para minerar. Arraste o botão **Quebrar** para mudar a mira mantendo a mineração. Passe o dedo pelos itens para trocar de bloco.
- O pulo aceita um toque até 140 ms antes de aterrissar e até 80 ms depois de sair da borda. Andar, mirar e pular aceitam dedos independentes.
- Em **Opções → Controles no celular**, desmarque o direcional de oito sentidos para voltar ao joystick analógico. O tamanho, a sensibilidade e a inversão dos lados continuam ajustáveis.

# Mundo Prisma v0.9.47 — Sopro em dupla

- Com as duas partidas atualizadas e sincronizadas, monte e use **C** ou **Sopro**. O convidado pode atacar inimigos a até 16 blocos. Cada disparo causa 5 pontos de dano e recarrega em 3 segundos. Os bônus de voo do convidado continuam ativos.
- O anfitrião calcula o primeiro inimigo atingido e verifica paredes, posição da montaria e recarga. Ambos veem o mesmo trajeto com as animações ativadas. A opção de reduzir movimentos desliga as partículas.
- Mantenha os dragões na área carregada pelo anfitrião. O sopro do convidado depende da conexão e fica oculto quando o anfitrião usa uma versão anterior.

# Mundo Prisma v0.9.46 — Voo em dupla

- No multiplayer, os dois jogadores veem a montaria do parceiro, com curvas, mergulho e turbo. As animações usam as mensagens de posição existentes.
- O convidado começa com Lúmen e salva os níveis e a energia no navegador, por mundo. Quando Faísca já é adulta ao entrar, o convidado pode escolher entre os dois dragões no Ninho após desmontar. A criação continua com o anfitrião.
- O convidado ganha recarga de energia de 24% por segundo em voo normal aos 400 m. Aos 800 m o turbo chega a 21 blocos/s com Lúmen ou 19 com Faísca.
- Use o mesmo navegador e perfil para retomar o treino. Limpar os dados do site apaga o progresso local do convidado.

# Mundo Prisma v0.9.45 — Voo dos dragões

- Avance com **W** ou com o direcional. Para mergulhar, mantenha **Shift** ou **Descer** enquanto avança. A descida desacelera perto do chão.
- Para ativar o turbo, avance segurando **Ctrl** ou toque em **Turbo** no celular enquanto avança. A carga cheia dura 4 segundos. Depois de esgotar a energia, recupere 40% para reativar. Mergulhar sem turbo acelera a recarga.
- Cada dragão evolui pela distância horizontal percorrida no ar. Acompanhe o progresso no **Ninho**.
- Aos **150 m** o turbo dura 6 segundos. Aos **400 m** o intervalo do sopro cai de 3 para 2,2 segundos. Aos **800 m**, Lúmen acelera de 16 para 21 blocos/s no turbo e Faísca pode soprar a cada 1,6 segundo.
- As asas se dobram no mergulho, as patas se recolhem e o cavaleiro acompanha a inclinação da montaria. O Draco Rubro também ganhou uma animação de ataque.

# Mundo Prisma v0.9.44 — Oclusão no WebGL

- A opção **Ocultar regiões e criaturas encobertas** vem ligada. O jogo compara os limites de cada lote de terreno e de cada criatura com superfícies sólidas que estão entre eles e a câmera. Se houver dúvida, mantém o desenho. Folhas animadas, vidro e água não servem de barreira.
- Faixas de altura permitem cortar o começo e o fim da malha opaca na mesma chamada de desenho. Isso ajuda a omitir cavernas e vegetação junto com o terreno. Árvores não têm testes individuais. Partes encobertas entre duas faixas visíveis continuam no lote. A divisão experimental em subchunks permanece opcional.
- A câmera parada reaproveita a lista do terreno até a próxima mudança de geometria ou projeção. Criaturas continuam sendo testadas a cada quadro. A qualidade baixa considera até seis superfícies de cada vez, e as demais até doze.
- F3 e o diagnóstico no menu de pausa mostram lotes, faixas, criaturas e triângulos de terreno omitidos após o teste inicial do campo de visão. Não há leitura de pixels durante o jogo. O modo CPU mantém o traçado de raios anterior.
- Para verificar, rode os testes de oclusão e de navegador. O teste WebGL compara os pixels com a opção ligada e desligada, incluindo uma parede com abertura, materiais transparentes, uma criatura, mudanças na câmera e escavação.

# Mundo Prisma v0.9.43 — Ilhas flutuantes

- Toque na bússola ou pressione H e escolha o Ninho de Âmbar, da Névoa ou de Cristal. Voe até a altura indicada. Pouse, desmonte e toque no baú para recolher frutas, cristais e lâmpadas.
- Na Sobrevivência fora do Pacífico, o Draco Rubro patrulha o ninho. Use Sopro ou C em até 16 blocos. Quando ele brilhar, desloque-se pelo menos dois blocos ou procure cobertura. Cada vitória fica salva. No Criativo e no Pacífico, as ilhas podem ser visitadas sem combate.
- O jogo escolhe posições livres de edições na faixa de altura das ilhas. Se todas as posições de uma ilha estiverem ocupadas, ela fica de fora. As posições escolhidas e o conteúdo dos baús persistem entre sessões.
- O jogo mantém no máximo um Draco Rubro ativo. Ele usa o mesmo lote de desenho e a mesma paleta das outras criaturas. Em partidas compartilhadas, o anfitrião aciona o combate aéreo.

# Mundo Prisma v0.9.42 — Ninho de dragões

- Abra o Ninho pelo botão de toque, pelo menu de pausa ou pela tecla L. Choque o ovo e jogue 30 segundos antes de cada uma das três refeições de Faísca. A primeira domestica o filhote. A última libera a nova montaria. Desmonte para alternar entre Faísca e Lúmen.
- Cada refeição usa uma fruta silvestre na Sobrevivência. Quebre blocos de folhas para coletar mais. O Criativo dispensa frutas. O estágio e o tempo restante ficam salvos no mundo.
- Use Sopro ou C enquanto estiver montado. O ataque atinge o primeiro inimigo na mira em até 16 blocos, causa 5 pontos de dano e recarrega em 3 segundos. Não destrói blocos e preserva animais pacíficos.
- Em partidas compartilhadas, apenas o anfitrião controla o ninho e o sopro. A aparência do dragão é local e o filhote acompanha o jogador em terceira pessoa no WebGL.

# Mundo Prisma v0.9.41 — Lúmen, dragão do crepúsculo

- Em espaço aberto, toque em Montar ou pressione X. Lúmen está disponível desde o início no Criativo e na Sobrevivência. A câmera acompanha o voo e volta à preferência anterior ao desmontar.
- No celular, use o joystick para se mover e deslize sobre o cenário para virar. Segure Subir ou Descer para mudar de altitude. Solte para pairar. Correr acelera o voo. Pouse e toque em Desmontar.
- No teclado, use WASD, Espaço para subir, Shift para descer, Ctrl para acelerar, V para alternar a câmera e X para desmontar no chão.
- O joystick agora dosa a velocidade. O modelo usa a paleta e o desenho em lote dos personagens. O modo CPU exibe uma versão simplificada. A montaria é local, sem representação do dragão do outro jogador no multijogador.

# Mundo Prisma v0.9.40 — Bosques e campos

- No WebGL médio e alto, a grama e as plantas alternam entre verdes frios e tons dourados. O musgo e as copas ganham variações de cor que atravessam as bordas das regiões.
- De perto, as folhas aparecem em pequenos grupos e os troncos ganham manchas de líquen. O desenho usa os canais da textura compartilhada de 64 × 64, sem imagens, amostras de textura ou etapas de desenho adicionais.
- A qualidade baixa e o modo CPU preservam a aparência anterior. Os mundos salvos e a geração do terreno continuam iguais.

# Mundo Prisma v0.9.39 — Prévia de construção

- No WebGL, o contorno dourado marca o bloco selecionado. Verde indica onde construir e vermelho com diagonais sinaliza um espaço bloqueado. A prévia acompanha os degraus, a altura da porta e as duas partes da cama.
- Nas qualidades média e alta, a projeção translúcida reutiliza os materiais do cenário. Na baixa, aparece só o contorno. A geometria fica na GPU enquanto a seleção e a prévia permanecem iguais.

# Mundo Prisma v0.9.38 — Rios e margens

- As ondulações usam o mesmo padrão dos veios de madeira. Os reflexos acompanham a luz do céu, do sol e da lua. A areia escurece na beira do rio e a espuma acompanha as margens, inclusive entre regiões.
- Ao mergulhar, a luz atravessa a superfície e desenha faixas suaves no leito. O fundo perde os tons quentes conforme aumenta a profundidade. O modo CPU também distingue águas rasas e profundas.
- O renderizador WebGL agora usa programas separados para o terreno opaco e para a etapa de transparência. Os dois reaproveitam a paleta e a textura de 64 × 64. Não há novas imagens nem uma etapa extra de desenho.
- O gerador calcula os limites dos objetos opacos e dos transparentes ao montar cada malha. O jogo pode pular a água ou o vidro que ficou fora da câmera, mesmo quando outra parte da região aparece na tela. Os dados salvos e as colisões continuam iguais.

## Comparação local com a v0.9.37

Nas 49 regiões da semente `prisma-ci-smoke`, os buffers de terreno e índices continuaram com 2.563.840 bytes e as duas texturas com 22.868 bytes. Os valores não incluem o programa de GPU adicional, os limites das malhas na CPU ou a memória interna do driver.

| Soma das três vistas | Chamadas antes | Chamadas agora | Triângulos antes | Triângulos agora |
| --- | ---: | ---: | ---: | ---: |
| Terreno | 104 | 91 | 115.509 | 107.597 |
| Rio, pôr do sol e mergulho | 115 | 104 | 150.013 | 138.435 |

### Redução no tempo de desenho

| Qualidade | Resolução interna | Terreno | Rio e mergulho |
| --- | --- | ---: | ---: |
| Baixa | 336 × 189 | 30,3% | 18,3% |
| Média | 422 × 238 | 19,0% | 22,6% |
| Alta | 480 × 270 | 20,9% | 16,7% |

Teste por software em Chromium 131 com SwiftShader. Cada versão desenhou 30 quadros por qualidade e cenário após o aquecimento. Em cada uma das dez rodadas, o teste alternou a ordem das versões e comparou o tempo total de três vistas fixas, incluindo a leitura síncrona de um pixel. Os percentuais usam a mediana das razões entre tempos das rodadas pareadas. A carga da máquina variou. Os resultados em computadores e celulares físicos podem ser diferentes.

Com Playwright e Chromium instalados, rode `ROUNDS=10 node tests/materials-benchmark.cjs ../anterior .` com a v0.9.37 em `../anterior`. Para a segunda série, rode `WATER=1 ROUNDS=10 node tests/materials-benchmark.cjs ../anterior .`. O teste de navegador também compara os pixels antes e depois de omitir as superfícies fora de vista e verifica a opção de reduzir movimento.

---

# Mundo Prisma v0.9.37 — Paisagens e malhas compactas

- Duas camadas de montanhas no horizonte, nuvens com tons de amanhecer e entardecer e sombras de contato nos cantos do terreno. As sombras são calculadas na montagem da região, inclusive nas bordas com as vizinhas.
- A grama se abre em direções diferentes. Samambaias, arbustos e flores ganharam novas silhuetas e cores com a mesma quantidade de triângulos. A vegetação reaproveita os canais da textura de 64 × 64 e a paleta da versão anterior.
- Cada face usa quatro vértices de 16 bytes e uma lista de índices compartilhada por todo o terreno. As posições mantêm a precisão original. Lotes acima de 16.384 faces usam o formato anterior para evitar estouro dos índices de 16 bits no WebGL 1.
- O WebGL prioriza superfícies opacas próximas e descarta o verso de blocos rígidos do terreno. O céu aproveita o teste de profundidade. A água e o vidro são desenhados em seguida, do fundo para a frente.
- O modo CPU pede ao gerador só os blocos da região em uso, sem gerar malhas. O formato dos mundos salvos, os IDs e a geração dos blocos permanecem iguais.

## Medições locais

Nas 49 regiões do teste, os dados de terreno enviados ao WebGL caíram de **5.713.344 para 2.563.840 bytes** (−55,1%). O novo total inclui 2.539.264 bytes de vértices e 24.576 bytes de índices. As duas texturas continuaram com 22.868 bytes. Esses números medem os dados dos buffers e das texturas, sem a memória interna do driver.

| Qualidade | Resolução interna | Mediana v0.9.36 | Mediana v0.9.37 |
| --- | --- | ---: | ---: |
| Baixa | 336 × 189 | 143,7 ms | 89,7 ms |
| Média | 422 × 238 | 181,1 ms | 118,1 ms |
| Alta | 480 × 270 | 215,1 ms | 138,4 ms |

O teste usou Chromium 158 com SwiftShader, a semente `prisma-ci-smoke` e três câmeras fixas. Cada versão desenhou 18 quadros por qualidade após o aquecimento, alternando a ordem. As resoluções, os triângulos enviados e as chamadas de desenho coincidiram por vista. Os tempos incluem a leitura síncrona de um pixel e dependem da máquina usada para renderização por software. O desempenho em dispositivos físicos pode variar.

Para repetir a comparação com Playwright e Chromium, rode `node tests/materials-benchmark.cjs ../anterior .` com a v0.9.36 em `../anterior`. Os testes `tests/compact-terrain.test.cjs` e `tests/browser-smoke.cjs` conferem os dados de cada canto, as edições nas bordas, a água, os lotes grandes e a visibilidade dos seis lados de um bloco.

---

# Mundo Prisma v0.9.36 — Materiais compartilhados

- Grama com bordas irregulares, folhas e musgo em dois tons, veios de madeira, pedra e terra com relevo sugerido pela cor. A água ganhou reflexos nas cristas e a névoa acompanha a distância de visão.
- Uma textura procedural de 64 × 64 guarda quatro padrões em seus canais. O terreno, o modo sem WebGL e os blocos equipados usam os mesmos dados. Os blocos na mão usam uma única superfície auxiliar de 16 × 16, atualizada na troca do item.
- Uma paleta de 256 entradas substitui a busca sequencial por cor. O WebGL envia a paleta e a textura uma vez por renderizador. A troca de mundo e de qualidade preserva ambas. Os níveis menores da textura reduzem a cintilação à distância.
- A fonte compartilhada ocupa 16 KiB de dados na CPU. A paleta e a textura com todos os níveis de detalhe somam 22.868 bytes de dados no WebGL, sem contar a memória interna do driver. O relatório de pausa mostra esses valores. Nenhuma imagem externa foi adicionada.
- Ajustes de posição do item equipado e das dicas no celular. Os IDs, o gerador, os salvamentos e as malhas do mundo permanecem iguais aos da v0.9.35.

## Comparação local

O teste usou Chromium 158 com SwiftShader, 49 regiões, a semente `prisma-ci-smoke` e três posições fixas. Cada versão desenhou 18 quadros por qualidade após o aquecimento, alternando a ordem de execução. A medição inclui a leitura síncrona de um pixel para aguardar a conclusão do desenho.

| Qualidade | Resolução interna | Mediana v0.9.35 | Mediana v0.9.36 |
| --- | --- | ---: | ---: |
| Baixa | 336 × 189 | 417,9 ms | 126,5 ms |
| Média | 422 × 238 | 554,1 ms | 179,9 ms |
| Alta | 480 × 270 | 737,1 ms | 225,8 ms |

As duas versões usaram 5.713.344 bytes de malhas e as mesmas quantidades de chamadas de desenho e triângulos por vista. Os tempos são específicos deste teste por software. O desempenho em placas de vídeo e celulares físicos ainda precisa ser medido.

Com Playwright e Chromium instalados, rode `node tests/materials-benchmark.cjs ../anterior .` na raiz do projeto, usando uma cópia da v0.9.35 em `../anterior`. Para testar somente a versão atual, rode `node tests/materials-benchmark.cjs`. Os testes de regressão dos materiais ficam em `tests/materials.test.cjs` e `tests/browser-smoke.cjs`.

---

# Mundo Prisma v0.9.35 — Evolução gráfica

- Materiais naturais, água por profundidade, espuma nas margens, vegetação variada, iluminação colorida, cavernas, clima e acabamentos de construção.
- Reutilização obrigatória da paleta, dos materiais procedurais e das malhas compartilhadas. Nenhum novo arquivo de textura, modelo externo ou atlas nesta versão.
- Chuva em lote único, com até 32/72/120 gotas conforme a qualidade e cache de cobertura por revisão de chunk. Opção Clima dinâmico permite desativar os efeitos; movimento reduzido desativa precipitação animada e clarões.
- Comparação com v0.9.34: 30 chunks, 1.228.800 voxels idênticos; 110.052 → 115.638 vértices (+5,08% no conjunto; máximo +12,75% por chunk). Esta amostra não é benchmark de FPS.
- Testes de regressão e WebGL Chromium/SwiftShader incluem água, luz colorida, chuva e interiores. Novos efeitos visuais prioritariamente WebGL.
- Preservados os IDs, saves, receitas, colisões e geradores. Clima sem sincronização P2P dedicada; benchmark em GTX 1050 e comparação visual em hardware real pendentes.

---

# Mundo Prisma v0.9.34 — Performance & Engine Evolution

- Cache de terreno e iluminação, até dois workers e fila de uploads com orçamento limitado.
- Culling de chunks e criaturas, reaproveitamento de buffers GPU e redução de cálculos repetidos de iluminação.
- Subchunks e reconstrução parcial, LOD de criaturas e de animações distantes e resolução dinâmica no PC: opções experimentais, desativadas por padrão.
- IDs de blocos, formato de saves e geradores mantidos. Diagnóstico F3 e relatório de memória GPU ampliados.
- Suíte de regressão Node e teste de inicialização WebGL no Chromium pelo GitHub Actions.
- LOD geométrico de terreno e benchmark em hardware real permanecem pendentes. Não há promessa de FPS específico.

---

# Mundo Prisma v0.9.23 — Oficina artesanal e acabamento dos blocos

- Escadas de madeira e pedra com degraus, bordas e juntas; IDs e orientações mantidos.
- Bancada, mesa, cadeira, estante, armário, baú, barril, cerca, forno, sofá, lanterna e alçapões com estruturas voxel mais reconhecíveis.
- Paleta e materiais existentes; sem novos arquivos de textura, GLB ou draw calls por objeto.
- Compatibilidade com receitas e salvamentos existentes. Testes de geometria e colisão, além das suítes de regressão.
- FPS e comportamento visual em WebGL real ainda precisam ser confirmados em aparelho.

---

# Mundo Prisma — documentação de desenvolvimento

📘 **[GDD original v1.0](docs/GDD_MUNDO_PRISMA_VOXEL_SHADERS_v1.0.md)** (22 seções, 19/11/2026) · **[Auditoria GDD × jogo v0.9.21](docs/STATUS_GDD_VS_JOGO_v0.9.21.md)**

**Novidade v0.9.21:** painel F3 com FPS médio, 1% low e p95, relatório de desempenho copiável em Pausa e teste de geração determinística por seed. A prioridade para a v1.0 continua sendo preservar mundos e validar o desempenho em dispositivos reais. O P2P permanece experimental.

---

# Mundo Prisma v0.9.20 — recuperação e desempenho — Recuperação P2P e inventários duráveis — Proteção de progresso e cooperação

**Estabilização:** a gravação do mundo agora faz novas tentativas com espera crescente (5 a 120 segundos) caso a gravação local falhe. Mudanças feitas durante uma gravação continuam pendentes e são salvas novamente. Partidas solo criam um checkpoint a cada 45 segundos; o anfitrião de P2P, a cada 30 segundos. Há um botão “Salvar progresso agora” no menu de pausa, com o status da gravação. As transferências de baú são serializadas por mundo, evitando conflitos entre operações simultâneas; o convidado recebe uma resposta explícita se o baú estiver ocupado. O inventário e os mundos existentes permanecem compatíveis.

**Limites:** reconexão definitiva ainda requer uma nova troca de códigos de sinalização; testes de sessões longas em dois aparelhos reais continuam necessários.

**Fabricação por estação:** As receitas agora são separadas conforme o aparelho: **mochila = fabricação à mão (estação 0)**, **bancada = estação 12**, **forno (aceso ou apagado) = estação 14**. Cada painel lista somente as receitas da estação que foi aberta. Filtros por categoria mostram apenas as receitas daquela estação.

O menu Construção livre continua mostrando peças para consulta e para equipar o que já foi produzido, mas só fabrica diretamente os itens feitos à mão; receitas de bancada e forno precisam ser abertas nesses aparelhos. A fabricação é validada novamente no motor do jogo, de modo que não basta acionar um botão de outra estação ou estar perto do aparelho.

Abrir a mochila por E ou pelo celular sempre volta ao modo de fabricação à mão, evitando mostrar receitas da última estação usada. A atualização não muda IDs de itens, fórmulas, inventário nem salvamento de mundos.

---

# Mundo Prisma v0.9.17 — Prévia de estabilização da versão 1.0

Esta versão prioriza consistência de baús e perfis do convidado no P2P, recuperação manual de sessões, chat sobreposto, convite por link e gravação segura das operações de baú.

**Importante:** um código P2P de 6 dígitos sem servidor não é possível neste modo: o WebRTC precisa trocar as informações de sinalização. Compartilhe o link em um toque e devolva a resposta. Um código curto de sala exigiria um sinalizador confiável e uma opção TURN para redes restritivas.

**Chat:** clique em Conversa ou pressione T na partida, digite e envie sem pausar o jogo. Mensagens recebidas e enviadas aparecem por dez segundos no canto inferior esquerdo.

**Reconexão:** se a conexão cair de vez, o anfitrião usa Pausa → Recriar convite P2P, e o convidado usa Reconectar com novo convite. O anfitrião persiste o perfil e inventário associado ao identificador do convidado, e cada transação de baú é gravada antes da confirmação. Testes reais entre redes diferentes continuam obrigatórios para sair do estágio experimental.

# Mundo Prisma v0.9.17 — árvores, fazenda, zumbis e baús cooperativos

Atualização incremental sobre a v0.9.11, com compatibilidade com mundos `schema:1`.

## Novidades desta versão

- **Árvores que terminam de cair:** ao retirar o último tronco de uma árvore, as folhas isoladas da copa são removidas em um único lote, preservando árvores vizinhas. O tronco final concede uma muda (âmbar ou névoa) para replantar; folhas quebradas também podem fornecer mudas.
- **Replantio:** use a muda na barra de atalhos e coloque-a em grama ou terra. Ao crescer após aproximadamente 100 segundos de jogo, ela vira uma árvore, desde que o espaço ao redor esteja livre. As mudas e seu tempo de plantio são salvos por mundo.
- **Forno visível:** modelo voxel com abertura, base e chaminé; para acender, equipe carvão e interaja com um forno. Também acende ao fabricar itens que exigem forno. Fornos acesos continuam servindo como estação e iluminando a área. A versão atual não simula consumo de combustível em tempo real.
- **Baús:** corpo, tampa, ferragens e fecho próprios. No P2P, o conteúdo compartilhado passa a ser coordenado pelo anfitrião, com confirmação de transferências, revisão dos slots e proteção contra retirada duplicada. Transferências em conflito são rejeitadas e atualizadas com a revisão mais recente. Jogadores convidados não podem quebrar baús compartilhados; o anfitrião controla a remoção.
- **Zumbis noturnos:** aparecem durante a noite fora do Pacífico/Criativo, perseguem jogadores e desaparecem na luz do dia, em superfícies expostas. Modelo voxel articulado com pele esverdeada e olhos acesos; não precisa de arquivos grandes.
- **Inimigos estáveis:** dimensões e deslocamentos de partes corporais limitados, com dados de animação recebidos via P2P normalizados para prevenir deformações.

## Atenção ao multiplayer

O P2P continua experimental, limitado a duas pessoas e sem servidor de sinalização/TURN. O anfitrião guarda os mundos e controla o estado dos baús e inimigos. O convidado envia ações de transferência que são confirmadas pelo anfitrião; isso evita divergência normal de uso, mas ainda não é um sistema com proteção completa contra clientes maliciosos, nem oferece recuperação automática após queda permanente da conexão. Faça backup antes das partidas cooperativas.

## Testar

Abra o `index.html` por HTTPS ou use `python -m http.server 8000` na pasta do jogo. Teste colher uma árvore inteira, plantar a muda, acender um forno com carvão, abrir e transferir itens de um baú em dois navegadores, e sobreviver a uma noite fora do modo Pacífico.

---

## Histórico anterior

# Mundo Prisma v0.9.11 — cooperação P2P e personagens

Incremental sobre v0.9.10, mantendo compatibilidade com mundos `schema:1`.

## Nesta atualização

- **Criaturas sincronizadas:** o anfitrião controla a simulação dos animais e monstros. O convidado recebe os estados (incluindo vida, golpes e animações) e interpola o movimento. Não nasce uma segunda cópia independente dos animais.
- **Cooperação de combate:** ataques do convidado são enviados ao anfitrião, que verifica distância, linha de visão e intervalo entre golpes antes de aplicar o dano. A morte e os itens deixados pelas criaturas são calculados apenas uma vez.
- **Alimentação em cooperação:** vacas, porcos e ovelhas reagem às ações dos dois jogadores; o consumo do alimento do convidado ocorre após confirmação.
- **Coleta sem duplicar:** itens soltos gerenciados pelo anfitrião podem ser recebidos pelo inventário local do convidado, após validação de distância e espaço disponível. A mochila continua individual, não é um inventário compartilhado.
- **Ataques das criaturas:** monstros podem mirar no jogador mais próximo. Quando miram no convidado, o dano é enviado para a vida dele. O anfitrião recebe o valor de vida do colega para mostrar no indicador de sessão.
- **Personagem:** segurando ferramentas e blocos visíveis na mão na terceira pessoa; animação breve do golpe. Poses P2P incluem item segurado e vida.
- **Convite por link:** quem cria sala pode copiar um link que abre automaticamente a tela de entrada, com o convite já preenchido. A resposta do convidado **ainda deve ser enviada de volta** por código, pois o jogo não possui servidor de sinalização.
- **Leve:** sem modelos 3D externos, sem bibliotecas novas e sem texturas adicionais; a mensagem das criaturas é curta e limitada a 24 entidades, 32 itens soltos e cerca de três atualizações por segundo.

## Limitações e testes

O multiplayer permanece experimental e limitado a dois jogadores. O anfitrião salva o mundo; a mochila dos jogadores permanece individual. Não existem salas por código curto nem busca automática de amigos. Algumas redes precisam de servidor TURN, ainda não configurado. Os testes automatizados cobrem física, estados de criaturas, validade/ordenação de mensagens, coleta e transporte P2P simulado. A execução entre dois navegadores reais e os FPS de celulares dependem de teste fora deste ambiente.

## Como entrar

Multiplayer → Criar sala → Copiar link do convite → enviar ao amigo. Ele abre o link, toca em Criar resposta e devolve o código ao anfitrião. O anfitrião cola a resposta e conecta.

---

# Mundo Prisma 0.9.10 — P2P e jogador

Versão incremental sobre a 0.9.9, mantendo compatibilidade com os mundos salvos.

## Melhorias

- Mensagens de posição descartáveis: a rede não acumula poses antigas enquanto envia o mundo.
- Sincronização inicial: o anfitrião conserva as alterações feitas durante o carregamento e as reenvia depois da confirmação do convidado.
- Estado P2P: latência, distância até o amigo e aviso de conexão instável, com tentativa de recuperação do próprio WebRTC (sem promessa de reconexão se o ICE falhar).
- Limite de espera no envio de blocos para evitar a interface parada indefinidamente.
- Interpolação de movimento do convidado e animações baseadas na movimentação real.
- Personagem voxel com rosto, botas, mochila, visor e braços mais definidos, usando o mesmo lote de geometria do jogo.

## Limitações

Multiplayer continua experimental para duas pessoas. O anfitrião é responsável pelo salvamento e por validar alterações dos blocos. Não há servidor de sinalização nem TURN próprios; depois de uma falha permanente, é necessário criar uma sala nova. O sistema ainda não sincroniza integralmente inventário, animais, vida e combate.

## Como testar

Abra o jogo por HTTPS em dois navegadores. Em Multiplayer → Criar sala, gere o convite. No segundo navegador abra Multiplayer → Entrar na sala, cole o convite e compartilhe a resposta. Cole a resposta no anfitrião. Construa blocos enquanto o convidado carrega para verificar que as alterações aparecem quando ele entra.

Para jogar localmente: `python -m http.server 8000`.

## Melhorias desta atualização

- **Backup e importação:** em *Meus mundos*, exporte qualquer mundo para JSON e restaure o arquivo como um **novo** mundo, preservando o original. Arquivos incompatíveis são rejeitados e há limite de 10 MB para importação.
- **Retorno à cama dupla:** validação das duas metades e do espaço de renascimento, mesmo quando o quarto está fora dos chunks carregados. Geração do terreno reutilizada em vez de recriar um chunk várias vezes ao morrer.
- **Salvamento:** alterações feitas durante uma gravação pendente continuam marcadas como não salvas até que sejam gravadas; mundos locais corrompidos não escondem todos os demais no fallback sem IndexedDB.
- **P2P experimental:** erro explícito quando a transmissão é interrompida e mensagem recomendando backup antes de abrir um mundo compartilhado.
- **Otimização:** alterações inteiramente em JavaScript/HTML, sem texturas, bibliotecas ou modelos 3D adicionais.

### Limitações conhecidas

Multiplayer ainda é uma demonstração experimental de dois participantes por códigos WebRTC manuais. Inventários/animais não são autoritativamente sincronizados e pode ser necessário TURN em algumas redes. O anfitrião guarda o mundo. Desempenho real em celulares requer medição.

---

# Mundo Prisma v0.9.10 — Multiplayer experimental, cama dupla e localização

## Novidades desta edição

- **Ovelha, porco e vaca**: aparecem em áreas gramadas durante o dia e coexistem com as criaturas de fantasia, inclusive na dificuldade Pacífico e no modo Criativo.
- **Modelos voxel distintos**: ovelha com lã, focinho escuro e cascos; porco rosado com focinho e orelhas; vaca marrom e creme, manchas, chifres e úbere. Cores e pequenas texturas procedurais; sem GLB e sem imagens de textura grandes.
- **Comportamento pacífico**: passeiam, pastam, evitam obstáculos, respeitam a colisão com o jogador, não atacam, e fogem temporariamente quando agredidos. Aproximam-se de quem segura sua comida favorita.
- **Alimentação**: equipe trigo para ovelha e vaca, ou frutas silvestres para porco, e use/toque no animal. Alimentar recupera parte da vida do animal, produz uma reação e consome um alimento na Sobrevivência.
- **Recursos**: ovelhas deixam lã, porcos deixam carne suína crua e vacas deixam carne bovina crua. A carne crua pode ser consumida para recuperar fome (não equivale a carne cozida). A lã permite receita alternativa de cama na bancada.
- **Performance**: até quatro animais de fazenda e quatro outras criaturas simultâneos em um raio local; os animais utilizam o buffer compartilhado e os materiais procedurais já usados no jogo. Não há pathfinding caro nem modelos externos.
- **Compatibilidade**: esquema de salvamento e mundos existentes permanecem compatíveis; animais antigos continuam funcionando.

## Controles

WASD para mover, mouse para câmera, botão esquerdo para minerar/atacar, botão direito para usar/alimentar/colocar. No celular use joystick e botões na tela. Para alimentar, selecione a comida, mire no animal próximo e toque para interagir (não use o botão de colocação forçada).

## Publicação

Envie todos os arquivos do ZIP à raiz do repositório em `main`. O `index.html` deve ficar junto das pastas `art` e `js`. O site GitHub Pages deve estar publicado a partir de `main` / `root`.

## Histórico

Edições anteriores continuam presentes: mochila premium, menus premium, construção livre, portas de dois blocos, tochas presas à parede e criaturas animadas.

---

# Histórico — Mundo Prisma v0.9.4 — Animações e IA das criaturas

## v0.9.4 — Animação e inteligência das criaturas

- Saltim salta quando anda e foge do jogador; Musgato caminha com patas alternadas e procura canteiros; Luzerrante flutua e move as asas; Raspejante ganha marcha articulada; Vigia e Guardião movem pernas e braços, preparando ataques com movimento visível.
- As animações usam deslocamento realmente percorrido, evitando que criaturas paradas patinem. Golpes produzem reação curta, recuo respeitando obstáculos e uma transição rápida antes de desaparecerem.
- A IA respeita colisões com terreno, portas e peças de construção, o corpo do personagem e outros bichos, usando desvio local de obstáculos sem pathfinding pesado.
- As luzes são consultadas uma vez por atualização de IA, e as animações continuam integradas ao mesmo buffer dinâmico de entidades WebGL. Sem arquivos de textura externos, novos modelos GLB ou chamadas de desenho extras.
- Compatibilidade: saves schema 1 continuam funcionando; mobs antigos sem atributos de animação são inicializados com padrões neutros. Modos de jogo e construção anteriores mantidos.

Mochila reorganizada em painéis de inventário e livro de receitas com filtros por categorias, preservando a fabricação, a transferência de itens e o catálogo criativo. Interface inicial e criação de mundos redesenhadas para combinar com a identidade voxel-fantasia dos conceitos aprovados: dourado, pedra escura, bordas ornamentadas, navegação superior funcional, cartões de modo e campos mais legíveis.

**Base preservada:** construção livre, salvamento, menus premium e controles da versão 0.9.2 continuam disponíveis; a v0.9.3 acrescenta as melhorias descritas abaixo. O menu "Informações do mundo" é explicativo; não inventa opções não suportadas. O botão ao lado da semente gera um código aleatório. A navegação superior abre as telas existentes do jogo.

**Otimização:** o visual usa a arte WebP já incluída e efeitos CSS; nenhuma biblioteca externa, fonte adicional ou imagem pesada foi acrescentada. O CSS inclui redução de efeitos em telas pequenas e respeita a preferência por movimento reduzido.

**Instalação:** extraia os arquivos na raiz de um servidor estático ou repositório GitHub Pages, mantendo `index.html` ao lado de `style.css`, `art/`, `js/` e `offline.js`. Faça recarregamento completo para obter a versão nova do cache offline.

---

# Mundo Prisma 0.9.0

Explore seis biomas, descubra as ruínas e construa o Farol Prisma. Nos mundos novos, as Dunas de Vidro têm obeliscos com cristal no topo.

## Publicar no GitHub Pages

1. Extraia o ZIP e envie seu conteúdo à raiz do repositório, na branch main. O index.html deve ficar ao lado das pastas js e art.
2. Em Settings → Pages, escolha Deploy from a branch. Selecione main e /(root) e clique em Save.
3. Após a publicação, abra Visit site na mesma página.

## Executar no computador

Com Python instalado, abra um terminal na pasta do index.html e execute:

    python -m http.server 8000

Abra http://localhost:8000 no navegador. O projeto usa JavaScript e CSS locais, sem instalação de pacotes ou compilação.

## Controles

WASD move o personagem. Mova o mouse para olhar e clique no cenário para capturar o cursor. Espaço pula ou nada. Avance em direção a uma margem baixa para sair da água. Segure o botão esquerdo para minerar e use o direito para colocar ou interagir. E abre a mochila, J abre o diário, V alterna a câmera e Esc pausa. No celular, mova com o joystick à esquerda e olhe deslizando o dedo no cenário à direita. Toque no cenário para usar ou colocar; mantenha o dedo parado para minerar. Os botões maiores de Quebrar, Colocar e Pular também funcionam enquanto o joystick está pressionado. Use ⚡ Correr ou Agachar como alternâncias, e toque na barra rápida para trocar de item. O salto automático sobre degraus de um bloco é ativado nos controles móveis.

## Organização

- index.html e style.css contêm a página e sua apresentação.
- js/world.js e js/worker.js geram os biomas e a geometria em segundo plano.
- js/game.js controla física, inventário, criaturas e progressão.
- js/render.js desenha a cena em WebGL ou pelo renderizador de compatibilidade.
- js/ui.js, js/icons.js e js/store.js cuidam dos controles, menus, ícones, áudio e salvamento.
- art/ contém as imagens e a fonte. offline.js mantém os recursos para uso offline após a primeira carga completa por HTTPS ou localhost.

O progresso é salvo neste navegador e endereço. Uma publicação no GitHub Pages tem armazenamento separado de um HTML baixado ou de outro site. Mundos antigos da edição Ecos dos Arquitetos preservam o terreno quando reabertos na mesma origem.

## Conteúdo do GDD nesta edição

Crie um mundo para explorar as Montanhas Azuis, o Pântano Luminescente e as Planícies de Cinza além da região inicial. Partidas anteriores conservam seu gerador. O ferro se encontra dez ou mais blocos abaixo da superfície e exige uma picareta de pedra ou melhor.

Fabrique canteiros com terra e haste. Plante sementes obtidas da grama, com água a até dois blocos. Enquanto a região está carregada, o trigo amadurece após cerca de 45 segundos de irrigação. Use o trigo maduro para colher e reutilizar o canteiro. Asse o trigo no forno com carvão para obter pão.

Nos campos, encontre o Saltim. O Musgato procura canteiros, o Vigia aparece no subsolo e o Luzerrante aponta o caminho da próxima ruína nas noites do pântano. Em mundos novos de Sobrevivência fora do modo Pacífico, o núcleo do Observatório desperta o Guardião Prisma. Seus ataques ganham força à medida que perde vida.

Use uma cama para definir o ponto de retorno. Na mochila, clique com o botão direito para dividir uma pilha quando houver espaço. Em Opções, ajuste a distância da câmera externa e o flash de dano.

## Itens do GDD ainda em aberto

Persistência entre dispositivos por exportação/importação, remapeamento de teclas, equipamentos de proteção, portas orientáveis, luz voxel propagada, reconstrução por seção e shaders Ultra seguem pendentes. As metas de desempenho em três classes de hardware e os testes longos de Alpha e Beta ainda precisam de medição. Automação pertence a uma etapa futura. O multiplayer experimental P2P está descrito acima.

## Atualização 0.5.0 — jogabilidade no celular

Novo joystick analógico com zona morta, câmera por deslize independente, controles multitouch, botões grandes de ação, corrida/agachamento em modo alternável, salto automático em obstáculos de um bloco, barra rápida dimensionada para telas pequenas e suporte a áreas seguras (notch). O uso/toque curto e a mineração/toque longo no cenário funcionam sem afetar o teclado e mouse.

## Atualização 0.6.0 — ações e configurações móveis

Indicador circular de progresso ao quebrar blocos, efeito curto ao acertar inimigos/colocar/quebrar blocos e vibração opcional (se disponível no dispositivo). Controles com sensibilidade da câmera por toque independente, tamanho do joystick ajustável, opção de inverter os lados para preferências de mão, salto automático configurável e corrida ao tocar duas vezes na parte frontal do joystick. A barra rápida também aceita deslize lateral para alternar o item selecionado. Preferências salvas localmente, sem mudar o formato dos mundos antigos. O uso de teclado e mouse permanece inalterado.

## Oficina de construção (v0.7.0)

No PC, pressione **B**. No celular, toque em **Construir**. A oficina organiza peças por Madeira, Pedra, Telhados e paredes e Detalhes. No modo Criativo, selecione qualquer peça e receba uma pilha de 64 blocos na barra rápida. Na Sobrevivência, os materiais precisam ser coletados e algumas receitas exigem bancada ou forno próximo. Também é possível abrir a oficina pela mochila.

Peças adicionadas: tijolos de pedra e vermelhos, escadas de madeira/pedra com orientação, lajes de madeira/pedra, cerca, painel de vidro, porta interativa, telha, lanterna, tábuas escuras, coluna de cobre, piso, reboco, grades de ferro, estante, mesa e cadeira. A direção de escadas e portas depende da câmera na hora de colocar. Para abrir ou fechar uma porta, use o comando de interação; para colocar um bloco encostado nela, agache.

Segurar **Colocar** no celular aplica colocação contínua com cadência limitada de aproximadamente quatro blocos por segundo. O destino aparece contornado em amarelo. Lajes e escadas usam colisão por partes; peças detalhadas são agrupadas na malha da região, sem modelos 3D externos.

## Otimizações e compatibilidade

- Corrigida a codificação da máscara de meshing para IDs a partir de 32.
- Malha greedy preservada para blocos cúbicos, usando pequenas caixas somente para peças não cúbicas.
- Texturas não foram adicionadas: os materiais são feitos por cores e padrões no shader; os ícones novos são pixel-art comprimida num único JS (sem solicitações HTTP extras).
- Salvamento schema 1 e geradores anteriores permanecem, com novos IDs anexados à tabela de blocos; mundos antigos continuam com o mesmo terreno e inventário.
- Cache offline atualizado para 0.7.0.

Limites conhecidos: não é um clone completo de Minecraft. Não há montagem por receitas em mesa 3×3, telhados inclinados contínuos, mobília funcional completa ou multiplayer; o renderizador CPU de compatibilidade ainda mostra peças pequenas como cubos.


## Atualização 0.8.0 — projetos, móveis funcionais e ferramentas

**Projetos rápidos**: na oficina de construção, escolha Fundação 5×5 ou Cabana 5×5. O projeto usa uma área plana a sete blocos à sua frente. A operação só aparece disponível com região carregada, espaço livre e todos os materiais na mochila (ou no modo Criativo). O jogo não substitui árvores ou estruturas existentes. No Criativo é possível desfazer o último projeto, se ainda estiver intacto. Os blocos são inseridos em lote, com uma única fila de reconstrução por região afetada.

**Novas peças**: armário e barril de armazenamento (18 espaços cada), alçapão interativo, sofá, tapete, viga de madeira, janela emoldurada. **Novas ferramentas**: machado de ferro para madeira e pá de pedra para terra/areia, ambas com durabilidade. A oficina apresenta receitas para a Sobrevivência. Blocos novos usam pequenas caixas e a mesma malha voxel; os ícones são incorporados no JS, sem requisições adicionais.

**Atenção**: a fundação e a cabana exigem solo plano, sem construções, e material já disponível na mochila. As casas são protótipos 5×5, não uma ferramenta de edição arquitetônica. Testes automatizados verificam custo, área, orientações e malha, mas os FPS ainda devem ser medidos em aparelhos reais.

## Atualização 0.9.0 — construção livre (estilo sandbox voxel)

A construção bloco a bloco é o modo principal: qualquer terreno, casa de qualquer forma ou tamanho dentro dos limites do mundo e do alcance do personagem, sem obrigação de usar projetos 5×5. Os projetos rápidos permanecem recolhidos, opcionais. A oficina agora começa explicando os controles e permite selecionar materiais para a barra rápida; o Criativo fornece peças ilimitadas e a Sobrevivência requer materiais.

No celular, selecione **Blocos**, escolha o material e volte ao mundo. Toque para posicionar na face apontada, segure Colocar para construir em sequência, segure Quebrar para remover, e arraste para olhar. O botão **Girar** altera orientação de portas e escadas de 90 em 90 graus sem girar o personagem. No PC, pressione **G** para girar, **P** para copiar o bloco mirado (no Criativo, copia para a barra; na Sobrevivência, equipa se possuir) e **Z** para desfazer a última colocação individual no Criativo, desde que não tenha sido alterada ou preenchida com itens.

Sem novos modelos, texturas ou bibliotecas: mantém malha voxel compartilhada e limite de colocação contínua para dispositivos móveis. A compatibilidade dos mundos salvos (schema 1) é mantida.


## v0.9.3 — criaturas e construção

- Modelos voxel distintos para Saltim, Musgato, Luzerrante, Vigia de Cascalho, Raspejante e Guardião Prisma, com pequenas cores e padrões procedurais (sem novos downloads de texturas ou modelos).
- Tochas de chão pequenas; quando colocadas na parede ficam presas à face e emitem luz. As antigas tochas sem piso também tentam usar paredes vizinhas visualmente.
- Novas portas passam a ocupar dois blocos verticais; exigem espaço livre, abrem juntas, quebram juntas e gastam apenas uma unidade. Portas antigas de um bloco nos mundos salvos continuam funcionando.
- Projetos de cabana passam a usar portas duplas, sem cobrar o topo como uma segunda porta.
- Ao quebrar um bloco de suporte, tochas novas anexadas a ele se soltam.


## Multiplayer P2P (experimental) — v0.9.10

O botão **Multiplayer P2P** no menu inicial abre duas opções: **Criar sala** e **Entrar na sala**. O anfitrião escolhe um mundo existente ou cria um mundo novo e compartilha o convite copiado. O convidado cola o convite, gera uma resposta e a devolve. O anfitrião cola a resposta. Quando o canal WebRTC abre, o mundo é transferido, com sincronização de **posições dos dois jogadores, blocos construídos/destruídos e conversa**. Apenas o anfitrião salva a partida no navegador dele; o convidado joga sem salvar cópias no próprio navegador. As alterações remotas são incorporadas ao mundo do anfitrião.

### Escopo e limitações

- **2 jogadores** por partida, um anfitrião e um convidado; sem matchmaking, persistência em nuvem ou contas.
- Conexão WebRTC criptografada por padrão, sem biblioteca ou backend próprios. Convite e resposta são **códigos longos**, porque o projeto é estático e não usa servidor de sinalização. Não é um código curto de 6 dígitos.
- Servidores STUN públicos auxiliam a conexão; em redes com NAT restritivo, CGNAT ou políticas corporativas, a conexão pode falhar sem um servidor TURN. Os participantes trocam dados diretamente quando a rota é encontrada.
- Sincronização nesta etapa: terreno editado, posição e chat. Criaturas, inventários pessoais e progresso de missões **não** estão sincronizados integralmente. Recursos podem divergir no modo Sobrevivência. Para construção conjunta, o modo **Criativo** é recomendado.
- O canal não é um servidor antitrapaça. Compartilhe convites apenas com alguém de confiança, pois os blocos que o convidado altera ficam no mundo salvo do anfitrião. Para mundos importantes, crie backup.
- O convidado recebe o estado inicial do mundo, sem acesso ao armazenamento local do anfitrião.
- Por ser uma partida temporária, em caso de queda não há reconexão automática. Voltem ao menu e criem novo convite.

### Desempenho

Nenhum GLB ou textura foi adicionado. O avatar remoto usa a geometria voxel existente e o mesmo buffer de entidades; atualizações de posição são limitadas a cerca de 9 por segundo. Edições são enviadas individualmente, com transferência da cena inicial fragmentada em mensagens pequenas. O modo offline não estabelece P2P sem rede.


## v0.9.10 — Cama dupla e localização da casa

- A cama de campo **nova** ocupa dois blocos horizontais, orientados com a câmera e com a rotação de construção (tecla G), incluindo pés visíveis, estrado, cabeceira, travesseiro e coberta. A colocação exige chão, espaço livre e nenhuma criatura/jogador obstruindo os dois blocos. Colocar consome apenas **uma cama** da mochila.
- Quebrar qualquer metade remove as duas e devolve um único item no modo Sobrevivência. Em Criativo, desfazer restaura os dois blocos.
- Camas antigas de um bloco continuam utilizáveis; ao usar qualquer cama, o ponto de renascimento e o marcador da casa são definidos.
- Botão **Minha casa** na HUD ou tecla **H** abre o menu para marcar a posição atual, visualizar coordenadas X/Y/Z, ligar ou desligar a bússola e remover o marcador. A seta e a distância até a casa atualizam em tempo real.
- Marcadores são salvos no próprio mundo, sem GPS real, serviços externos ou mapas pesados.
- Camas duplas também sincronizam por lotes no P2P experimental; o anfitrião salva o mundo compartilhado.

## Testes de regressão para a estabilização P2P

Execute `node tests/coop.test.cjs`, `node tests/chat.test.cjs` e `node tests/webrtc.test.cjs`. Os testes exercitam troca de itens, duplicação de mensagens, confirmação após gravação, rollback, reconexão simulada e expiração de mensagens. Testes em dispositivos reais continuam obrigatórios para validar perda de conexão, NAT e duração das partidas.


## v0.9.17 — Recuperação cooperativa

- Inventários de convidados confirmados apenas após gravação pelo anfitrião.
- Operações de baús e de inventário usam a mesma fila serializada por mundo.
- Mensagens repetidas são idempotentes; novas tentativas usam números de sequência.
- Uma queda breve do WebRTC dispara ressincronização do mundo e da mochila.
- Se a sessão cair completamente, um novo convite permite recuperar transferências pendentes, se a revisão do inventário não mudou.
- Conflitos de revisão não são fundidos automaticamente para evitar duplicações de itens. Um backup local dos itens não confirmados pode ser exportado em **Pausa → Exportar itens pendentes** para conferência.
- A conexão continua dependente de troca manual de convite/resposta após falha permanente; não há servidor de sinalização ou TURN próprio.

**Validação necessária antes do 1.0:** sessões longas em dois aparelhos reais, perdas de rede em diferentes navegadores, restauração de mundos com grande quantidade de construções e verificação de capacidade de armazenamento em celular.


## Melhorias v0.9.17

- **Checkpoint emergencial de sessão:** cópia local limitada do mundo a cada 15 s de jogo ativo e quando a aba fica oculta/fecha. Ao reabrir, o jogo oferece escolher entre o último salvamento e o checkpoint, sem substituir automaticamente o arquivo salvo. A gravação IndexedDB continua sendo a principal.
- **Recuperação segura:** ignora dados inválidos ou anteriores ao salvamento, não apaga um checkpoint mais novo quando uma gravação antiga termina e não usa o checkpoint de convidado como mundo oficial.
- **Mobile:** distância de construção dos setores reduzida no controle por toque e escala dinâmica de renderização (72 a 100% da qualidade escolhida) quando o FPS cai.
- **Limite:** checkpoints grandes (>1,8 milhão de caracteres) ou sem espaço livre no armazenamento local não poderão ser gravados. O usuário deve manter backups manuais de mundos importantes.

## Navegador v0.9.20

- Destino ativo salvo por mundo: casa, próxima ruína, ruína escolhida, mochila perdida ou ponto de interesse.
- Orientação com seta relativa à câmera, distância em linha reta, instrução de curva, indicação de altura e chegada.
- H abre o painel; N alterna Casa/Objetivo; toque na barra para escolher destino; botão de expedição acompanha próximo objetivo.
- Chegada informada uma vez por visita, rearmando ao se afastar do alvo.
- Não há cálculo de caminho para contornar obstáculos: é necessário desviar de rios, montanhas e paredes.


## v0.9.20 — Bússola estilo FPS

A navegação agora usa uma barra horizontal central com a rosa de pontos cardeais (N/NE/L/SE/S/SO/O/NO), marcações de 5 graus e marcador dourado mostrando o ângulo até o destino. O nome e distância permanecem no topo e o menu de destinos (H) e alternância com objetivo (N) foram preservados. Marcadores atrás do jogador mostram direção para a borda da bússola; não há cálculo de rota, apenas rumo em linha reta. A bússola é feita em HTML/CSS, sem texturas adicionais nem novos draw calls WebGL.


## v0.9.20 — Auditoria de estabilidade de regiões

- Corrigido o travamento de alterações em lote em regiões não carregadas: os blocos são persistidos e reaparecem quando o trecho é carregado.
- Alterações P2P fora da memória invalidam revisões dos jobs de geração, descartando malhas obsoletas.
- Adicionado teste de regressão `tests/chunk-streaming.test.cjs` para bordas de regiões e trabalho atrasado de worker.
- As 13 suítes de testes de lógica passaram. Interface testada no Chromium com renderizador simulado; WebGL e partida real entre dois dispositivos não puderam ser validados neste ambiente.
