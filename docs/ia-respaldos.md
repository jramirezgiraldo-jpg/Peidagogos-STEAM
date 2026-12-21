# Respaldos de IA (cuando Gemini responde 503)

El servidor prueba los proveedores en orden: principal, respaldo 1, respaldo 2... Todo se configura con variables de entorno en Render; no hay claves en el código.

## Variables
- `IA_KEY`, `IA_URL`, `IA_MODELO`: proveedor principal (igual que antes; también vale `OPENROUTER_API_KEY`).
- `IA_RESPALDOS`: JSON con la lista ordenada de respaldos. Cada uno: `nombre`, `url` (API compatible con OpenAI), `modelo` y la clave en `key` o, mejor, en `key_env` (nombre de otra variable de entorno, así la clave no queda dentro del JSON).

Si `IA_RESPALDOS` no existe, el comportamiento es el de siempre. Si está mal escrito, se avisa en el log y se ignora.

## Reglas
- Se pasa al siguiente ante 429, 5xx, tiempo agotado o error de red. Un 400/401/403/404 (respaldo mal configurado) se registra y también se salta, sin repetir ese proveedor en la misma petición.
- El principal reintenta una vez a los 2 s si da 503.
- Tope total de la cadena: 75 s por llamada.
- Tras 3 fallos seguidos (5xx/429/red) un proveedor se salta 60 s (en memoria; se pierde al reiniciar).
- Si el HTML sale roto y se reintenta, se prefiere otro proveedor distinto del que respondió.
- El log muestra solo el nombre del proveedor y los segundos; nunca claves.

## Ejemplos (placeholders, sin claves reales)
Segundo modelo de Gemini con la misma clave (variable `GEMINI_KEY` ya creada en Render):
```
IA_RESPALDOS=[{"nombre":"gemini-lite","url":"https://generativelanguage.googleapis.com/v1beta/openai/chat/completions","key_env":"GEMINI_KEY","modelo":"gemini-3.5-flash-lite"}]
```
Groq y OpenRouter como respaldos 1 y 2:
```
IA_RESPALDOS=[{"nombre":"groq","url":"https://api.groq.com/openai/v1/chat/completions","key_env":"GROQ_API_KEY","modelo":"<MODELO_GROQ>"},{"nombre":"openrouter","url":"https://openrouter.ai/api/v1/chat/completions","key_env":"OPENROUTER_RESPALDO_KEY","modelo":"<MODELO_OPENROUTER>"}]
```
Nota: los nombres de modelo cambian con el tiempo (por ejemplo, `gemini-2.5-flash-lite` ya no existe para cuentas nuevas); verifique siempre el nombre vigente en la página del proveedor antes de configurarlo.

Otra clave Gemini de otro proyecto: mismo formato, con otro `key_env`.

## Aviso honesto
Cada proveedor gratis tiene límites propios (peticiones por minuto/día, tamaño de respuesta, condiciones de uso). Verifique los vigentes en su página antes de depender de ellos; los modelos pequeños pueden generar HTML de menor calidad (el validador existente seguirá revisándolo).

Pruebas: `node pruebas/ia-respaldos.test.js` (servidores falsos, no gasta IA).
