# Day 7: Lava Flows

Instrucciones de ubicaciones con nombres en mayúsculas. Tres formas:

- `X is at x,y` — coordenada absoluta.
- `Y is +a,b from X` — relativa a otra ubicación.
- `Z is between X and Y` — punto medio.

Hay muchas instrucciones de relleno no relacionadas con el SHOVEL, y pueden
haber definiciones duplicadas para el mismo nombre. Resolución por punto
fijo: se propaga lo resolvible hasta cerrar; el valor del SHOVEL debe ser
único (todas las definiciones que se resuelven para un nombre tienen que
coincidir; las que quedan sin resolver por ciclos o huecos se ignoran).

## Parte 1

- Pregunta: ¿coordenadas del SHOVEL?
- Ejemplo del enunciado: SHOVEL en 10185,13797.

## Parte 2

_Se desbloquea al resolver la parte 1._
