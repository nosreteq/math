/*
 * trilhas.js — o mapa do curso: 8 trilhas de aplicação × 5 níveis de profundidade.
 *
 * Cada missão tem:
 *   id         letra da trilha + número (D1, T2…)
 *   nivel      1 Básico · 2 Intermediário · 3 Avançado · 4 Especialista · 5 Pesquisador
 *   slug       pasta da aula em aulas/; null = missão que ainda vai ser escrita ("em breve")
 *   requisitos missões que precisam vir antes (só as diretas; o resto vem por tabela)
 *   ensina     termos-chave que nascem nesta missão. O teste de pré-requisitos
 *              (tests/padrao.js) falha se uma aula usa um desses termos sem que a
 *              missão de origem esteja entre os seus pré-requisitos.
 *
 * Lido pelo mapa de habilidades (#/mapa, mapa.js) e pelos testes. A ordem das
 * aulas no menu de níveis continua vindo de catalogo.js.
 */
window.TRILHAS = {
  niveis: ["Básico", "Intermediário", "Avançado", "Especialista", "Pesquisador"],
  trilhas: [
    { id: "D", nome: "Dinheiro e medidas", area: "finanças pessoais, compras, cozinha, obras" },
    { id: "A", nome: "Acaso e decisões", area: "saúde, esportes, filas, seguros" },
    { id: "I", nome: "Informação nos dados", area: "ciência de dados" },
    { id: "M", nome: "Modelos e padrões", area: "crescimento, previsão, engenharia" },
    { id: "E", nome: "Espaço e movimento", area: "engenharia, mapas, jogos de computador, GPS" },
    { id: "T", nome: "Taxa de mudança e otimização", area: "logística, física, produção" },
    { id: "S", nome: "Sistemas que mudam no tempo", area: "epidemias, clima, finanças" },
    { id: "R", nome: "Redes, códigos e estratégia", area: "computação, logística, segurança" }
  ],
  missoes: [
    // ---------- D — Dinheiro e medidas ----------
    { id: "D1", nivel: 1, nome: "Ciclos que se encontram", slug: "01-multiplos-divisores-e-primos", requisitos: [],
      problema: "Dois ônibus saem juntos: quando saem juntos de novo?", ensina: ["MMC", "MDC"] },
    { id: "D2", nivel: 1, nome: "Pedaços: frações e decimais", slug: "02-fracoes-decimais-e-negativos", requisitos: ["D1"],
      problema: "Dividir a conta da pizza entre 3.", ensina: ["denominador", "numerador"] },
    { id: "D3", nivel: 1, nome: "Abaixo do zero", slug: "02-fracoes-decimais-e-negativos", requisitos: ["D2"],
      problema: "O saldo do cartão e a temperatura da madrugada.", ensina: ["regra de sinais"] },
    { id: "D4", nivel: 1, nome: "Porcentagem e proporção", slug: "03-porcentagem-razao-e-regra-de-tres", requisitos: ["D2"],
      problema: "O desconto é bom mesmo?", ensina: ["regra de três"] },
    { id: "D5", nivel: 1, nome: "Unidades e estimativa", slug: "d5-unidades-e-estimativa", requisitos: ["D2", "D4"],
      problema: "Quantos litros de água uma casa gasta por mês?", ensina: ["estimativa de Fermi", "ordem de grandeza", "metro cúbico"] },
    { id: "D6", nivel: 1, nome: "Potências e números gigantes", slug: "04-potencias-e-raizes", requisitos: ["D3"],
      problema: "Quantos grãos de arroz cabem num pacote?", ensina: ["notação científica", "raiz quadrada"] },
    { id: "D7", nivel: 2, nome: "O dinheiro no tempo", slug: null, requisitos: ["D4", "D6"],
      problema: "Parcelar ou pagar à vista?", ensina: ["valor presente"] },

    // ---------- A — Acaso e decisões ----------
    { id: "A1", nivel: 1, nome: "Contar sem contar um por um", slug: "06-contagem-e-chance", requisitos: ["D2"],
      problema: "Quantas senhas de 4 dígitos existem?", ensina: ["permutação", "fatorial"] },
    { id: "A2", nivel: 1, nome: "Chance e valor esperado", slug: "06-contagem-e-chance", requisitos: ["A1", "D4", "I1"],
      problema: "Vale a pena comprar a garantia estendida?", ensina: ["valor esperado"] },
    { id: "A3", nivel: 2, nome: "O exame deu positivo", slug: null, requisitos: ["A2"],
      problema: "O exame acerta 99%: quão provável é estar doente?", ensina: ["Bayes", "probabilidade condicional"] },
    { id: "A4", nivel: 4, nome: "O sino", slug: "21-a-curva-normal", requisitos: ["A2", "I1", "M6", "E1", "T3"],
      problema: "Por que tantas medidas formam a mesma curva?", ensina: ["curva normal"] },
    { id: "A5", nivel: 4, nome: "Amostras que decidem", slug: null, requisitos: ["A3", "A4"],
      problema: "60 de 100 clientes preferiram o site novo: é sorte?", ensina: ["intervalo de confiança", "valor-p", "teste A/B"] },
    { id: "A6", nivel: 5, nome: "O caminhante", slug: "29-passeio-aleatorio", requisitos: ["A2", "I1", "A4", "S1"],
      problema: "Por que a fila às vezes cresce sozinha?", ensina: ["passeio aleatório", "browniano"] },
    { id: "A7", nivel: 5, nome: "Mil futuros", slug: null, requisitos: ["A4", "A6"],
      problema: "Quanto guardar para o pior mês?", ensina: ["Monte Carlo"] },

    // ---------- I — Informação nos dados ----------
    { id: "I1", nivel: 1, nome: "Resumir uma lista", slug: "05-dados-media-mediana-moda-e-desvio", requisitos: ["D2", "D4", "D6"],
      problema: "Qual é o salário \"normal\" numa empresa?", ensina: ["mediana", "desvio padrão"] },
    { id: "I2", nivel: 2, nome: "Gráficos que enganam", slug: null, requisitos: ["I1", "D4"],
      problema: "O gráfico do anúncio mostra o que diz?", ensina: ["eixo cortado", "viés de amostra"] },
    { id: "I3", nivel: 4, nome: "Andam juntas?", slug: "22-correlacao", requisitos: ["I1", "M5", "E5"],
      problema: "Quem dorme mais tira nota maior?", ensina: ["correlação"] },
    { id: "I4", nivel: 4, nome: "A melhor reta", slug: "23-projecao-e-minimos-quadrados", requisitos: ["E3", "E5", "I3"],
      problema: "Prever o consumo pelo tamanho da casa.", ensina: ["mínimos quadrados", "resíduo"] },
    { id: "I5", nivel: 4, nome: "Sinais e frequências", slug: "24-fourier", requisitos: ["E4", "E6", "I4"],
      problema: "Por que o MP3 é pequeno?", ensina: ["Fourier", "espectro"] },
    { id: "I6", nivel: 5, nome: "Resumir muitas colunas", slug: "26-pca", requisitos: ["I1", "I3", "I4", "E7"],
      problema: "20 notas por aluno: dá para resumir em 2?", ensina: ["PCA", "variância explicada"] },
    { id: "I7", nivel: 5, nome: "Classificar", slug: null, requisitos: ["I4", "A3"],
      problema: "Este e-mail é spam?", ensina: ["regressão logística", "matriz de confusão"] },
    { id: "I8", nivel: 5, nome: "Um neurônio de cada vez", slug: null, requisitos: ["I7", "T5"],
      problema: "Como um computador aprende a separar dois grupos?", ensina: ["rede neural"] },

    // ---------- M — Modelos e padrões ----------
    { id: "M1", nivel: 2, nome: "A máquina", slug: "07-letras-no-lugar-de-numeros", requisitos: ["D3", "D4", "D6"],
      problema: "Quanto custa a corrida de táxi para qualquer distância?", ensina: ["f(x)"] },
    { id: "M2", nivel: 2, nome: "A balança", slug: "08-equacoes-e-inequacoes", requisitos: ["M1"],
      problema: "Quanto pesa cada caixa?", ensina: ["inequação"] },
    { id: "M3", nivel: 2, nome: "Taxa constante", slug: "09-o-plano-e-a-reta", requisitos: ["M1"],
      problema: "A caixa-d'água enche em quanto tempo?", ensina: ["plano cartesiano", "coeficiente angular"] },
    { id: "M4", nivel: 2, nome: "Duas condições ao mesmo tempo", slug: "10-sistemas-de-equacoes", requisitos: ["M2", "M3"],
      problema: "Qual plano de celular compensa?", ensina: ["sistema de equações"] },
    { id: "M5", nivel: 3, nome: "Curvas", slug: "13-curvas-que-nao-sao-retas", requisitos: ["M2", "M3", "I1"],
      problema: "Qual o melhor preço para vender mais?", ensina: ["Bhaskara", "discriminante", "parábola"] },
    { id: "M6", nivel: 3, nome: "Crescer multiplicando", slug: "14-crescimento-que-acelera", requisitos: ["M3", "D6"],
      problema: "Em quantos dias a conta do celular dobra?", ensina: ["logaritmo", "ln", "juros compostos"] },
    { id: "M7", nivel: 3, nome: "Qual modelo?", slug: null, requisitos: ["M5", "M6", "I1"],
      problema: "Os dados de vendas: reta, parábola ou exponencial?", ensina: [] },

    // ---------- E — Espaço e movimento ----------
    { id: "E1", nivel: 2, nome: "Girar", slug: "11-angulos-circulo-e-pi", requisitos: ["D2", "M3"],
      problema: "O ponteiro do relógio e a roda da bicicleta.", ensina: ["transferidor"] },
    { id: "E2", nivel: 2, nome: "Medir o espaço", slug: "12-areas-volumes-e-pitagoras", requisitos: ["D5", "D6", "E1", "M2"],
      problema: "Quanta tinta para pintar o quarto?", ensina: ["Pitágoras", "hipotenusa"] },
    { id: "E3", nivel: 3, nome: "Sombra e altura", slug: "15-trigonometria", requisitos: ["E1", "E2", "M3"],
      problema: "Qual a altura do poste pela sombra?", ensina: ["cosseno", "tangente", "radiano"] },
    { id: "E4", nivel: 3, nome: "Ondas", slug: "16-ondas", requisitos: ["E3", "M5"],
      problema: "Por que dois sons podem se apagar?", ensina: ["comprimento de onda"] },
    { id: "E5", nivel: 3, nome: "Setas e tabelas", slug: "17-vetores-e-matrizes", requisitos: ["M3", "M4", "E2", "E3"],
      problema: "O barco e a correnteza.", ensina: ["produto escalar", "produto de matrizes", "matriz × matriz"] },
    { id: "E6", nivel: 3, nome: "Girar multiplicando", slug: "18-girar-multiplicando", requisitos: ["E5", "M5", "M6"],
      problema: "Como o celular gira a foto?", ensina: ["números complexos", "número complexo"] },
    { id: "E7", nivel: 5, nome: "Matrizes que transformam", slug: "25-determinante-inversa-e-autovalores", requisitos: ["M4", "E5", "E6"],
      problema: "A foto esticada volta ao normal?", ensina: ["determinante", "autovalor", "autovetor"] },
    { id: "E8", nivel: 5, nome: "Curvas e superfícies", slug: "35-curvatura", requisitos: ["E1", "E3", "E5", "T1", "T3"],
      problema: "Por que o mapa-múndi engana?", ensina: ["osculador"] },

    // ---------- T — Taxa de mudança e otimização ----------
    { id: "T1", nivel: 4, nome: "A velocidade agora", slug: "19-limites-e-a-derivada", requisitos: ["M3", "E1", "E3", "M5", "M6"],
      problema: "O velocímetro mede o quê?", ensina: ["derivada"] },
    { id: "T2", nivel: 4, nome: "Regras da derivada", slug: "t2-regras-da-derivada", requisitos: ["T1"],
      problema: "Como a área do balão muda quando o raio cresce?", ensina: ["regra da cadeia", "regra do produto"] },
    { id: "T3", nivel: 4, nome: "Somar pedacinhos", slug: "20-a-integral", requisitos: ["E2", "M5", "M6", "T1"],
      problema: "Quanto o carro andou olhando só o velocímetro?", ensina: ["integral"] },
    { id: "T4", nivel: 4, nome: "O melhor tamanho", slug: null, requisitos: ["T2"],
      problema: "A caixa que gasta menos papelão.", ensina: [] },
    { id: "T5", nivel: 5, nome: "Descer a ladeira", slug: "27-otimizacao-e-gradiente", requisitos: ["T1", "E5", "I4"],
      problema: "Ajustar a reta sem fórmula.", ensina: ["gradiente", "curvas de nível"] },
    { id: "T6", nivel: 5, nome: "O melhor plano", slug: null, requisitos: ["M4"],
      problema: "Quantos bolos e quantas tortas fazer com o forno que tenho?", ensina: ["programação linear"] },
    { id: "T7", nivel: 5, nome: "Trocar curva por potências", slug: "36-series-de-taylor", requisitos: ["M5", "M6", "E3", "E6", "T1"],
      problema: "Como a calculadora acha o seno?", ensina: ["Taylor", "Σ"] },
    { id: "T8", nivel: 5, nome: "Quando o computador erra", slug: "40-metodos-numericos", requisitos: ["T1", "T5", "T7", "S1", "M5"],
      problema: "Por que 0,1 + 0,2 não dá 0,3?", ensina: ["bisseção", "método de Newton"] },

    // ---------- S — Sistemas que mudam no tempo ----------
    { id: "S1", nivel: 5, nome: "Regras de mudança", slug: "28-equacoes-diferenciais", requisitos: ["T1", "T2", "T3", "M6", "E4"],
      problema: "Quanto do remédio ainda está no sangue?", ensina: ["equação diferencial", "método de Euler"] },
    { id: "S2", nivel: 5, nome: "A epidemia", slug: null, requisitos: ["S1"],
      problema: "Quando a gripe atinge o pico na escola?", ensina: ["modelo SIR"] },
    { id: "S3", nivel: 5, nome: "Calor e cordas", slug: "37-calor-e-ondas-edp", requisitos: ["E4", "T3", "I5", "S1"],
      problema: "Por que o café esfria mais rápido no começo?", ensina: ["equação do calor"] },
    { id: "S4", nivel: 5, nome: "O preço que passeia", slug: "39-calculo-estocastico", requisitos: ["T2", "T3", "T7", "A4", "A6", "S1"],
      problema: "Quanto vale o direito de comprar depois?", ensina: ["Itô", "Monte Carlo", "valor presente"] },

    // ---------- R — Redes, códigos e estratégia ----------
    { id: "R1", nivel: 4, nome: "Como saber que é verdade", slug: "30-pensar-como-matematico", requisitos: ["D1", "D3", "D6", "M6", "T1"],
      problema: "\"Todo número ímpar é primo\"?", ensina: ["contraexemplo", "indução"] },
    { id: "R2", nivel: 5, nome: "O caminho mais curto", slug: "32-grafos", requisitos: ["A1", "E5", "T5", "R1"],
      problema: "A rota de entregas da padaria.", ensina: ["grafo", "Dijkstra", "Kruskal"] },
    { id: "R3", nivel: 5, nome: "Segredos", slug: "31-aritmetica-do-relogio-e-rsa", requisitos: ["D1", "D6", "M6", "R1"],
      problema: "Como o banco protege a senha?", ensina: ["RSA", "aritmética do relógio"] },
    { id: "R4", nivel: 5, nome: "Escolher contra alguém", slug: null, requisitos: ["A2", "M4"],
      problema: "Baixar o preço ou manter, se o concorrente também decide?", ensina: ["teoria dos jogos", "equilíbrio de Nash"] },
    { id: "R5", nivel: 5, nome: "Simetrias", slug: "33-simetrias-e-grupos", requisitos: ["E1", "E3", "E5", "E6", "R1"],
      problema: "Quantos jeitos de girar o azulejo sem mudar o desenho?", ensina: ["grupo de simetrias"] },
    { id: "R6", nivel: 5, nome: "Formas de borracha", slug: "34-topologia-de-borracha", requisitos: ["A1", "E2", "E5"],
      problema: "O mapa do metrô mente na distância?", ensina: ["topologia", "Möbius"] },
    { id: "R7", nivel: 5, nome: "Detalhe sem fim", slug: "38-fractais-e-dimensao", requisitos: ["A1", "E2", "E5", "E6", "M6", "I4"],
      problema: "Qual o tamanho do litoral?", ensina: ["fractal"] }
  ]
};

/* ajudantes usados pelo mapa e pelos testes (sem depender do navegador) */
(function (T) {
  var porId = {};
  T.missoes.forEach(function (m) { porId[m.id] = m; });
  T.missao = function (id) { return porId[id] || null; };
  // todas as missões que vêm antes de "id", diretas e por tabela
  T.fechamento = function (id) {
    var vistos = {}, pilha = (porId[id] ? porId[id].requisitos : []).slice();
    while (pilha.length) {
      var r = pilha.pop();
      if (vistos[r] || !porId[r]) continue;
      vistos[r] = true;
      pilha.push.apply(pilha, porId[r].requisitos);
    }
    return Object.keys(vistos);
  };
  // missões que uma aula cobre (a Aula 02 vira D2 e D3, a Aula 06 vira A1 e A2)
  T.daAula = function (slug) { return T.missoes.filter(function (m) { return m.slug === slug; }); };
})(window.TRILHAS);

if (typeof module !== "undefined") module.exports = window.TRILHAS;
