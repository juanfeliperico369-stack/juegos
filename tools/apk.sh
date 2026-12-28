#!/usr/bin/env bash
# Arma la app de Android. Uso: bash tools/apk.sh [completa|tienda] [release|debug]
#   completa = todo abierto, para descargar de la página · tienda = se abre jugando, para Google Play (también saca el .aab)
# Necesita JDK 17+, Gradle 8.13+ y ANDROID_HOME con platforms;android-36. En release: AJ_LLAVE (ruta), AJ_CLAVE y AJ_ALIAS por variables de entorno.
set -euo pipefail
R="$(cd "$(dirname "$0")/.." && pwd)"; C="${1:-completa}"; M="${2:-release}"; [ "$C" = tienda ] && W=tienda || W=premium
[ "$M" = debug ] || : "${AJ_LLAVE:?Falta AJ_LLAVE con la ruta de la llave de firma}"
node "$R/tools/construir.mjs" --canal "$W"; mkdir -p "$R/android/app/src/main/assets"; cp "$R/dist/archivo-de-juegos-$W.html" "$R/android/app/src/main/assets/index.html"
E=""; [ -z "${AJ_ESPEJO:-}" ] || E="--init-script $R/tools/espejo.gradle"
V="$(node -p "require('$R/package.json').version")"; cd "$R/android"; export AJ_CANAL="$C"
if [ "$M" = debug ]; then gradle --console=plain -q $E assembleDebug; cp app/build/outputs/apk/debug/app-debug.apk "$R/dist/ArchivoDeJuegos-$C-$V-prueba.apk"
else gradle --console=plain -q $E assembleRelease; cp app/build/outputs/apk/release/app-release.apk "$R/dist/ArchivoDeJuegos-$C-$V.apk"; if [ "$C" = tienda ]; then gradle --console=plain -q $E bundleRelease; cp app/build/outputs/bundle/release/app-release.aab "$R/dist/ArchivoDeJuegos-$C-$V.aab"; fi; fi
ls -la "$R/dist" | grep "$C" || true
