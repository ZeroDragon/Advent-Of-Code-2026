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
  return null // TODO: se desbloquea al resolver la parte 1
}

// Sanity check against the statement's worked example.
const ex = passwordFrom('abcde', 60, 8)
if (ex !== 'dceacbed') {
  console.error(`FAIL example: got ${ex}, expected dceacbed`)
  process.exit(1)
}
console.log('example OK (password dceacbed)')

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
