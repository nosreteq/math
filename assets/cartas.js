/*
 * cartas.js — as cartas da ferramenta (PLANO.md, seção 5, movimento 7).
 *
 * Fonte única do texto de cada carta: a aula mostra a carta a partir daqui
 * (<div class="carta" data-carta="id"></div>, preenchida por missao.js) e a
 * caixa de ferramentas da página inicial (#/caixa) lista e revisa as mesmas.
 *
 *   missao   missão de origem (trilhas.js)
 *   titulo   o nome da ferramenta
 *   usar     quando usar
 *   naoUsar  quando NÃO usar (o erro mais comum)
 *   sinais   palavras e situações no enunciado que pedem esta ferramenta
 *   exemplo  um problema curto que se resolve com ela (frente da carta na revisão)
 */
window.CARTAS = {
  "D2-multiplicar-fracoes": {
    missao: "D2", titulo: "Multiplicar e dividir frações",
    usar: "Para pegar uma fração DE outra quantidade (metade de 3/4 da pizza) ou para saber quantas vezes um pedaço cabe em outro (quantos copos de 1/4 L cabem em 3 L).",
    naoUsar: "Para somar ou subtrair frações: aí é preciso igualar os pedaços pelo MMC antes. Multiplicar não pede denominador igual; somar pede.",
    sinais: "\"metade de\", \"um terço de\", \"quantos cabem\", \"dividir em porções de\", receitas que mudam de tamanho.",
    exemplo: "Uma receita pede 3/4 de xícara de açúcar. Você vai fazer metade da receita. Quanto açúcar?"
  },
  "D5-converter-unidades": {
    missao: "D5", titulo: "Converter unidades pela escada de 10",
    usar: "Sempre que duas medidas da mesma conta estão em unidades diferentes (cm e m, mL e L, minutos e horas) — antes de somar, comparar ou dividir.",
    naoUsar: "Não converta área e volume como comprimento: 1 m = 100 cm, mas 1 m² = 10.000 cm² e 1 m³ = 1.000.000 cm³ (= 1.000 L). E horas não são de 10 em 10: 1 h = 60 min.",
    sinais: "Duas unidades diferentes no mesmo enunciado; perguntas \"em litros\", \"em metros\"; preços por quilo e por grama.",
    exemplo: "Uma caixa-d'água tem 1,2 m × 1 m × 0,5 m. Quantos litros cabem nela?"
  },
  "D5-estimativa-fermi": {
    missao: "D5", titulo: "Estimativa de Fermi",
    usar: "Quando não há dado exato e você precisa de uma resposta \"do tamanho certo\" em minutos: quebre a pergunta em números que você consegue chutar, multiplique e arredonde para uma potência de 10.",
    naoUsar: "Quando o valor exato importa (troco, dose de remédio, nota fiscal). A estimativa diz a ordem de grandeza, não os centavos.",
    sinais: "\"Mais ou menos quantos\", \"dá para…?\", \"vale a pena?\", perguntas sobre uma cidade, um país, um ano inteiro.",
    exemplo: "Mais ou menos quantos litros de água uma família de 4 pessoas gasta por mês?"
  },
  "M5-bhaskara": {
    missao: "M5", titulo: "Fórmula de Bhaskara",
    usar: "Para achar onde uma parábola y = ax² + bx + c cruza o zero (as raízes) quando a conta não sai de cabeça: x = (−b ± √Δ) / 2a, com Δ = b² − 4ac.",
    naoUsar: "Se falta o termo do meio (x² = 9) ou o termo solto (x² − 5x = 0), é mais rápido isolar ou pôr x em evidência. E se a equação não tem x² (é uma reta), Bhaskara não se aplica.",
    sinais: "Um x² na equação; \"em que momento a bola toca o chão\"; \"para que preço o lucro é zero\"; área de um retângulo com um lado em função do outro.",
    exemplo: "Uma bola lançada tem altura h = −5t² + 10t + 15. Em que instante ela toca o chão?"
  },
  "M6-logaritmo-natural": {
    missao: "M6", titulo: "Logaritmo natural (ln)",
    usar: "Para descobrir o TEMPO num crescimento contínuo: se algo cresce como eʳᵗ, o tempo para multiplicar por k é t = ln(k) / r. Também desfaz a exponencial: ln(eˣ) = x.",
    naoUsar: "Em crescimento por soma fixa (PA, reta): ali não há potência para desfazer. E ln de zero ou de número negativo não existe.",
    sinais: "\"Em quanto tempo dobra?\", \"meia-vida\", \"cresce continuamente a uma taxa de\", um e elevado a alguma coisa.",
    exemplo: "Uma colônia cresce como e^(0,1·t), com t em horas. Em quanto tempo ela dobra?"
  },
  "E5-produto-de-matrizes": {
    missao: "E5", titulo: "Produto de matrizes",
    usar: "Para juntar duas transformações numa só (girar e depois esticar) ou para fazer muitas contas de \"linha vezes coluna\" de uma vez (preço × quantidade de várias lojas).",
    naoUsar: "Não multiplique casa por casa: o produto é linha vezes coluna. E a ordem importa — A·B quase nunca é igual a B·A.",
    sinais: "\"Uma transformação depois da outra\", tabelas que se encaixam (as colunas de uma são as linhas da outra), \"aplicar duas vezes\".",
    exemplo: "Girar 90° e depois espelhar na horizontal dá a mesma figura que espelhar e depois girar 90°?"
  },
  "T2-regra-do-produto": {
    missao: "T2", titulo: "Regra do produto",
    usar: "Para derivar uma multiplicação de duas coisas que mudam: (f·g)′ = f′·g + f·g′. Exemplo clássico: receita = preço × quantidade, os dois mudando.",
    naoUsar: "A derivada do produto NÃO é o produto das derivadas. E se um dos fatores é um número fixo, basta multiplicar: (5f)′ = 5f′.",
    sinais: "Duas grandezas que variam multiplicadas (área de um retângulo que estica nos dois lados, receita, x·eˣ).",
    exemplo: "Um retângulo tem largura 2t e altura t + 3. A que taxa a área cresce quando t = 1?"
  },
  "T2-regra-da-cadeia": {
    missao: "T2", titulo: "Regra da cadeia",
    usar: "Para derivar uma conta dentro de outra (uma máquina ligada na saída de outra): (f(g(x)))′ = f′(g(x)) · g′(x) — as taxas se multiplicam, como engrenagens.",
    naoUsar: "Não esqueça a derivada de dentro: (sen 3x)′ = 3 cos 3x, não cos 3x. Se não há conta dentro de conta, a regra simples basta.",
    sinais: "Uma coisa depende de outra que depende do tempo (área do balão depende do raio, que depende do tempo); parênteses elevados a uma potência; sen, e ou ln de algo que não é só x.",
    exemplo: "O raio de um balão cresce 2 cm por segundo. Quando o raio é 10 cm, a que taxa cresce a área da superfície (4πr²)?"
  }
};
if (typeof module !== "undefined") module.exports = window.CARTAS;
