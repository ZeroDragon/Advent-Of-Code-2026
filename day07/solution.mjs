// Advent of Code 2026 - Day 7: Lava Flows
// Rules:
//   X is at x,y            -> 1*name = (x, y)
//   Y is +a,b from X       -> name - base = (a, b)
//   Z is between X and Y   -> 2*name - a - b = 0
// The input mixes resolvable chains with decoy rules, duplicated rules with
// the same delta from different bases (implying base == base), and affine
// constraints threading through undefined roots. Part 1 asks for SHOVEL,
// part 2 for X. Both are read off the same linear system (substitutive
// Gaussian elimination on doubles; results are exact integers).
import { readInputLines } from '../lib/input.mjs'

function parseRules (lines) {
  const rules = []
  const reAt = /^([A-Z0-9]+) is at (-?\d+),(-?\d+)$/
  const reFrom = /^([A-Z0-9]+) is ([+-]\d+),([+-]\d+) from ([A-Z0-9]+)$/
  const reBetween = /^([A-Z0-9]+) is between ([A-Z0-9]+) and ([A-Z0-9]+)$/
  for (const line of lines) {
    let m = line.match(reAt)
    if (m) {
      // self*name = const
      rules.push({ name: m[1], deps: [], self: 1, other: 0, const: [Number(m[2]), Number(m[3])] })
      continue
    }
    m = line.match(reFrom)
    if (m) {
      // name - base = (a, b)
      rules.push({ name: m[1], deps: [m[4]], self: 1, other: -1, const: [Number(m[2]), Number(m[3])] })
      continue
    }
    m = line.match(reBetween)
    if (m) {
      // 2*name - a - b = 0
      rules.push({ name: m[1], deps: [m[2], m[3]], self: 2, other: -1, const: [0, 0] })
      continue
    }
    throw new Error(`unparseable line: ${line}`)
  }
  return rules
}

// Build the affine system as rows { coeff: Map(name -> num), bx, by } where
// sum(coeff * var) = (bx, by). Solve for `target` by:
//   1. rows with exactly one unknown yield a value -> substitute everywhere
//   2. otherwise pick the row with `target` and fewest unknowns, express
//      target in terms of the others and substitute (Gauss step)
function solveFor (rules, target) {
  let rows = rules.map(r => {
    const coeff = new Map([[r.name, r.self]])
    r.deps.forEach((d, i) => coeff.set(d, (coeff.get(d) ?? 0) + r.other))
    return { coeff, bx: r.const[0], by: r.const[1] }
  })
  const known = new Map() // name -> [x, y]
  const deferred = [] // {name, expr: Map(name -> num), eConst: [x, y]}

  const substitute = (name, value) => {
    const next = []
    for (const row of rows) {
      const c = row.coeff.get(name)
      if (c === undefined) { next.push(row); continue }
      row.coeff.delete(name)
      row.bx -= c * value[0]
      row.by -= c * value[1]
      if (row.coeff.size === 0) {
        if (Math.abs(row.bx) > 1e-6 || Math.abs(row.by) > 1e-6) {
          throw new Error(`inconsistent system: ${row.bx},${row.by} != 0`)
        }
        continue
      }
      next.push(row)
    }
    rows = next
  }

  // evaluate deferred expressions when their variables become known
  const processDeferred = () => {
    let changed = true
    while (changed) {
      changed = false
      for (let i = 0; i < deferred.length; i++) {
        const d = deferred[i]
        let ready = true
        let x = d.eConst[0]
        let y = d.eConst[1]
        for (const [name, c] of d.expr) {
          const v = known.get(name)
          if (!v) { ready = false; break }
          x += c * v[0]
          y += c * v[1]
        }
        if (!ready) continue
        deferred.splice(i, 1)
        known.set(d.name, [x, y])
        substitute(d.name, [x, y])
        changed = true
        break
      }
    }
  }

  // Collect every unknown column in a deterministic elimination order,
  // then eliminate column by column. Eliminating a var records a deferred
  // expression (var = f(other vars)); deferred entries cascade as their
  // variables become known (back-substitution in any order).
  const columns = new Set()
  for (const row of rows) {
    for (const name of row.coeff.keys()) columns.add(name)
  }
  const eliminated = new Set()

  const sweep = () => {
    // resolve cascades: single-unknown rows and deferred expressions
    for (;;) {
      processDeferred()
      if (known.has(target)) return
      let progressed = false
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i]
        if (row.coeff.size !== 1) continue
        const [name, c] = [...row.coeff.entries()][0]
        const value = [row.bx / c, row.by / c]
        known.set(name, value)
        rows.splice(i, 1)
        substitute(name, value)
        progressed = true
        break
      }
      if (!progressed) break
    }
    processDeferred()
  }

  sweep()
  for (const col of columns) {
    if (known.has(col) || eliminated.has(col)) continue
    sweep()
    if (known.has(col)) { eliminated.add(col); continue }
    // pick the row containing this column with fewest unknowns
    let bestRow = -1
    let bestSize = Infinity
    for (let i = 0; i < rows.length; i++) {
      if (rows[i].coeff.has(col) && rows[i].coeff.size < bestSize) {
        bestSize = rows[i].coeff.size
        bestRow = i
      }
    }
    if (bestRow === -1) continue // column vanished via earlier elimination
    const row = rows[bestRow]
    const cT = row.coeff.get(col)
    // col = (const - sum(c_i * var_i)) / cT
    const expr = new Map()
    for (const [name, c] of row.coeff) {
      if (name !== col) expr.set(name, -c / cT)
    }
    const eConst = [row.bx / cT, row.by / cT]
    deferred.push({ name: col, expr, eConst })
    eliminated.add(col)
    rows.splice(bestRow, 1)
    const next = []
    for (const r of rows) {
      const c = r.coeff.get(col)
      if (c === undefined) { next.push(r); continue }
      r.coeff.delete(col)
      for (const [name, ce] of expr) {
        r.coeff.set(name, (r.coeff.get(name) ?? 0) + c * ce)
      }
      r.bx -= c * eConst[0]
      r.by -= c * eConst[1]
      next.push(r)
    }
    rows = next
    sweep()
    if (known.has(target)) return known.get(target)
  }
  sweep()
  if (known.has(target)) return known.get(target)
  throw new Error(`${target} is not determined by the system`)
}

function solveLocation (lines, name) {
  const rules = parseRules(lines)
  const [x, y] = solveFor(rules, name)
  if (!Number.isInteger(x) || !Number.isInteger(y)) {
    throw new Error(`${name} is not at integer coordinates: ${x},${y}`)
  }
  return `${x},${y}`
}

function part1 () {
  return solveLocation(readInputLines(import.meta.url), 'SHOVEL')
}

function part2 () {
  // Part 2: the barrel was buried under a giant X. X appears exactly once
  // ("NP is +7,-216 from X"), but NP has a second definition with the same
  // delta from WTRPVS -> X == WTRPVS; likewise GVT from WTRPVS and DMQ
  // with the same delta -> WTRPVS == DMQ. The linear system propagates the
  // chain of equalities until it anchors, so just solve for X.
  return solveLocation(readInputLines(import.meta.url), 'X')
}

// Sanity check against the statement's worked example (part 1).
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
const got = solveLocation(example, 'SHOVEL')
if (got !== '10185,13797') {
  console.error(`FAIL example: got ${got}, expected 10185,13797`)
  process.exit(1)
}
console.log('example OK (SHOVEL at 10185,13797)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
