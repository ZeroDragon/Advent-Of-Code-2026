// Advent of Code 2026 - Day 8: Word Pass
// Extension algorithm: on step N (1-indexed), take the N letters starting at
// position N (1-indexed), reverse them, append to the end of the string.
// After the string is long enough, the password is read at `start` (1-indexed)
// with `len` letters.
'use strict'
import { readInputLines } from '../lib/input.mjs'

const lines = readInputLines(import.meta.url)
const seed = lines[0].split(': ')[1]
const start = Number(lines[1].split(': ')[1])
const len = Number(lines[2].split(': ')[1])

function extend (seedStr, targetLen) {
  let s = seedStr
  let step = 1
  while (s.length < targetLen) {
    const slice = s.slice(step - 1, step - 1 + step) // step letters from pos step
    s += [...slice].reverse().join('')
    step++
  }
  return s
}

function passwordFrom (seedStr, start, len) {
  const s = extend(seedStr, start + len - 1)
  return s.slice(start - 1, start - 1 + len)
}

function part1 () {
  return passwordFrom(seed, start, len)
}

function part2 () {
  return passwordBig(seed, BigInt(start) + 100000000000000n, BigInt(len))
}

function passwordBig (seedStr, startBig, lenBig) {
  // Part 2: start += 1e14 — way beyond simulation. But the char at global
  // position p (created at step N, block offset q = p - L_{N-1}) is the
  // char at position 2N - q of the PREVIOUS string, and 2N - q < p always,
  // so a memoized recursion bottoms out at the seed in a few dozen steps.
  const seedLen = seedStr.length
  const memo = new Map()

  // L_N = seedLen + N*(N+1)/2 (length after step N)
  const lengthAfter = n => BigInt(seedLen) + n * (n + 1n) / 2n

  function charAt (p) {
    // p: BigInt, 1-indexed
    if (p <= BigInt(seedLen)) return seedStr[Number(p) - 1]
    const cached = memo.get(p)
    if (cached !== undefined) return cached
    // smallest step N with lengthAfter(N) >= p
    const target = p - BigInt(seedLen)
    let n = BigInt(Math.floor((Math.sqrt(8 * Number(target) + 1) - 1) / 2))
    while (lengthAfter(n) < p) n++
    while (n > 1n && lengthAfter(n - 1n) >= p) n--
    const Lprev = BigInt(seedLen) + (n - 1n) * n / 2n
    const q = p - Lprev // block offset, 1-indexed
    const ch = charAt(2n * n - q)
    memo.set(p, ch)
    return ch
  }

  let out = ''
  for (let i = 0n; i < lenBig; i++) {
    out += charAt(startBig + i)
  }
  return out
}

// Sanity check against the statement's worked example.
const ex = passwordFrom('abcde', 60, 8)
if (ex !== 'dceacbed') {
  console.error(`FAIL example: got ${ex}, expected dceacbed`)
  process.exit(1)
}
console.log('example OK (password dceacbed)')

// Part 2 example: start 60 + 1e14, len 8 -> edebcaac
const ex2 = passwordBig('abcde', BigInt(60) + 100000000000000n, 8n)
if (ex2 !== 'edebcaac') {
  console.error(`FAIL part2 example: got ${ex2}, expected edebcaac`)
  process.exit(1)
}
console.log('part2 example OK (password edebcaac)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
