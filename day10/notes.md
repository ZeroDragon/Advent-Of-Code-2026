# Day 10: Icy Expanse

Varias regiones (separadas por líneas en blanco), cada una un laberinto con
`#` cristales, `.` caminos, `@` robots y `S` refugios. Mover cada robot a un
refugio **distinto** (dos robots no pueden ocupar el mismo tile) enviando
instrucciones de una en una (arriba/abajo/izquierda/derecha); el costo de una
región es el **total de instrucciones**.

## Parte 1

- Modelo: BFS por robot sobre tiles no-`#` para obtener distancias a cada
  refugio, y **asignación de costo mínimo** (Hungarian) robots→refugios
  distintos. Respuesta = producto de los mínimos de cada región (BigInt).
- Ejemplo del enunciado: 28 · 36 · 48 = 48384.
- Pregunta: ¿producto de los mínimos de mi input?

## Parte 2

**Modo broadcast**: cada instrucción se envía al grupo entero — todos los
robots intentan moverse a la vez (cada uno si su tile destino es caminable y
queda libre al final del tick; los de un refugio también obedecen y pueden
salir). Objetivo: todos en refugios (distintos) a la vez.

- BFS/A\* sobre estados conjuntos (conjunto ordenado de celdas ocupadas;
  los robots son idénticos). Heurística: **bottleneck assignment** — la
  asignación inyectiva robot→refugio que minimiza la distancia máxima;
  admisible y consistente (un tick mueve cada robot ≤ 1 paso).
- Competencias por el mismo tile generan ramas; swaps simultáneos se
  permiten (nadie comparte celda en ningún instante).
- Ejemplo del enunciado: 21 · 16 · 34 = 11424.
- Pregunta: ¿producto de los mínimos en modo broadcast?

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
