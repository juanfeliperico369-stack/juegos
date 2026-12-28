# Si alguien copia el juego

> Guarda la calma y las pruebas, en ese orden al revés: **primero las pruebas**.

## 1. ¿Es copia?
| Pasó esto | ¿Se puede reclamar? |
|---|---|
| Subieron tu HTML o tu APK a otra página o tienda | **Sí**, y es fácil |
| Usan tus dibujos, personajes, textos o música | **Sí** |
| Usan el nombre o el ícono | **Sí**, más fácil si la marca está registrada |
| Copiaron tu código y le cambiaron los colores | **Sí**, comparando el código |
| Hicieron otro juego de ajedrez, de minas o de Ur | **No.** Esas reglas son de todos |
| Hicieron un viaje por la historia de los juegos, con su propio arte | **No.** Las ideas no se protegen |

## 2. Las pruebas (el mismo día)
1. Capturas con la dirección y la fecha visibles, y un video corto.
2. Descarga el archivo copiado y calcula su huella: `sha256sum archivo`.
3. Guarda la página en <https://web.archive.org/save>.
4. Compara con tus pruebas: la fecha de Git, `docs/legal/huellas.json` y el registro de la DNDA.

**Truco poco conocido:** los cartógrafos dibujaban calles falsas para descubrir copias. Aquí el cuarto secreto del punto gris y sus textos cumplen ese papel: si aparecen en otro juego, nadie puede decir que fue coincidencia.

## 3. Dónde reclamar
| Lugar | Cómo |
|---|---|
| Google Play | Formulario «Denunciar una infracción de derechos de autor» |
| App Store | «App Store Content Dispute» |
| Steam | Aviso DMCA de Valve |
| itch.io | Botón *Report* de la página y correo de soporte |
| GitHub | *Submit a DMCA takedown notice* |
| Otra página | Busca su proveedor en <https://lookup.icann.org> y escríbele a su correo de abuso |

## 4. Carta para enviar
> **Asunto:** Aviso de infracción de derechos de autor: Archivo de Juegos
>
> Soy titular de los derechos de la obra **Archivo de Juegos**, publicada en <https://juanfeliperico369-stack.github.io/juegos/> desde `[fecha]`. Registro DNDA: `[número, si lo hay]`.
>
> En `[dirección exacta de la copia]` se distribuye sin mi autorización: `[qué copiaron: código, arte, personajes, textos]`. Adjunto comparación y pruebas de fecha.
>
> Solicito retirarlo en `[5]` días hábiles.
>
> Declaro de buena fe que este uso no está autorizado por el titular ni por la ley, y que la información de este aviso es exacta.
>
> `[Nombre] · [Correo de contacto] · [Ciudad y fecha] · [Firma]`

**Versión en inglés** (casi todas las tiendas la prefieren):
> I am the copyright owner of **Archivo de Juegos**, first published at the URL above. The material at `[infringing URL]` copies my `[code / artwork / characters / text]` without permission. I have a good faith belief that this use is not authorized by the copyright owner, its agent, or the law. The information in this notice is accurate and, under penalty of perjury, I am the owner. `[Name, contact, signature]`

## 5. Si no responden
1. Segundo aviso a los 10 días, con copia al proveedor de alojamiento.
2. Conciliación en el centro de la DNDA.
3. Demanda ante la DNDA o un juez civil. Solo vale la pena si hay dinero de por medio: pide presupuesto antes.

No amenaces en redes. Un aviso falso también puede traerte problemas: reclama solo lo que es tuyo.
