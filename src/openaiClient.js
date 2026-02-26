import OpenAI from "openai";
import "dotenv/config";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export const MODEL = process.env.OPENAI_MODEL || "gpt-4.1-mini";

export async function respond(params) {
  const response = await client.responses.create({
    model: params.model || MODEL,
    input: params.input,
    temperature: params.temperature ?? 0.8,
    max_output_tokens: params.max_output_tokens ?? 1200,
  });
  return response.output_text;
}
