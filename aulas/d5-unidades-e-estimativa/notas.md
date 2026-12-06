# Missão D5 — Unidades e estimativa

> Estas são as notas em texto da missão. A versão interativa, com os laboratórios, o jogo, o
> laboratório de código e os exercícios que se corrigem sozinhos, está em [`index.html`](index.html).

*Quantos litros cabem na caixa-d'água? A escada de 10 converte qualquer medida — e o truque de Fermi
acerta o tamanho da resposta sem dado nenhum.*

**Você já sabe:** a vírgula é uma fração de 10, 100, 1000 (Aula 2) e a regra de três compara
grandezas proporcionais (Aula 3).

![Ilustrações da missão D5](figuras.png)

> **❓ Problema do dia:** quantos litros de água a sua casa gasta por mês?

## 1. A escada de 10

km · hm · dam · **m** · dm · cm · mm. Cada degrau vale × 10: descer (unidade menor) multiplica por
10, subir divide por 10. Na prática, a vírgula anda uma casa por degrau: 2,5 m = 250 cm.

**Por que funciona?** No nosso sistema de numeração cada casa vale 10 vezes a da direita, e o sistema
métrico foi desenhado (França, 1795) para que cada unidade fosse 10 vezes a vizinha.

## 2. Área: de 100 em 100

1 m² é um quadrado de 1 m de lado: 100 fileiras de 100 quadradinhos de 1 cm, ou seja,
**1 m² = 10.000 cm²**. Na área, cada degrau vale × 100, porque os dois lados são cortados.

## 3. Volume e litro: de 1000 em 1000

Um cubo de 1 dm de lado tem **1 litro**. Um metro cúbico tem 10 × 10 × 10 = **1.000 litros**.
Também: 1 cm³ = 1 mL.

> **⚠️ Cuidado:** não converta m² ou m³ como se fosse m. Na dúvida, converta cada lado antes de
> multiplicar: 1,2 m × 1 m × 0,5 m = 12 dm × 10 dm × 5 dm = 600 dm³ = 600 L.

## 4. O tempo é de 60 em 60

1,5 h = 1 h 30 min (e não 1 h 50). Minutos ÷ 60 = horas.

## 5. Estimativa de Fermi

Quebre a pergunta em pedaços que dá para chutar, multiplique e olhe só o tamanho da resposta — a
**ordem de grandeza** (perto de 10, de 100, de 1.000…). Os erros dos chutes tendem a se compensar.

## 6. De volta ao problema do dia

Banho (minutos × litros por minuto) + descarga (6 L cada) + cozinha + roupa e limpeza, vezes as
pessoas, vezes 30 dias. A média brasileira fica perto de 150 L por pessoa por dia: uma família de 4
gasta uns 18.000 L (18 m³) por mês — ordem de grandeza de 10.000 L.

## 💻 Programe

Uma função `converte(valor, de, para)` que anda na escada de unidades com laços (× 10 para descer,
÷ 10 para subir), e `litrosDaCaixa(c, l, a)` = c × l × a × 1000.

## 🃏 Cartas da ferramenta

- **Converter unidades pela escada de 10** — quando duas medidas da mesma conta estão em unidades
  diferentes. Não use a escada de comprimento para área (× 100) e volume (× 1000), nem para horas.
- **Estimativa de Fermi** — quando não há dado exato e basta o tamanho certo. Não use quando o valor
  exato importa (troco, dose de remédio).

## Pontos importantes

- Comprimento: × 10 por degrau. Área: × 100. Volume: × 1000 (1 m³ = 1.000 L; 1 dm³ = 1 L).
- Tempo: de 60 em 60.
- Fermi: quebre, chute cada pedaço, multiplique, olhe a ordem de grandeza.

## ✏️ Exercícios

1. Uma garrafa de 1,5 L enche quantos copos de 250 mL? — **6**
2. Quantos centímetros há em 3,2 m? — **320**
3. Caixa-d'água de 1,2 m × 1 m × 0,5 m: quantos litros? — **600**
4. 1 m² tem quantos cm²? — **10.000**
5. 4 pessoas, banho de 10 min por dia, chuveiro de 10 L/min: quantos m³ em 25 dias? — **10**
6. Ligue: colher de xarope → mL; garrafa de suco → L; piscina → m³; distância entre cidades → km.
