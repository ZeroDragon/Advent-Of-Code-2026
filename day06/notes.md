# Day 6: Obscured Airfield

El manual describe las aristas de una rejilla cuadrada N×N de luces con IDs
arbitrarios (cada línea: `id-vecino1,vecino2,...`; conexiones no
direccionales). Hay que reportar el ID de la luz **exactamente en el medio**
de la rejilla.

## Parte 1

- Verificación de la forma: con grados calculados sobre la unión de ambas
  direcciones, una rejilla N×N tiene 4 nodos de grado 2 (esquinas),
  4(N−2) de grado 3 (borde) y (N−2)² de grado 4 (interior).
- Coordenadas sin dibujar la rejilla: BFS desde una esquina A da
  d₁(A,v) = fila+col (distancia Manhattan en la rejilla). Desde una esquina
  ADYACENTE a A (a distancia N−1) da d₂ = fila+(N−1−col). El centro es el
  nodo único con d₁ = d₂ = N−1 (en la anti-diagonal, con fila = col).
- Ejemplo del enunciado: centro = 6.

## Parte 2

No se conoce la orientación de la rejilla, pero las luces 1, 2 y 3 van en
coordenadas fijas (47,30 / 29,59 / 56,35). Hay que reportar las coordenadas
de la luz con ID 2026.

- Asignar coordenadas abstractas a todos los nodos con las dos BFS
  (r = (d₁+d₂−(N−1))/2, c = d₁−r; la esquina A actúa como origen).
- La orientación real es una de las 8 transformaciones dihedrales
  (4 rotaciones × reflejo) + traslación: se prueba cada una hasta que
  mapea las 3 anclas a sus coordenadas dadas, y se aplica a la luz 2026.
- Ejemplo del enunciado: con ID1→(11,20), ID2→(10,22), ID3→(12,20),
  la luz 7 termina en (12,22).

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
