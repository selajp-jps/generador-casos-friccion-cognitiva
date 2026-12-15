# Generador de Casos con Fricción Cognitiva

Recurso para generar, con inteligencia artificial generativa, **casos de enseñanza con fricción cognitiva** para asignaturas universitarias de ciencias sociales, con anclaje en Argentina y América Latina: casos que no cierran el tema sino que lo abren, sin moralejas ni dilemas binarios.

Autor: Jorge Pablo Sela (Departamento de Ciencias Sociales, Universidad Nacional de Luján, Argentina). El recurso surgió de su práctica docente y se compartió en el Curso-Taller de Posgrado «Introducción a la IA Generativa para Docentes Universitarios» (UNLu, 2026).

Este repositorio reúne los dos recursos que se pusieron a disposición de los docentes en ese curso, tal como se usaron.

## Qué hay en este repositorio

| Contenido | Qué es | Para quién |
|---|---|---|
| [`prompt-del-curso.md`](prompt-del-curso.md) | El prompt que se compartió en el aula para usar en cualquier IA gratuita (ChatGPT, Gemini, Copilot, etc.), sin la aplicación. Hace una entrevista en 8 bloques y propone 7 casos para elegir o combinar. | Docentes que quieran generar un caso en un chat de IA. |
| [`aplicacion/`](aplicacion/) | El código completo de la aplicación web (el *generador de casos*). Guía al docente con una entrevista en 6 bloques, genera 4 propuestas con un control automático de calidad, pide un paso de apropiación y entrega el caso y los materiales complementarios en Word o PDF. | Quien quiera ver cómo se implementó la instrucción o montar su propia copia. |

## La aplicación

- **En uso:** https://generado-casos-unlu.vercel.app/ (el acceso, con una clave compartida, se reservó a los participantes del curso, porque el costo del modelo de IA lo asume el autor). Quien quiera usarla puede desplegar su propia copia con una clave propia de DeepSeek, siguiendo [`aplicacion/README.md`](aplicacion/README.md).
- **Dónde están las directrices didácticas:** en [`aplicacion/lib/skillText.ts`](aplicacion/lib/skillText.ts) (filosofía, anclaje territorial y estructura de cada fase) y en [`aplicacion/lib/prompts.ts`](aplicacion/lib/prompts.ts) (los pedidos que recibe el modelo en cada paso). El control de calidad de las propuestas está en [`aplicacion/lib/qualityCheck.ts`](aplicacion/lib/qualityCheck.ts).
- **Cómo funciona y cómo desplegarla:** ver [`aplicacion/README.md`](aplicacion/README.md).
- **Cómo se desarrolló:** la aplicación fue construida por el autor, docente sin formación en programación, mediante *vibe coding* (indicaciones en lenguaje natural a un asistente de IA). El registro del proceso —el paso por modelos gratuitos que fallaban, el cambio a la API de DeepSeek, la reducción de 7 a 4 propuestas por pedido (septiembre de 2026) y los ajustes de tiempos— está en [`aplicacion/DESPLIEGUE.md`](aplicacion/DESPLIEGUE.md).
- **Privacidad:** la aplicación no tiene base de datos ni guarda las respuestas de los docentes ni los casos generados.

## Cómo citar

Sela, J. P. (2026). *Generador de casos con fricción cognitiva* [Prompt y aplicación web]. GitHub. https://github.com/selajp-jps/generador-casos-friccion-cognitiva

## Licencia

[Creative Commons Atribución 4.0 Internacional (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.es): se puede copiar, redistribuir, adaptar y transformar con cualquier propósito, citando la autoría. Ver [LICENSE.md](LICENSE.md).

## Contacto

Jorge Pablo Sela — selajp@gmail.com
