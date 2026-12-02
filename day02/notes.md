# Day 2: Fulminating Farmland

## Parte 1

Los waypoints se repiten con periodo 6: `r o y g b v`. El robot inicia en un
waypoint rojo (índice 0). El programa es una cadena de letras de color; cada
instrucción lo manda al **siguiente** waypoint de ese color y recorre la
distancia del salto (1–6).

- Pregunta: ¿distancia total recorrida al terminar el programa?
- Ejemplos: `obbvb` → 16, `roygbv` → 11, `vbgyor` → 30, `vvvvvv` → 35.

## Parte 2

Hay que **reordenar** los colores del mismo programa para **maximizar** la
distancia total (el robot siempre inicia en rojo).

- El greedy "elige el salto más lejano en cada paso" NO es óptimo
  (`roygbvroygbvroygbv` → 103 real; el greedy daría 67).
- Planteamiento: distancia de un paso = `6 - ((a-b) mod 6)`; maximizar la
  distancia = minimizar la suma de costes `(a-b) mod 6`.
- El óptimo agrupa cada color en un bloque contiguo; el orden de los bloques
  se resuelve con DP sobre subconjuntos (≤ 6 colores). Verificado contra un
  DP exacto por fuerza bruta en ~800 casos aleatorios sin divergencias.
- Ejemplos: `rybryb` → 32, `vrvbvg` → 33, `groovyyoyo` → 55,
  `roygbvroygbvroygbv` → 103.

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
