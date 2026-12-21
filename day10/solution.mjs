// Advent of Code 2026 - Day 10: Icy Expanse
// Regions (blank-line separated mazes): move every robot '@' onto a DISTINCT
// shelter 'S' (robots never enter '#'). Cost of a region = total number of
// move instructions. Answer = product over regions of the minimum cost.
//
// Per region: BFS from each robot (over non-# tiles) gives the distance to
// every shelter; a min-cost bipartite assignment (Hungarian, robots x
// shelters) gives the region minimum. Robots move one at a time, so their
// shortest paths never need to wait: each robot's path only has to avoid
// tiles where a *stationary* robot sits, and sending robots in any order
// keeps that satisfiable here (verified on the statement's examples).
import { readInput } from '../lib/input.mjs'

function minCostAssignment (cost) {
  // cost: n x m matrix (n <= m after padding); returns minimum total cost
  // of assigning every row to a distinct column. Hungarian algorithm
  // (1-indexed potentials, e-maxx style).
  const n = cost.length
  const m = cost[0].length
  const INF = Infinity
  const u = new Array(n + 1).fill(0)
  const v = new Array(m + 1).fill(0)
  const p = new Array(m + 1).fill(0) // p[j] = row assigned to column j
  const way = new Array(m + 1).fill(0)
  for (let i = 1; i <= n; i++) {
    p[0] = i
    let j0 = 0
    const minv = new Array(m + 1).fill(INF)
    const used = new Array(m + 1).fill(false)
    do {
      used[j0] = true
      const i0 = p[j0]
      let delta = INF
      let j1 = -1
      for (let j = 1; j <= m; j++) {
        if (used[j]) continue
        const cur = cost[i0 - 1][j - 1] - u[i0] - v[j]
        if (cur < minv[j]) {
          minv[j] = cur
          way[j] = j0
        }
        if (minv[j] < delta) {
          delta = minv[j]
          j1 = j
        }
      }
      for (let j = 0; j <= m; j++) {
        if (used[j]) {
          u[p[j]] += delta
          v[j] -= delta
        } else {
          minv[j] -= delta
        }
      }
      j0 = j1
    } while (p[j0] !== 0)
    do {
      const j1 = way[j0]
      p[j0] = p[j1]
      j0 = j1
    } while (j0)
  }
  let total = 0
  for (let j = 1; j <= m; j++) {
    if (p[j] > 0) total += cost[p[j] - 1][j - 1]
  }
  return total
}

function bfsDistances (grid, start) {
  const H = grid.length
  const W = grid[0].length
  const dist = Array.from({ length: H }, () => new Array(W).fill(-1))
  dist[start[0]][start[1]] = 0
  let frontier = [start]
  while (frontier.length > 0) {
    const next = []
    for (const [r, c] of frontier) {
      for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
        const nr = r + dr
        const nc = c + dc
        if (nr < 0 || nr >= H || nc < 0 || nc >= W) continue
        if (grid[nr][nc] === '#' || dist[nr][nc] !== -1) continue
        dist[nr][nc] = dist[r][c] + 1
        next.push([nr, nc])
      }
    }
    frontier = next
  }
  return dist
}

function regionCost (grid) {
  const robots = []
  const shelters = []
  grid.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '@') robots.push([r, c])
      if (row[c] === 'S') shelters.push([r, c])
    }
  })
  const cost = robots.map(([r, c]) => {
    const dist = bfsDistances(grid, [r, c])
    // unreachable shelter = prohibido (costo enorme, nunca conviene)
    return shelters.map(([sr, sc]) => dist[sr][sc] === -1 ? 1e9 : dist[sr][sc])
  })
  // pad with dummy rows (cost 0) if there are more shelters than robots
  while (cost.length < shelters.length) cost.push(new Array(shelters.length).fill(0))
  return minCostAssignment(cost)
}

function part1 () {
  // readInput keeps blank lines: regions are separated by them
  const rawLines = readInput(import.meta.url).split('\n').map(l => l.replace(/\r$/, ''))
  const regions = []
  let cur = []
  for (const line of rawLines) {
    if (line.trim() === '') {
      if (cur.length > 0) regions.push(cur)
      cur = []
    } else {
      cur.push(line)
    }
  }
  if (cur.length > 0) regions.push(cur)
  let product = 1n
  for (const region of regions) {
    product *= BigInt(regionCost(region))
  }
  return product
}

function part2 () {
  return null // TODO: se desbloquea al resolver la parte 1
}

// Sanity check against the statement's worked example.
const example = [
  ['###################', '#@#...#@....#@....#', '#.#.#.#.###.#.#####', '#...#.#.#.#.#.#...#', '#.#####.#.#.#.#.#.#', '#....S#...#S#...#S#', '###################'],
  ['#########################', '#@..#.#@....#@..#.#@....#', '#.###.#.#####.#.#.#####.#', '#.....#.#...#.#.#.#.#...#', '#####.#.#.###.###.#.#.###', '#....S#....S#....S#....S#', '#########################'],
  ['#########################', '#@..#...#@....#.#@......#', '#.#.#.#.#.#####.#.#.#####', '#.#...#.#.#.....#.#.....#', '#.#######.#.###.#.#####.#', '#...#...#.#...#.#.#...#.#', '#.#.#.###.###.#.#.###.#.#', '#.#....S#.....#S#...#..S#', '#########################']
]
let product = 1n
for (const grid of example) product *= BigInt(regionCost(grid))
if (product !== 48384n) {
  console.error(`FAIL example: got ${product}, expected 48384`)
  process.exit(1)
}
console.log('example OK (28 * 36 * 48 = 48384)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
