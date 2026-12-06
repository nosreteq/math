# Gera a figura estatica da Missao D5. Pode rodar de qualquer pasta: python scripts/figuras_d5.py
# -*- coding: utf-8 -*-
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle, Polygon, FancyArrowPatch

AZUL, VERM, VERDE, LARANJA, CINZA, TXT = "#2563eb", "#dc2626", "#059669", "#d97706", "#9ca3af", "#111827"
fig, ax = plt.subplots(2, 2, figsize=(13, 10))
fig.patch.set_facecolor("white")


def titulo(a, t):
    a.set_title(t, fontsize=13.5, weight="bold", color=TXT, pad=10)


# 1. a escada
a = ax[0, 0]
titulo(a, "1. A escada de 10: 2,5 m = 250 cm")
nomes = ["km", "hm", "dam", "m", "dm", "cm", "mm"]
for k, n in enumerate(nomes):
    a.add_patch(Rectangle((k, 0), 1, 7 - k, facecolor="#fde68a" if n == "m" else ("#dbeafe" if n == "cm" else "#fffdf7"), edgecolor=TXT, lw=1.5))
    a.text(k + 0.5, 7 - k - 0.45, n, ha="center", fontsize=13, weight="bold", color=TXT)
a.add_patch(FancyArrowPatch((3.5, 4.4), (5.5, 2.4), connectionstyle="arc3,rad=-0.4", arrowstyle="-|>", mutation_scale=18, color=AZUL, lw=2.5))
a.text(5.6, 4.3, "× 10 × 10\n= × 100", fontsize=12, color=AZUL, weight="bold")
a.set_xlim(-0.2, 7.2); a.set_ylim(0, 7.6); a.axis("off")

# 2. o metro quadrado
a = ax[0, 1]
titulo(a, "2. 1 m² = 10 × 10 dm² = 100 dm² (= 10.000 cm²)")
for i in range(10):
    for j in range(10):
        a.add_patch(Rectangle((i, j), 1, 1, facecolor="#bfdbfe" if j == 0 else "white", edgecolor=CINZA, lw=0.8))
a.add_patch(Rectangle((0, 0), 10, 10, facecolor="none", edgecolor=TXT, lw=2.5))
a.text(5, -0.8, "1 m", ha="center", fontsize=12, color=TXT)
a.set_xlim(-1, 11); a.set_ylim(-1.6, 10.6); a.set_aspect("equal"); a.axis("off")

# 3. o metro cubico
a = ax[1, 0]
titulo(a, "3. 1 m³ = 10 × 10 × 10 cubinhos de 1 L = 1.000 L")
n, dx, dy = 10, 0.55, 0.35
P = lambda x, y, z: (x + y * dx, z + y * dy)
for i in range(n):
    for j in range(n):
        a.add_patch(Polygon([P(i, 0, j), P(i + 1, 0, j), P(i + 1, 0, j + 1), P(i, 0, j + 1)], facecolor="#93c5fd", edgecolor=TXT, lw=0.4))
        a.add_patch(Polygon([P(i, j, n), P(i + 1, j, n), P(i + 1, j + 1, n), P(i, j + 1, n)], facecolor="#dbeafe", edgecolor=TXT, lw=0.4))
        a.add_patch(Polygon([P(n, i, j), P(n, i + 1, j), P(n, i + 1, j + 1), P(n, i, j + 1)], facecolor="#60a5fa", edgecolor=TXT, lw=0.4))
a.set_xlim(-1, 17); a.set_ylim(-1, 15); a.set_aspect("equal"); a.axis("off")

# 4. Fermi: a conta de agua
a = ax[1, 1]
titulo(a, "4. Fermi: uma família de 4 por mês ≈ 18.000 L")
partes = [("banho", 8 * 10 * 4 * 30), ("descarga", 5 * 6 * 4 * 30), ("cozinha", 20 * 4 * 30), ("roupa e limpeza", 25 * 4 * 30)]
for k, (nome, v) in enumerate(partes):
    a.barh(len(partes) - 1 - k, v, color=AZUL, height=0.55)
    a.text(v + 150, len(partes) - 1 - k, f"{v:,} L".replace(",", "."), va="center", fontsize=11, color=TXT)
a.set_yticks(range(len(partes))); a.set_yticklabels([p[0] for p in partes][::-1], fontsize=11)
a.set_xlim(0, 13000)
for s in ["top", "right"]:
    a.spines[s].set_visible(False)
a.tick_params(axis="x", labelsize=10)

fig.suptitle("Missão D5 — Unidades e estimativa", fontsize=18, weight="bold", color=TXT)
fig.tight_layout(rect=[0, 0, 1, 0.955])
saida = Path(__file__).resolve().parent.parent / "aulas" / "d5-unidades-e-estimativa" / "figuras.png"
fig.savefig(saida, dpi=150, facecolor="white")
print(f"Salvo em: {saida}")
