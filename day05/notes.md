# Day 5: Rhythmic Factory

Microondas "fancy": pantalla inicia en 0 y hay botones raros. Con **a lo
sumo 3 pulsaciones** desde 0, hallar todos los números alcanzables y sumar
cada número distinto una sola vez.

Botones posibles:

- `[A]`: agrega el dígito(s) A al final (si la pantalla muestra 0, lo
  reemplaza).
- `[*A]`: multiplica por A.
- `[/A]`: división entera entre A.
- `[A->B]`: reemplaza todas las instancias del dígito A por B.
- `[oct]`: muestra los dígitos de la representación octal (parseados como
  decimal). Ej.: 123 → 173 → 255.
- `[bksp]`: quita el dígito de la derecha (un solo dígito → 0).

## Parte 1

- Pregunta: ¿suma de todos los números distintos alcanzables con ≤ 3
  pulsaciones con los botones de mi input?
- Ejemplo del enunciado: botones `[9] [*9] [/2] [1->9] [oct] [bksp]` →
  21 números distintos alcanzables, suma 4268.

## Parte 2

Pulsaciones **ilimitadas**, pero la pantalla solo muestra **4 dígitos**:
si un botón produciría un valor > 9999, no hace nada (el estado queda igual).

- BFs hasta cerrar sobre 0..9999 con 9 botones (~90k transiciones).
- Ejemplo del enunciado: con los botones del ejemplo y tope de 4 dígitos,
  la suma de todos los distintos es 35332647 (8040 valores en ese caso).
- Pregunta: ¿suma de todos los números alcanzables con cualquier cantidad
  de pulsaciones?

> Las respuestas numéricas no se registran en el repo (solo aquí en la
> sesión de trabajo); la tabla del README marca estrellas.
