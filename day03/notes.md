# Day 3: Foggy Forest

Mapa 2D: `#` árbol, `.` suelo. Contar cuántos **cuadrados alineados a la
rejilla** tienen sus **cuatro esquinas** ocupadas por árboles (los lados y el
interior pueden tener cualquier cosa).

- Ejemplos del enunciado: el 5×5 lleno contiene 30 cuadrados
  (Σ (5-s)² para s=1..4); `#.#.#` intercalado en 5×5 contiene 5; varios más
  con 1 y 2 cuadrados — todos consistentes con el conteo por esquinas.
- Pregunta: ¿cuántos cuadrados contiene el mapa completo?

## Parte 2

Ahora se cuentan cuadrados con **cualquier rotación** (esquinas en puntos de
la rejilla, lados en cualquier ángulo).

- Construcción: por cada par de árboles adyacentes (A, B) con v = B−A, el
  cuadrado es {A, B, A+rot90(v), B+rot90(v)} (y la orientación opuesta).
  Se deduplica por conjunto de esquinas (cada cuadrado se encuentra 8
  veces: 4 esquinas × 2 lados).
- Verificación analítica: en un N×N lleno, la suma sobre vectores canónicos
  (dx>0, |dy| ≤ N−1−dx) de (N−dx−|dy|)² reproduce los ejemplos (5×5 lleno
  sigue válido para parte 1; 7×7 lleno da 196 con rotaciones).
- Pregunta: ¿cuántos cuadrados (cualquier rotación) contiene el mapa?

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
