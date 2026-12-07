// Advent of Code 2026 - Day 5: Rhythmic Factory
// BFS over microwave button presses, up to 3 presses from 0; sum the
// DISTINCT reachable values.
import { readInput } from '../lib/input.mjs'

const buttons = readInput(import.meta.url)
  .trim()
  .split(/\s+/)
  .map(tok => tok.slice(1, -1)) // strip [ ]

function apply (val, btn) {
  if (btn === 'oct') return parseInt(val.toString(8), 10)
  if (btn === 'bksp') {
    const s = String(val)
    return s.length === 1 ? 0 : Number(s.slice(0, -1))
  }
  if (btn.includes('->')) {
    const [a, b] = btn.split('->')
    const s = String(val).replaceAll(a, b)
    return s === '' ? 0 : Number(s)
  }
  if (btn.startsWith('*')) return val * Number(btn.slice(1))
  if (btn.startsWith('/')) return Math.floor(val / Number(btn.slice(1)))
  // append: [A]
  const s = String(val)
  return s === '0' ? Number(btn) : Number(s + btn)
}

function reachableSum (btns, maxPresses) {
  const seen = new Set([0])
  let level = new Set([0])
  for (let press = 1; press <= maxPresses; press++) {
    const next = new Set()
    for (const v of level) {
      for (const b of btns) next.add(apply(v, b))
    }
    for (const v of next) seen.add(v)
    level = next
  }
  let sum = 0
  for (const v of seen) sum += v
  return { sum, count: seen.size }
}

function part1 () {
  return reachableSum(buttons, 3).sum
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
}

// Sanity check against the statement's worked example.
const exampleButtons = ['9', '*9', '/2', '1->9', 'oct', 'bksp']
const ex = reachableSum(exampleButtons, 3)
if (ex.sum !== 4268 || ex.count !== 22) {
  console.error(`FAIL example: got sum ${ex.sum}, count ${ex.count}; expected 4268 / 22`)
  process.exit(1)
}
console.log('example OK (sum 4268, 22 values)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
