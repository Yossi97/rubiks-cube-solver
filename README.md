# rubiks-cube-solver

Kociemba two-phase solver (kit baseline, cubejs 1.3.2, MIT — see NOTICE) run on
six views of each cube — the cube and its inverse, each rotated so the U/D,
R/L and F/B axes in turn become the two-phase axis — keeping the shortest
solution found within a fixed node budget (2,000,000 per search, deterministic).

Entry point: `main.ts` reads `/input/<id>/cube.txt` and writes
`/output/<id>/solution.txt` for every instance.
