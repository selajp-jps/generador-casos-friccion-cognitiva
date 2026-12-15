# Estado del despliegue

**Última actualización:** 2026-08-26 (segunda edición, mismo día)

## Está en producción y funcionando

- **URL para compartir con el curso:** https://generado-casos-unlu.vercel.app/
- Repositorio: https://github.com/selajp-jps/generado_casos_unlu (rama `main`)
- Alojado en Vercel, plan Hobby (gratis), conectado a ese repositorio.
- Probado end-to-end: passcode, wizard completo y descarga de archivos funcionando.

## Variables de entorno cargadas en Vercel

- `OPENROUTER_API_KEY` — cargada.
- `ACCESS_PASSCODE` — cargada (el passcode que se comparte con el curso).
- `OPENROUTER_MODEL` — cargada, valor `deepseek/deepseek-v4-flash-0731` (verificado en
  Vercel). Pasó por `deepseek/deepseek-v3.2` primero, que volvió a fallar (ver "Segundo
  intento" abajo). Antes de todo esto no estaba cargada y usaba el default del código
  (`nvidia/nemotron-3-ultra-550b-a55b:free`).

## Incidente de lentitud (2026-08-26): modelo gratuito con baja disponibilidad

**Síntoma:** el wizard mostraba "El servidor tardó demasiado en responder o hubo un error
temporal" con bastante frecuencia, especialmente en `/api/generate-ideas` y
`/api/generate-case`.

**Diagnóstico:** ambas rutas ya tenían `maxDuration = 60` (el máximo del plan Hobby de
Vercel), así que no era un límite mal configurado. El mensaje genérico aparece cuando
`res.json()` falla en el frontend (`app/wizard/page.tsx`, función `postJson`) — la firma
típica de que Vercel cortó la función a los 60s y devolvió su propia página de error en
vez de JSON. La causa raíz era el modelo gratuito por defecto,
`nvidia/nemotron-3-ultra-550b-a55b:free`: según las estadísticas públicas de OpenRouter,
tenía ~87% de disponibilidad en esos días (vs. 99.66% que reporta el proveedor NVIDIA por
separado), y `/api/generate-ideas` puede encadenar varias llamadas (ideas + hasta 2
regeneraciones por idea si no pasan el control de calidad), lo que sumaba latencia
fácilmente por encima de los 60 segundos.

**Solución aplicada:** se cambió `OPENROUTER_MODEL` a `deepseek/deepseek-v3.2` (un modelo
pago pero muy barato, disponible en el mismo OpenRouter con la misma
`OPENROUTER_API_KEY` — no gratuito, pero con costo insignificante: ~USD 0,003-0,005 por
caso completo generado). Al momento del cambio, DeepSeek V3.2 reportaba 99.59% de
disponibilidad y 0.37s de latencia P50, muy por encima del modelo gratuito anterior. No
hizo falta tocar código: mismo mecanismo que ya documentaba `README.md` ("Cambiar de
modelo de IA"), solo que apuntando a un modelo pago en vez de uno gratuito.

**Costo estimado:** con los créditos ya cargados en la cuenta de OpenRouter, esto alcanza
para cientos o miles de generaciones completas. Pablo cargó crédito adicional el
2026-08-26 porque las pruebas habían consumido buena parte del saldo inicial.

**Alternativa considerada y descartada por ahora:** usar la cuenta propia de Pablo en
api.deepseek.com (DeepSeek nativo) en vez de pasar por OpenRouter. Se descartó porque
requeriría un cambio de código (nueva URL base, ya que hoy `lib/openrouter.ts` apunta
solo a `openrouter.ai`) y porque la API nativa de DeepSeek tampoco es gratuita — no había
ninguna ventaja de costo frente a usar DeepSeek vía OpenRouter, que ya funciona sin tocar
código. Queda como opción de respaldo si en el futuro OpenRouter da problemas propios.

**Si en el futuro el modelo elegido vuelve a dar problemas:** revisar
[openrouter.ai/collections/free-models](https://openrouter.ai/collections/free-models)
o el catálogo pago general, y repetir el mismo cambio de variable de entorno. Alternativa
ya evaluada con buenos números: `google/gemini-2.5-flash` (más caro en tokens de salida,
pero 99.87% de disponibilidad e infraestructura de Google).

## Segundo intento (mismo día, 2026-08-26): V3.2 siguió fallando

Después de cargar más crédito en OpenRouter, Pablo probó el wizard de nuevo con
`deepseek/deepseek-v3.2` cargado y el mismo error genérico ("El servidor tardó demasiado
en responder o hubo un error temporal") volvió a aparecer. Como ese mensaje solo se
dispara cuando la respuesta que llega al frontend no es JSON válido (ver diagnóstico
arriba), la causa seguía siendo algún tipo de timeout o corte de plataforma — no un error
de crédito insuficiente ni de modelo inválido (esos casos sí devuelven JSON con un
mensaje de error legible). No llegamos a confirmar la causa exacta con logs de Vercel
(la sesión del dashboard se cerró en el medio de la revisión), pero en vez de seguir
depurando se decidió cortar por lo sano y probar directamente con un modelo distinto,
más rápido y más barato: **DeepSeek V4 Flash**.

**Nueva elección:** `deepseek/deepseek-v4-flash-0731` (la versión GA de julio 2026, no
confundir con `deepseek/deepseek-v4-flash` a secas, que resuelve a la versión vieja de
abril/0423). Datos de OpenRouter al momento de elegirlo: contexto de 1,3M tokens, $0,03
por millón de tokens de entrada y $0,16 por millón de salida (más barato que V3.2), P50
de 0,54s, y disponibilidad con ruteo de OpenRouter de 99,91% (vs. 87,89% sin ruteo — la
razón por la que a veces un modelo individual falla pero OpenRouter en general lo tapa
recurriendo a otro proveedor).

## Cómo hacer cambios a futuro

1. Editar el código (localmente, con Claude Code u otra herramienta).
2. `git add`, `git commit`, `git push` a la rama `main` del repositorio de GitHub.
3. Vercel redespliega solo, automáticamente, en 1-2 minutos. No hay que tocar nada en
   Vercel para esto.

Para cambiar el modelo de IA o el passcode: Vercel → proyecto → Settings →
Environment Variables → editar → volver a desplegar (Deployments → Redeploy). Más
detalle en `README.md`.

## Tercer intento (mismo día, 2026-08-26): V4 Flash 0731 también falló — cambio de diagnóstico

Pablo cambió `OPENROUTER_MODEL` a `deepseek/deepseek-v4-flash-0731` él mismo, hizo el
Redeploy, e ingresó el passcode. Con la sesión ya autenticada, se completó el wizard
entero (6 bloques) por automatización y se tocó "Generar 7 ideas de caso" — el mismo
error genérico volvió a aparecer después de aproximadamente 50 segundos de espera.

**Esto cambia el diagnóstico.** Que el error se repita con dos modelos distintos, ambos
con alta disponibilidad reportada (99,59% y 99,91%), sugiere que el problema no es
"este modelo específico es poco confiable", sino algo más estructural:

- OpenRouter enruta cada request entre **múltiples proveedores** que sirven el mismo
  modelo, y el throughput entre proveedores varía muchísimo — para
  `deepseek-v4-flash-0731` se vio un rango de **5 a 128 tokens/seg** según el proveedor.
  Sin indicarle a OpenRouter que priorice velocidad, una request puede caer en un
  proveedor lento al azar.
- `/api/generate-ideas` le pide al modelo generar **7 ideas completas y detalladas en
  una sola respuesta** (mucho texto de salida) y encima puede encadenar hasta 2 llamadas
  de regeneración por idea si no pasan el control de calidad interno — con un proveedor
  lento, ese volumen de tokens de salida solo, sin ningún reintento, ya puede superar
  los 60 segundos del plan Hobby.

**Pendiente — arreglo real, no solo cambio de modelo:** en `lib/openrouter.ts`, agregar
al body de la request a OpenRouter un objeto `provider: { sort: "throughput" }` (la API
de OpenRouter lo soporta) para que priorice el proveedor más rápido en vez de uno
aleatorio. Esto es un cambio de código chico (no una variable de entorno) que requiere
commit + push a `main` para que Vercel lo despliegue. Alternativas a evaluar si esto no
alcanza: reducir la cantidad de ideas generadas por llamada (de 7 a menos), o subir a
Vercel Pro para tener 300s de `maxDuration` en vez de 60s.

Se le presentó esta opción a Pablo el 2026-08-26 para decidir cómo seguir.

Fuera de eso, nada bloqueante. Punto abierto de diseño (no urgente, ver `README.md` y el historial de
esta conversación si hace falta retomarlo): cuando el docente elige el paquete "A - solo
el caso", igual se genera un segundo archivo mínimo (marcado uso exclusivo docente) solo
para no perder la nota de apropiación del ejercicio. Si en algún momento se prefiere que
esa nota se pierda en vez de generar ese archivo extra, es un cambio chico.

## Cuarto intento (2026-09-01): API nativa de DeepSeek + 4 ideas — también falló (504 confirmado)

Pablo decidió cortar con OpenRouter del todo: pasar a llamar directamente a la API
propia de DeepSeek (`api.deepseek.com`, con su propia cuenta/API key) en vez de
enrutar a través de OpenRouter, y además bajar la cantidad de ideas generadas por
llamada de 7 a 4. Se hizo el refactor completo (`lib/deepseek.ts` reemplaza a
`lib/openrouter.ts`, modelo `deepseek-v4-flash`, más los cambios de 7→4 en schemas,
prompts, textos de UI y README), se subió a `main` (commit `b8a1094`) y Pablo agregó
`DEEPSEEK_API_KEY` en Vercel y redesplegó.

Se volvió a probar el wizard completo end-to-end. Resultado: **el mismo error
genérico volvió a aparecer**, pero esta vez se pudo confirmar la causa exacta
revisando la network request desde el navegador: `POST /api/generate-ideas` devolvió
**504** después de ~65 segundos. Esto confirma sin ambigüedad que es un timeout real
de la función serverless (tope de 60s del plan Hobby de Vercel), no un problema de
parseo de JSON ni de ruteo entre proveedores de OpenRouter — con la API nativa de
DeepSeek, sin intermediarios, el problema persistió igual.

**Diagnóstico final:** el cuello de botella era pedirle al modelo las 4 ideas
completas (título, descripción de 80-120 palabras, conceptos, habilidades, fricción,
dilema) **en una sola respuesta**. Aunque el volumen de texto no parece enorme a
simple vista, generar esa cantidad de contenido estructurado en una sola llamada
tomaba sistemáticamente más de 60 segundos, incluso con el modelo rápido de DeepSeek
llamado directamente.

**Arreglo aplicado (commit pendiente de push):** en `app/api/generate-ideas/route.ts`,
en vez de una llamada que genera las 4 ideas juntas, ahora se hacen **4 llamadas
independientes en paralelo** (`Promise.all`), una por idea, cada una con su propio
ciclo de chequeo de calidad y regeneración si hace falta (el mismo mecanismo que ya
existía, pero ahora también la generación inicial está paralelizada, no solo la
regeneración). Como cada llamada ya no "ve" a las otras 3 ideas para garantizar que
sean distintas entre sí, se agregó en `lib/prompts.ts` un set rotativo de 4
"ángulos sugeridos" (`IDEA_ANGLE_HINTS`) que se le asigna a cada número de idea para
compensar esa pérdida de coordinación y ayudar a que las 4 resulten temáticamente
distintas, tal como pide `IDEAS_PHASE_SPEC`.

Validado con `npx tsc --noEmit` y `npx eslint` (ambos limpios) antes de subir. Falta:
Pablo tiene que hacer `git add`/`commit`/`push` (no se puede desde este entorno, ver
intentos anteriores), esperar el redeploy automático de Vercel, y volver a probar el
wizard completo para confirmar que ahora sí genera dentro de los 60 segundos.

Si esto tampoco alcanza, las alternativas a evaluar (en orden de preferencia) serían:
reducir `MAX_RETRIES_PER_IDEA` de 2 a 1, reducir de 4 a 3 ideas, o subir a Vercel Pro
para tener 300s de `maxDuration` en vez de 60s.

## Confirmación (2026-09-01): el arreglo funcionó

Pablo hizo `git commit` + `git push` del arreglo de paralelización (commit `5bd2798`).
Vercel redesplegó automáticamente (build limpio, ~28s). Se probó el wizard completo
de nuevo desde cero, con una sesión de navegador nueva: se completaron los 6 bloques
y se tocó "Generar 4 ideas de caso".

**Resultado: generación exitosa, sin timeout.** Las 4 ideas se generaron y mostraron
en la pantalla "Elegí una idea" en bastante menos de los 60 segundos límite (no hubo
que esperar ni cerca del tiempo que tomaban los intentos anteriores). Contenido
verificado: anclaje territorial correcto en las 4 (Luján, provincia de Buenos Aires),
y las 4 ideas resultaron temáticamente distintas entre sí gracias a los ángulos
asignados:

- Idea 1: fábrica textil, tensión jefe/jerarquía formal vs. autonomía de la empleada.
- Idea 2: cooperativa hortícola, decisión bajo incertidumbre en una asamblea.
- Idea 3: cooperativa hortícola (otra), choque cultural/generacional entre un
  coordinador recién graduado y los productores.
- Idea 4: metalúrgica familiar, tensión entre cambio/modernización y resistencia al
  cambio a través de generaciones.

Nota menor para tener en cuenta a futuro (no bloqueante): las ideas 2 y 3 comparten el
mismo tipo de organización (cooperativa hortícola), aunque la tensión pedagógica de
cada una es distinta. Si en algún momento se quiere reforzar más la diversidad de
**tipo de organización** además de la de enfoque temático, se podría agregar también
una lista rotativa de "tipo de organización sugerido" (pyme, cooperativa, organismo
público, ONG, etc.) en paralelo a `IDEA_ANGLE_HINTS`.

**Estado actual: el problema original (timeout / error genérico al generar ideas)
está resuelto.** La cadena completa de intentos, de más superficial a más profundo,
quedó documentada arriba para referencia futura si algo similar vuelve a pasar:
cambio de modelo (gratuito → pago vía OpenRouter) → cambio de proveedor (OpenRouter →
API nativa de DeepSeek) + reducción de ideas (7→4) → paralelización de la generación
por idea (1 llamada grande → 4 llamadas chicas en paralelo). El verdadero cuello de
botella siempre fue el volumen de salida por llamada, no el proveedor ni el modelo.

## Mismo problema en la generación del caso completo (2026-09-01)

Después de confirmar el arreglo de las ideas, Pablo reportó que ahora el paso
siguiente — generar el caso completo a partir de la idea elegida — es el que se
demora y termina fallando. Tiene toda la lógica: `/api/generate-case` pedía el
relato del caso, el dossier docente, la guía de debate socrático, la bibliografía
ancla y la actividad post-lectura **en una sola llamada**, un output todavía más
grande que el de las 4 ideas juntas (antes del arreglo anterior). Mismo problema de
fondo, sin siquiera haber sido el foco del primer arreglo.

**Arreglo aplicado (mismo patrón que en `/api/generate-ideas`):** en
`app/api/generate-case/route.ts`, esas 5 piezas ahora se piden en llamadas
independientes en paralelo (`Promise.all`), cada una con su propio prompt
(`lib/prompts.ts`: `buildCaseContentSystemPrompt`/`buildDossierSystemPrompt`/
`buildGuiaSystemPrompt`/`buildBibliografiaSystemPrompt`/`buildActividadSystemPrompt`,
reemplazando a `buildProductionSystemPrompt`/`buildProductionUserPrompt`). Las piezas
opcionales (guía, bibliografía, actividad post-lectura) ni siquiera generan llamada
si el docente no las pidió en el Bloque 6, algo que antes el modelo tenía que
"decidir" devolviendo `null` dentro de la misma respuesta grande.

Todas las llamadas reciben el mismo contexto (respuestas del docente + idea ya
elegida en el Bloque de selección), así que ninguna pierde información relevante por
no ver el output de las demás: la idea elegida ya trae el título, la descripción, los
conceptos en tensión, la fricción y el dilema — que es el insumo real que necesitan
dossier/guía/bibliografía/actividad, no el texto literal del relato.

Se agregaron a `lib/schemas.ts` dos schemas chicos de apoyo (`BibliografiaResultSchema`,
`ActividadResultSchema`) porque el modo JSON de DeepSeek exige un objeto en la raíz de
la respuesta, no un array o string sueltos. El objeto final se vuelve a validar contra
`CaseProductionSchema` (el mismo schema de siempre, sin cambios) antes de devolverlo,
así que el contrato con el resto de la app (exportación a docx/pdf) no cambió.

Validado con `npx tsc --noEmit` y `npx eslint` (ambos limpios). Falta: Pablo tiene que
hacer `git add`/`commit`/`push`, esperar el redeploy, y probar el flujo completo hasta
generar el caso (no solo las ideas) para confirmar.

## Confirmación (2026-09-01): el arreglo del caso completo también funcionó

Pablo hizo `git commit` + `git push` (commit `5ee6d95`). Vercel redesplegó
automáticamente (build limpio, 26s). Se probó el flujo completo de punta a punta con
una sesión nueva: los 6 bloques, generación de las 4 ideas, elección de una idea,
paquete "C) Caso + dossier + guía de debate" (el más completo — ejercita las 5
llamadas en paralelo: caso, dossier, guía, bibliografía y actividad, ya que las 3
casillas de andamiaje del Bloque 6 estaban tildadas), formato Word, y el paso de
"apropiación" (dato cambiado por el docente).

**Resultado: generación exitosa, sin timeout.** Pantalla final "Listo", descarga del
.docx disparada automáticamente. Sin 504, sin el error genérico.

**Estado actual: ambos endpoints (`/api/generate-ideas` y `/api/generate-case`)
están arreglados y confirmados funcionando end-to-end**, con el mismo patrón:
descomponer una llamada grande en varias llamadas chicas e independientes que corren
en paralelo, en vez de pedirle al modelo todo el contenido de una vez. Si en el futuro
vuelve a aparecer el error "el servidor tardó demasiado" en cualquier endpoint nuevo
o modificado de esta app, este es el primer lugar donde mirar: ¿esa ruta le está
pidiendo al modelo un output grande en una sola llamada?

## Reaparición del timeout en /api/generate-ideas, a pesar del arreglo (2026-09-01)

Pablo reportó que el problema volvió a aparecer generando las 4 ideas ("aun con
cuatro casos"), después de que el arreglo de paralelización ya estaba desplegado y
había funcionado en una prueba de punta a punta. Se revisó el dashboard de Vercel
Logs (https://vercel.com/selajp-jps-projects/generado-casos-unlu/logs) y se
encontraron 6 errores `FUNCTION_INVOCATION_TIMEOUT` frescos en esa misma ruta, en un
lapso de ~20 minutos, cada uno con el mensaje exacto "Vercel Runtime Timeout Error:
Task timed out after 60 seconds".

**Hallazgo clave**: ese límite de 60 segundos no es un techo real de Vercel — es un
valor que pusimos nosotros mismos en el código. Ambas rutas (`generate-ideas` y
`generate-case`) tenían `export const maxDuration = 60;`. Según la documentación
oficial de Vercel (vercel.com/docs/functions/limitations y
.../configuring-functions/duration, ambas actualizadas el 2026-08-24), el plan Hobby
(gratuito) permite hasta **300 segundos (5 minutos)** por función por defecto, gracias
a Fluid Compute (activado por defecto en proyectos nuevos). O sea: el muro de 60s con
el que veníamos chocando era autoimpuesto, no una limitación de la plataforma.

**Arreglo aplicado**: se subió `maxDuration` de `60` a `300` en ambas rutas
(`app/api/generate-ideas/route.ts` y `app/api/generate-case/route.ts`). Esto no
cambia el patrón de paralelización ya implementado — sigue siendo la estrategia
correcta para mantener cada llamada individual rápida — pero le da a Vercel mucho más
margen antes de cortar la función, por si alguna llamada a DeepSeek tarda más de lo
habitual (carga del lado de DeepSeek, throttling de pedidos concurrentes desde la
misma API key, etc.).

Validado con `npx tsc --noEmit` (limpio). Falta: Pablo tiene que hacer
`git add`/`commit`/`push`, esperar el redeploy, y volver a probar la generación de
ideas varias veces seguidas para confirmar que el timeout no vuelve a aparecer.

**Pregunta abierta**: si el timeout persiste incluso con 300s de margen, el problema
no sería de límite de tiempo sino de que las llamadas "paralelas" a DeepSeek en
realidad no corren en paralelo (throttling del lado de DeepSeek para una misma API
key) — eso requeriría instrumentar tiempos por llamada individual para confirmarlo.
