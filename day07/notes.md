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

El barril está enterrado bajo una **X gigante**. El documento nunca define
una ubicación `X` (solo una regla la *referencia* — `NP is +7,-216 from X` —
sin resolverla jamás); modelar el documento como sistema afín deja a X como
variable libre. La pista es "check your location instructions **again**":
volver a las instrucciones del ENUNCIADO, cuyo template dice literalmente
`X is at 123,456`. La X "gigante" está en coordenadas lejanas, tal como el
ejemplo del formato.

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.

(lección: si un sistema queda subdeterminado, releer el enunciado — la
respuesta puede estar en la descripción de los formatos, no en el input)
