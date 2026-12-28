# Derechos de autor y registro

> Guía práctica, no asesoría legal. Lo que va entre `[ ]` lo llenas tú, en tu copia y nunca en el repositorio.

## Lo que ya tienes sin hacer nada
En Colombia la obra queda protegida desde que se crea. Tus **derechos morales** (que te reconozcan como autor y que no la deformen) no se venden ni vencen. Los **patrimoniales** (copiarla, venderla, adaptarla) sí se pueden licenciar.

**Una advertencia que casi nadie hace:** gran parte del código y los textos se hizo con ayuda de IA. En muchos países se exige autoría humana y el tema sigue abierto. Lo que mejor te protege es mostrar **tus** decisiones: el encargo, los documentos de otros proyectos en que se basó la historia, los cambios que pediste y las versiones. No declares que todo lo escribiste a mano; decláralo como obra dirigida y seleccionada por ti, con herramientas de IA.

## Paso 1 · Registrar la obra (DNDA)
La Dirección Nacional de Derecho de Autor recibe el registro en línea; se conoce como un trámite gratuito. Confírmalo en su página, porque no pude abrirla desde aquí. El software se registra como **soporte lógico**, según el [Decreto 1360 de 1989](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=10575), que pide al menos uno de estos: el programa, su descripción o el material auxiliar.

| Obra | Tipo | Qué adjuntar |
|---|---|---|
| El juego | Soporte lógico | `Archivo-de-Juegos-TODO.html` (tiene todo el código) |
| La historia y los dilemas | Obra literaria inédita | `docs/HISTORIA.md` en PDF |
| Personajes y salas | Obra artística | Láminas en PDF |

Datos que pide: autor `[nombre completo]`, documento `[número]`, seudónimo **One Zero**, título, año de creación (2026) y país.

## Paso 2 · Registrar la marca (SIC)
El derecho de autor **no** protege el nombre. La marca sí.
- **Clases:** 9 (software) y 41 (entretenimiento). Con poco presupuesto, empieza por la 9.
- **Costo:** cerca de [1,35 millones de pesos en línea por la primera clase en 2026](https://colombiamove.com/blog/registrar-marca-colombia-sic-costos-clases-busqueda/), y [1.441.000 desde 2027](https://www.valoraanalitik.com/registrar-una-marca-sera-mas-costoso-en-colombia-estas-son-las-nuevas-tarifas-de-2027/). Hay descuento para micro y pequeñas empresas con registro mercantil. Confirma en la [tabla oficial](https://sedeelectronica.sic.gov.co/temas/propiedad-industrial/tasas-marcas).
- **Ojo con el nombre:** «Archivo de Juegos» describe lo que es, y las marcas descriptivas suelen negarse. Para registrar conviene un nombre inventado. Hay propuestas en `docs/PROPUESTAS.md`.

## Paso 3 · Pruebas de fecha
- La historia de Git, que nunca se reescribe, muestra qué día existía cada archivo.
- `docs/legal/huellas.json` guarda la huella SHA‑256 de cada archivo. La genera `npm run documentos`.
- Para una fecha que nadie discuta, manda esa huella a un servicio de estampado cronológico.

## Lo que no hay que registrar
- **Patente:** las reglas de un juego y los programas como tales no son patentables en la Comunidad Andina (Decisión 486, artículo 15; confírmalo en la SIC). Gastar en eso no protege nada.
- **Las reglas** de juegos tradicionales: son de todos.
