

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

  const { hanzi } = req.body;

  return res.status(200).json({
    chinese: `这是一个关于 ${hanzi} 的例句。`,
    pinyin: "zhè shì yí gè lì jù",
    english: "This is a sample sentence."
  });
}

