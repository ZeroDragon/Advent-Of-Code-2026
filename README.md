# Advent of Code 2026

Progreso de Zero Dragon — Node.js (sin dependencias).

| Día | Título | Parte 1 | Parte 2 |
|-----|--------|---------|---------|
| 1 | Dusty Shed | ⭐ | ⭐ |
| 2 | Fulminating Farmland | ⭐ | ⭐ |
| 3 | Foggy Forest | ⭐ | ⭐ |
| 4 | Perilous Pier | ⭐ | ⭐ |
| 5 | Rhythmic Factory | ⭐ | ⭐ |
| 6 | Obscured Airfield | ⭐ | ⭐ |
| 7 | Lava Flows | ⭐ | ⭐ |
| 8 | Word Pass | ⭐ | ⭐ |
| 9 | Peaceful Parlor | ⭐ | ⭐ |
| 10 | Icy Expanse | ⭐ | ⭐ |

## Estructura

- `dayNN/input.txt` — input personalizado descargado de adventofcode.com
- `dayNN/notes.md` — resumen del enunciado
- `dayNN/solution.mjs` — solución ESM en Node.js: `npm run dayNN -- [1|2]`
- `lib/input.mjs` — utilidades compartidas: `readInput`, `readInputLines`,
  `readInputNumbers` (cada solución lee su `input.txt` vía `import.meta.url`)

Estilo: StandardJS (sin semicolons) — `npm run lint` / `npm run lint:fix`.
Módulos ESM (`"type": "module"`), extensiones `.mjs`.

## Inputs truncados al 50%

Por el espíritu del evento, los inputs completos **no se suben al repo**:
un filtro `clean` de git (`.gitattributes` → `filter=aocinput`) reduce
cada `dayNN/input.txt` a ~50% (líneas completas hasta la mitad de los
bytes; inputs de una sola línea se cortan a mitad) en cada commit. El
input completo vive solo en el working tree local.

El filtro se configura por clonación (una vez):

    git config filter.aocinput.clean "node scripts/truncate-input.mjs"

Nota: no hagas `git checkout -- dayNN/input.txt` — perderías el input
completo local (se puede re-descargar de adventofcode.com).
