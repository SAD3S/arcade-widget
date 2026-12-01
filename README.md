# Arcade

Un widget de bureau avec 10 mini-jeux, pour **macOS** et **Windows** : même page de jeux, mêmes visuels, même ressenti.

Loops · Flow · Goose Run · Snake · Maze · Blocks · Bricks (avec boss) · Mines · Stack · Dodge, plus un **défi du jour** (Loops, Bricks, Flow, Dodge) avec série de jours.

- Verre flouté qui suit le mode clair/sombre, tailles alignées sur les widgets macOS (1, 2, 3 blocs…)
- Se place sur la même grille que les widgets Apple, se lance au démarrage
- ⌥⇧A (Mac) / Alt+Maj+A (Windows) pour le passer au premier plan et jouer
- Économe : rien ne tourne au repos, pause automatique quand le widget est caché ou que l'ordinateur se met en veille

## Structure

| Fichier | Rôle |
|---|---|
| `index.html` | Tous les jeux (HTML/Canvas, sans dépendance) — partagé par les deux versions |
| `main.swift`, `build.sh` | Coque macOS (AppKit + WKWebView), app universelle Apple Silicon/Intel |
| `windows/` | Coque Windows (Electron) : `main.js`, `preload.js`, `build-win.sh` |
| `share.sh` | Construit les deux versions et crée `Arcade.zip` sur le bureau |
| `test_*.js` | Tests des jeux (`node test_loops.js`, etc.) |

## Construire

```bash
./build.sh                 # macOS : installe ~/Applications/Arcade.app et la lance
cd windows && npm install  # une fois
./windows/build-win.sh     # Windows : windows/dist/Arcade-Windows/Arcade.exe
./share.sh                 # les deux + Arcade.zip
```

Installation pour un ami : voir `LISEZMOI.txt`.
