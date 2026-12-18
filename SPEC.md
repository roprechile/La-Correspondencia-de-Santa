# SPEC — La Correspondencia de Santa

## 1. Objetivo
**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña donde los usuarios pueden escribir una carta dirigida a Santa Claus y recibir de inmediato una postal de respuesta personalizada desde el Polo Norte, además de consultar las cartas enviadas recientemente.

---

## 2. Stack técnico
- **Framework:** Next.js 16 (App Router)
- **Lenguaje:** TypeScript
- **Estilos:** Tailwind CSS
- **Runtime / Contenedor:** Node.js 22 (imagen `node:22-alpine` en Docker multi-etapa)
- **Despliegue objetivo:** Google Cloud Run (puerto `8080`, `output: "standalone"`)

---

## 3. Funcionalidades

### Formulario de envío
- Panel izquierdo con 3 campos obligatorios: **Tu nombre**, **Tu ciudad** y **Tu carta para Santa** (máximo 500 caracteres con contador en vivo).
- **Chips de sugerencias rápidas** para rellenar el mensaje con un clic.
- Validación en cliente y servidor para evitar campos vacíos o textos que excedan el límite.
- Estado de carga visual al enviar: *"Los elfos están entregando tu carta..."*.

### Postal de Santa
- Pestaña **"Postal de Santa"** en el panel derecho.
- Muestra la respuesta generada en formato de postal navideña con sello decorativo, nombre y ciudad del destinatario.

### Cartas recientes
- Pestaña **"Cartas recientes"** en el panel derecho.
- Lista las cartas enviadas durante la sesión del servidor (`GET /api/carta`), mostrando remitente, ciudad, fecha y extracto del mensaje, con un enlace para volver a abrir su postal.

---

## 4. Estructura de archivos
```text
.
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts      # Endpoints GET y POST /api/carta
│   │   ├── globals.css           # Estilos globales y Tailwind CSS
│   │   ├── layout.tsx            # Layout raíz de la aplicación
│   │   └── page.tsx              # Interfaz principal en dos paneles
│   └── lib/
│       └── santa.ts              # generarRespuesta() y almacén en memoria
├── Dockerfile                    # Build multi-etapa para Cloud Run (puerto 8080)
├── .dockerignore                 # Exclusiones para Docker
├── .gcloudignore                 # Exclusiones para gcloud deploy
├── .gitignore                    # Exclusiones de Git (incluye .env*)
├── next.config.ts                # Configuración Next.js con output: "standalone"
└── package.json
```

---

## 5. Cómo correr en local

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```
3. Abrir [http://localhost:3000](http://localhost:3000) en el navegador.

*(Para verificar tipos TypeScript: `npx tsc --noEmit`)*

---

## 6. Cómo desplegar en Cloud Run

Asegúrate de tener configurado `gcloud` con tu proyecto de Google Cloud y ejecuta desde la raíz del proyecto:

```bash
gcloud run deploy correspondencia-santa \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

Google Cloud Build utilizará el `Dockerfile` multi-etapa incluido para construir la imagen `standalone` y exponer el servicio en el puerto `8080`.

---

## 7. Decisiones tomadas
- **Respuestas prediseñadas sin IA:** La función `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts` selecciona entre varias plantillas festivas en español sin requerir API keys externas, manteniendo una interfaz limpia para sustituirla fácilmente en el futuro.
- **Almacenamiento en memoria:** Las cartas recientes se guardan en un arreglo en memoria del servidor (máximo 25 entradas) para simplificar la arquitectura inicial sin depender de una base de datos.
- **Standalone output:** Se habilitó `output: "standalone"` en `next.config.ts` para reducir el tamaño de la imagen Docker en Cloud Run.

---

## 8. Pendientes
- Conectar un modelo de IA (por ejemplo, Gemini API) dentro de `generarRespuesta` en `src/lib/santa.ts` para generar respuestas dinámicas según el contenido de cada carta.
- Guardar las cartas y postales de forma permanente en una base de datos (por ejemplo, Firestore o Cloud SQL) en lugar de memoria volátil.
