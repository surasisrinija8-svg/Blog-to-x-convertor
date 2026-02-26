import OpenAI from "openai";
const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

export async function generateAll({ blog, audience, tone, url, multi_post }) {
  const prompt = `
You are a professional social media strategist.

Based on the following blog summary, generate 3 optimized social posts for:
1️⃣ Twitter (X)
2️⃣ LinkedIn
3️⃣ Instagram

Each post should include:
- A compelling caption
- Platform-specific emojis 🎯✨🔥
- 3-5 relevant hashtags
- Optional CTA if URL provided

BLOG SUMMARY: ${blog}
TARGET AUDIENCE: ${audience || "general users"}
TONE: ${tone || "friendly"}
URL: ${url || "none"}
MULTI-POST (Twitter thread): ${multi_post ? "yes" : "no"}

Return the output clearly under headers:
### X (Twitter)
### LinkedIn
### Instagram
`;

  let text = "";

  try {
    const response = await client.responses.create({
      model: MODEL,
      input: prompt,
      temperature: 0.8,
      max_output_tokens: 1000,
    });

    // Safely access text (works with all model versions)
    text =
      response.output_text ||
      response.output?.[0]?.content?.[0]?.text ||
      "";

  } catch (error) {
    console.error("❌ OpenAI API error:", error);
    text = "";
  }

  // Clean up all unwanted values
  text = (text || "")
    .replace(/undefined/gi, "")
    .replace(/null/gi, "")
    .replace(/\s+$/, "")
    .trim();

  // Helper to clean extracted text safely
  const clean = (t) =>
    t && typeof t === "string"
      ? t.replace(/undefined/gi, "").replace(/\s+/g, " ").trim()
      : "No content generated.";

  // Extract sections safely
  const extract = (label) => {
    const regex = new RegExp(`### ${label}[\\s\\S]*?(?=###|$)`, "i");
    const match = text.match(regex);
    if (!match) return "No content generated.";
    return clean(match[0].replace(`### ${label}`, ""));
  };

  const result = {
    x: { post: extract("X"), platform: "X / Twitter" },
    linkedin: { post: extract("LinkedIn"), platform: "LinkedIn" },
    instagram: { post: extract("Instagram"), platform: "Instagram" },
  };

  // ✅ Final safeguard: remove any accidental undefined text
  for (const key in result) {
    if (!result[key].post || result[key].post === "undefined") {
      result[key].post = "No content generated.";
    }
  }

  return result;
}
