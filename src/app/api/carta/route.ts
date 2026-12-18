import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { FieldValue } from "@google-cloud/firestore";
import { firestore, CARTAS_COLLECTION } from "@/lib/firestore";
import { guardarCarta, obtenerCartasRecientes } from "@/lib/santa";

const MODEL = "gemini-3.8-flash";
const MAX_CARTA_LENGTH = 500;

const ai = new GoogleGenAI({
  vertexai: true,
  project: "gdp-event-uev7in",
  location: "global",
});

export async function GET() {
  return NextResponse.json({
    cartas: obtenerCartasRecientes(),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const nombre = typeof body?.nombre === "string" ? body.nombre.trim() : "";
    const ciudad = typeof body?.ciudad === "string" ? body.ciudad.trim() : "";
    const edad =
      body?.edad !== undefined && body?.edad !== null
        ? String(body.edad).trim()
        : "";
    const carta = typeof body?.carta === "string" ? body.carta.trim() : "";

    if (!nombre || !carta) {
      return NextResponse.json(
        {
          error:
            "Los campos Nombre y Tu carta para Santa son obligatorios.",
        },
        { status: 400 }
      );
    }

    if (carta.length > MAX_CARTA_LENGTH) {
      return NextResponse.json(
        {
          error: `La carta no puede superar los ${MAX_CARTA_LENGTH} caracteres.`,
        },
        { status: 400 }
      );
    }

    const detallesRemitente = [
      edad ? `de ${edad} años` : "",
      ciudad ? `que te escribe desde ${ciudad}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    const prompt = `Eres Santa Claus respondiendo una carta desde el Polo Norte.
Escribe una respuesta cálida, mágica y festiva en español para ${nombre}${detallesRemitente ? ` (${detallesRemitente})` : ""}.
IMPORTANTE: La respuesta debe tener un máximo estricto de 500 caracteres.
Menciona a los elfos, a Rodolfo o al trineo, despídete como Santa Claus, y al final cuenta un chiste navideño corto y divertido.

Carta de ${nombre}:
"${carta}"`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
    });

    const rawRespuesta =
      response.text?.trim() ||
      `¡Jo, jo, jo! ${nombre} en ${ciudad}, gracias por tu carta. Los elfos y Rodolfo preparan el trineo. Con cariño, Santa Claus. Chiste: ¿Qué le dice un árbol de Navidad a otro? ¡Qué pino eres!`;

    const respuesta =
      rawRespuesta.length > 500
        ? `${rawRespuesta.slice(0, 497).trimEnd()}...`
        : rawRespuesta;

    const cartaGuardada = guardarCarta(
      { nombre, ciudad, edad, carta },
      respuesta
    );

    try {
      const docRef = await firestore.collection(CARTAS_COLLECTION).add({
        nombre,
        ciudad,
        carta,
        respuesta,
        createdAt: FieldValue.serverTimestamp(),
      });
      cartaGuardada.id = docRef.id;
    } catch (firestoreError) {
      console.error("Error al guardar la carta en Firestore:", firestoreError);
    }

    return NextResponse.json(
      {
        respuesta,
        carta: cartaGuardada,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error generando respuesta de Santa:", error);
    return NextResponse.json(
      { error: "No se pudo procesar la carta. Inténtalo de nuevo." },
      { status: 500 }
    );
  }
}
