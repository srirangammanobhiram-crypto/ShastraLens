import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import Sanscript from "@indic-transliteration/sanscript";
import { translate } from "google-translate-api-x";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load starter scripture library
const scripturesPath = path.join(__dirname, "scriptures.json");
const scriptures = JSON.parse(fs.readFileSync(scripturesPath, "utf-8"));

// Initialize Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Helper: timeout wrapper so Google Translate never hangs
const withTimeout = (promise, ms) =>
  Promise.race([
    promise,
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Request timed out")), ms)
    ),
  ]);

// Helper: try multiple Gemini models automatically if one is overloaded (503) or unavailable (404)
async function callGeminiWithFallback(prompt) {
  const models = [
  "gemini-3.7-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
];
  for (const model of models) {
    try {
      console.log(`⚡ Trying model: ${model}...`);
      const res = await ai.models.generateContent({
        model,
        contents: prompt,
        config: { responseMimeType: "application/json" },
      });
      return JSON.parse(res.text);
    } catch (err) {
      console.log(`⚠️ ${model} failed (${err.status || err.message}), trying next...`);
    }
  }
  return null;
}

// 1. GET all preloaded library verses
app.get("/api/scriptures", (req, res) => {
  res.json(scriptures);
});

// 2. POST analyze ANY Sanskrit text dynamically
app.post("/api/analyze", async (req, res) => {
  try {
    const { text, script = "devanagari" } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: "Please enter Sanskrit text." });
    }

    console.log("📥 Received verse for analysis...");

    // Normalize both Devanagari and IAST
    let devanagari = text.trim();
    let iast = text.trim();

    if (script === "iast") {
      devanagari = Sanscript.t(text.trim(), "iast", "devanagari");
    } else {
      iast = Sanscript.t(text.trim(), "devanagari", "iast");
    }

    // Check if this verse matches one in our verified library
    const matchedVerse = scriptures.find(
      (s) =>
        s.sanskrit_devanagari.replace(/\s+/g, "") ===
        devanagari.replace(/\s+/g, "")
    );

    // Step A: Run Google Translate with a 5-second timeout
    const mtPromise = withTimeout(
      translate(devanagari, { from: "sa", to: "en" }),
      5000
    )
      .then((r) => r.text)
      .catch((err) => {
        console.log("⚠️ MT skipped/timed out:", err.message);
        return "Machine translation timed out. Showing scholarly analysis.";
      });

    // If pre-verified library verse, return immediately once MT resolves
    if (matchedVerse) {
      const machineTranslation = await mtPromise;
      return res.json({
        source_type: "Expert",
        sanskrit_devanagari: matchedVerse.sanskrit_devanagari,
        iast: matchedVerse.iast,
        machine_translation: machineTranslation,
        human_translation: matchedVerse.human_translation,
        word_breakdown: matchedVerse.word_breakdown,
        insights: matchedVerse.insights,
        citation: `Machine Draft: Google Translate | Verified Reference: ${matchedVerse.citation}`,
      });
    }

    // Step B: Run Gemini NLP in PARALLEL with Google Translate
    const prompt = `
You are an expert Sanskrit computational linguist and Indian Knowledge System (IKS) scholar.
Analyze the following Sanskrit passage (from any scripture, literature, Ayurveda, Niti, or custom text):

Devanagari: ${devanagari}
IAST: ${iast}

Return ONLY a valid JSON object (no markdown fences) with this exact structure:
{
  "human_translation": "An accurate, context-preserving scholarly English translation.",
  "word_breakdown": [
    {
      "word": "Split Sanskrit word (after Sandhi/Samasa split) in Devanagari",
      "meaning": "concise 1-3 word English meaning",
      "grammar": "grammatical form (e.g., Locative singular, Indeclinable, Compound)",
      "nuance": "1-sentence note on deeper philosophical, technical, or contextual nuance that machine translation might miss"
    }
  ],
  "insights": {
    "context": "Identify the scripture/tradition if known, otherwise 'Classical Sanskrit Passage'",
    "theme": "Core theme in 2-5 words",
    "key_message": "One clear sentence summarizing the takeaway."
  },
  "citation": "Machine Draft: Google Translate | Contextual Analysis: ShastraLens AI Scholar (Verify against published commentary)"
}
`;

    const [machineTranslation, nlpData] = await Promise.all([
      mtPromise,
      callGeminiWithFallback(prompt),
    ]);

    // Graceful fallback if all Gemini models are temporarily overloaded
    if (!nlpData) {
      return res.json({
        source_type: "MT Only (AI Busy)",
        sanskrit_devanagari: devanagari,
        iast,
        machine_translation: machineTranslation,
        human_translation:
          "AI Scholar is experiencing high demand right now. Please click Translate again in a few seconds for the deep breakdown.",
        word_breakdown: devanagari.split(/\s+/).map((w) => ({
          word: w,
          meaning: "retry for meaning",
          grammar: "Sanskrit token",
          nuance: "Temporary AI traffic spike — retry in a moment.",
        })),
        insights: {
          context: "Classical Sanskrit Passage",
          theme: "Pending Deep Analysis",
          key_message:
            "Machine draft loaded; retry shortly for full scholarly verification.",
        },
        citation:
          "Machine Draft: Google Translate (AI Scholar temporarily busy)",
      });
    }

    console.log("✅ Gemini & MT complete!");

    res.json({
      source_type: "AI Scholar (Verify)",
      sanskrit_devanagari: devanagari,
      iast,
      machine_translation: machineTranslation,
      human_translation: nlpData.human_translation,
      word_breakdown: nlpData.word_breakdown || [],
      insights: nlpData.insights || {
        context: "Classical Sanskrit Passage",
        theme: "General Wisdom",
        key_message: "Verify this translation against a trusted commentary.",
      },
      citation:
        nlpData.citation ||
        "Machine Draft: Google Translate | ShastraLens Dynamic NLP",
    });
  } catch (error) {
    console.error("❌ Analyze Error:", error);
    res.status(500).json({ error: "Failed to analyze Sanskrit text." });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`ShastraLens Backend running on http://localhost:${PORT}`);
});