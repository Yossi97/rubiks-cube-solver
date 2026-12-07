// Rubik's Cube solver: Kociemba two-phase (kit baseline, cubejs) run on six
// views of each cube and the shortest solution kept.
//   - the cube as given, and its inverse (a different search, often much shorter)
//   - the same two, with the cube rotated so the R/L axis, then the F/B axis,
//     becomes the two-phase U/D axis
// Each search is a fixed node budget (2,000,000), never the clock, so two runs
// write identical bytes. Fallback: the baseline's first solution (max 22).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { allRotations, faceMap, inverseCube, invertMoves, remapMoves, rotateFacelets } from './rot.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const NODES = 2000000;

const invMap = (m: number[]): number[] => { const inv = new Array(6); m.forEach((v, i) => { inv[v] = i; }); return inv; };

initTables();

// One rotation per phase-1 axis: the first rotation (in fixed order) that
// brings U, R, F respectively onto the U face.
const rotations = [0, 1, 2].map((oldFace) => {
  const R = allRotations().find((r) => faceMap(r)[oldFace] === 0);
  if (!R) throw new Error('no rotation for axis ' + oldFace);
  return R;
});

for (const id of readdirSync(I).sort()) {
  const s = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(s);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  let best: number[] | null = null;
  for (const R of rotations) {
    const fm = faceMap(R);
    const back = invMap(fm);
    const rotated = Cube.fromFacelets(rotateFacelets(s, R));
    if (rotated === null) throw new Error(`${id}: rotation names no cube`);
    const views: { c: Cube; conv: (m: number[]) => number[] }[] = [
      { c: rotated, conv: (m) => remapMoves(m, back) },
      { c: new Cube(inverseCube(rotated)), conv: (m) => remapMoves(invertMoves(m), back) },
    ];
    for (const v of views) {
      const r = solve(v.c, { maxLength: 22, nodes: NODES });
      if (!r.moves) continue;
      const mv = v.conv(r.moves);
      if (!cube.clone().apply(mv).isSolved()) continue;
      if (best === null || mv.length < best.length) best = mv;
    }
  }
  if (best === null) {
    const r = solve(cube, { maxLength: 22, first: true });
    best = r.moves ?? [];
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.map(moveName).join(' ') + '\n');
}
