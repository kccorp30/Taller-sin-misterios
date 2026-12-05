# Taller sin Misterios / Bench Explained — fábrica de videos

Plantilla y reglas para producir cada día un Short vertical (1080×1920) en español
(**Taller sin Misterios**) y en inglés (**Bench Explained**).

## Carpetas

- `template/anim.html` — motor de animación: fondo de plano técnico, encabezado con logo y
  contador de pasos, textos animados, barra de progreso y cierre con el logo. También trae las
  primitivas de dibujo (cautín, placa, pad, terminal, filete de soldadura, humo, flux, hilo, etiquetas…).
- `template/*.png` — logo en capas (completo, signo de interrogación, cautín).
- `episodes/<EP>/episode.json` — textos por escena y por idioma + ruta del MP3 de cada escena.
- `episodes/<EP>/scenes.js` — la animación de cada escena: `window.SC = [ (p, t, d) => {...}, ... ]`.
  `p` = progreso 0–1 de la escena, `t` = segundos desde que empezó, `d` = duración.
- `scripts/render.py` — `python3 scripts/render.py E02 es` y `... E02 en`. Cada escena dura lo
  que dura su MP3 (+0,35 s). Con `--stills 2,10,30` saca fotogramas de prueba.

Requisitos: `pip install playwright && playwright install chromium`, ffmpeg.

## Reglas de contenido

1. Un Short = una pregunta resuelta. Gancho visual y verbal en el primer segundo.
2. Estructura: problema reconocible → por qué pasa (animación de lo que no se ve) → solución → resultado.
3. Ciclo de 3 días por tema: Día 1 problema + solución rápida (sale el tutorial 16:9 ese día),
   Día 2 mecanismo, Día 3 error común / comparación / prueba repetible.
4. Todo dato técnico se verifica con fuentes de fabricantes o normas antes de escribirlo.
5. Español natural para Colombia y Latinoamérica. Inglés escrito para EE. UU.
   (soldering iron, flux, copper pad, component lead).
6. Entre 8 y 12 escenas, 45–90 s. Frases cortas, una por escena.
7. Ganchos: dato sorprendente, error que casi todos cometen, "¿por qué…?", antes/después, reto.
8. Nunca publicar, comprar ni tocar cuentas: eso lo aprueba Alejo.

## Voces (ElevenLabs)

- Español: Francisco - Friendly, Clean, Natural, `EK54is7sa3aPFLD9BwCC` (elegida por Alejo, EP01)
- Inglés: Brian - Deep, Resonant and Comforting, `Gubgw9l4dtIoQA9YZHgx` (elegida por Alejo, EP01) (si un voice_id no resuelve, llama primero a creative_list_voices)
- Modelo `eleven_v4`, una toma por frase (`generations_count: 1`). Archivos: `audio/ES_01.mp3` … `audio/EN_12.mp3`.

## Estilo con imágenes (desde EP02)

- Alejo genera las imágenes con los prompts que le damos (estilo realista suave, banco de madera sobre tapete azul con cuadrícula, 9:16, sin texto, espacio libre arriba).
- `episodes/<EP>/img/*.png` + `episodes/<EP>/photo.json` (cámara, efectos y subtítulos por escena; `*palabra*` sale en ámbar).
- Render: `python3 scripts/render_photo.py E02 es` y `... en`. Motor: `template/photo.html` (`shared.js` + `photo_core.js`).

## Mezcla desde el EP04: 6 imágenes + escenas de código

- Alejo genera **6 imágenes** por video (01.png … 06.png). Úsalas en las escenas que más se benefician de algo real: gancho, el problema visible, el paso clave de la solución, el resultado.
- Las demás escenas son **100 % código** sobre el plano técnico, al estilo del EP01: en `photo.json` van **sin `img`** y con `"code": "<nombre>"`. La función se escribe en `template/code_scenes.js` como `CODE.nombre = (t, d, sc) => {...}` (pantalla 1080×1920; deja libre y < 520 para subtítulos). Hay utilidades (`bpText`, `bpLine`, `recess`, `checkFx`) y un ejemplo: `CODE.phillipsVsPozi`. También puedes copiar primitivas de `template/anim.html` (cautín, PCB, pines, soldadura, humo, etiquetas).
- Cualquier campo de la escena con forma `{"es": …, "en": …}` se traduce solo; en las escenas de código, `fx` usa coordenadas 0–1 de la pantalla.

## Clips animados con IA (desde el EP05)

- Alejo aprobó animar con IA las imágenes **estratégicas** (gancho, momento wow a mitad, cierre), unas 3 por video: Kling 2.5 Turbo en ElevenLabs, ~2.100 créditos por clip de 5 s. Revisa créditos con account_get_usage antes.
- Flujo: sube la imagen al repo (enlace raw) → creative_attach_reference_file (flow del episodio) → creative_generate_video model kling-2.5-turbo, connect_from = ese nodo, prompt corto: escena, una acción con final ("then settles"), cámara fija con push-in suave, "no morphing".
- Descarga el MP4, extrae fotogramas: `ffmpeg -i NN.mp4 -vf fps=24 -q:v 3 episodes/<EP>/clip/NN/f%03d.jpg`, y en fx_img.json pon `"clip":"NN","fps":24` y una cámara casi quieta (`from [.5,.55,1] → to [.5,.56,1.05]`).
