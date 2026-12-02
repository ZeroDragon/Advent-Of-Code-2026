// Librería local: utilidades para leer los inputs de cada día.
//
// Uso desde la solución de un día:
//   import { readInput, readInputLines, readInputNumbers } from '../lib/input.mjs'
//   const input = readInput(import.meta.url)           // string crudo
//   const lines = readInputLines(import.meta.url)      // líneas no vacías
//   const nums = readInputNumbers(import.meta.url)     // líneas como Number
'use strict'

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

function dayDir (moduleUrl) {
  return dirname(fileURLToPath(moduleUrl))
}

/** Contenido crudo del input del día (o de otro archivo junto a la solución). */
export function readInput (moduleUrl, file = 'input.txt') {
  return readFileSync(join(dayDir(moduleUrl), file), 'utf8')
}

/** Líneas del input, sin líneas vacías. */
export function readInputLines (moduleUrl, file = 'input.txt') {
  return readInput(moduleUrl, file)
    .split('\n')
    .filter(line => line.trim().length > 0)
}

/** Líneas del input convertidas a Number. */
export function readInputNumbers (moduleUrl, file = 'input.txt') {
  return readInputLines(moduleUrl, file).map(Number)
}
