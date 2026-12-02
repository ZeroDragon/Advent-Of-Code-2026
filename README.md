# Advent of Code 2026

Progreso de Zero Dragon — Node.js (sin dependencias).

| Día | Título | Parte 1 | Parte 2 |
|-----|--------|---------|---------|
| 1 | Dusty Shed | ⭐ ⭐ | ⭐ ⭐ |
| 2 | Fulminating Farmland | ⭐ ⭐ | ⭐ ⭐ |

## Estructura

- `dayNN/input.txt` — input personalizado descargado de adventofcode.com
- `dayNN/notes.md` — resumen del enunciado
- `dayNN/solution.mjs` — solución ESM en Node.js: `npm run dayNN -- [1|2]`
- `lib/input.mjs` — utilidades compartidas: `readInput`, `readInputLines`,
  `readInputNumbers` (cada solución lee su `input.txt` vía `import.meta.url`)

Estilo: StandardJS (sin semicolons) — `npm run lint` / `npm run lint:fix`.
Módulos ESM (`"type": "module"`), extensiones `.mjs`.

No se hace push hasta que termine el evento global.
