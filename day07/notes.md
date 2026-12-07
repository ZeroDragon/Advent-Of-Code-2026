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
una ubicación `X` directamente (solo `NP is +7,-216 from X`), pero NP tiene
otra definición por cadena indirecta: el sistema completo de reglas
(tratadas como ecuaciones afines) termina **determinando** a X.

- Se resuelve con un solver SMT (z3): cada regla es una ecuación
  (`at` → igualdad; `from` → name = base + delta; `between` →
  2·name = a + b), y se lee el modelo para X.
- Verificado: forzar cualquier otro valor de X hace el sistema unsat —
  X está unívocamente determinada = (10222, 15567).
- Respuesta parte 1 con este modelo: 19882,18885 (idéntica a la aceptada).

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.

(lección del día: un enfoque general — sistema de ecuaciones + SMT —
resuelve las dos partes sin rastrear cadenas a mano)
