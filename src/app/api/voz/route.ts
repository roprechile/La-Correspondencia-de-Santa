import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const TTS_MODEL = "gemini-2.5-flash-preview-tts";

const ai = new GoogleGenAI({
  vertexai: true,
  project: "gdp-event-uev7in",
  location: "global",
});

function pcmToWavBase64(pcmBase64: string, sampleRate = 24000): string {
  const pcmBuffer = Buffer.from(pcmBase64, "base64");
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const wavHeader = Buffer.alloc(44);

  wavHeader.write("RIFF", 0);
  wavHeader.writeUInt32LE(36 + pcmBuffer.length, 4);
  wavHeader.write("WAVE", 8);
  wavHeader.write("fmt ", 12);
  wavHeader.writeUInt32LE(16, 16); // Subchunk1Size (PCM)
  wavHeader.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  wavHeader.writeUInt16LE(numChannels, 22);
  wavHeader.writeUInt32LE(sampleRate, 24);
  wavHeader.writeUInt32LE(byteRate, 28);
  wavHeader.writeUInt16LE(blockAlign, 32);
  wavHeader.writeUInt16LE(bitsPerSample, 34);
  wavHeader.write("data", 36);
  wavHeader.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([wavHeader, pcmBuffer]).toString("base64");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const texto = typeof body?.texto === "string" ? body.texto.trim() : "";

    if (!texto) {
      return NextResponse.json(
        { error: "El texto para generar la voz es obligatorio." },
        { status: 400 }
      );
    }

    const response = await ai.models.generateContent({
      model: TTS_MODEL,
      contents: `Lee en voz alta con tono cálido, alegre y paternal de Santa Claus en español:\n\n${texto}`,
      config: {
        responseModalities: ["AUDIO"],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {
              voiceName: "Charon",
            },
          },
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const audioPart = parts.find((part) => part.inlineData?.data);

    if (!audioPart?.inlineData?.data) {
      return NextResponse.json(
        { error: "No se pudo generar el audio de Santa." },
        { status: 500 }
      );
    }

    const rawMime = audioPart.inlineData.mimeType || "audio/L16;rate=24000";
    let audioBase64 = audioPart.inlineData.data;
    let mimeType = rawMime;

    if (rawMime.includes("L16") || rawMime.includes("pcm")) {
      const rateMatch = rawMime.match(/rate=(\d+)/);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      audioBase64 = pcmToWavBase64(audioBase64, sampleRate);
      mimeType = "audio/wav";
    }

    return NextResponse.json({
      audioBase64,
      mimeType,
    });
  } catch (error) {
    console.error("Error generando voz de Santa:", error);
    const detail = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json(
      { error: `No se pudo generar la voz de Santa: ${detail}` },
      { status: 500 }
    );
  }
}
