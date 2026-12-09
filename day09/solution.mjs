// Advent of Code 2026 - Day 9: Peaceful Parlor
// Part 1: constraint propagation to deduce trace shapes ('.' tiles).
//   A direction is possible iff the neighbor exists, is not an obstruction,
//   and (is undeduced OR is an assigned trace connecting back). A direction
//   is required when an assigned neighbor points at us. Unique fit -> assign.
// Part 2: repair every '.' so ALL traces form a single closed loop.
//   Backtracking search with:
//   - mutual-connection arc consistency on dot-dot edges: if every candidate
//     shape of A points at B, B must point back; if none does, B must not
//     point at A,
//   - MRV cell selection (fewest candidates, most assigned neighbors),
//   - union-find with rollback over used edges to prune premature cycles.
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

// --- part 1: deduce as much as possible (monotone, no backtracking) ---
function deduce (grid) {
  const rows = grid.length
  const cols = grid[0].length
  const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : null)

  const pointsAt = (r, c, toward) => {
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

// --- part 2: repair everything into one single closed loop ---
// dir bits: up=1, down=2, left=4, right=8
const SH_LIST = ['|', '-', 'F', '7', 'L', 'J']
const SH_DIRS = [3, 12, 10, 6, 9, 5]
const DDELTA = [[-1, 0], [1, 0], [0, -1], [0, 1]]
const OPPBIT = [2, 1, 8, 4]

function solveLoop (grid) {
  const rows = grid.length
  const cols = grid[0].length
  const N = rows * cols

  const kind = new Int8Array(N) // 0 dot, 1 trace, 2 obstruction
  const dirs = new Int8Array(N) // dir mask of assigned traces
  const cand = new Int8Array(N) // candidate shape bitmask (6 bits) for dots
  let obstructions = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c]
      const i = r * cols + c
      if (ch === '#') { kind[i] = 2; obstructions++ } else if (ch === '.') { kind[i] = 0 } else { kind[i] = 1; dirs[i] = SH_DIRS[SH_LIST.indexOf(ch)] }
    }
  }
  const T = N - obstructions // every non-obstruction tile joins the loop

  const parent = new Int32Array(N)
  for (let i = 0; i < N; i++) parent[i] = i
  const journal = []
  let usedEdges = 0
  let failed = false

  const rollbackTo = base => {
    while (journal.length > base) {
      const e = journal.pop()
      if (e[0] === 'p') parent[e[1]] = e[2]
      else if (e[0] === 'k') { kind[e[1]] = e[2]; dirs[e[1]] = e[3] } else if (e[0] === 'c') cand[e[1]] = e[2]
      else if (e[0] === 'e') usedEdges = e[1]
    }
  }

  const dirty = new Set()
  const markDirty = i => { if (kind[i] === 0) dirty.add(i) }

  const neighborIdx = (i, bit) => {
    const r = Math.floor(i / cols)
    const c = i % cols
    const d = bit === 1 ? 0 : bit === 2 ? 1 : bit === 4 ? 2 : 3
    const nr = r + DDELTA[d][0]
    const nc = c + DDELTA[d][1]
    return nr < 0 || nr >= rows || nc < 0 || nc >= cols ? -1 : nr * cols + nc
  }

  const findRoot = x => {
    let r = x
    while (parent[r] !== r) r = parent[r]
    let cur = x
    while (parent[cur] !== r) {
      const next = parent[cur]
      journal.push(['p', cur, parent[cur]])
      parent[cur] = r
      cur = next
    }
    return r
  }

  const countEdge = (i, j) => {
    journal.push(['e', usedEdges])
    usedEdges++
    const ra = findRoot(i)
    const rb = findRoot(j)
    if (ra === rb) {
      // this edge closes a loop; it must be THE final full cycle
      if (usedEdges < T) failed = true
      return
    }
    journal.push(['p', rb, parent[rb]])
    parent[rb] = ra
  }

  const assign = (i, shapeIdx) => {
    journal.push(['k', i, kind[i], dirs[i]])
    kind[i] = 1
    dirs[i] = SH_DIRS[shapeIdx]
    const dm = dirs[i]
    for (let bit = 1, k = 0; bit <= 8; bit <<= 1, k++) {
      if (!(dm & bit)) continue
      const j = neighborIdx(i, bit)
      if (j < 0 || kind[j] === 2) { failed = true; return }
      if (kind[j] === 1) {
        if (!(dirs[j] & OPPBIT[k])) { failed = true; return } // not mutual
        countEdge(i, j)
        if (failed) return
      }
      markDirty(j)
    }
  }

  const popcount6 = x => {
    let n = 0
    while (x) { x &= x - 1; n++ }
    return n
  }

  const recompute = i => {
    if (kind[i] !== 0) return
    // (a) constraints from assigned neighbors
    let req = 0
    let forb = 0
    for (let bit = 1, k = 0; bit <= 8; bit <<= 1, k++) {
      const j = neighborIdx(i, bit)
      if (j < 0 || kind[j] === 2) { forb |= bit; continue }
      if (kind[j] === 1) {
        if (dirs[j] & OPPBIT[k]) req |= bit
        else forb |= bit
      }
    }
    let nc = 0
    for (let s = 0; s < 6; s++) {
      const dm = SH_DIRS[s]
      if ((dm & forb) === 0 && (dm & req) === req) nc |= 1 << s
    }
    nc &= cand[i]
    if (nc !== cand[i]) {
      journal.push(['c', i, cand[i]])
      cand[i] = nc
      if (nc === 0) { failed = true; return }
    }
    if (popcount6(cand[i]) === 1) {
      let s = 0
      while (!(cand[i] & (1 << s))) s++
      assign(i, s)
      return
    }
    // (b) mutual arc consistency toward dot neighbors, from union/inter of
    // our own candidate directions
    let unionD = 0
    let interD = 15
    for (let s = 0; s < 6; s++) {
      if (!(cand[i] & (1 << s))) continue
      unionD |= SH_DIRS[s]
      interD &= SH_DIRS[s]
    }
    for (let bit = 1, k = 0; bit <= 8; bit <<= 1, k++) {
      const j = neighborIdx(i, bit)
      if (j < 0 || kind[j] !== 0) continue
      const back = OPPBIT[k] // dir bit from j's perspective toward i
      let kill = 0
      for (let s = 0; s < 6; s++) {
        if (!(cand[j] & (1 << s))) continue
        const dm = SH_DIRS[s]
        if ((interD & bit) && !(dm & back)) kill |= 1 << s // must point back
        if (!(unionD & bit) && (dm & back)) kill |= 1 << s // must not point here
      }
      if (kill) {
        const nj = cand[j] & ~kill
        if (nj !== cand[j]) {
          journal.push(['c', j, cand[j]])
          cand[j] = nj
          if (nj === 0) { failed = true; return }
          markDirty(j)
        }
      }
    }
  }

  const processQueue = () => {
    let guard = 0
    while (dirty.size > 0) {
      if (failed) return
      if (++guard > 100000) throw new Error('propagation did not settle')
      const items = [...dirty]
      dirty.clear()
      for (const i of items) recompute(i)
    }
  }

  // --- init ---
  for (let i = 0; i < N; i++) {
    if (kind[i] !== 0) continue
    journal.push(['c', i, 0])
    cand[i] = 63
  }
  for (let i = 0; i < N; i++) {
    if (failed) break
    if (kind[i] !== 1) continue
    for (let bit = 1, k = 0; bit <= 8; bit <<= 1, k++) {
      if (!(dirs[i] & bit)) continue
      const j = neighborIdx(i, bit)
      if (j < 0 || kind[j] !== 1) continue
      if (!(dirs[j] & OPPBIT[k])) { failed = true; break } // fixed trace points at a fixed trace that doesn't return
      if (i < j) countEdge(i, j)
    }
  }
  for (let i = 0; i < N; i++) markDirty(i)
  processQueue()
  if (failed) return null

  // --- backtracking search ---
  const dfs = () => {
    processQueue()
    if (failed) return false
    let best = -1
    let bestN = 99
    let bestAnch = -1
    for (let i = 0; i < N; i++) {
      if (kind[i] !== 0) continue
      const n = popcount6(cand[i])
      if (n === 0) { failed = true; return false }
      if (n > bestN) continue
      let anch = 0
      for (let bit = 1; bit <= 8; bit <<= 1) {
        const j = neighborIdx(i, bit)
        if (j >= 0 && kind[j] === 1) anch++
      }
      if (n < bestN || anch > bestAnch) { bestN = n; bestAnch = anch; best = i }
    }
    if (best === -1) return usedEdges === T
    const base = journal.length
    for (let s = 0; s < 6; s++) {
      if (!(cand[best] & (1 << s))) continue
      assign(best, s)
      markDirty(best)
      if (!failed && dfs()) return true
      rollbackTo(base)
      failed = false
      dirty.clear()
      for (let i = 0; i < N; i++) if (kind[i] === 0) dirty.add(i)
    }
    return false
  }

  if (!dfs()) return null

  const out = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      line += kind[i] === 2 ? '#' : kind[i] === 0 ? '.' : SH_LIST[SH_DIRS.indexOf(dirs[i])]
    }
    out.push(line)
  }
  return out
}

