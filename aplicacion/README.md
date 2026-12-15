# Generador de Casos con Fricción Cognitiva — UNLu

Recurso del curso-taller de posgrado "Introducción a la IA Generativa para Docentes
Universitarios" (UNLu). Guía a un docente, en 6 bloques cortos, a través de una entrevista
estructurada y le devuelve un caso de enseñanza con fricción cognitiva —con anclaje en
Argentina o América Latina— junto con el material de apoyo docente que elija (dossier
pedagógico y guía de debate socrático), descargable en Word (.docx) o PDF.

No requiere programar nada para usarse: es una sola aplicación web. Sí requiere una
configuración inicial de 10-15 minutos para desplegarla (ver abajo).

## Cómo funciona, en una línea

Formulario guiado (sin llamar al modelo) → genera 4 ideas de caso (1 llamada a la IA,
con auto-chequeo de calidad) → el docente elige una → paso obligatorio de apropiación →
produce el caso completo (1 llamada a la IA) → genera y descarga los archivos .docx/.pdf.

## Qué necesitás antes de desplegar

### 1. Una cuenta y una API key de DeepSeek

La app llama directamente a la API de [DeepSeek](https://platform.deepseek.com), sin
intermediarios.

1. Creá una cuenta en [platform.deepseek.com](https://platform.deepseek.com).
2. Cargá crédito en tu cuenta (es de prepago, no hay plan gratuito — pero el costo por
   caso generado es de centavos de dólar; revisá los precios actualizados en
   [api-docs.deepseek.com](https://api-docs.deepseek.com) antes de calcular cuánto cargar
   según el tamaño de tu clase).
3. Andá a [platform.deepseek.com/api_keys](https://platform.deepseek.com/api_keys) y
   generá una API key. Copiala.

### 2. Elegir un passcode para el curso

Un passcode simple (una palabra o frase que definas vos) que vas a compartir con los
docentes del curso antes de que usen la herramienta. Protege el uso de tu API key para
que no la consuma alguien de afuera del curso que encuentre el link.

## Desplegar en Vercel (recomendado, gratis)

1. Subí este proyecto a un repositorio de GitHub (si no sabés cómo, pedile ayuda a
   alguien o usá GitHub Desktop).
2. Entrá a [vercel.com](https://vercel.com), creá una cuenta gratis (podés loguearte con
   GitHub) e importá el repositorio ("Add New… → Project").
3. Vercel va a detectar que es un proyecto Next.js automáticamente. Antes de darle a
   "Deploy", agregá estas variables de entorno (sección "Environment Variables"):

   | Variable | Valor |
   |---|---|
   | `DEEPSEEK_API_KEY` | la API key que generaste en DeepSeek |
   | `ACCESS_PASSCODE` | el passcode que elegiste para el curso |
   | `DEEPSEEK_MODEL` | *(opcional)* ver sección "Cambiar de modelo" abajo |

4. Dale a "Deploy". En un par de minutos vas a tener una URL pública (algo como
   `tu-proyecto.vercel.app`) para compartir con el curso.

No hace falta configurar ninguna base de datos: la app no guarda nada en el servidor,
todo vive en la sesión del navegador de cada docente mientras completa el wizard.

## Cambiar de modelo de IA

La app usa por defecto **`deepseek-v4-flash`**, el alias que DeepSeek mantiene apuntando
siempre a su versión más reciente de ese nivel (rápido y barato). Si en algún momento
necesitás más profundidad de razonamiento a cambio de más costo y latencia, DeepSeek
también ofrece **`deepseek-v4-pro`**.

Para cambiarlo, sin tocar código:

1. Mirá los modelos disponibles y sus precios en
   [api-docs.deepseek.com](https://api-docs.deepseek.com).
2. En Vercel, andá a Settings → Environment Variables, y agregá o editá
   `DEEPSEEK_MODEL` con el nombre exacto del modelo elegido.
3. Volvé a desplegar (Vercel → Deployments → "Redeploy").

## Cambiar el passcode

Igual que el modelo: editá la variable de entorno `ACCESS_PASSCODE` en Vercel y volvé a
desplegar. Las sesiones ya iniciadas con el passcode viejo van a dejar de funcionar (duran
12 horas).

## Desarrollo local

Necesitás [Node.js](https://nodejs.org) 20 o superior instalado.

```bash
npm install
```

Creá un archivo `.env.local` en la raíz del proyecto (nunca se sube a git) con:

```
DEEPSEEK_API_KEY=tu-api-key-de-deepseek
ACCESS_PASSCODE=elegí-un-passcode-de-prueba
```

Y corré:

```bash
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

## Estructura del proyecto (para quien retome el código)

- `lib/skillText.ts` — fragmentos verbatim de la especificación pedagógica (filosofía,
  estructura de cada fase). No resumir ni reinterpretar este texto.
- `lib/prompts.ts` — arma los prompts que se mandan al modelo en cada llamada,
  incluyendo la filosofía y el refuerzo de anclaje territorial en **cada** request.
- `lib/qualityCheck.ts` — heurística de auto-chequeo de calidad (dilemas binarios,
  pérdida de anclaje territorial) antes de mostrar las 4 ideas.
- `lib/deepseek.ts` — cliente de la API de DeepSeek (llamada directa a
  `api.deepseek.com`, sin intermediarios), lee el modelo de `DEEPSEEK_MODEL`.
- `app/wizard/page.tsx` — orquestador del wizard completo (las 5 fases).
- `components/wizard/` — un componente por bloque de la entrevista y por pantalla
  intermedia (selección de idea, elección de documentos, apropiación).
- `lib/docx/` y `lib/pdf/` — generación de los archivos descargables.
- `proxy.ts` — protección por passcode (reemplaza al viejo "middleware" de Next.js).

## Privacidad

Las respuestas que completa el docente viajan a un proveedor externo (DeepSeek) para
generar el caso. La landing page muestra un aviso al respecto antes de empezar. No hay
base de datos ni almacenamiento del lado del servidor: todo se pierde al cerrar la
sesión del navegador, salvo los archivos que el docente haya descargado.
