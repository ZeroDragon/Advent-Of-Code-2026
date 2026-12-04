// Advent of Code 2026 - Day 3: Foggy Forest
// Count grid-aligned squares whose four corners are all trees ('#').
// Sides and interior may contain anything.
import { readInputLines } from '../lib/input.mjs'

const grid = readInputLines(import.meta.url)

function countSquares (rows) {
  const h = rows.length
  const w = rows[0].length
  const isTree = (r, c) => rows[r][c] === '#'
  let count = 0
  for (let s = 1; s < Math.min(h, w); s++) {
    for (let r = 0; r + s < h; r++) {
      for (let c = 0; c + s < w; c++) {
        if (isTree(r, c) && isTree(r, c + s) && isTree(r + s, c) && isTree(r + s, c + s)) count++
      }
    }
  }
  return count
}

function part1 () {
  return countSquares(grid)
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
}

// Sanity checks against the statement's worked examples.
const examples = [
  ['#...#\n.....\n.....\n.....\n#...#', 1],
  ['.#..#\n.....\n.....\n.#..#\n.....', 1],
  ['.....\n.....\n.##..\n.##..\n.....', 1],
  ['#.###\n.##.#\n##.##\n.#.#.\n.##.#', 1],
  ['#..#\n.##.\n.##.\n#..#', 2],
  ['#...#\n.....\n..#.#\n.....\n#.#.#', 2],
  ['#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#', 2],
  ['.##..\n.##.#\n.....\n#.##.\n..##.', 2],
  ['#.#.#\n.....\n#.#.#\n.....\n#.#.#', 5],
  ['#####\n#####\n#####\n#####\n#####', 30]
]
let ok = true
for (const [map, expected] of examples) {
  const got = countSquares(map.split('\n'))
  if (got !== expected) {
    ok = false
    console.error(`FAIL ${JSON.stringify(map)}: got ${got}, expected ${expected}`)
  }
}
console.log(ok ? 'examples OK' : 'examples FAILED')
if (!ok) process.exit(1)

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
