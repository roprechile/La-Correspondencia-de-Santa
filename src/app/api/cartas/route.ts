import { NextResponse } from "next/server";
import { firestore, CARTAS_COLLECTION } from "@/lib/firestore";

export async function GET() {
  try {
    const snapshot = await firestore
      .collection(CARTAS_COLLECTION)
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const cartas = snapshot.docs.map((doc) => {
      const data = doc.data();
      const createdAt =
        data.createdAt && typeof data.createdAt.toDate === "function"
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();

      return {
        id: doc.id,
        nombre: typeof data.nombre === "string" ? data.nombre : "",
        ciudad: typeof data.ciudad === "string" ? data.ciudad : "",
        respuesta: typeof data.respuesta === "string" ? data.respuesta : "",
        createdAt,
      };
    });

    return NextResponse.json({ cartas });
  } catch (error) {
    console.error("Error al obtener cartas recientes de Firestore:", error);
    return NextResponse.json(
      { error: "No se pudieron cargar las cartas recientes.", cartas: [] },
      { status: 500 }
    );
  }
}
