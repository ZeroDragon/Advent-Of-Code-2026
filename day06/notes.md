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

_Se desbloquea al resolver la parte 1._
