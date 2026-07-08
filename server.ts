import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

// Set request size limit to handle base64 image uploads
app.use(express.json({ limit: "15mb" }));

// Lazy initializer for Gemini client to prevent startup crash if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured in Secrets / environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Exponential backoff retry helper
async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 6, initialDelayMs = 2000): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      const result = await fn();
      if (attempt > 0) {
        console.log(`[Gemini API] Request succeeded on attempt ${attempt + 1} after recovering from earlier errors.`);
      }
      return result;
    } catch (err: any) {
      attempt++;
      
      // Determine if error is 429, 503, or temporary rate/capacity limits
      const errStr = String(err);
      const errStatus = err.status || (err.error && err.error.code);
      const isRateLimitOrUnavailable = 
        errStatus === 429 || 
        errStatus === 503 || 
        errStr.includes("429") || 
        errStr.includes("503") || 
        errStr.toLowerCase().includes("unavailable") || 
        errStr.toLowerCase().includes("high demand") ||
        errStr.toLowerCase().includes("temporary") ||
        errStr.toLowerCase().includes("rate limit") ||
        errStr.toLowerCase().includes("overloaded");

      if (isRateLimitOrUnavailable && attempt < maxRetries) {
        // Compute jittered delay: initialDelay * 2^(attempt - 1) + some random jitter
        const jitter = Math.random() * 800;
        const delay = initialDelayMs * Math.pow(2, attempt - 1) + jitter;
        console.warn(`[Gemini API] Request failed with rate/capacity limit (attempt ${attempt}/${maxRetries}). Retrying in ${Math.round(delay)}ms... Error: ${errStr}`);
        await new Promise((resolve) => setTimeout(resolve, delay));
      } else {
        console.error(`[Gemini API] Request failed permanently after ${attempt} attempts. Error: ${errStr}`);
        throw err;
      }
    }
  }
}

