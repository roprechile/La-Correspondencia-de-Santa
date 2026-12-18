import { Firestore } from "@google-cloud/firestore";

// Inicializa Firestore usando Application Default Credentials (ADC) en el servidor.
export const firestore = new Firestore({
  projectId: process.env.GOOGLE_CLOUD_PROJECT || "gdp-event-uev7in",
});

export const CARTAS_COLLECTION = "cartas";
