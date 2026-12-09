# Figuras de boceto para el sitio

Herramienta propia para dibujar figuras de método (matriz, embudo, recorrido) con estética de boceto a mano sobre papel crema: se autoran en HTML, se exportan a webp y la portada usa una de ellas.

## Specs

- **S1 — Estilo.** «me gusta este estilo de imagenes». Papel crema sin degradados; trazo de mano alzada con cajas de contorno irregular cuyas esquinas se cruzan; etiquetas en monoespaciada minúscula con tracking; un solo acento terracota; casillas vacías o con relleno suave; regla fina y pie de figura en mono. Las tres referencias del autor: matriz riesgo × verificabilidad, embudo 10 → 1, «walk out, come back in».
- **S2 — Skill en el repo.** «lanza un subagente que cree una skill para generarlas en html». Vive en `.agents/skills/sketch-figures/`, con las tres figuras como espécimenes y el pipeline documentado.
- **S3 — Export a webp.** «luego el wepn» (webp). El pipeline escribe `*.webp` en `public/figures/`, sin dependencia npm nueva ni binario externo obligatorio.
- **S4 — Uso.** «y usarlas», decisión del autor: «En criterios: solo una al cierre». El embudo de experimentos cierra la sección de criterios de la portada; las otras dos quedan en `docs/figures/` (fuente) y `public/figures/` (publicadas).
- **S5 — Idioma.** Las figuras del sitio van en español, como el resto de la portada. El texto inglés de las referencias se conserva en la skill como espécimen del estilo.
- **S6 — Determinismo.** Cada artboard usa semilla fija: reexportar produce la misma imagen, sin ruido diferente en cada pasada.

## Tasks

- **T1 — Skill, pipeline y tres figuras.** Hecho. `.agents/skills/sketch-figures/` (SKILL.md + `templates/artboard.html`), `docs/figures/` (tres artboards 640×430 con semilla fija), `scripts/sketch-figures.mjs`, script npm `figures`. Webp: 1280×860, 29/33/20 KB, VP8X, `RIFF…WEBP` verificado y hash idéntico entre cuatro exportaciones.
- **T2 — Embudo al cierre de criterios.** Hecho. `src/components/CriteriaGrid.astro`: la figura cierra la sección, 736 px en la columna de texto desde 768 px, y debajo de 640 px se desplaza en horizontal con borde para que las etiquetas no bajen de 11 px (sin scroll de página: 390 y 320 comprobados).
- **T3 — Verificación.** Hecho. `pnpm test` 135/135, `pnpm typecheck` 0 errores, `pnpm build` 42 páginas con `dist/figures/*.webp`, cero errores de consola y cero 404 en las tres capturas.
- **T4 — Recorrido del equipo nuevo.** El autor marca defectos frente a su referencia («que compruebe, compare y corrija») y después aclara la lectura: a la izquierda una **mesa con un pastel** (el problema), en el centro una **puerta abierta** con pomo, y la pregunta de fondo (cómo lo resolví, cómo lo resolvió la competencia). Redibujada en dos pasadas delegadas: la primera corrigió volumen, círculo, ventana y flechas sobre la lectura equivocada (torre y edificio); la segunda reemplazó la escena entera. Publicada a 1280×860, 31 KB, sha estable entre pasadas.

## Log

- **L1** (petición del autor, verbatim): «[Image#1] [Image#2] -> me gusta este estilo de imagenes; [Image#3] -> lanza un subagente que cree una skill para generarlas en html y luego el wepn y usarlas.»
- **L2** Decisiones del autor al abrir el trabajo: figuras → «En criterios: solo una al cierre»; skill → «En el repo del sitio».
- **L3** El worker deja tres artboards con el motor de trazo en línea (semilla fija, sin dependencias nuevas) y un exportador que se niega a publicar si falta el acento, el pie, la monoespaciada o si dos renderizados no coinciden. Registro de skills refrescado (`gentle-ai skill-registry refresh`), `sketch-figures` ya aparece. Sin commit: el autor no lo ha pedido.
- **L4** «la figura recorrido-equipo-nuevo.html tiene defectos respecto a la que te pasé, manda un subagente para que comprueba, compare y corrija.» La referencia no está en disco (`.cloud-attachments` no la tiene), así que el contrato de la corrección es la geometría medida que se pasa al worker, no la imagen.
- **L5** El worker cierra los siete defectos y reexporta. Al revisar aparecen cambios del propio autor en los otros dos artboards (01:14 y 01:20, en plena sesión): matriz con «paso a paso y observo», «reviso evidencias», «tiempo y criterio» y pie nuevo; embudo con «10 experimentos», «5 pasan mi criterio» y pie de LaIA. Los webp publicados eran anteriores a esos textos: se reexportan los tres. Correcciones del padre: «cual» → «cuál» en el pie del embudo, y el `alt` de la figura en la sección, que describía las etiquetas viejas.
- **L6** Corrección de lectura del autor sobre la figura 3: «el elemento a la izquierda es una mesa con un pastel (the problem)», el centro «hace referencia a una puerta abierta», y la idea es que ante un problema se aleja (pensar, hablar con los demás, ver otras perspectivas) y al volver se pregunta «¿si dentro de un mes ya lo he resuelto, cómo lo resolví? ¿cómo lo resolvió la competencia, el mejor de todos?». Se delegó el redibujo con esa geometría: fuera la antena y la torre, dentro la mesa con pastel, la puerta abierta con pomo y las líneas por delante del vano; título y pie nuevos con esa pregunta.
