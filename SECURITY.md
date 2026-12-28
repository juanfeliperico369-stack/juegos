# Seguridad

- **Sin red:** la página lleva una política (CSP) que bloquea toda conexión a servidores. La única conexión posible es la directa entre dos equipos que se leen un código.
- **Sin datos:** no hay cuentas, analítica ni identificadores. La partida vive en el equipo de la persona.
- **Lo que entra se limpia:** la partida importada y los mensajes de la red local se validan y se acotan antes de usarse.
- **Android:** WebView sin acceso a archivos, con un puente de dos funciones (guardar la partida y compartir texto). Todo lo que no sea el juego empacado recibe un 404.
- **PC:** ventana aislada, sin Node dentro de la página y con las peticiones web canceladas.
- **Llaves:** ninguna en el repositorio. Ver `docs/legal/LLAVES-Y-SECRETOS.md`.

**Para reportar una falla:** en GitHub, pestaña *Security* → *Report a vulnerability*. No la publiques en un issue abierto.
