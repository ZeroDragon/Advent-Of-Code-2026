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
robots intentan moverse a la vez (cada uno si su tile destino no es cristal;
si no puede, se queda). Sigue aplicando la regla general: dos robots nunca
ocupan el mismo tile, así que cuando dos compiten por el mismo tile hay que
ramificar (gana uno / gana el otro / se quedan ambos). Los robots en un
refugio siguen obedeciendo y pueden salir de él.

- BFS/A\* sobre estados conjuntos (tupla ordenada de celdas empaquetadas;
  los robots son idénticos). Heurística: **bottleneck assignment inyectivo**
  robot→refugio (asignación que minimiza la distancia máxima; búsqueda
  binaria sobre umbrales + matching de Kuhn). Admisible y consistente.
- **Lección dura**: marcar visitados al GENERAR rompe la optimalidad de A\*
  aunque la heurística sea consistente — un estado puede generarse primero
  por una ruta peor y bloquear la ruta óptima para siempre. Hay que guardar
  el mejor g por estado, permitir re-generación con g mejor y descartar
  entradas viejas del heap al hacer pop.
- Verificación cruzada: BFS plano exacto (sin heurística) coincide en las
  regiones 1, 3, 4 y 5; la región 2 (12 robots) solo A\* (el BFS plano
  revienta el Map de Node).
- Ejemplo del enunciado: 21 · 16 · 34 = 11424.
- Pregunta: ¿producto de los mínimos en modo broadcast?

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