function verifyLoop (grid) {
  // the repaired board must be a single closed loop over every trace tile:
  // no dots left, every connection mutual, degree exactly 2, one component
  const rows = grid.length
  const cols = grid[0].length
  const at = (r, c) => (r >= 0 && r < rows && c >= 0 && c < cols ? grid[r][c] : '#')
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = grid[r][c]
      if (ch === '.') throw new Error(`unrepaired tile at ${r},${c}`)
      if (ch === '#') continue
      const dirs = SHAPES[ch]
      if (dirs.length !== 2) throw new Error(`bad shape ${ch} at ${r},${c}`)
      for (const d of dirs) {
        const [dr, dc] = DIRS[d]
        const n = at(r + dr, c + dc)
        if (!SHAPES[n] || !SHAPES[n].includes(OPP[d])) {
          throw new Error(`non-mutual connection at ${r},${c} toward ${d}`)
        }
      }
    }
  }
  // single component via flood fill over mutual edges
  const seen = new Set()
  let start = null
  for (let r = 0; r < rows && start === null; r++) {
    for (let c = 0; c < cols; c++) {
      if (SHAPES[grid[r][c]]) { start = [r, c]; break }
    }
  }
  const stack = [start]
  let traced = 0
  while (stack.length) {
    const [r, c] = stack.pop()
    const key = r * cols + c
    if (seen.has(key)) continue
    seen.add(key)
    traced++
    for (const d of SHAPES[grid[r][c]]) {
      const [dr, dc] = DIRS[d]
      stack.push([r + dr, c + dc])
    }
  }
  let totalTraces = 0
  for (const row of grid) for (const ch of row) if (SHAPES[ch]) totalTraces++
  if (traced !== totalTraces) {
    throw new Error(`loop covers ${traced} of ${totalTraces} traces - not a single circuit`)
  }
}

