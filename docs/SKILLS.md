# Skills: cuáles hay y cómo se instalan en cada IA

| Skill | Para qué |
|---|---|
| `archivo-de-juegos-desarrollo` | Este proyecto: mapa del código, reglas, trampas y pruebas |
| `metodo-del-autor` | Cómo trabajar en todos los proyectos del autor |
| `motor-city-diseno-ui` | Interfaces sin clichés |
| `motor-city-web-moderna` | HTML, CSS y JS modernos |
| `motor-city-qa-playwright` | Probar en un navegador de verdad |

La fuente está en `.claude/skills/` y la copia en `.agents/skills/`. Si cambias una, copia la carpeta a la otra.

| IA | En este repositorio | Para tenerlas en todos tus proyectos |
|---|---|---|
| Claude Code | Automático | `mkdir -p ~/.claude/skills && cp -r .claude/skills/* ~/.claude/skills/` |
| Codex (ChatGPT) | Lee `AGENTS.md` y `.agents/skills/` | `mkdir -p ~/.codex/skills && cp -r .agents/skills/* ~/.codex/skills/` |
| Gemini CLI y Antigravity | Leen `GEMINI.md` y `.agents/skills/` | `mkdir -p ~/.gemini/skills && cp -r .agents/skills/* ~/.gemini/skills/` |
| Cursor | Lee `.cursor/rules/` y `AGENTS.md` | Copia el `.mdc` a las reglas de tu otro proyecto |
| ChatGPT, Gemini o Claude en la web | — | Sube el `SKILL.md` a los archivos del proyecto o del Gem y escribe: «Sigue esta skill» |

Las externas (Hallmark, Modern Web Guidance, find-skills, HyperFrames) se instalan desde `motorcity`: `node motor.mjs skills --integrar --agente <tu-agente>`.

## Hallazgos que sirven en los otros proyectos
- **Red local sin servidor:** `src/lan.js` conecta dos equipos con un código QR. Sirve igual en Doc Element o HILVANA.
- **Un HTML por canal:** `tools/construir.mjs --canal` separa web, tienda, premium y PC sin duplicar código.
- **Maven Central responde 429** desde la nube: `AJ_ESPEJO=1` usa el espejo de Google, que necesita `google()` al lado.
- **Prueba de navegador en paralelo:** ocho recorridos a la vez en medio minuto (`pruebas/navegador.mjs`).
