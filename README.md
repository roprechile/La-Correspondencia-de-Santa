# La Correspondencia de Santa

Aplicación web navideña construida con Next.js (App Router), TypeScript, Tailwind CSS, Gemini API (`@google/genai` en Vertex AI) y Google Cloud Firestore.

## URL en producción
https://correspondencia-santa-aychurdzpq-uc.a.run.app

## Servicio de datos
Cloud Firestore (modo Native, colección `cartas`)

## System Prompt
```text
Eres Santa Claus respondiendo una carta desde el Polo Norte.
Escribe una respuesta cálida, mágica y festiva en español para ${nombre}${detallesRemitente ? ` (${detallesRemitente})` : ""}.
IMPORTANTE: La respuesta debe tener un máximo estricto de 500 caracteres.
Menciona a los elfos, a Rodolfo o al trineo, despídete como Santa Claus, y al final cuenta un chiste navideño corto y divertido.

Carta de ${nombre}:
"${carta}"
```
