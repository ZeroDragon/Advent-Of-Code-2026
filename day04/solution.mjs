// Advent of Code 2026 - Day 4: Perilous Pier
// Each barcode is a string over "roygbv" with '?' wildcards. The printer
// repeats the instruction sequence cyclically to fill the barcode length;
// the cost is the sequence length. So the cost of a barcode is its minimum
// consistent period k: every residue class mod k must have all its KNOWN
// characters equal ('?' imposes nothing).
import { readInputLines } from '../lib/input.mjs'

const barcodes = readInputLines(import.meta.url)

function minInstructions (code) {
  const L = code.length
  const known = []
  for (let i = 0; i < L; i++) {
    if (code[i] !== '?') known.push(i)
  }
  if (known.length === 0) return 1
  for (let k = 1; k <= L; k++) {
    const first = new Int32Array(k).fill(-1)
    let ok = true
    for (let t = 0; t < known.length; t++) {
      const p = known[t]
      const r = p % k
      if (first[r] === -1) {
        first[r] = p
      } else if (code[p] !== code[first[r]]) {
        ok = false // two different known colors share a residue class
        break
      }
    }
    if (ok) return k
  }
  return L
}

function part1 () {
  let total = 0
  for (const code of barcodes) total += minInstructions(code)
  return total
}

function part2 () {
  // Part 2: the whole "list" was ONE barcode with stray newlines — join
  // every line and find its minimum consistent period.
  return minInstructions(barcodes.join(''))
}

// Sanity checks against the statement's worked examples.
const examples = [
  ['rgbrgbrgbr', 3],
  ['?rv', 2],
  ['o??v???y', 5],
  ['??bg?v??', 4],
  ['??b?????', 1],
  ['???', 1]
]
let ok = true
let sum = 0
for (const [code, expected] of examples) {
  const got = minInstructions(code)
  if (got !== expected) {
    ok = false
    console.error(`FAIL ${code}: got ${got}, expected ${expected}`)
  }
  sum += got
}
if (sum !== 16) {
  ok = false
  console.error(`FAIL example total: got ${sum}, expected 16`)
}
// Regression tests for the trap the statement examples don't cover: two
// KNOWN chars in the same residue class separated only by '?'s. A naive
// adjacent-pairs check (code[i] vs code[i-k]) misses these.
const traps = [
  // k=2 works: "ab" repeated matches 'a' at 0 and 'b' at 3. A naive
  // adjacent check at k=3 would wrongly accept 3.
  ['a??b??', 2],
  // idx0='a' and idx6='b' share class 0 mod 3 with only '?' between them
  // -> k=3 infeasible; correct minimum is 4.
  ['a?????b', 4]
]
for (const [code, expected] of traps) {
  const got = minInstructions(code)
  if (got !== expected) {
    ok = false
    console.error(`FAIL trap ${code}: got ${got}, expected ${expected}`)
  }
}
console.log(ok ? 'examples OK' : 'examples FAILED')
if (!ok) process.exit(1)

// Part 2 example: the joined document is one giant barcode (min 16).
const giantExample = [
  'rro??', '?g', '?g???', '??r?????', '??g?', '??', 'yy?v?o', '???v',
  'b?g??', '?y??v?or', '????r?o', '??', '?????', '?r??v?r'
].join('')
const gotGiant = minInstructions(giantExample)
if (gotGiant !== 16) {
  ok = false
  console.error(`FAIL giant example: got ${gotGiant}, expected 16`)
}
console.log(ok ? 'examples OK' : 'examples FAILED')
if (!ok) process.exit(1)

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
