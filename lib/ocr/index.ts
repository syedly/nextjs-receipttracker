import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function extractTextFromImage(imageUrl: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    max_tokens: 2000,
    messages: [{
      role: "user",
      content: [
        { type: "image_url", image_url: { url: imageUrl, detail: "high" } },
        { type: "text", text: "You are an OCR engine. Extract ALL text from this receipt exactly as it appears. Include every line, number, and character. Do NOT interpret — output raw text content only." },
      ],
    }],
  });
  return response.choices[0]?.message?.content ?? "";
}
