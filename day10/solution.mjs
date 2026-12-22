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

function broadcastStep (grid, robots, dir) {
  // Broadcast: every robot moves one cell in `dir` if it is able to do so;
  // otherwise it stays. A robot is "able" when its target is inside the map
  // and not a crystal. Two robots may never occupy the same tile at tick
  // end (puzzle rule), so movers compete for a tile: branch on who gets it
  // (and on both staying). A mover frees its tile for followers (chains).
  // Returns the list of distinct successor states.
  const H = grid.length
  const W = grid[0].length
  const [dr, dc] = dir
  const n = robots.length
  const want = robots.map(([r, c]) => {
    const nr = r + dr
    const nc = c + dc
    return (nr >= 0 && nr < H && nc >= 0 && nc < W && grid[nr][nc] !== '#')
      ? [nr, nc]
      : [r, c]
  })
  const out = []
  const seen = new Set()
  const rec = (blocked) => {
    // settle transitively: a mover's tile is only free if it really moves
    let changed = true
    while (changed) {
      changed = false
      for (let i = 0; i < n; i++) {
        if (blocked[i]) continue
        const t = want[i].join(',')
        for (let j = 0; j < n; j++) {
          if (blocked[j] && robots[j].join(',') === t) {
            blocked[i] = true
            changed = true
            break
          }
        }
      }
    }
    // find a competing pair: two movers with the same target
    for (let i = 0; i < n; i++) {
      if (blocked[i]) continue
      for (let j = i + 1; j < n; j++) {
        if (blocked[j]) continue
        if (want[i][0] === want[j][0] && want[i][1] === want[j][1]) {
          if (out.length > 64) return
          // branch: i gets the tile, j gets it, or both stay put
          let b = blocked.slice()
          b[j] = true
          rec(b)
          b = blocked.slice()
          b[i] = true
          rec(b)
          b = blocked.slice()
          b[i] = true
          b[j] = true
          rec(b)
          return
        }
      }
    }
    const next = robots.map((p, i) => blocked[i] ? p : want[i])
    // no-overlap invariant (swaps are fine: nobody shares a tile)
    const cells = new Set(next.map(p => p.join(',')))
    if (cells.size !== n) return
    const k = next.map(p => p.join(',')).join(';')
    if (!seen.has(k)) {
      seen.add(k)
      out.push(next)
    }
  }
  rec(new Array(n).fill(false))
  return out
}

