# AutoSwipe

PWA para deslizar coches: derecha = me lo quedo, izquierda = paso.

Publicada en https://pepe-a-d.github.io/autoswipe/ — cada cambio subido a `main` se publica solo (pasa antes los tests).

Los coches son de ejemplo (inventados): no son anuncios de AutoScout24.

## Comandos (en la Terminal)

    cd /Users/josealbertoaresdiaz/AutoSwipe
    npm run dev      # abre la app para probar (también en el móvil, misma wifi: usa la dirección "Network")
    npm test         # tests, una sola vez
    npm run build    # versión final en la carpeta dist/

Con `npm run dev` abierto, añade `?estado=cargando` o `?estado=error` a la dirección para ver esas pantallas.
En la app publicada no existe.

## Dónde está cada cosa

- `src/data/source.ts` — fuente de datos (único sitio a cambiar para usar datos reales)
- `src/ui/words.ts` — palabras grandes al arrastrar ("me lo quedo" / "paso")
- `src/styles.css` — todo el diseño; arriba del todo, los colores, espacios y tiempos comunes
- `src/components/Icons.tsx` — los iconos (una sola familia, trazo de 2 px)
- `capturas/comparacion.html` — capturas de antes y después del repaso de diseño
- `src/logic/wave.ts` — forma y animación de la ola
- `src/components/Deck.tsx` — tarjeta, dedo y botones