function part2 () {
  const grid = solveLoop(deduce(readInputLines(import.meta.url)))
  if (!grid) throw new Error('no solution found')
  verifyLoop(grid)
  return String(printTime(grid))
}

// --- self-tests ---
function runTests () {
  const ex2 = ['F-7', '|#|', 'L-J']
  if (printTime(ex2) !== 50104) throw new Error(`example2: got ${printTime(ex2)}, expected 50104`)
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
  const ex3deduced = deduce([...ex3in])
  if (ex3deduced.join('\n') !== ex3want.join('\n')) throw new Error('example3 deduced board mismatch')
  if (printTime(ex3deduced) !== 1853455) throw new Error(`example3: got ${printTime(ex3deduced)}, expected 1853455`)
  console.log('example3 OK (board + 1853455)')

  // part 2 example A: 6x6 partial board -> single loop, 662985
  const exA = [
    'F-7#F7',
    'L.....',
    'F..JF.',
    'L..7..',
    'F.....',
    'L-J#LJ'
  ]
  const exAwant = [
    'F-7#F7',
    'L7|FJ|',
    'FJLJFJ',
    'L7F7L7',
    'FJ|L7|',
    'L-J#LJ'
  ]
  const exAgot = solveLoop([...exA])
  if (!exAgot) throw new Error('exampleA: no solution found')
  if (exAgot.join('\n') !== exAwant.join('\n')) {
    for (let i = 0; i < exAgot.length; i++) {
      if (exAgot[i] !== exAwant[i]) console.error(`row ${i}: got ${exAgot[i]} | want ${exAwant[i]}`)
    }
    throw new Error('exampleA board mismatch')
  }
  if (printTime(exAgot) !== 662985) throw new Error(`exampleA: got ${printTime(exAgot)}, expected 662985`)
  console.log('exampleA OK (board + 662985)')

  // part 2 example B: deduced 10x10 -> single loop, 2663193
  const exBwant = [
    'F7F-7F7F-7',
    '|||FJ||L7|',
    '||||FJL-J|',
    '|LJLJF---J',
    'L--7#L---7',
    'F--JF-7F7|',
    '|F7#L7||||',
    '|||F7|LJLJ',
    '|||||L---7',
    'LJLJL----J'
  ]
  const exBgot = solveLoop([...ex3deduced])
  if (!exBgot) throw new Error('exampleB: no solution found')
  if (exBgot.join('\n') !== exBwant.join('\n')) {
    for (let i = 0; i < exBgot.length; i++) {
      if (exBgot[i] !== exBwant[i]) console.error(`row ${i}: got ${exBgot[i]} | want ${exBwant[i]}`)
    }
    throw new Error('exampleB board mismatch')
  }
  if (printTime(exBgot) !== 2663193) throw new Error(`exampleB: got ${printTime(exBgot)}, expected 2663193`)
  console.log('exampleB OK (board + 2663193)')
}

runTests()

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