function bfsBroadcast (grid, starts, cap = 4000) {
  // A* over joint states (sorted sets of occupied cells; robots are
  // identical). Heuristic: bottleneck assignment — the minimum over
  // injective robot->shelter assignments of the MAXIMUM robot->shelter
  // distance. Admissible and consistent: one broadcast instruction moves
  // every robot at most one step, so h changes by at most 1 per move.
  const H = grid.length
  const W = grid[0].length
  const idx = (r, c) => r * W + c
  const cell = i => [Math.floor(i / W), i % W]

  // heuristic: bottleneck assignment — the minimum over injective
  // robot->shelter assignments of the MAXIMUM robot->shelter distance.
  // The goal requires every robot in its own (distinct) shelter, so the
  // injective restriction is required; h is admissible (each robot needs
  // at least its assigned distance within k instructions) and consistent
  // (one broadcast instruction moves every robot at most one step).
  // Per-cell distance to each shelter, via one BFS per shelter.
  const shelters = []
  grid.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === 'S') shelters.push(idx(r, c))
  })
  const INF = Infinity
  const distToShelter = (s) => {
    const dist = new Array(H * W).fill(INF)
    dist[s] = 0
    let frontier = [s]
    while (frontier.length > 0) {
      const next = []
      for (const i of frontier) {
        const [r, c] = cell(i)
        for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const nr = r + dr
          const nc = c + dc
          if (nr < 0 || nr >= H || nc < 0 || nc >= W) continue
          if (grid[nr][nc] === '#' || dist[idx(nr, nc)] !== INF) continue
          dist[idx(nr, nc)] = dist[i] + 1
          next.push(idx(nr, nc))
        }
      }
      frontier = next
    }
    return dist
  }
  const shelterDists = shelters.map(distToShelter)

  // smallest t such that the bipartite graph {edges with dist <= t} has a
  // perfect matching (Kuhn's algorithm per threshold)
  const bottleneck = (state) => {
    const n = state.length
    const m = shelters.length
    if (n > m) return INF
    const edges = []
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const d = shelterDists[j][state[i]]
        if (d !== INF) edges.push([i, j, d])
      }
    }
    if (edges.length < n) return INF
    const thresholds = [...new Set(edges.map(e => e[2]))].sort((a, b) => a - b)
    const matchable = (t) => {
      const adj = new Map()
      for (const [i, j, d] of edges) {
        if (d <= thresholds[t]) {
          if (!adj.has(i)) adj.set(i, [])
          adj.get(i).push(j)
        }
      }
      if (adj.size < n) return false
      const matchR = new Map()
      const tryKuhn = (i, visited) => {
        const list = adj.get(i) ?? []
        for (const j of list) {
          if (visited.has(j)) continue
          visited.add(j)
          if (!matchR.has(j) || tryKuhn(matchR.get(j), visited)) {
            matchR.set(j, i)
            return true
          }
        }
        return false
      }
      for (let i = 0; i < n; i++) {
        if (!tryKuhn(i, new Set())) return false
      }
      return true
    }
    if (!matchable(thresholds.length - 1)) return INF
    let lo = 0
    let hi = thresholds.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (matchable(mid)) hi = mid
      else lo = mid + 1
    }
    return thresholds[lo]
  }

  const key = s => s.join(',')
  const isGoal = s => s.every(i => grid[cell(i)[0]][cell(i)[1]] === 'S')

  // binary min-heap on f = g + h
  const heap = []
  const heapPush = (f, state, g) => {
    heap.push({ f, state, g })
    let i = heap.length - 1
    while (i > 0) {
      const p = (i - 1) >> 1
      if (heap[p].f <= heap[i].f) break
      ;[heap[p], heap[i]] = [heap[i], heap[p]]
      i = p
    }
  }
  const heapPop = () => {
    const top = heap[0]
    const last = heap.pop()
    if (heap.length > 0) {
      heap[0] = last
      let i = 0
      for (;;) {
        const l = 2 * i + 1
        const r = l + 1
        let m = i
        if (l < heap.length && heap[l].f < heap[m].f) m = l
        if (r < heap.length && heap[r].f < heap[m].f) m = r
        if (m === i) break
        ;[heap[m], heap[i]] = [heap[i], heap[m]]
        i = m
      }
    }
    return top
  }

  const start = starts.map(([r, c]) => idx(r, c)).sort((a, b) => a - b)
  if (isGoal(start)) return 0
  // best-g per state (NOT a hard closed set): a state can be first
  // generated via a worse path, so we must allow re-generation with a
  // better g and skip stale heap entries on pop. Marking visited at
  // generation time breaks optimality even with a consistent heuristic.
  const bestG = new Map([[key(start), 0]])
  heapPush(bottleneck(start), start, 0)
  let expanded = 0
  while (heap.length > 0) {
    const { state, g } = heapPop()
    const k0 = key(state)
    if (g > bestG.get(k0)) continue // stale heap entry
    expanded++
    if (expanded > 3000000) throw new Error('A*: demasiado grande')
    if (isGoal(state)) return g
    for (const dir of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      for (const ns of broadcastStep(grid, state.map(cell), dir)) {
        const packed = ns.map(([r, c]) => idx(r, c)).sort((a, b) => a - b)
        const k = key(packed)
        const ng = g + 1
        const known = bestG.get(k)
        if (known !== undefined && ng >= known) continue
        bestG.set(k, ng)
        const nh = bottleneck(packed)
        if (nh === Infinity || ng + nh > cap) continue
        heapPush(ng + nh, packed, ng)
      }
    }
  }
  return -1
}

function part2 () {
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
    const starts = []
    region.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) if (row[c] === '@') starts.push([r, c])
    })
    product *= BigInt(bfsBroadcast(region, starts))
  }
  return product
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

// Part 2 example: broadcast mode -> 21 * 16 * 34 = 11424
let product2 = 1n
for (const grid of example) product2 *= BigInt(bfsBroadcast(grid, parseStarts(grid)))
if (product2 !== 11424n) {
  console.error(`FAIL part2 example: got ${product2}, expected 11424`)
  process.exit(1)
}
console.log('part2 example OK (21 * 16 * 34 = 11424)')

function parseStarts (grid) {
  const starts = []
  grid.forEach((row, r) => {
    for (let c = 0; c < row.length; c++) if (row[c] === '@') starts.push([r, c])
  })
  return starts
}

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
