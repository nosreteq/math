# Missão T2 — Regras da derivada: soma, produto e cadeia

> Estas são as notas em texto da missão. A versão interativa, com os laboratórios, o jogo, o
> laboratório de código e os exercícios que se corrigem sozinhos, está em [`index.html`](index.html).

*Calcular o limite toda vez cansa. Três regras — e um desenho para cada — derivam quase tudo.*

**Você já sabe:** a derivada é a inclinação da reta tangente, o limite de (f(x + h) − f(x)) ÷ h;
x² → 2x, x³ → 3x², eˣ → eˣ, e a inclinação do seno é o cosseno (Aula 19). E o que é uma máquina
ligada na saída de outra (Aula 7).

![Ilustrações da missão T2](figuras.png)

> **❓ Problema do dia:** o raio de um balão cresce 2 cm por segundo. Quando o raio chega a 10 cm, a
> que velocidade cresce a área da borracha (4πr²)?

## 1. Soma e número na frente

(f + g)′ = f′ + g′ e (c · f)′ = c · f′. Exemplo: (3x² + 5x)′ = 6x + 5.

## 2. Potência

xⁿ → n · xⁿ⁻¹: o expoente desce e o de cima perde 1. Em x = 1, a inclinação de xⁿ é n.

## 3. Produto: o retângulo que estica

Largura f, altura g. Num instantinho a área ganha duas tiras (Δf · g e f · Δg) e um cantinho
(Δf · Δg) que some quando o instante encolhe:

**(f · g)′ = f′ · g + f · g′**

> **⚠️ Cuidado:** a derivada do produto não é o produto das derivadas. x² · x³ = x⁵ tem derivada
> 5x⁴, não 2x · 3x² = 6x³.

## 4. Cadeia: engrenagens

Uma conta dentro da outra: as taxas se multiplicam, como engrenagens.

**(f(g(x)))′ = f′(g(x)) · g′(x)**

(2x + 1)³ → 3(2x + 1)² · 2 = 6(2x + 1)²; sen(3x) → 3 cos(3x).

**Por que funciona?** Um passinho Δx muda u = g(x) em ≈ g′(x) · Δx; isso muda f(u) em
≈ f′(u) · Δu = f′(u) · g′(x) · Δx. Divida por Δx e encolha o passo.

## 5. Qual regra?

Somado → soma. Duas coisas que variam multiplicadas → produto. Uma dentro da outra → cadeia.

## 6. De volta ao balão

A = 4πr² e r muda com o tempo: A′ = 8πr · r′ = 8π · 10 · 2 = 160π ≈ 503 cm²/s. Se o raio dobra
(com a mesma r′), a velocidade da área **dobra** — só tem um r na fórmula.

## 💻 Programe

`regraDoProduto(f, df, g, dg, x)` = df(x)·g(x) + f(x)·dg(x) e `regraDaCadeia(df, g, dg, x)` =
df(g(x))·dg(x), conferidas contra a inclinação medida na força bruta, (f(x + h) − f(x − h)) ÷ 2h.

## 🃏 Cartas da ferramenta

- **Regra do produto** — duas grandezas que variam, multiplicadas (receita = preço × quantidade).
- **Regra da cadeia** — uma coisa depende de outra que depende do tempo (área → raio → tempo).

## Pontos importantes

- (f + g)′ = f′ + g′; (c f)′ = c f′; xⁿ → n xⁿ⁻¹.
- (f g)′ = f′g + fg′ — nunca f′ · g′.
- (f(g(x)))′ = f′(g(x)) · g′(x).

## ✏️ Exercícios

1. Derivada de 3x² + 5x — **6x + 5**
2. Inclinação de x⁴ em x = 2 — **32**
3. f(x) = x² · (x + 1); f′(1) — **5**
4. Derivada de (2x + 1)³ — **6(2x + 1)²**
5. Balão: r′ = 2 cm/s, r = 10 cm; a área cresce k·π cm²/s; k — **160**
6. p(t) = 10 + t, q(t) = 100 − 2t, R = p · q; R′(0) — **80** reais por mês
