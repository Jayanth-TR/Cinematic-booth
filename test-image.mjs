import { GoogleGenAI } from "@google/genai";
import fs from 'fs';

const envFile = fs.readFileSync('.env', 'utf-8');
const match = envFile.match(/VITE_GEMINI_API_KEY=(.*)/);
const apiKey = match ? match[1].trim() : '';

const ai = new GoogleGenAI({ apiKey: apiKey });

// 1x1 white pixel base64
const dummyBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=";

async function main() {
  try {
    console.log("Testing Imagen 4 with referenceImages...");
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: "A futuristic cyberpunk city with this person",
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        personGeneration: 'ALLOW_ADULT',
        referenceImages: [
          {
             referenceId: 1,
             referenceType: 'SUBJECT',
             referenceImage: {
                image: {
                   imageBytes: dummyBase64,
                   mimeType: "image/png"
                }
             }
          }
        ]
      }
    });
    console.log("Success. Image size:", response.generatedImages[0].image.imageBytes.length);
  } catch(e) {
    console.error("Error Details:", e.message);
  }
}

main();
