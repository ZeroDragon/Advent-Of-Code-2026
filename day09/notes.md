# Day 9: Peaceful Parlor

Rejilla de tuberías dañadas: hay que deducir la forma de los tramos `.`
por propagación de restricciones.

## Reglas de deducción (validadas contra los ejemplos)

- Formas y sus 2 conexiones: `|` arriba/abajo, `-` izq/der, `F` abajo/der,
  `7` abajo/izq, `L` arriba/der, `J` arriba/izq.
- Una dirección es **posible** si el vecino existe, no es `#`, y (el vecino
  es dañado `.` **o** es una traza ya asignada que conecta de vuelta).
  Apuntar a una traza asignada que no conecta de vuelta se considera
  imposible (confirmado por el ejemplo grande: deduce `L` en (1,7) solo con
  esta regla estricta).
- Una dirección es **obligatoria** si un vecino asignado apunta hacia aquí.
- Forma candidata: obligatorias ⊆ dirs(forma) ⊆ posibles. Con una única
  candidata se asigna y se propaga hasta punto fijo.

## Parte 1

- Pregunta: ¿microsegundos de imprimir la placa semi-reparada?
- Costo = costo base × factor de posición; factor = 1 + fila + 1000·col.
- Solo suman las trazas conocidas (deducidas o intactas); ni `#` ni `.`
  sin deducir.
- Ejemplo 3×3 → 50104; ejemplo 10×10 → 1853455 (tablero deducido
  idéntico al publicado en el enunciado).

## Parte 2

Reparar TODOS los `.` para que las trazas formen **un solo circuito
cerrado** (conexiones mutuas y un único ciclo con todas las trazas).

- Backtracking con:
  - Consistencia de arco sobre aristas punto-punto: si TODAS las formas
    candidatas de A apuntan a B, B debe conectar de vuelta; si NINGUNA lo
    hace, B no puede apuntar a A.
  - Selección MRV (menos candidatos, más vecinos asignados).
  - Union-find con rollback sobre las aristas usadas: si una arista cierra
    un ciclo antes de usar las T aristas totales (T = trazas), es un ciclo
    prematuro → podar.
- `verifyLoop` verifica el tablero final: sin `.`, conexiones mutuas,
  grado 2 en cada traza, una sola componente (flood fill).
- Ejemplos: 6×6 → 662985, 10×10 → 2663193 (tableros idénticos a los del
  enunciado).
- 1997 puntos restantes tras la parte 1; resuelto en ~0.6 s.

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
