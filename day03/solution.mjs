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

function countSquaresAnyRotation (rows) {
  // Squares with corners on lattice points, any rotation: for each ordered
  // pair of trees (A, B) treated as ADJACENT corners with v = B - A, the
  // square is {A, B, A + rot90(v), B + rot90(v)} (or with rot270). Dedupe
  // by corner set: every square is found 8 times (4 corners x 2 sides).
  const h = rows.length
  const w = rows[0].length
  const trees = []
  for (let r = 0; r < h; r++) {
    for (let c = 0; c < w; c++) {
      if (rows[r][c] === '#') trees.push([r, c])
    }
  }
  const seen = new Set()
  const inside = (r, c) => r >= 0 && r < h && c >= 0 && c < w && rows[r][c] === '#'
  for (const [r1, c1] of trees) {
    for (const [r2, c2] of trees) {
      if (r1 === r2 && c1 === c2) continue
      const dr = r2 - r1
      const dc = c2 - c1
      for (const [pr, pc] of [[-dc, dr], [dc, -dr]]) {
        const r3 = r1 + pr
        const c3 = c1 + pc
        const r4 = r2 + pr
        const c4 = c2 + pc
        if (inside(r3, c3) && inside(r4, c4)) {
          const key = [[r1, c1], [r2, c2], [r3, c3], [r4, c4]]
            .map(p => p.join(','))
            .sort()
            .join('|')
          seen.add(key)
        }
      }
    }
  }
  return seen.size
}

function part2 () {
  return countSquaresAnyRotation(grid)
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

// Part 2 examples (rotation allowed).
const examples2 = [
  ['#...#\n.....\n.....\n.....\n#...#', 1],
  ['.#...\n....#\n.....\n#....\n...#.', 1],
  ['..#..\n.....\n#...#\n.....\n..#..', 1],
  ['....#..\n.......\n#......\n.......\n......#\n.......\n..#....', 1],
  ['#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#', 6],
  ['..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#..', 6],
  ['#.###\n.##.#\n##.##\n.#.#.\n.##.#', 5],
  ['#######\n#######\n#######\n#######\n#######\n#######\n#######', 196]
]
let ok2 = true
for (const [map, expected] of examples2) {
  const got = countSquaresAnyRotation(map.split('\n'))
  if (got !== expected) {
    ok2 = false
    console.error(`FAIL2 ${JSON.stringify(map)}: got ${got}, expected ${expected}`)
  }
}
console.log(ok2 ? 'examples2 OK' : 'examples2 FAILED')
if (!ok2) process.exit(1)

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
