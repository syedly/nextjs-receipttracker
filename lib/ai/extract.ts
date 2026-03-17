import OpenAI from "openai";
import { z } from "zod";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export const ExtractedReceiptSchema = z.object({
  merchant:           z.string().nullable(),
  date:               z.string().nullable(),
  total:              z.number().nullable(),
  tax:                z.number().nullable(),
  currency:           z.string().default("USD"),
  paymentMethod:      z.string().nullable(),
  items:              z.array(z.object({ name: z.string(), price: z.number(), quantity: z.number().default(1) })).default([]),
  category:           z.enum(["Food","Travel","Shopping","Office","Utilities","Healthcare","Entertainment","Other"]).default("Other"),
  categoryConfidence: z.number().min(0).max(1).default(0.5),
});

export type ExtractedReceipt = z.infer<typeof ExtractedReceiptSchema>;

const SYSTEM = `You are a receipt data extraction assistant. Extract structured data and return ONLY valid JSON:
{
  "merchant": string or null,
  "date": "YYYY-MM-DD" or null,
  "total": number or null,
  "tax": number or null,
  "currency": string,
  "paymentMethod": string or null,
  "items": [{ "name": string, "price": number, "quantity": number }],
  "category": "Food"|"Travel"|"Shopping"|"Office"|"Utilities"|"Healthcare"|"Entertainment"|"Other",
  "categoryConfidence": 0.0 to 1.0
}
Rules: monetary values are plain numbers, no symbols. Return ONLY the JSON object.`;

export async function extractReceiptData(rawText: string): Promise<ExtractedReceipt> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 1500,
    temperature: 0.1,
    messages: [
      { role: "system", content: SYSTEM },
      { role: "user", content: `Extract from this receipt:\n\n${rawText}` },
    ],
  });

  const content = (response.choices[0]?.message?.content ?? "{}").replace(/```json\n?|\n?```/g, "").trim();
  try {
    const parsed = JSON.parse(content);
    const result = ExtractedReceiptSchema.safeParse(parsed);
    return result.success ? result.data : ExtractedReceiptSchema.parse({});
  } catch {
    return ExtractedReceiptSchema.parse({});
  }
}
