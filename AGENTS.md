# Instrucciones para agentes (Claude, Codex, Gemini, Antigravity, Cursor…) · Archivo de Juegos
Lee en este orden:
1. `docs/RELEVO.md`: el prompt de relevo, las reglas del autor, el estado y lo que no se ha probado;
2. `docs/PLAN-VIVO.md`: las diez fases y cada pedido con su estado;
3. la skill `archivo-de-juegos-desarrollo` (`.claude/skills/`, copia en `.agents/skills/`): el mapa del código y sus reglas.

- **Comprobar (2 segundos):** `npm run -s construir && npm run -s prueba`. `npm run navegador` (medio minuto) si cambió la interfaz o un juego. Pruebas largas, solo cuando el autor las pida.
- **Ramas:** nadie sube directo a `main`. Rama y PR. Nunca `push --force`. Nunca llaves de firma ni datos personales en el repositorio.
- **Nada ajeno:** de otros juegos se toman ideas y mecánicas, nunca nombres, arte, música, niveles ni código.
- **Al terminar:** estados en el plan, una línea en `docs/BITACORA.md`, el relevo al día y `npm run documentos && npm run todo`.
