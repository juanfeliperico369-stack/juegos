# Llaves, claves y secretos

> Este documento dice **qué existe, para qué sirve y dónde guardarlo**. No contiene ningún valor. Si alguna vez ves aquí una contraseña, bórrala y cámbiala.

| Qué | Para qué | Dónde está | Si se pierde |
|---|---|---|---|
| `archivo-de-juegos.jks` | Firma la app de Android. Demuestra que una actualización es tuya | Se te entregó por fuera del repositorio | Quien ya instaló el APK no podrá actualizar: habrá que publicar otra app |
| `clave.txt` | Contraseña de esa llave (alias `archivo`) | Igual que la anterior | Igual que perder la llave |
| Llave de subida de Google Play | Google firma y tú subes con la tuya | Puede ser la misma `.jks` | Google permite pedir otra |
| Cuenta de AdMob | Anuncios de la versión de Google Play | Aún no existe | — |
| Certificado de firma de Windows | Quita el aviso de SmartScreen | Aún no existe; se paga cada año | Se compra otro |
| Cuenta de Apple Developer | Firma en iPhone y Mac | Aún no existe; 99 USD al año | Se recupera con Apple |
| Tokens de GitHub | Publicar desde Actions | GitHub los crea y los borra solo | Nada que hacer |

## Qué hacer hoy (10 minutos)
1. Descarga `archivo-de-juegos.jks` y `clave.txt`.
2. Guárdalas en **dos** lugares distintos: un administrador de contraseñas y una memoria USB en un cajón.
3. No las mandes por correo ni por chat, y no las subas a GitHub. `.gitignore` ya bloquea `*.jks`, `*.keystore`, `*.p12`, `.env*` y `llaves/`.

## Cómo se usan
```bash
export AJ_LLAVE=/ruta/archivo-de-juegos.jks AJ_ALIAS=archivo
read -rs AJ_CLAVE && export AJ_CLAVE     # la escribes y no queda en el historial
bash tools/apk.sh completa
```

## Si una se filtra
- **Llave de Android:** en Google Play, *Configuración → Integridad de la app → solicitar cambio de llave de subida*. Para el APK de la página, publica uno nuevo y avisa.
- **Contraseña de una tienda:** cámbiala, cierra todas las sesiones y activa la verificación en dos pasos.
- **Algo que llegó a GitHub:** cámbialo primero. Borrar el archivo no alcanza, porque queda en la historia.

**Poco conocido:** el nombre del paquete (`com.onezero.archivo`) también es para siempre. Por eso no lleva el nombre comercial: puedes rebautizar el juego sin perder a quienes ya lo tienen.
