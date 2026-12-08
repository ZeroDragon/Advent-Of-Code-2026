# Day 8: Word Pass

Contraseña generada "anticriptográficamente" desde un seed con un
algoritmo de extensión:

- Paso N (1-indexado): tomar las **N letras que empiezan en la posición N**
  de la cadena actual, **invertirlas**, y agregarlas al final.
- La cadena crece: tras el paso N, longitud = len(seed) + N(N+1)/2.
- La contraseña se lee en la posición `start` (1-indexada), `length`
  letras.

## Parte 1

- Pregunta: ¿cuál es la contraseña?
- Ejemplo del enunciado: seed `abcde`, start 60, length 8 → `dceacbed`
  (la cadena se extiende 11 pasos).

## Parte 2

El start sube **+100000000000000** (10¹⁴) — simular es imposible. Pero el
carácter en la posición global p (creado en el paso N, offset de bloque
q = p − L_{N−1}) es el carácter en la posición **2N − q** de la cadena
*anterior*, y 2N − q < p siempre → recursión con memoización que llega al
seed en ~10 niveles (BigInt).

- Ejemplo de la parte 2: seed `abcde`, start 10¹⁴+60, length 8 →
  `edebcaac` (valida la recursión contra el enunciado).
- Pregunta: ¿nueva contraseña?

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
