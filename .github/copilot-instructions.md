# Instrucciones del proyecto

- La interfaz y las reglas del juego deben mantenerse en español.
- Esta es una adaptación local para un solo jugador del reglamento de Ruleta Club; las fichas son puntos de juego, nunca dinero real.
- Tocar una casilla numérica debe permitir colocar una apuesta al pleno; conservar además las apuestas seleccionables por tipo.
- Las denominaciones de fichas configurables son 1, 5, 10, 25 y 50; mantener accesos rápidos de apuesta al negro y al rojo/colorado.
- Mantener la rueda del 0 al 36 y los colores/chances impresos: cero verde; números negros según `blackNumbers` en `src/main.js`; los demás del 1 al 36 colorados.
- El premio indicado es ganancia neta, además se devuelve la apuesta acertada. Mantener los pagos del reglamento: pleno 35:1; semipleno 17:1; calle 11:1; cuadro 8:1; línea 5:1; docena/columna 2:1; chances simples 1:1; docena/columna a caballo 0,5:1.
- Al salir cero solo ganan las apuestas que incluyen el 0; docenas, columnas y chances simples pierden.
- Mantener el juego accesible, adaptable a pantallas pequeñas y sin dependencias externas innecesarias.
- Verificar cambios con `npm run build`.
