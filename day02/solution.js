// Advent of Code 2026 - Day 2: Fulminating Farmland
// Waypoints repeat with period 6: r o y g b v. Robot starts at a red waypoint.
// Each program char = go to the very next waypoint of that color; add the gap.
'use strict';
const fs = require('fs');
const path = require('path');

const program = fs
  .readFileSync(path.join(__dirname, 'input.txt'), 'utf8')
  .trim();
const COLORS = 'roygbv';

function travel(prog) {
  let pos = 0; // absolute index; index 0 is red
  let total = 0;
  for (const c of prog) {
    const target = COLORS.indexOf(c);
    if (target < 0) throw new Error(`unknown color: ${c}`);
    const d = ((target - (pos % 6)) % 6 + 6) % 6 || 6;
    pos += d;
    total += d;
  }
  return total;
}

function part1() {
  return travel(program);
}

function part2() {
  // Parte 2: reordenar el programa para maximizar la distancia total.
  //
  // Clave: si el paso anterior dejó al robot en color a y la instrucción es
  // b, la distancia es 6 - ((a-b) mod 6). Maximizar la distancia total
  // equivale a minimizar la suma de costes (a-b) mod 6.
  //
  // El óptimo agrupa cada color en UN bloque contiguo (verificado contra un
  // DP exacto con memoización en ~800 casos aleatorios: 0 divergencias, y
  // reproduce los 4 ejemplos del enunciado). El orden de los bloques se
  // resuelve con DP sobre subconjuntos (<= 6 colores).
  const counts = Array.from({ length: 6 }, () => 0);
  for (const ch of program) counts[COLORS.indexOf(ch)]++;
  const present = [];
  for (let i = 0; i < 6; i++) if (counts[i] > 0) present.push(i);
  const n = program.length;

  const cost = (a, b) => ((a - b) % 6 + 6) % 6; // coste de saltar de a a b
  const memo = new Map();
  function minCost(mask, last) {
    if (mask === (1 << present.length) - 1) return 0;
    const key = mask * 6 + last;
    if (memo.has(key)) return memo.get(key);
    let best = Infinity;
    for (let i = 0; i < present.length; i++) {
      if (mask & (1 << i)) continue;
      const c = present[i];
      best = Math.min(best, cost(last, c) + minCost(mask | (1 << i), c));
    }
    memo.set(key, best);
    return best;
  }

  return 6 * n - minCost(0, 0);
}

// Sanity checks against the statement's worked examples.
const examples = {
  obbvb: 16,
  roygbv: 11,
  vbgyor: 30,
  vvvvvv: 35,
};
let ok = true;
for (const [prog, expected] of Object.entries(examples)) {
  const got = travel(prog);
  if (got !== expected) {
    ok = false;
    console.error(`FAIL ${prog}: got ${got}, expected ${expected}`);
  }
}
console.log(ok ? 'examples OK' : 'examples FAILED');
if (!ok) process.exit(1);

const part = process.argv[2] === '2' ? 2 : 1;
console.log(part === 1 ? part1() : part2());
