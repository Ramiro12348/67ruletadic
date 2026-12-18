# Ruleta Club

Versión web local para un solo jugador, basada en el juego de mesa Ruleta Club. Usa fichas de juego, no dinero real.

## Ejecutar

Requiere Node.js 18 o posterior.

1. Instalar dependencias con `npm install`.
2. Iniciar el sitio con `npm run dev`.
3. Abrir la dirección local que muestra Vite en el navegador.

Para validar la versión de producción: `npm run build`.

## Cómo jugar

- La partida inicia con un jugador y 100 fichas. Se puede cambiar el nombre.
- Tocar un número del tapete coloca directamente una ficha al pleno; también puedes elegir otra apuesta, su zona y una denominación de 1, 5, 10, 25 o 50 fichas.
- Los botones **Negro** y **Rojo** colocan al instante la denominación seleccionada; ambos pagan 1 a 1.
- Cuando termines de apostar, pulsa **No va más** y luego **Girar la ruleta**.
- Los premios se acreditan al detenerse la ruleta. El saldo y los últimos resultados se conservan entre rondas mientras la página permanezca abierta.

## Reglas implementadas

La ruleta tiene casillas del 0 al 36. Los pagos de premio son: pleno 35:1, semipleno 17:1, calle 11:1, cuadro 8:1, línea 5:1, docena y columna 2:1, chances simples 1:1, y docena/columna a caballo 0,5:1. Al acertar también se devuelve la apuesta.

El cero es verde, no tiene color ni pertenece a las chances simples, docenas o columnas. El reglamento incluye apuestas al cero en pleno, semipleno (0 con 1, 2 o 3), cuadro (0, 1, 2 y 3) y calle (0, 1, 2 o 0, 2, 3). Cuando sale cero, ganan las apuestas que lo incluyen.

## Fuente

Se implementó a partir del reglamento vigente enlazado desde la [ficha oficial de Ruleta Club](https://ruibalgames.com/juegos/tradicionales/ruleta-club). El PDF del enlace inicial estaba roto; se usó el reglamento disponible actualmente en la ficha del juego.
