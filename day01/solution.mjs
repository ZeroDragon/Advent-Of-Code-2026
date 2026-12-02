// Advent of Code 2026 - Day 1: Dusty Shed
// Part 1: Multiply together the three IDs which appear most often.
// Part 2: Multiply together the three IDs which appear least often.
import { readInputNumbers } from '../lib/input.mjs'

const ids = readInputNumbers(import.meta.url)

function idCounts () {
  const counts = new Map()
  for (const id of ids) counts.set(id, (counts.get(id) ?? 0) + 1)
  return counts
}

function part1 () {
  const top3 = [...idCounts().entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([id]) => id)
  console.log('top 3 ids:', top3)
  return top3.reduce((acc, n) => acc * n, 1)
}

function part2 () {
  const bottom3 = [...idCounts().entries()]
    .sort((a, b) => a[1] - b[1])
    .slice(0, 3)
    .map(([id]) => id)
  console.log('bottom 3 ids:', bottom3)
  return bottom3.reduce((acc, n) => acc * n, 1)
}

const part = process.argv[2] === '2' ? 2 : 1
console.log(part === 1 ? part1() : part2())
