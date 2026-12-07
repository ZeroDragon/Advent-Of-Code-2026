// Advent of Code 2026 - Day 7: Lava Flows
// Resolve location definitions to find the SHOVEL coordinates.
// Three rule forms:
//   X is at x,y
//   Y is +a,b from X      (relative)
//   Z is between X and Y  (midpoint)
// Fixpoint resolution: propagate everything resolvable; names with several
// definitions must agree (the input has decoys and duplicates).
import { readInputLines } from '../lib/input.mjs'

function parseRules (lines) {
  const rules = [] // { name, deps: [], compute(values) -> [x, y] }
  const reAt = /^([A-Z0-9]+) is at (-?\d+),(-?\d+)$/
  const reFrom = /^([A-Z0-9]+) is ([+-]\d+),([+-]\d+) from ([A-Z0-9]+)$/
  const reBetween = /^([A-Z0-9]+) is between ([A-Z0-9]+) and ([A-Z0-9]+)$/
  for (const line of lines) {
    let m = line.match(reAt)
    if (m) {
      rules.push({ name: m[1], deps: [], compute: () => [Number(m[2]), Number(m[3])] })
      continue
    }
    m = line.match(reFrom)
    if (m) {
      const da = Number(m[2])
      const db = Number(m[3])
      const base = m[4]
      rules.push({
        name: m[1],
        deps: [base],
        compute: (v) => {
          const b = v.get(base)
          return [b[0] + da, b[1] + db]
        }
      })
      continue
    }
    m = line.match(reBetween)
    if (m) {
      const x = m[2]
      const y = m[3]
      rules.push({
        name: m[1],
        deps: [x, y],
        compute: (v) => {
          const a = v.get(x)
          const b = v.get(y)
          return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        }
      })
      continue
    }
    throw new Error(`unparseable line: ${line}`)
  }
  return rules
}

function resolveAll (lines) {
  const rules = parseRules(lines)
  const values = new Map() // name -> [x, y]
  let pending = rules
  while (pending.length > 0) {
    const stillPending = []
    let progress = false
    for (const rule of pending) {
      if (rule.deps.every(d => values.has(d))) {
        const v = rule.compute(values)
        const prev = values.get(rule.name)
        if (prev && (prev[0] !== v[0] || prev[1] !== v[1])) {
          throw new Error(`conflicting definitions for ${rule.name}: ${prev} vs ${v}`)
        }
        values.set(rule.name, v)
        progress = true
      } else {
        stillPending.push(rule)
      }
    }
    if (!progress) break // remaining rules are cyclic or reference unknown names
    pending = stillPending
  }
  return values
}

function part1 () {
  const values = resolveAll(readInputLines(import.meta.url))
  const shovel = values.get('SHOVEL')
  if (!shovel) throw new Error('SHOVEL could not be resolved')
  if (!Number.isInteger(shovel[0]) || !Number.isInteger(shovel[1])) {
    throw new Error(`SHOVEL is not at integer coordinates: ${shovel}`)
  }
  return `${shovel[0]},${shovel[1]}`
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
}

// Sanity check against the statement's worked example.
const example = [
  'A is at 10606,13707',
  'B is +17,-161 from A',
  'C is -91,+60 from D',
  'E is at 10379,13888',
  'G is +0,-0 from H',
  'SHOVEL is between F and C',
  'F is at 9960,13817',
  'D is between E and B'
]
const got = part1For(example)
function part1For (lines) {
  const values = resolveAll(lines)
  return `${values.get('SHOVEL')[0]},${values.get('SHOVEL')[1]}`
}
if (got !== '10185,13797') {
  console.error(`FAIL example: got ${got}, expected 10185,13797`)
  process.exit(1)
}
console.log('example OK (SHOVEL at 10185,13797)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
