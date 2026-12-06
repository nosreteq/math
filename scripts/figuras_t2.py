# Gera a figura estatica da Missao T2. Pode rodar de qualquer pasta: python scripts/figuras_t2.py
# -*- coding: utf-8 -*-
from pathlib import Path
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Circle

AZUL, VERM, VERDE, LARANJA, AMAR, CINZA, TXT = "#2563eb", "#dc2626", "#059669", "#d97706", "#f59e0b", "#9ca3af", "#111827"
fig, ax = plt.subplots(2, 2, figsize=(13, 10))
fig.patch.set_facecolor("white")


def titulo(a, t):
    a.set_title(t, fontsize=13.5, weight="bold", color=TXT, pad=10)


def eixos(a):
    a.axhline(0, color=TXT, lw=1); a.axvline(0, color=TXT, lw=1); a.grid(True, color="#ece7da")
    for s in a.spines.values():
        s.set_visible(False)


# 1. soma
a = ax[0, 0]
titulo(a, "1. Soma: (x² + x)′ = 2x + 1")
x = np.linspace(-2.2, 2.2, 200)
a.plot(x, x ** 2, color=AZUL, lw=2.2, label="x²"); a.plot(x, x, color=VERDE, lw=2.2, label="x"); a.plot(x, x ** 2 + x, color=VERM, lw=2.8, label="x² + x")
x0 = 1
for f, m, c in [(lambda t: t ** 2, 2, AZUL), (lambda t: t, 1, VERDE), (lambda t: t ** 2 + t, 3, VERM)]:
    a.plot([x0 - 1, x0 + 1], [f(x0) - m, f(x0) + m], "--", color=c, lw=1.5); a.plot(x0, f(x0), "o", color=c, ms=7)
a.text(-2.1, 6.2, "inclinações em x = 1:  2 + 1 = 3", fontsize=11.5, color=TXT)
a.set_ylim(-3, 7); eixos(a); a.legend(loc="lower right", fontsize=10)

# 2. potencia
a = ax[0, 1]
titulo(a, "2. Potência: xⁿ → n·xⁿ⁻¹ (em x = 1, a inclinação é n)")
x = np.linspace(0, 1.45, 200)
for n, c in [(1, CINZA), (2, AZUL), (3, VERDE), (4, VERM)]:
    a.plot(x, x ** n, color=c, lw=2.2, label="x" + "¹²³⁴"[n - 1] + f"  → inclinação {n} em x = 1")
a.plot(1, 1, "o", color=TXT, ms=7); a.set_ylim(-0.2, 3); eixos(a); a.legend(loc="upper left", fontsize=10)

# 3. produto
a = ax[1, 0]
titulo(a, "3. Produto: (f·g)′ = f′·g + f·g′ — as duas tiras")
f, g, df, dg = 4, 3, 0.8, 0.6
a.add_patch(Rectangle((0, 0), f, g, facecolor="#dbeafe", edgecolor=TXT, lw=2)); a.text(f / 2, g / 2, "f · g", ha="center", fontsize=15, weight="bold")
a.add_patch(Rectangle((f, 0), df, g, facecolor="#86efac", edgecolor=TXT)); a.text(f + df / 2, g / 2, "Δf·g", ha="center", rotation=90, fontsize=12)
a.add_patch(Rectangle((0, g), f, dg, facecolor="#fcd34d", edgecolor=TXT)); a.text(f / 2, g + dg / 2, "f·Δg", ha="center", va="center", fontsize=12)
a.add_patch(Rectangle((f, g), df, dg, facecolor="#f87171", edgecolor=TXT)); a.text(f + df + 0.15, g + dg + 0.1, "Δf·Δg some", fontsize=11, color=VERM)
a.set_xlim(-0.3, 6.6); a.set_ylim(-0.3, 4.4); a.set_aspect("equal"); a.axis("off")

# 4. cadeia: o balao
a = ax[1, 1]
titulo(a, "4. Cadeia: A = 4πr², A′ = 8πr · r′ = 160π cm²/s")
a.add_patch(Circle((0, 0), 12, facecolor="#fecaca", edgecolor=VERM, ls="--", lw=1.5))
a.add_patch(Circle((0, 0), 10, facecolor="#f87171", edgecolor=TXT, lw=2))
a.plot([0, 10], [0, 0], color=TXT, lw=2); a.text(5, 0.8, "r = 10", ha="center", fontsize=12)
a.text(0, -15, "o raio cresce 2 cm/s → a faixa tracejada é o que a área ganha", ha="center", fontsize=11)
a.set_xlim(-16, 16); a.set_ylim(-17, 14); a.set_aspect("equal"); a.axis("off")

fig.suptitle("Missão T2 — Regras da derivada: soma, produto e cadeia", fontsize=18, weight="bold", color=TXT)
fig.tight_layout(rect=[0, 0, 1, 0.955])
saida = Path(__file__).resolve().parent.parent / "aulas" / "t2-regras-da-derivada" / "figuras.png"
fig.savefig(saida, dpi=150, facecolor="white")
print(f"Salvo em: {saida}")
