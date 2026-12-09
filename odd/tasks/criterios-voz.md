# Criterios de la portada en la voz del autor

El autor reescribe las cuatro etapas de la sección de criterios y los cuatro principios globales: menos tecnología, más negocio, número e impacto. Además rechaza la coletilla «de verdad» y pide actualizar `~/.agents/VOICE.md`.

## Specs

Cada línea es la corrección del autor: texto anterior → texto nuevo.

- **S1 — Principio 1.** «Entiendo negocio y requisitos antes de elegir tecnología.» → «Busco entender las necesidades de negocio y sus tiempos»
- **S2 — Principio 2.** «Propongo alternativas y explico sus compromisos.» → «Propongo soluciones, busco entender el impacto en negocio y explico las alternativas»
- **S3 — Principio 3.** «Decisiones escritas y límites explícitos.» → «Decisiones, límites, compromiso y resultados»
- **S4 — Etapa 01, título.** → «Busco entender las necesidades de negocio»
- **S5 — Etapa 01, cuerpo.** → «Y si he de decir "ESO NO ES un problema prioritario", lo digo y lo explico con números. (ex. afecta al 3% de usuarios pero X afecta al 1% que es el 5% de la facturación. )»
- **S6 — Etapa 01, entregable.** «Un mapa de cómo se hace hoy el trabajo y la lista de supuestos que hay que confirmar.» → «Soluciones y caminos plausibles»
- **S7 — Etapa 02, título.** → «Propongo alternativas, explico sus costes/compromisos/expectativas.»
- **S8 — Etapa 02, cuerpo.** → «por lo general, son varias las solucones, y me gusta integrar el pensamiento de los más alejados al problema pues son nuevas perspectivas.»
- **S9 — Etapa 02, entregable.** → «Dos o tres caminos con lo que gana y lo que cuesta cada uno, y el que recomiendo. Ahora con LaIA (así llamo a la IA puedes hacer 10 experimentos)»
- **S10 — Etapa 03, título.** → «Decisiones, límites, compromiso y resultados»
- **S11 — Etapa 03, cuerpo.** → «buscamos el número, el impacto en negocio, sino se mide el antes, no se puede decir el despues y valorar.»
- **S12 — Etapa 03, entregable.** «La decisión escrita, la alternativa descartada y el límite que la sostiene.» → «mal en si misma, se entrega un número, el impacto.»
- **S13 — Etapa 04, título.** → «Pruebas A/B partiendo de sandboxes al entorno real.»
- **S14 — Etapa 04, cuerpo.** «Las pruebas corren contra la carretilla, el PLC y el lector RFID de verdad: un mock no dice si el almacén aguanta el turno.» → «odio la coletilla "de verdad" y similares.»
- **S15 — Etapa 04, entregable.** → «número, impacto.»
- **S16 — VOICE.md.** «ajustamos el voice.md»: `~/.agents/VOICE.md` recoge el rechazo de «de verdad» y coletillas equivalentes, y la preferencia por número e impacto en negocio.

## Tasks

- **T1 — Sección de criterios.** Hecho. S4-S15 en `src/data/home.ts` (títulos, cuerpos y entregables propios de la etapa) y en `CriteriaGrid.astro`. Los títulos de etapa dejan de derivarse de `PRINCIPLES` porque 02 y 04 no coinciden con el principio: la portada cuenta la entrega y la página about mantiene la postura corta.
- **T2 — Principios globales.** Hecho. S1-S3 en `src/data/site.ts`; `about.astro` renderiza los tres nuevos sin tocar el párrafo que los glosa.
- **T3 — Guía de voz.** Hecho. `~/.agents/VOICE.md` v2.3: espécimen en §3.3 y §6.6, cuatro filas nuevas en §5, reglas 16 y 17 en §8.2, evidencia [E15] en §11 y en la regla final.
- **T4 — Verificación.** Hecho. `pnpm test` 135/135, `pnpm typecheck` 0 errores, `pnpm build` 42 páginas; el texto nuevo está en `dist/index.html` y en `dist/about/index.html`.

## Log

- **L1** (petición del autor, verbatim en lo esencial): «correcciones del texto según mi estilo y ajustamos el voice.md» seguida de la tabla de correcciones (S1-S15) y de «odio la coletilla "de verdad" y similares.»
- **L2** Dos lecturas que el autor no cerró y se resuelven con superset, no inventando: el principio 1 aparece dos veces («…y sus tiempos» / «…de negocio»), gana la versión que contiene a la otra; «solucones» y «despues» son erratas del mensaje, se escriben «soluciones» y «después».
- **L3** Tres decisiones de aplicación: los entregables de 03 y 04 eran la misma frase («un número, el impacto»), se separan en «La decisión con el número y el impacto esperado» y «El número medido: el impacto contra el esperado»; las barras de S7 se escriben como comas; y el «real» que yo había puesto en un entregable se va, porque la regla nueva de [E15] lo prohíbe igual que «de verdad».
