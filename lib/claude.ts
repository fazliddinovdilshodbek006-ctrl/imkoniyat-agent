import Anthropic from "@anthropic-ai/sdk";

export const MODEL = process.env.CLAUDE_MODEL || "claude-sonnet-5-5";

/**
 * AI faqat AI_ENABLED=1 bo'lsa ishlaydi. Kalit Vercel'da qolib ketgan bo'lsa ham,
 * shu o'zgaruvchisiz sayt Claude'ga hech qanday so'rov yubormaydi (pul ketmaydi).
 */
export function hasKey() {
  return process.env.AI_ENABLED === "1" && Boolean(process.env.ANTHROPIC_API_KEY);
}

/** Claude'dan faqat JSON javob so'raydi. Kalit bo'lmasa null qaytaradi. */
export async function askJSON<T>(system: string, user: string, maxTokens = 3000): Promise<T | null> {
  if (!hasKey()) return null;
  const client = new Anthropic();
  const msg = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system,
    messages: [{ role: "user", content: user }],
  });
  const text = msg.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Claude JSON qaytarmadi");
  return JSON.parse(text.slice(start, end + 1)) as T;
}

export const RULES_UZ = `Qoidalar:
- Faqat berilgan fabrika va baza ma'lumotlaridan foydalan. Yangi raqam, shart, kontakt yoki dastur o'ylab topma.
- Ishonchsiz bo'lsang, "ask" maydoniga nimani aniqlash kerakligini yoz.
- O'zbek tilida (lotin yozuvi), qisqa va oddiy so'zlar bilan yoz.
- Faqat JSON qaytar, boshqa matn yozma.`;
