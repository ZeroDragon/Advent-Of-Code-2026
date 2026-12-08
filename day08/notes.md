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

_Se desbloquea al resolver la parte 1._
