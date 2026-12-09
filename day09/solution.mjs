// Advent of Code 2026 - Day 9: Peaceful Parlor
// Constraint propagation: each damaged tile ('.') must be one of 6 trace
// shapes, each connecting exactly 2 directions. A direction is possible iff
// the neighbor exists, is not an obstruction, and (is undeduced OR is an
// assigned trace connecting back). A direction is required when an assigned
// neighbor points at us. When exactly one shape fits, assign it and cascade.
'use strict'
import { readInputLines } from '../lib/input.mjs'

const DIRS = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }
const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' }
const SHAPES = {
  '|': ['up', 'down'],
  '-': ['left', 'right'],
  F: ['down', 'right'],
  7: ['down', 'left'],
  L: ['up', 'right'],
  J: ['up', 'left']
}
const COST = { '|': 2, '-': 3, F: 5, 7: 7, L: 11, J: 13 }

function deduce (grid) {
  const rows = grid.length
  const cols = grid[0].length
  const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : null)

  const pointsAt = (r, c, toward) => {
    // does the assigned trace at (r,c) connect in direction `toward`?
    const ch = grid[r][c]
    return SHAPES[ch] && SHAPES[ch].includes(toward)
  }

  let changed = true
  while (changed) {
    changed = false
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (grid[r][c] !== '.') continue
        const required = []
        const possible = []
        for (const [d, [dr, dc]] of Object.entries(DIRS)) {
          const n = at(r + dr, c + dc)
          if (n === null || n === '#') continue
          if (n === '.') { possible.push(d); continue }
          if (pointsAt(r + dr, c + dc, OPP[d])) {
            possible.push(d)
            required.push(d)
          }
        }
        const fit = Object.keys(SHAPES).filter(ch => {
          const dirs = SHAPES[ch]
          return required.every(d => dirs.includes(d)) &&
            dirs.every(d => possible.includes(d))
        })
        if (fit.length === 1) {
          const row = grid[r].split('')
          row[c] = fit[0]
          grid[r] = row.join('')
          changed = true
        }
      }
    }
  }
  return grid
}

function printTime (grid) {
  let total = 0
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const ch = grid[r][c]
      if (COST[ch]) total += COST[ch] * (1 + r + 1000 * c)
    }
  }
  return total
}

function part1 () {
  const grid = readInputLines(import.meta.url)
  deduce(grid)
  return String(printTime(grid))
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
}

// --- self-tests against the statement's examples ---
const ex2 = ['F-7', '|#|', 'L-J']
if (printTime(ex2) !== 50104) {
  console.error(`FAIL example2: got ${printTime(ex2)}, expected 50104`)
  process.exit(1)
}
console.log('example2 OK (50104)')

const ex3in = [
  '..........',
  '.|.F..|...',
  '..|....-..',
  '...L.F-..J',
  'L...#...-.',
  '.....-...|',
  '..7#L..|..',
  '|.........',
  '..||..-.-.',
  '..........'
]
const ex3want = [
  'F7F-.....7',
  '|||F..|L..',
  '..||FJL-..',
  '...LJF-..J',
  'L..7#L..-7',
  'F..JF-.F7|',
  '|F7#L..|||',
  '|||F...JLJ',
  '||||..---7',
  'LJLJL----J'
]
const ex3got = deduce([...ex3in])
if (ex3got.join('\n') !== ex3want.join('\n')) {
  console.error('FAIL example3 board:')
  for (let i = 0; i < ex3got.length; i++) {
    if (ex3got[i] !== ex3want[i]) console.error(`row ${i}: got ${ex3got[i]} | want ${ex3want[i]}`)
  }
  process.exit(1)
}
if (printTime(ex3got) !== 1853455) {
  console.error(`FAIL example3 total: got ${printTime(ex3got)}, expected 1853455`)
  process.exit(1)
}
console.log('example3 OK (board + 1853455)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
