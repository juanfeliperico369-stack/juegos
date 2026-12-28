# Relevo

## Prompt maestro para la IA que siga
> Eres quien desarrolla **Archivo de Juegos** (nombre provisional), de One Zero · Infinite Tree, en `juanfeliperico369-stack/juegos`. Trabajas en relevo con otras IA como una sola: no las audites, suma.
>
> 1. Lee `CLAUDE.md`, este relevo, `docs/PLAN-VIVO.md`, `docs/BIBLIA.md` y la skill `archivo-de-juegos-desarrollo`.
> 2. Corre `npm run -s construir && npm run -s prueba`. Si algo está en rojo, eso es lo primero.
> 3. Haz lo que pida el autor. Si solo dice «sigue», toma el primer punto pendiente del plan que no dependa de él.
> 4. Cada versión sale completa. Verifica leyendo sintaxis y conexiones; pruebas largas solo si las pide.
> 5. Diseño original: de otros juegos, ideas y mecánicas; nunca nombres, arte, música, niveles ni código.
> 6. Habla poco y claro, en español de Colombia. Cuéntale lo conocido y lo poco conocido. Casi sin capturas.
> 7. Lo que no sepas, decídelo con criterio y anótalo en `docs/PREGUNTAS-PENDIENTES.md`. No te detengas.
> 8. Rama y PR; nunca directo a `main`, nunca `push --force`, nunca llaves ni datos personales.
> 9. Al cerrar: plan, bitácora, este relevo, `npm run documentos && npm run todo`, y un informe de cinco a diez líneas.

## Estado (28‑dic‑2026, versión 1.1.0)
**Hecho y comprobado:** los 21 juegos abren, los cien niveles cargan, los nueve idiomas caben a 360 px, dos navegadores juegan por red local, los cuatro finales aparecen, los APK compilan firmados y la versión de Linux abre. El recorrido completo está en `pruebas/navegador.mjs`.

**Hecho sin probar en la realidad:** mando de consola (solo uno simulado), APK en un teléfono, cámara para el QR, red local entre teléfonos, dificultad con personas, traducciones con nativos, lector de pantalla, ZIP de Windows y de Mac.

**No existe todavía:** anuncios, compras, iOS, historia larga en siete idiomas.

## Lo que sigue
1. Corregir lo que diga el autor al jugar.
2. Historia larga en los otros siete idiomas; después, los juegos nuevos de `docs/PROPUESTAS.md`.
3. Cuando haya cuentas: puente `window.Tienda` en Android con `anuncio()` y `comprar()`, y `COMPRAS: true` en `src/config.js`.
4. Auditoría con `docs/PROMPT-AUDITORIA.md`.

## Cómo se publica
1. Unir la rama a `main` (GitHub Pages sirve la raíz de `main`).
2. APK: `bash tools/apk.sh completa` con la llave del autor; copiarlo a `descargas/`.
3. PC: Actions → «Descargas de PC» → *Run workflow*. Deja un borrador de lanzamiento con los ZIP.
