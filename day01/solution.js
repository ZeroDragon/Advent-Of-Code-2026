// Advent of Code 2026 - Day 1: Dusty Shed
// Part 1: Multiply together the three IDs which appear most often.
// Part 2: (unlock after part 1)
'use strict';
const fs = require('fs');
const path = require('path');

const ids = fs
  .readFileSync(path.join(__dirname, 'input.txt'), 'utf8')
  .split('\n')
  .filter((l) => l.trim().length > 0)
  .map(Number);

function part2() {
  // Part 2: multiply the three IDs which appear LEAST often.
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  const bottom3 = [...counts.entries()]
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([id]) => id);
  console.log('bottom 3 ids:', bottom3);
  return bottom3.reduce((acc, n) => acc * n, 1);
}

function part1() {
  const counts = new Map();
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1);
  const top3 = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id);
  console.log('top 3 ids:', top3);
  return top3.reduce((acc, n) => acc * n, 1);
}

const part = process.argv[2] === '2' ? 2 : 1;
console.log(part === 1 ? part1() : part2());
