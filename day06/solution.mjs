// Advent of Code 2026 - Day 6: Obscured Airfield
// The manual is the edge list of an N x N grid graph with arbitrary IDs.
// Find the ID of the light at the exact middle of the grid.
//
// No need to lay out the grid: BFS from a corner A gives Manhattan-style
// distance d1 = row + col. BFS from an ADJACENT corner C (d1(C) = N-1)
// gives d2 = row + (N-1-col). The middle is the unique node with
// d1 = d2 = N-1 (it forces row = col = (N-1)/2).
import { readInputLines } from '../lib/input.mjs'

function parseGraph (lines) {
  const adj = new Map()
  for (const line of lines) {
    const parts = line.split('-')
    const a = parts[0]
    const neighbors = parts[1].split(',')
    if (!adj.has(a)) adj.set(a, new Set())
    for (const b of neighbors) {
      if (!adj.has(b)) adj.set(b, new Set())
      adj.get(a).add(b)
      adj.get(b).add(a)
    }
  }
  return adj
}

function bfs (adj, start) {
  const dist = new Map([[start, 0]])
  let frontier = [start]
  while (frontier.length > 0) {
    const next = []
    for (const u of frontier) {
      for (const v of adj.get(u)) {
        if (!dist.has(v)) {
          dist.set(v, dist.get(u) + 1)
          next.push(v)
        }
      }
    }
    frontier = next
  }
  return dist
}

function findMiddle (lines) {
  const adj = parseGraph(lines)
  const n = Math.round(Math.sqrt(adj.size))
  if (n * n !== adj.size) throw new Error(`not a square grid: ${adj.size} nodes`)
  const corners = [...adj.keys()].filter(k => adj.get(k).size === 2)
  if (corners.length !== 4) throw new Error(`expected 4 corners, got ${corners.length}`)
  const dA = bfs(adj, corners[0])
  const adjacent = corners.find(c => c !== corners[0] && dA.get(c) === n - 1)
  const dC = bfs(adj, adjacent)
  const middles = [...dA.keys()].filter(v => dA.get(v) === n - 1 && dC.get(v) === n - 1)
  if (middles.length !== 1) throw new Error(`expected 1 middle, got ${middles.length}`)
  return middles[0]
}

// Abstract grid coordinates for every node: A (first corner) acts as
// (0,0); an adjacent corner C at distance N-1 acts as (0,N-1). Then
// r = (d1 + d2 - (N-1)) / 2 and c = d1 - r.
function abstractCoords (lines) {
  const adj = parseGraph(lines)
  const n = Math.round(Math.sqrt(adj.size))
  if (n * n !== adj.size) throw new Error(`not a square grid: ${adj.size} nodes`)
  const corners = [...adj.keys()].filter(k => adj.get(k).size === 2)
  if (corners.length !== 4) throw new Error(`expected 4 corners, got ${corners.length}`)
  const dA = bfs(adj, corners[0])
  const adjacent = corners.find(c => c !== corners[0] && dA.get(c) === n - 1)
  const dC = bfs(adj, adjacent)
  const coords = new Map()
  for (const [v, d1] of dA) {
    const d2 = dC.get(v)
    const r = (d1 + d2 - (n - 1)) / 2
    if (!Number.isInteger(r) || r < 0 || r >= n) {
      throw new Error(`bad coords for ${v}: d1=${d1} d2=${d2}`)
    }
    coords.set(v, [r, d1 - r])
  }
  return { coords, n }
}

// The 8 dihedral matrices as functions.
const DIHEDRAL = [
  [[1, 0], [0, 1]], [[-1, 0], [0, -1]], [[0, 1], [-1, 0]], [[0, -1], [1, 0]],
  [[1, 0], [0, -1]], [[-1, 0], [0, 1]], [[0, 1], [1, 0]], [[0, -1], [-1, 0]]
].map(m => p => [m[0][0] * p[0] + m[0][1] * p[1], m[1][0] * p[0] + m[1][1] * p[1]])

function locate (lines, anchors, targetId) {
  const { coords } = abstractCoords(lines)
  const ids = Object.keys(anchors)
  const g1 = coords.get(ids[0])
  for (const M of DIHEDRAL) {
    // candidate translation so that anchors[ids0] = M(g1) + t
    const t = M(g1)
    const tt = [anchors[ids[0]][0] - t[0], anchors[ids[0]][1] - t[1]]
    let ok = true
    for (const id of ids) {
      const mp = M(coords.get(id))
      const want = anchors[id]
      if (mp[0] + tt[0] !== want[0] || mp[1] + tt[1] !== want[1]) { ok = false; break }
    }
    if (ok) {
      const p = M(coords.get(String(targetId)))
      return [p[0] + tt[0], p[1] + tt[1]]
    }
  }
  throw new Error('no orientation fits the anchors')
}

function part1 () {
  return findMiddle(readInputLines(import.meta.url))
}

function part2 () {
  // Real anchors given in the statement for our input.
  const anchors = { 1: [47, 30], 2: [29, 59], 3: [56, 35] }
  const [r, c] = locate(readInputLines(import.meta.url), anchors, 2026)
  return `${r},${c}`
}

// Sanity check against the statement's worked example.
const example = [
  '7-8', '6-9,8', '1-4,6', '5-7,6,2', '9-2,4', '3-1', '8-3'
]
const got = findMiddle(example)
if (got !== '6') {
  console.error(`FAIL example: got ${got}, expected 6`)
  process.exit(1)
}
console.log('example OK (middle = 6)')

// Part 2 example: ID 1 at 11,20; ID 2 at 10,22; ID 3 at 12,20 -> ID 7 at 12,22.
const exampleAnchors = { 1: [11, 20], 2: [10, 22], 3: [12, 20] }
const got7 = locate(example, exampleAnchors, 7)
if (got7[0] !== 12 || got7[1] !== 22) {
  console.error(`FAIL part2 example: got ${got7}, expected 12,22`)
  process.exit(1)
}
console.log('part2 example OK (ID 7 at 12,22)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
