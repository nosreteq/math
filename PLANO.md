# Plano do curso — versão 2: matemática aplicada, aprendida brincando

> **Estado:** plano novo, de dezembro de 2026. **Feito:** as fases F0b (conta do aluno, banco SQLite no
> navegador e área "Meu desempenho"), F0 (mapa de trilhas com pré-requisitos em `assets/trilhas.js`,
> mapa de habilidades, caixa de ferramentas com revisão do dia, peças da missão em `assets/missao.js`
> e o teste `tests/padrao.js`) e F1 (seções novas em D2, M5, M6 e E5, missões novas D5 e T2, ajustes
> nas Aulas 16, 34 e 36 — teste de pré-requisitos sem nenhuma falha). **Próximo:** F2, remodelar as
> 40 aulas nos sete movimentos, trilha por trilha — **em andamento:** trilha D feita (Aulas 01–04
> com problema do dia, desafio com meta e sorteio, apostas, laboratório de código e cartas; os
> exercícios não foram alterados, e as Aulas 02 e 04 ainda têm menos de 2 exercícios do cotidiano).
> Substitui o [plano da versão 1](PLANO-v1.md), que organizou as 40 aulas atuais na ordem da escola.
> Nada é jogado fora: as 40 aulas são reaproveitadas dentro da estrutura nova (veja o
> [mapa de reaproveitamento](#14-o-que-se-aproveita-das-40-aulas)).
>
> **Ajuste feito na F0:** o teste de pré-requisitos mostrou que A4 (curva normal) usa a integral e A6
> (passeio aleatório) usa o método de Euler; as duas subiram de nível (A4 para Especialista, A6 para
> Pesquisador), para nenhuma missão depender de outra de nível mais alto.

## 1. Objetivo

Levar qualquer pessoa que sabe **somar, subtrair, multiplicar e dividir** até um **conhecimento
profundo de matemática aplicada**: saber **qual ferramenta usar, quando usar e por que ela funciona**
para resolver problemas reais de engenharia, computação, finanças, saúde, logística e ciência de dados.

A matemática aplicada junta três coisas, e o curso ensina as três juntas desde a primeira aula:

| Pilar | O que o aluno faz | Exemplo simples |
|---|---|---|
| **Teoria** | entende por que a ferramenta funciona | por que a média puxa para o valor extremo |
| **Estatística** | mede a incerteza antes de decidir | quantos clientes testar antes de mudar o preço |
| **Programação** | simula, testa e automatiza no computador | jogar uma moeda 10 mil vezes em 1 segundo |

E tudo isso **aprendendo brincando**: cada aula é uma mesa de jogo, não uma lista de exercícios.

**A régua:** ser um dos melhores cursos de matemática já feitos. Isso não é um adjetivo: vira
critérios que podem ser conferidos (seção 10) e uma medição com alunos de verdade (seção 11).

### O que este plano não é

- **Não é a ordem do colégio nem da faculdade.** A ordem vem de **problemas**: cada ferramenta entra
  no momento em que um problema precisa dela. Bayes vem antes de trigonometria, porque só precisa de
  frações; estimar ordens de grandeza vem no começo, porque é o que mais se usa na vida.
- **Não é matemática pura.** Demonstrações aparecem quando explicam **por que** a ferramenta funciona
  e **quando ela falha** — não como fim em si.
- **Não é fantasia.** Os exemplos são **simples e do dia a dia**: a conta do mercado, o ônibus que
  atrasa, o remédio de 8 em 8 horas, a fila do banco, o celular que descarrega.

## 2. Por que mudar: o que as análises encontraram

Três análises feitas em 2026 (registradas em [`QUALIDADE.md`](QUALIDADE.md)) mediram as 40 aulas.

**FATO:**

- **Interatividade excelente:** os 240 laboratórios têm controle próprio e respondem com texto
  calculado; os 240 exercícios explicam o erro.
- **Pouco jogo:** só 17,5% dos laboratórios têm meta com vitória, 20% pedem previsão, 15% sorteiam.
  Nota lúdica média **4,3 de 10**; 27 das 40 aulas precisam de reforço.
- **Pouca aplicação:** só 18% dos exercícios trazem uma situação real, e nenhuma aula ensina a
  **escolher** entre ferramentas.
- **Buracos de pré-requisito** que travam quem só sabe as quatro operações: multiplicar e dividir
  frações e decimais, unidades de medida, a fórmula de Bhaskara, o logaritmo natural (ln), o produto
  de matriz por matriz e as regras da derivada (produto e cadeia) são usados sem terem sido ensinados.
- **Lacunas de matemática aplicada:** não há inferência estatística (probabilidade condicional,
  Bayes, intervalo de confiança, teste A/B), programação linear, classificação, redes neurais,
  modelos de epidemia nem teoria dos jogos — e não há programação.

**INFERÊNCIA:** as análises **melhoram o curso** — cada achado aponta uma mudança concreta e
verificável. Todas as sugestões foram incluídas neste plano; a [seção 13](#13-rastreio-todas-as-sugestões-das-análises)
mostra onde cada uma entrou. Duas foram **ajustadas** a pedidos posteriores: "situação real"
virou **situação simples do cotidiano**, e nenhum tema de fantasia é usado.

## 3. Princípios

1. **Problema antes da ferramenta.** Toda aula começa com uma pergunta simples do dia a dia que o aluno
   ainda não sabe responder. A ferramenta chega como a solução — nunca como matéria.
2. **Brincar antes de formalizar.** O primeiro contato é um jogo com meta, aposta ou sorteio; a fórmula
   vem depois, como o resumo do que as mãos já descobriram.
3. **Saber quando usar.** Toda ferramenta tem uma **carta** com: quando usar, quando *não* usar, e os
   sinais no enunciado que a denunciam. Aulas de "Qual ferramenta?" misturam problemas de vários
   assuntos para treinar a escolha.
4. **Teoria, estatística e programação juntas.** Toda aula tem um porquê (teoria), uma pergunta de
   incerteza (estatística) e um laboratório de código (programação).
5. **Nada é usado antes de ser apresentado.** Continua valendo — agora conferido por um teste
   automático sobre o grafo de pré-requisitos (seção 7), e não só pela leitura.
6. **Espiral, não escada.** Cada ferramenta volta três vezes: brincando, formalizada e aplicada em
   escala num projeto.
7. **Exemplos simples.** Números pequenos, poucas palavras, situações que qualquer pessoa vive.
8. **Errar é barato.** Todo erro explica o porquê; todo laboratório deixa tentar de novo com números
   novos.

## 4. Como o aluno avança: trilhas × níveis

O curso deixa de ser uma escada única e vira um **mapa**: **8 trilhas de aplicação** cruzadas com os
**5 níveis de profundidade** que o site já usa.

- **Trilha** = uma área de aplicação (dinheiro, acaso, dados, modelos, espaço, mudança, sistemas,
  redes). Responde "**para que** serve".
- **Nível** = a profundidade: **Básico, Intermediário, Avançado, Especialista e Pesquisador**.
  Responde "**quão fundo** eu vou".

O aluno sobe de nível ao completar as missões daquele nível **em todas as trilhas** e o projeto do
nível. Dentro de um nível, a ordem é livre, desde que os pré-requisitos estejam feitos — o mapa mostra
o que está liberado, como um jogo de habilidades.

| Nível | Ao terminar, o aluno… | Projeto do nível |
|---|---|---|
| **Básico** | faz qualquer conta do cotidiano com segurança, estima ordens de grandeza, resume dados e mede chances simples | **O orçamento do mês** |
| **Intermediário** | transforma uma situação em equação ou função, decide com probabilidade condicional e lê gráficos sem ser enganado | **A melhor oferta e o exame médico** |
| **Avançado** | escolhe o modelo certo (reta, parábola, exponencial, onda) para um conjunto de dados e trabalha com vetores e matrizes | **Preveja o crescimento** |
| **Especialista** | usa derivada, integral e inferência estatística para otimizar e decidir com dados | **O teste A/B da loja** |
| **Pesquisador** | modela sistemas que mudam no tempo, otimiza com restrições, simula o acaso e treina um modelo de dados simples | **A epidemia e a rota de entregas** |

## 5. A anatomia de uma missão (cada aula)

Toda aula — antiga ou nova — passa a seguir **sete movimentos**:

| # | Movimento | O que acontece | Obrigatório |
|---|---|---|---|
| 1 | **Problema do dia** | uma pergunta simples e concreta que o aluno ainda não sabe responder | sim |
| 2 | **Brincar** | um laboratório-jogo **com meta e vitória** (alvo, caça, adivinhe) e números sorteados | sim, ≥ 1 |
| 3 | **Apostar** | antes de revelar, o aluno registra um palpite; o laboratório mostra a surpresa | sim, ≥ 1 |
| 4 | **A ferramenta** | a ideia formalizada, com o quadro **Por que funciona?** | sim |
| 5 | **Usar** | 6 exercícios: ≥ 3 de aplicar ou analisar, ≥ 2 com situação simples do cotidiano, 1 desafio que junta duas ideias | sim |
| 6 | **Programar** | um laboratório de código no navegador: completar, rodar, mudar um número e ver o efeito | sim |
| 7 | **Carta da ferramenta** | quando usar, quando não usar, sinais no enunciado; vai para a caixa de ferramentas do aluno | sim |

Continuam todas as peças da versão 1 que funcionam: **Você já sabe**, 🧠 Poder do cérebro, o
Guru, Não existe pergunta idiota, Cuidado, Pontos importantes, Conversa ao pé da lareira, Quem faz o
quê?, o **preveja e confira**, o placar, o progresso salvo, `notas.md` e `figuras.png`.

**Componentes novos a construir uma vez e usar em todas as aulas:**

- **Lab-jogo padrão:** meta, alvo sorteado, tentativas, 🏆 e recorde — com o mesmo visual em todo o
  curso, para o aluno reconhecer "isto é um desafio".
- **Aposta:** botões de palpite antes da revelação; o acerto conta ponto no placar.
- **Laboratório de código:** editor simples em JavaScript que roda **dentro da página, offline**,
  isolado num Worker sem acesso à rede e com tempo limite (um laço infinito é parado em 2 s); começa com "complete a linha" e chega a "escreva a função".
- **Carta da ferramenta** e **caixa de ferramentas:** coleção pessoal do aluno, com busca por
  "tenho este problema, qual ferramenta?".
- **Revisão do dia:** repetição espaçada das cartas e de exercícios já feitos (1, 3, 7, 21 dias).

## 6. As trilhas e as missões

Legenda — **Origem:** número da aula atual reaproveitada, ou 🆕 aula nova. **Melhoria:** o que muda
na aula atual (vem das análises de qualidade, seção 12).

### Trilha D — Dinheiro e medidas (finanças pessoais, compras, cozinha, obras)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| D1 Ciclos que se encontram | Básico | dois ônibus saem juntos: quando saem juntos de novo? | múltiplos, divisores, primos, MMC, MDC | 01 | modo desafio: esconder MMC/MDC até o aluno achar, pares sorteados, 🏆 |
| D2 Pedaços: frações e decimais | Básico | dividir a conta da pizza entre 3 | frações, decimais, **multiplicar e dividir frações e decimais** | 02 | jogo "acerte a fração" (fração-alvo sorteada na pizza); exercícios com receita e dívida; **nova seção** de multiplicar e dividir frações e fazer conta com vírgula |
| D3 Abaixo do zero | Básico | o saldo do cartão e a temperatura da madrugada | negativos, regra de sinais | 02 | separar em missão própria, com o jogo do saldo |
| D4 Porcentagem e proporção | Básico | o desconto é bom mesmo? | razão, porcentagem, regra de três | 03 | aposta antes do desconto × aumento; situações sorteadas em "direta ou inversa?" com placar |
| D5 Unidades e estimativa | Básico | quantos litros de água uma casa gasta por mês? | unidades (comprimento, área, volume, litro), conversão, ordem de grandeza (estimativa de Fermi) | 🆕 | aula nova: fecha o buraco de unidades |
| D6 Potências e números gigantes | Básico | quantos grãos de arroz cabem num pacote? | potências, raízes, notação científica | 04 | "ache a aresta" como mais-quente/mais-frio; notação científica com distâncias reais; desafio: dobrar a aresta multiplica o volume por quanto? |
| D7 O dinheiro no tempo | Intermediário | parcelar ou pagar à vista? | juros simples e compostos, inflação, valor presente | 14 (parte) + 🆕 | missão nova, com o simulador de parcelas |

### Trilha A — Acaso e decisões (saúde, esportes, filas, seguros)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| A1 Contar sem contar um por um | Básico | quantas senhas de 4 dígitos existem? | árvore, permutação, arranjo | 06 (parte) | — |
| A2 Chance e valor esperado | Básico | vale a pena comprar a garantia estendida? | probabilidade, frequência, valor esperado | 06 | dado misterioso sorteado: o aluno decide se é viciado |
| A3 O exame deu positivo | Intermediário | o exame acerta 99%: quão provável é estar doente? | probabilidade condicional, independência, **Bayes** com tabela de frequências | 🆕 | aula nova |
| A4 O sino | Especialista | por que tantas medidas formam a mesma curva? | combinações, curva normal, z, caudas gordas | 21 | "aposte na pilha" na máquina de Galton (placar contra o acaso) |
| A5 Amostras que decidem | Especialista | 60 de 100 clientes preferiram o site novo: é sorte? | amostra, intervalo de confiança, teste A/B, valor-p | 🆕 | aula nova: fecha a lacuna de inferência |
| A6 O caminhante | Pesquisador | por que a fila às vezes cresce sozinha? | passeio aleatório, √n, browniano | 29 | "aposte no intervalo": onde o caminhante estará depois de n passos (regra do √n) |
| A7 Mil futuros | Pesquisador | quanto guardar para o pior mês? | simulação de Monte Carlo, risco, percentis | 39 (parte) + 🆕 | missão nova a partir dos labs de Monte Carlo |

### Trilha I — Informação nos dados (ciência de dados)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| I1 Resumir uma lista | Básico | qual é o salário "normal" numa empresa? | média, mediana, moda, desvio padrão | 05 | esconder a média até aparecer "equilibrou!" |
| I2 Gráficos que enganam | Intermediário | o gráfico do anúncio mostra o que diz? | tipos de gráfico, escala, eixo cortado, viés de amostra | 🆕 | aula nova |
| I3 Andam juntas? | Especialista | quem dorme mais tira nota maior? | correlação como cosseno, correlação × causa | 22 | desafio: correlação de (−1, 0, 1) com (−1, 1, 0) (= 0,5) |
| I4 A melhor reta | Especialista | prever o consumo pelo tamanho da casa | projeção, mínimos quadrados, resíduos | 23 | exercícios com dados reais (horas de estudo × nota) |
| I5 Sinais e frequências | Especialista | por que o MP3 é pequeno? | Fourier, espectro, filtro | 24 | desafio: num sinal de amplitudes 3 e 4, cortar a de 3 apaga quantos % da energia? (36) |
| I6 Resumir muitas colunas | Pesquisador | 20 notas por aluno: dá para resumir em 2? | PCA, variância explicada | 26 | "ache a direção de maior variância" (PC1 escondida até o aluno chegar perto) |
| I7 Classificar | Pesquisador | este e-mail é spam? | vizinho mais próximo, regressão logística, matriz de confusão | 🆕 | aula nova |
| I8 Um neurônio de cada vez | Pesquisador | como um computador aprende a separar dois grupos? | rede neural pequena treinada por gradiente | 🆕 | aula nova |

### Trilha M — Modelos e padrões (crescimento, previsão, engenharia)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| M1 A máquina | Intermediário | quanto custa a corrida de táxi para qualquer distância? | função, ordem das contas, gráfico | 07 | botões de veredito com máquinas sorteadas; exercício do táxi (bandeirada + km) |
| M2 A balança | Intermediário | quanto pesa cada caixa? | equações, inequações | 08 | 2 problemas de enunciado ("pensei num número…", idades, preços) |
| M3 Taxa constante | Intermediário | a caixa-d'água enche em quanto tempo? | plano, reta, passo e altura de partida | 09 | desafio do plano de celular (fixo + preço por GB) |
| M4 Duas condições ao mesmo tempo | Intermediário | qual plano de celular compensa? | sistemas de equações | 10 | desafio: 2 sucos + 1 lanche custam R$ 20…; alvo com história (duas tarifas de táxi) |
| M5 Curvas | Avançado | qual o melhor preço para vender mais? | parábola, vértice, **fórmula de Bhaskara**, polinômios | 13 | "acerte a parábola misteriosa" (como a reta misteriosa da Aula 9); trajetória de uma bola; **nova seção** que deduz e escreve Bhaskara |
| M6 Crescer multiplicando | Avançado | em quantos dias a conta do celular dobra? | PA, PG, exponencial, logaritmo, **ln**, número e | 14 | palpite registrado antes: "em quantas dobras chega à Lua?"; **nova seção**: ln é o logaritmo na base e |
| M7 Qual modelo? | Avançado | os dados de vendas: reta, parábola ou exponencial? | escolher modelo pelos resíduos e pelas diferenças | 🆕 | aula nova — o coração do "saber quando usar" |

### Trilha E — Espaço e movimento (engenharia, mapas, jogos de computador, GPS)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| E1 Girar | Intermediário | o ponteiro do relógio e a roda da bicicleta | ângulo, círculo, π | 11 | jogo "estime o ângulo" no transferidor (ângulo sorteado, placar de erro) |
| E2 Medir o espaço | Intermediário | quanta tinta para pintar o quarto? | áreas, volumes, Pitágoras | 12 | meta "lata de 350 mL com o mínimo de alumínio"; exercícios com terreno e caixa |
| E3 Sombra e altura | Avançado | qual a altura do poste pela sombra? | seno, cosseno, tangente, radianos | 15 | jogo "acerte a sombra" (valor-alvo sorteado); trocar ex2 e ex3 por pipa e sombra de poste |
| E4 Ondas | Avançado | por que dois sons podem se apagar? | amplitude, frequência, fase, soma de ondas | 16 | exercícios com som (oitava = frequência dobrada); incluir o quadro **Você já sabe** que falta |
| E5 Setas e tabelas | Avançado | o barco e a correnteza | vetores, produto escalar, matriz, **matriz × matriz** | 17 | desafio barco + correnteza (soma, múltiplo, tamanho); aposta "o produto escalar será +, − ou 0?"; **nova seção**: uma transformação depois da outra é o produto de matrizes |
| E6 Girar multiplicando | Avançado | como o celular gira a foto? | números complexos | 18 | quebra-cabeça "chegue ao alvo com × i, × −1, × 2" no menor número de movimentos |
| E7 Matrizes que transformam | Pesquisador | a foto esticada volta ao normal? | determinante, inversa, autovalores | 25 | desafio: para que s a matriz [[2, 1], [4, s]] não tem inversa? (s = 2) |
| E8 Curvas e superfícies | Pesquisador | por que o mapa-múndi engana? | curvatura | 35 | "dirija na pista" (acompanhar a curvatura); aposta Groenlândia × Brasil |

### Trilha T — Taxa de mudança e otimização (logística, física, produção)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| T1 A velocidade agora | Especialista | o velocímetro mede o quê? | limite, derivada | 19 | desafio da bola lançada: h(t) = −5t² + 20t, quando ela para de subir? |
| T2 Regras da derivada | Especialista | como a área do balão muda quando o raio cresce? | regra da soma, **do produto e da cadeia** | 🆕 | aula nova: fecha o buraco que as aulas 28 e 39 usam |
| T3 Somar pedacinhos | Especialista | quanto o carro andou olhando só o velocímetro? | integral, acumulado, teorema fundamental | 20 | estimar com 2 fatias; carro acelerando (distância = área do triângulo) |
| T4 O melhor tamanho | Especialista | a caixa que gasta menos papelão | otimizar com derivada | 🆕 | aula nova aplicada |
| T5 Descer a ladeira | Pesquisador | ajustar a reta sem fórmula | gradiente, passo, mínimo local | 27 | "desça a montanha no escuro" (partida sorteada, vence quem usar menos passos) |
| T6 O melhor plano | Pesquisador | quantos bolos e quantas tortas fazer com o forno que tenho? | programação linear | 🆕 | aula nova |
| T7 Trocar curva por potências | Pesquisador | como a calculadora acha o seno? | séries de Taylor, **notação Σ** | 36 | desafio de Zenão (metade, metade do resto… = 1); definir Σ na primeira vez |
| T8 Quando o computador erra | Pesquisador | por que 0,1 + 0,2 não dá 0,3? | bisseção, Newton, arredondamento, estabilidade | 40 | bisseção como "mais alto/mais baixo" (o aluno escolhe a metade; placar de passos) |

### Trilha S — Sistemas que mudam no tempo (epidemias, clima, finanças)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| S1 Regras de mudança | Pesquisador | quanto do remédio ainda está no sangue? | EDOs, método de Euler | 28 | "siga as setas" como preveja e confira (o aluno calcula o próximo y) |
| S2 A epidemia | Pesquisador | quando a gripe atinge o pico na escola? | modelo SIR, simulação | 🆕 | aula nova |
| S3 Calor e cordas | Pesquisador | por que o café esfria mais rápido no começo? | EDPs, calor, ondas | 37 | "afine a corda": nota-alvo sorteada |
| S4 O preço que passeia | Pesquisador | quanto vale o direito de comprar depois? | cálculo estocástico, opções | 39 | desafio de 2 passos (σ · √t) |

### Trilha R — Redes, códigos e estratégia (computação, logística, segurança)

| Missão | Nível | Problema do dia | Ferramentas | Origem | Melhoria |
|---|---|---|---|---|---|
| R1 Como saber que é verdade | Especialista | "todo número ímpar é primo"? | contraexemplo, indução, absurdo | 30 | afirmações sorteadas no verdadeiro/falso |
| R2 O caminho mais curto | Pesquisador | a rota de entregas da padaria | grafos, Dijkstra, árvore mínima | 32 | Dijkstra e Kruskal como preveja e confira (o aluno escolhe o próximo passo) |
| R3 Segredos | Pesquisador | como o banco protege a senha? | aritmética do relógio, RSA | 31 | "missão espião": chave sorteada e escondida, o aluno descobre pelas barras |
| R4 Escolher contra alguém | Pesquisador | baixar o preço ou manter, se o concorrente também decide? | teoria dos jogos, equilíbrio | 🆕 | aula nova |
| R5 Simetrias | Pesquisador | quantos jeitos de girar o azulejo sem mudar o desenho? | grupos | 33 | palpite antes do teste; exercícios com azulejo e cubo mágico |
| R6 Formas de borracha | Pesquisador | o mapa do metrô mente na distância? | topologia | 34 | labirinto de Jordan como "dentro ou fora?" (pontos sorteados, placar); corrigir a referência a "três dimensões" na Aula 34 (feito na F1) |
| R7 Detalhe sem fim | Pesquisador | qual o tamanho do litoral? | fractais, dimensão | 38 | "caça ao c": órbita presa por mais passos; exercício do litoral |

**Total:** 40 aulas atuais reaproveitadas (a Aula 02 vira duas missões) + **14 missões novas**
(D5, D7, A3, A5, A7, I2, I7, I8, M7, T2, T4, T6, S2, R4) + **8 aulas de "Qual ferramenta?"** (uma por
trilha, misturando problemas de todas as missões dela) + **5 projetos de nível**.

## 7. Pré-requisitos: o mapa que o computador confere

- O catálogo passa a guardar, para cada missão, a lista das missões de que ela depende. O site
  desenha o mapa de habilidades a partir disso.
- Um teste novo em `tests/` falha se uma aula **usa** um termo cuja missão de origem não está entre os
  pré-requisitos (lista de termos-chave por missão: "Bhaskara", "ln", "Σ", "regra da cadeia"…), ou se o
  quadro **Você já sabe** cita uma missão que não ensina aquilo.
- Os seis buracos encontrados (frações e decimais, unidades, Bhaskara, ln, matriz × matriz, regras
  da derivada) são fechados nas missões D2, D5, M5, M6, E5 e T2 antes de qualquer outra mudança.

## 8. O jogo do curso inteiro

- **Mapa de habilidades:** missões liberadas, feitas e bloqueadas, por trilha e por nível.
- **Medalhas:** uma por nível concluído e uma por trilha concluída.
- **Recorde de acerto de primeira** do preveja e confira, guardado no progresso e mostrado no painel.
- **Caixa de ferramentas** com as cartas conquistadas.
- **Revisão do dia** (repetição espaçada).
- **Sem comparação entre alunos** por padrão: o placar é contra o próprio recorde.

## 9. Conta do aluno, desempenho e banco de dados no navegador

O aluno cria uma conta por formulário, entra, e vê o próprio desempenho em cada etapa. Todos os dados
ficam num **banco SQLite dentro do navegador** — o curso continua funcionando offline e **nada sai do
computador do aluno**.

### 9.1 Banco SQLite no navegador

- **Motor:** o SQLite oficial compilado para WebAssembly (`sqlite-wasm`, do projeto SQLite), guardado
  dentro do próprio site em `assets/vendor/` — sem depender de CDN, para funcionar offline.
- **Onde os dados ficam:** no armazenamento privado do navegador (**OPFS**), pelo modo
  `opfs-sahpool`, rodando num *Web Worker*. Esse modo foi escolhido porque **o GitHub Pages não deixa
  configurar os cabeçalhos COOP/COEP** que o outro modo de OPFS exige.
- **Reserva:** em navegadores sem OPFS, o mesmo banco roda em memória e é salvo inteiro no IndexedDB
  a cada gravação.
- **Tabelas:**

| Tabela | Guarda |
|---|---|
| `alunos` | id, nome, e-mail, hash da senha, sal, data de criação |
| `sessoes` | aluno, início, fim |
| `tentativas` | aluno, missão, exercício ou laboratório, acertou de primeira, número de tentativas, tempo, data |
| `missoes` | aluno, missão, estado (bloqueada, liberada, feita), % de acerto de primeira, data de conclusão |
| `cartas` | aluno, ferramenta, data da conquista |
| `revisoes` | aluno, item, próxima data, intervalo (repetição espaçada) |
| `medalhas` | aluno, medalha, data |
| `diagnosticos` | aluno, nível, pré ou pós, nota, data |

- **Migração:** no primeiro acesso, o progresso que já existe no `localStorage` é importado para o
  banco, sem perder nada.
- **Exportar e importar:** o aluno baixa um arquivo com todos os seus dados e pode levá-lo para outro
  computador ou navegador. **Apagar conta** remove tudo do banco.

### 9.2 Autenticação simples por formulário

- **Formulários** de criar conta (nome, e-mail, senha) e de entrar (e-mail, senha), com mensagens de
  erro claras; vários alunos podem usar o mesmo computador, cada um com sua conta.
- **Senha nunca guardada em texto:** hash **PBKDF2-SHA-256** pela Web Crypto do navegador, com sal
  aleatório por aluno e 200 mil iterações (os mesmos parâmetros do `server/app.py`).
- **Sessão:** fica neste navegador até o aluno clicar em **Sair** (vale para todas as abas e para a
  aula aberta dentro do quadro); quem divide o computador sai ao terminar.
- **O limite, dito com clareza:** é uma conta **local**. Ela separa os dados de quem divide o
  computador, mas não protege contra alguém que tenha acesso ao navegador e às ferramentas de
  desenvolvedor, e não existe "esqueci a senha" sem servidor — por isso o arquivo de exportação.
- **Sincronizar entre aparelhos** fica como etapa opcional posterior, religando a API que já existe
  em `server/` (cadastro, login e progresso com SQLite no servidor).

### 9.3 Área de desempenho do aluno

Uma página nova do site (`#/desempenho`), visível depois de entrar:

- **Visão geral:** nível atual, missões feitas por trilha e por nível, medalhas e sequência de dias.
- **Por etapa:** para cada nível, trilha e missão — % de acerto de primeira, tentativas, tempo,
  data de conclusão e resultado do diagnóstico pré e pós.
- **Evolução:** gráfico do acerto de primeira ao longo das semanas.
- **Pontos fracos:** as cartas e exercícios com mais erros, com o botão "revisar agora".
- **Próximas revisões:** o que a repetição espaçada separou para hoje e para os próximos dias.

### 9.4 Como é conferido

Testes novos em `tests/`: criar conta, recusar senha errada, entrar, gravar uma tentativa, recarregar
a página e encontrar a tentativa no banco, ver o número certo na área de desempenho, exportar e
importar, apagar a conta — no navegador, sem rede.

## 10. Padrão de excelência (conferido por máquina antes de publicar)

Além do que `tests/verifica.js` já exige (6 laboratórios, 6 exercícios, 4 alternativas explicadas,
gabarito aceito, erro recusado, sem erro de JavaScript, teclado nas alças, celular a 375 px), cada
missão só é publicada se:

1. tem **problema do dia**, **carta da ferramenta** e **laboratório de código** que roda;
2. tem **≥ 1 laboratório-jogo com meta**, **≥ 1 aposta** e **≥ 1 sorteio** (marcados no HTML, contados
   pelo teste);
3. tem **≥ 3 exercícios de aplicar ou analisar**, **≥ 2 com situação simples do cotidiano** e um
   **desafio de dois passos ou mais**;
4. passa no teste de pré-requisitos da seção 7;
5. o playtest (`tests/playtest.js`) não encontra laboratório mudo nem texto com erro de português ou
   de escrita matemática;
6. **acessibilidade:** todo elemento clicável dentro de desenhos recebe foco pelo teclado (pendência
   da 2ª rodada: barras do equalizador, fórmula clicável).

A nota lúdica da [análise de 2026](QUALIDADE.md) é refeita a cada fase; a meta é **nenhuma missão
abaixo de 8 de 10**.

## 11. Medir aprendizagem de verdade

A rubrica mede o desenho da aula, não o que o aluno aprende. Por isso:

- **Diagnóstico de entrada:** 15 perguntas rápidas que liberam as missões que o aluno já domina.
- **Domínio:** uma missão conta como feita com ≥ 80% de acerto de primeira nos exercícios.
- **Pré e pós por nível:** 10 problemas do mesmo tipo antes e depois do nível.
- **Telemetria opcional e anônima** (com consentimento e sem dados pessoais): tempo por laboratório,
  acerto de primeira e onde o aluno desiste — guardada na tabela `tentativas` do banco no navegador (seção 9).
- **Piloto** com 20 pessoas que só sabem as quatro operações, antes de cada nível ser dado como pronto.

## 12. Roteiro de execução

| Fase | Entrega | Pronto quando |
|---|---|---|
| **F0 Fundação** ✅ | catálogo de trilhas × níveis com pré-requisitos; mapa de habilidades no site; componentes novos (lab-jogo, aposta, laboratório de código, carta, revisão do dia); padrão de excelência nos testes | testes novos verdes nas 40 aulas atuais (só com avisos onde ainda falta peça) |
| **F0b Conta e desempenho** ✅ | banco SQLite no navegador, migração do `localStorage`, criar conta e entrar por formulário, área de desempenho, exportar, importar e apagar | testes da seção 9.4 verdes; progresso antigo importado sem perda |
| **F1 Fechar os buracos** ✅ | seções novas em D2, M5, M6, E5 e as missões D5 e T2; ajustes pequenos (Você já sabe da Aula 16, referência 3D da Aula 34, Σ na T7) | teste de pré-requisitos sem nenhuma falha |
| **F2 Remodelar as 40 aulas** (trilha D ✅) | os sete movimentos e a melhoria da seção 6 em cada aula, trilha por trilha | cada aula com nota lúdica ≥ 8 e os critérios da seção 10 |
| **F3 Missões novas** | as outras 12 missões (D7, A3, A5, A7, I2, I7, I8, M7, T4, T6, S2, R4) | critérios da seção 10 |
| **F4 Escolher a ferramenta** | 8 aulas de "Qual ferramenta?" e 5 projetos de nível | piloto: aluno escolhe a ferramenta certa em ≥ 80% dos problemas mistos |
| **F5 O jogo do curso** | medalhas, recorde, caixa de ferramentas, diagnóstico de entrada | progresso migrado sem perder o que os alunos já fizeram |
| **F6 Piloto e ajuste** | piloto com 20 pessoas por nível e ajustes guiados pelos dados | ganho pré → pós medido em cada nível |

**Regras de migração:** os endereços (slugs) das 40 aulas atuais **não mudam**, para não quebrar
links nem o progresso salvo; missões novas ganham endereços novos; o progresso de missões divididas
(como a Aula 02) é copiado uma vez, como já foi feito na reestruturação de 2026.

## 13. Rastreio: todas as sugestões das análises

Cada sugestão feita nas análises anteriores e onde ela entrou neste plano. **Incluída** = entra como
está; **ajustada** = entra com uma mudança pedida depois.

| Análise | Sugestão | Situação | Onde no plano |
|---|---|---|---|
| Pré-requisitos | Ensinar multiplicar e dividir frações e fazer conta com vírgula | incluída | D2, F1 |
| Pré-requisitos | Ensinar unidades de medida (comprimento, área, volume, litro) | incluída | D5, F1 |
| Pré-requisitos | Escrever a fórmula de Bhaskara | incluída | M5, F1 |
| Pré-requisitos | Definir ln como logaritmo na base e | incluída | M6, F1 |
| Pré-requisitos | Ensinar o produto de matriz por matriz | incluída | E5, F1 |
| Pré-requisitos | Ensinar as regras do produto e da cadeia | incluída | T2, F1 |
| Pré-requisitos | Aula de inferência estatística (condicional, Bayes, intervalo de confiança) | incluída e ampliada | A3, A5 |
| Pré-requisitos | Quadro Você já sabe na Aula 16 | incluída | E4, F1 |
| Pré-requisitos | Corrigir a referência a "três dimensões" na Aula 34 | incluída | R6, F1 |
| Pré-requisitos | Definir Σ antes de usar | incluída | T7, F1 |
| Pré-requisitos | Teste automático de pré-requisitos | incluída | seção 7 |
| Lúdica | Modo desafio nos laboratórios de exploração (meta, alvo sorteado, 🏆) | incluída | seção 5 (lab-jogo), F2 |
| Lúdica | Preveja e confira nas simulações que andam sozinhas (Euler, Dijkstra, Kruskal, bisseção) | incluída | S1, R2, T8 |
| Lúdica | Aposta registrada antes da surpresa | incluída | seção 5 (apostar), D4, M6, A4, A6, R5, E8 |
| Lúdica | Exercícios situados: ≥ 2 por aula | ajustada: situações **simples do cotidiano** | seção 5, seção 10 |
| Lúdica | Refazer os 9 desafios de um passo (04, 09, 17, 18, 20, 22, 24, 25, 39) | incluída | coluna Melhoria dessas missões, F2 |
| Lúdica | Medalhas por nível e recorde de acerto de primeira | incluída | seção 8, F5 |
| Lúdica | As 40 propostas por aula (tabela da 3ª rodada) | incluídas, uma por uma | coluna Melhoria da seção 6 |
| Lúdica | Nenhum tema de fantasia | ajustada a pedido | seção 1 |
| 2ª rodada | Medir com alunos reais (tempo, acerto de primeira, desistência) | incluída | seção 10, F6 |
| 2ª rodada | Foco de teclado nos elementos clicáveis dentro de desenhos | incluída | seção 10, item 6 |
| Pedido de dezembro de 2026 | Autenticação simples por formulário | incluída | seção 9.2, F0b |
| Pedido de dezembro de 2026 | Área de desempenho do aluno em cada etapa | incluída | seção 9.3, F0b |
| Pedido de dezembro de 2026 | Banco SQLite no próprio navegador | incluída | seção 9.1, F0b |
| Objetivo novo | Programação junto com a matemática | incluída | seção 5 (laboratório de código) |
| Objetivo novo | Saber escolher a ferramenta | incluída | cartas, M7, aulas "Qual ferramenta?", F4 |
| Objetivo novo | Matemática aplicada (programação linear, classificação, redes neurais, SIR, teoria dos jogos, Monte Carlo, juros) | incluída | T6, I7, I8, S2, R4, A7, D7 |

## 14. O que se aproveita das 40 aulas

| Aula atual | Vira a missão | Aula atual | Vira a missão |
|---|---|---|---|
| 01 Múltiplos e primos | D1 | 21 Curva normal | A4 |
| 02 Frações e negativos | D2 e D3 | 22 Correlação | I3 |
| 03 Porcentagem | D4 | 23 Projeção e mínimos quadrados | I4 |
| 04 Potências e raízes | D6 | 24 Fourier | I5 |
| 05 Estatística | I1 | 25 Determinante e autovalores | E7 |
| 06 Contagem e chance | A1 e A2 | 26 PCA | I6 |
| 07 A função | M1 | 27 Otimização | T5 |
| 08 Equações | M2 | 28 EDOs | S1 |
| 09 Plano e reta | M3 | 29 Passeio aleatório | A6 |
| 10 Sistemas | M4 | 30 Pensar como matemático | R1 |
| 11 Ângulos e π | E1 | 31 RSA | R3 |
| 12 Áreas e Pitágoras | E2 | 32 Grafos | R2 |
| 13 Curvas | M5 | 33 Grupos | R5 |
| 14 Crescimento | M6 (e parte de D7) | 34 Topologia | R6 |
| 15 Trigonometria | E3 | 35 Curvatura | E8 |
| 16 Ondas | E4 | 36 Taylor | T7 |
| 17 Vetores e matrizes | E5 | 37 EDPs | S3 |
| 18 Complexos | E6 | 38 Fractais | R7 |
| 19 Derivada | T1 | 39 Cálculo estocástico | S4 (e parte de A7) |
| 20 Integral | T3 | 40 Métodos numéricos | T8 |

As eletivas deixam de ser um apêndice: cada uma entra na trilha da área em que é usada.

## 15. Referências de inspiração

- **Head First** (O'Reilly): visual, conversado, surpreendente — a base da versão 1, mantida.
- **Malone & Lepper (1987):** desafio, curiosidade, controle e fantasia como motores da motivação — a
  rubrica lúdica do curso.
- **George Pólya, *A arte de resolver problemas*:** entender, planejar, executar, revisar — a ordem do
  "problema do dia".
- **Prática intercalada e repetição espaçada** (pesquisa em ciência cognitiva): misturar tipos de
  problema ensina a escolher a ferramenta; revisar em intervalos crescentes faz lembrar por mais tempo.
- **Explicações visuais interativas** (como as de 3Blue1Brown e *Explorable Explanations*): ver a
  ideia se mexer antes de escrever a fórmula.

O histórico completo de como as 40 aulas foram construídas, a migração de 2026 e a fase de testes
estão no [plano da versão 1](PLANO-v1.md).