// API endpoint for hotspot analysis
app.post("/api/analyze-hotspot", async (req, res) => {
  try {
    const { imageBase64, mimeType } = req.body;

    if (!imageBase64) {
      return res.status(400).json({ error: "Missing required parameter: imageBase64" });
    }

    const cleanMimeType = mimeType || "image/jpeg";
    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, "");

    // Initialize Gemini Client
    const ai = getGeminiClient();

    const imagePart = {
      inlineData: {
        mimeType: cleanMimeType,
        data: base64Data,
      },
    };

    const textPart = {
      text: `Analyze this thermal infrared (thermography) image of an electrical system or equipment.
Perform a professional electrical thermography inspection on this image.
Your task:
1. Verify if the image is indeed a thermal/infrared image or a standard photograph of electrical equipment. If it's a completely unrelated image, report riskLevel as "Normal" and write in generalAssessment that the image uploaded does not appear to be an electrical thermal image.
2. Identify any visible electrical components (e.g., circuit breakers, busbars, wires, contacts, cables, fuses, transformers, terminals).
3. Detect hotspots (areas of unusually high temperature indicating electrical resistance, loose contacts, overloaded circuits, or unbalanced load).
4. For each hotspot, estimate:
   - Measured temperature (measuredTempCelsius) in Celsius based on the image's heat map color bar or thermal intensity (white/yellow/bright orange is typically hotter, purple/blue is cold).
   - Reference temperature (referenceTempCelsius) in Celsius of a nearby normal-operating phase, ambient temperature, or normal connector.
   - Temperature difference (tempDifferenceCelsius) between the hotspot and reference (Delta T = Measured - Reference).
   - Accurate 2D coordinatePercent (x, y as numbers between 0 and 100) pointing directly to the hot spot center on the image, so it can be highlighted in the UI.
5. Determine the overall danger / risk level (riskLevel):
   - "Normal" (ปกติ): Delta T < 5°C. Little or no overheating. Continue routine monitoring.
   - "Medium" (เสี่ยงปานกลาง): Delta T 5°C to 15°C. Mild overheating. Schedule inspection/maintenance in the next scheduled cycle.
   - "High" (เสี่ยงสูง): Delta T 15°C to 30°C. Serious overheating. Maintenance should be scheduled as soon as possible (within weeks).
   - "Critical" (อันตราย/วิกฤต): Delta T > 30°C. Immediate danger of material degradation, melting, fire, or arc flash. Action must be taken immediately (within 24-48 hours).
6. Provide concrete Thai-language technical key issues and step-by-step actionable recommendations, emphasizing safety precautions (such as de-energizing, wearing correct PPE, and torque specification checks).

Always return your findings strictly in Thai (except technical terms/names like 'Busbar', 'Contactor' which can be in English or Thai, and riskLevel which must be one of: 'Normal', 'Medium', 'High', 'Critical').`,
    };

    const response = await callWithRetry(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            riskLevel: {
              type: Type.STRING,
              description: "ระดับความเสี่ยง: 'Normal', 'Medium', 'High', or 'Critical'",
            },
            generalAssessment: {
              type: Type.STRING,
              description: "บทสรุปประเมินภาพรวมทางเทคนิคระดับมืออาชีพของภาพนี้เป็นภาษาไทย",
            },
            spots: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  componentName: {
                    type: Type.STRING,
                    description: "ชื่ออุปกรณ์หรือขิ้นส่วนที่เกิดจุดร้อน (ภาษาไทยหรืออังกฤษ)",
                  },
                  measuredTempCelsius: {
                    type: Type.NUMBER,
                    description: "อุณหภูมิที่ตรวจวัดได้ตรงจุดร้อน (เซลเซียส)",
                  },
                  referenceTempCelsius: {
                    type: Type.NUMBER,
                    description: "อุณหภูมิอ้างอิงจุดปกติใกล้เคียง (เซลเซียส)",
                  },
                  tempDifferenceCelsius: {
                    type: Type.NUMBER,
                    description: "ผลต่างอุณหภูมิ Delta T (เซลเซียส)",
                  },
                  coordinatePercent: {
                    type: Type.OBJECT,
                    properties: {
                      x: {
                        type: Type.NUMBER,
                        description: "แกน X บนภาพ (0-100) ชี้จุดร้อน",
                      },
                      y: {
                        type: Type.NUMBER,
                        description: "แกน Y บนภาพ (0-100) ชี้จุดร้อน",
                      },
                    },
                    required: ["x", "y"],
                  },
                  severityDescription: {
                    type: Type.STRING,
                    description: "อธิบายความรุนแรงและลักษณะจุดร้อนที่ตรวจวัดได้ภาษาไทย",
                  },
                },
                required: [
                  "componentName",
                  "measuredTempCelsius",
                  "referenceTempCelsius",
                  "tempDifferenceCelsius",
                  "coordinatePercent",
                  "severityDescription",
                ],
              },
            },
            keyIssues: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "รายการวิเคราะห์ปัญหาหรือสาเหตุที่เป็นไปได้ภาษาไทย",
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  action: {
                    type: Type.STRING,
                    description: "ขั้นตอนหรือวิธีการแก้ไข แนะนำภาษาไทย",
                  },
                  timeframe: {
                    type: Type.STRING,
                    description: "กรอบเวลาการดำเนินการ เช่น 'ทันที', 'ภายใน 1 สัปดาห์', 'ในรอบการบำรุงรักษาถัดไป'",
                  },
                  safetyPrecaution: {
                    type: Type.STRING,
                    description: "ข้อควรระวังด้านความปลอดภัยขณะปฏิบัติงานภาษาไทย",
                  },
                },
                required: ["action", "timeframe", "safetyPrecaution"],
              },
            },
          },
          required: ["riskLevel", "generalAssessment", "spots", "keyIssues", "recommendations"],
        },
      },
    }));

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from Gemini.");
    }

    const result = JSON.parse(text);
    return res.json(result);
  } catch (error: any) {
    console.error("Hotspot analysis error:", error);
    return res.status(500).json({
      error: error.message || "Internal Server Error",
    });
  }
});

// Configure Vite integration for development or serve built files in production
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
