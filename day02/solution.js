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
  return null; // TODO: se desbloquea al resolver la parte 1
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
