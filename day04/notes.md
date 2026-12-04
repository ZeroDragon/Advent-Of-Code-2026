# Day 4: Perilous Pier

Cada línea es un barcode sobre los colores `roygbv`, con `?` donde el color
es ilegible. La impresora repite cíclicamente la secuencia de instrucciones
hasta llenar la longitud del barcode (y recorta el excedente); el costo es
la **cantidad de instrucciones** (no la longitud impresa).

## Parte 1

Para cada barcode, hallar la **secuencia más corta** cuyas repeticiones
coinciden con todos los colores conocidos, y sumar los mínimos de toda la
lista.

- Equivalente a buscar el **periodo mínimo k** tal que, en cada clase de
  residuo mod k, todos los caracteres conocidos sean iguales (los `?` no
  restringen). El costo de la línea es ese k mínimo.
- CUIDADO: checar solo pares vecinos a distancia k es insuficiente — dos
  caracteres conocidos de la misma clase separados por puros `?` (p. ej.
  `a??b??` con k=3) no se detectan así. Hay que agrupar por residuo y
  exigir un único caracter conocido por clase.
- Ejemplos del enunciado: `rgbrgbrgbr` → 3, `?rv` → 2, `o??v???y` → 5,
  `??bg?v??` → 4, `??b?????` → 1, `???` → 1 (total 16).
- Pregunta: ¿total de instrucciones para toda la lista?

## Parte 2

_Se desbloquea al resolver la parte 1._
