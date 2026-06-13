import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is requested. Please add it in your Secrets setting panel.");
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Body parsers
  app.use(express.json({ limit: "25mb" }));
  app.use(express.urlencoded({ extended: true, limit: "25mb" }));

  // API Endpoints: Refinement and OCR correcting
  app.post("/api/gemini/refine", async (req, res) => {
    try {
      const { text, mode, language } = req.body;
      const ai = getGeminiClient();

      let prompt = "";
      if (mode === "markdown") {
        prompt = `Analyze the following raw OCR text and structure it as clean, readable Markdown. Fix any obvious character typos, bad spacings, line split breaks, or scrambled symbols. Maintain paragraphs, headings, bullet lists, or tables where appropriate.\n\nRaw Text:\n${text}`;
      } else if (mode === "code") {
        prompt = `Analyze this code captured via OCR. Correct any syntax typos, weird symbol scrambles, indentation issues, or character errors. Return ONLY the code inside a standard markdown code block.\n\nRaw Code Capture:\n${text}`;
      } else if (mode === "items") {
        prompt = `The following text is a crawled list. Convert it into a clean, structured JSON or Markdown list of items. Remove duplicates, fix OCR noise, and normalize spacing.\n\nRaw Text:\n${text}`;
      } else {
        prompt = `Analyze the following raw OCR text and perform standard text correction. Eliminate scanning artifacts, recover cut-off word fragments, repair broken punctuations, and output the clean text output.\n\nRaw Text:\n${text}`;
      }

      if (language) {
        prompt += `\n\nNote: If the text is in ${language} or seems to be a lecture/translation, ensure the output format remains grammatically pristine for ${language}.`;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      res.json({ refinedText: response.text });
    } catch (error: any) {
      console.error("Error inside /api/gemini/refine:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during text refinement." });
    }
  });

  // Multimodal Ultra-Accuracy OCR Endpoint
  app.post("/api/gemini/ocr", async (req, res) => {
    try {
      const { imageBase64, mimeType = "image/png", promptHint = "" } = req.body;
      
      if (!imageBase64) {
        return res.status(400).json({ error: "Missing required parameter: imageBase64" });
      }

      const ai = getGeminiClient();

      // Clean base64 strip
      const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");

      const imagePart = {
        inlineData: {
          mimeType: mimeType,
          data: cleanBase64,
        },
      };

      const promptText = promptHint 
        ? `Perform a visual OCR analysis of the attached image crop. Retain its original spelling layout and format. Additional instructions: ${promptHint}`
        : "Extract all visible text from this image crop exactly as it is shown. Fix obvious mechanical OCR issues while preserving original formatting, mathematical formulas, or code indentation. If there is no legible text in the image crop, respond with '[No legible text detected]'.";

      const textPart = {
        text: promptText,
      };

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: { parts: [imagePart, textPart] },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Error inside /api/gemini/ocr:", error);
      res.status(500).json({ error: error.message || "An unexpected error occurred during Gemini OCR." });
    }
  });

  // Vite Integration for development / static serving in production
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
    console.log(`Express server running on http://localhost:${PORT}`);
  });
}

startServer();
