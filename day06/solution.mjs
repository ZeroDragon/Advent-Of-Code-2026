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

function part1 () {
  return findMiddle(readInputLines(import.meta.url))
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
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

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
