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

_Se desbloquea al resolver la parte 1._
