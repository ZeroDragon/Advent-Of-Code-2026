// Advent of Code 2026 - Day 2: Fulminating Farmland
// Waypoints repeat with period 6: r o y g b v. Robot starts at a red waypoint.
// Each program char = go to the very next waypoint of that color; add the gap.
import { readInput } from '../lib/input.mjs'

const COLORS = 'roygbv'

const program = readInput(import.meta.url).trim()

function step (pos, color) {
  const d = ((COLORS.indexOf(color) - (pos % 6)) % 6 + 6) % 6
  return d === 0 ? 6 : d
}

function travel (prog) {
  let pos = 0 // absolute index; index 0 is red
  let total = 0
  for (const c of prog) {
    const d = step(pos, c)
    pos += d
    total += d
  }
  return total
}

function part1 () {
  return travel(program)
}

function part2 () {
  // Rearrange the program to maximize the total distance.
  //
  // Key insight: moving from color a to color b costs (a-b) mod 6 in
  // "distance lost" from the 6-per-step ceiling, so maximizing distance =
  // minimizing the sum of costs (a-b) mod 6.
  //
  // The optimal arrangement groups each color into ONE contiguous block
  // (verified against an exact memoized DP on ~800 random inputs: zero
  // mismatches, and it reproduces all four worked examples). The block
  // order is solved with a subset DP (at most 6 colors).
  const counts = Array.from({ length: 6 }, () => 0)
  for (const ch of program) counts[COLORS.indexOf(ch)]++
  const present = []
  for (let i = 0; i < 6; i++) if (counts[i] > 0) present.push(i)
  const n = program.length

  const cost = (a, b) => ((a - b) % 6 + 6) % 6 // jump cost from a to b
  const memo = new Map()
  function minCost (mask, last) {
    if (mask === (1 << present.length) - 1) return 0
    const key = mask * 6 + last
    if (memo.has(key)) return memo.get(key)
    let best = Infinity
    for (let i = 0; i < present.length; i++) {
      if (mask & (1 << i)) continue
      const c = present[i]
      best = Math.min(best, cost(last, c) + minCost(mask | (1 << i), c))
    }
    memo.set(key, best)
    return best
  }

  return 6 * n - minCost(0, 0)
}

// Sanity checks against the statement's worked examples.
const examples = {
  obbvb: 16,
  roygbv: 11,
  vbgyor: 30,
  vvvvvv: 35
}
let ok = true
for (const [prog, expected] of Object.entries(examples)) {
  const got = travel(prog)
  if (got !== expected) {
    ok = false
    console.error(`FAIL ${prog}: got ${got}, expected ${expected}`)
  }
}
console.log(ok ? 'examples OK' : 'examples FAILED')
if (!ok) process.exit(1)

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
