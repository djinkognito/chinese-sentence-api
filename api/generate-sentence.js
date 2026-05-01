import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Use POST" });
  }

  try {
    const { hanzi, pinyin, english, level } = req.body || {};

    if (!hanzi || !english) {
      return res.status(400).json({
        error: "Missing required fields: hanzi and english."
      });
    }

    const prompt = `
You are creating Chinese study material for an English-speaking Mandarin learner.

Vocabulary:
Hanzi: ${hanzi}
Pinyin: ${pinyin || ""}
English meaning: ${english}
Learner level: ${level || "HSK 2 to HSK 4"}

Create ONE natural example sentence using this vocabulary word.

Requirements:
- Use the exact vocabulary word naturally.
- Make the sentence useful and specific.
- Avoid generic sentences like "I want to buy a ___".
- The sentence should help the learner understand how the word is used.
- Keep the sentence short to medium length.
- Include Chinese, pinyin, English translation, and a short usage note.
- Return ONLY valid JSON.
- Do not include markdown.

JSON format:
{
  "chinese": "...",
  "pinyin": "...",
  "english": "...",
  "note": "..."
}
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.7
    });

    const text = response.choices[0].message.content.trim();

    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return res.status(500).json({
        error: "AI returned invalid JSON.",
        raw: text
      });
    }

    return res.status(200).json(parsed);

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Failed to generate sentence.",
      details: error.message
    });
  }
}
