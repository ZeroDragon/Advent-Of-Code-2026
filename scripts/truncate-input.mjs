#!/usr/bin/env node
// Trunca un input de AoC al ~50% para uso como demo en el repo público.
//
// Regla: conserva líneas completas mientras no se supere la mitad de los
// bytes; si una sola línea supera la mitad (input de una línea), la corta
// a mitad de línea. Lee de stdin y escribe a stdout.
//
// Se usa como filtro `clean` de git (ver .gitattributes y el README) para
// que el input completo viva solo en el working tree, nunca en commits.
'use strict'

process.stdin.setEncoding('utf8')
let data = ''
process.stdin.on('data', chunk => { data += chunk })
process.stdin.on('end', () => process.stdout.write(truncate(data)))

function truncate (input) {
  const half = Math.floor(input.length / 2)
  const raw = input.replace(/\n$/, '')
  const lines = raw.split('\n')
  const kept = []
  let size = 0
  for (const line of lines) {
    const add = line.length + 1
    if (size + add > half) {
      // La primera línea sola ya supera la mitad: se corta a mitad de línea.
      if (kept.length === 0) return line.slice(0, half) + '\n'
      break
    }
    kept.push(line)
    size += add
  }
  return kept.join('\n') + '\n'
}
