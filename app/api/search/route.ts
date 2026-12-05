import Anthropic from "@anthropic-ai/sdk";
import { NextResponse } from "next/server";
import { hasKey, MODEL } from "@/lib/claude";
import { cleanProfile } from "@/lib/profile";
import { programs } from "@/lib/programs";
import { partners } from "@/lib/partners";

export const runtime = "nodejs";
export const maxDuration = 60;

interface Found {
  news: { title: string; url: string; date: string; why: string }[];
  buyers: { name: string; country: string; url: string; signal: string; why: string }[];
}

const SYSTEM = `Sen O'zbekistondagi tikuv fabrikalari uchun internetdan yangi imkoniyat va xaridor qidiruvchi yordamchisan.
Qoidalar:
- Faqat web_search natijalarida haqiqatda ko'rgan sahifalarni yoz. Har bir yozuvda o'sha sahifaning to'liq https havolasi bo'lsin. Havolani o'ylab topma.
- Faqat kompaniyalar va tashkilotlar. Xususiy shaxslarning ismi, telefoni yoki emailini yozma.
- Topilmasa, ro'yxatni bo'sh qoldir. Taxmin qilma.
- Matnlar o'zbek tilida (lotin), qisqa va oddiy.
- Oxirida faqat JSON qaytar, boshqa matn yozma.`;

export async function POST(req: Request) {
  if (!hasKey()) {
    return NextResponse.json({ error: "Internetdan qidirish uchun AI kaliti sozlanmagan." }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  const p = cleanProfile((body as { profile?: unknown }).profile);
  const known = [...programs.map((x) => x.title), ...partners.map((x) => x.name)];

  const user = `Fabrika: ${JSON.stringify({ sector: p.sector, region: p.region, products: p.products, employees: p.employees, exporter: p.exporter, markets: p.markets, goals: p.goals, certs: p.certs })}

Ikkita narsani qidir (jami 5 tagacha qidiruv):
1) news — so'nggi 6 oyda chiqqan, O'zbekistondagi yengil sanoat, to'qimachilik yoki eksportchilar uchun yangi imtiyoz, kredit, kompensatsiya, ko'rgazma yoki savdo missiyasi haqidagi rasmiy yoki ishonchli xabarlar. Bizda allaqachon bor narsalarni takrorlama: ${known.join("; ")}.
2) buyers — fabrikaning mahsulotlari (${p.products || "kiyim"}) uchun ochiq ravishda tikuvchi fabrika yoki yetkazib beruvchi qidirayotgan kompaniyalar yoki xaridor so'rovlari (masalan, B2B platformalardagi so'rovlar, kontrakt ishlab chiqaruvchi qidirayotgan brendlar, Rossiya, Qozog'iston yoki Yevropadagi ulgurji xaridorlar).

JSON: {"news":[{"title":"","url":"https://...","date":"sana yoki bo'sh","why":"bu fabrikaga nega foydali, 1 gap"}],"buyers":[{"name":"kompaniya yoki so'rov nomi","country":"","url":"https://...","signal":"ular nimani qidirayotgani, 1 gap","why":"nega bu fabrikaga mos, 1 gap"}]}. Har birida 5 tagacha.`;

  try {
    const client = new Anthropic();
    const messages: Anthropic.MessageParam[] = [{ role: "user", content: user }];
    let text = "";
    for (let i = 0; i < 3; i++) {
      const res = await client.messages.create({
        model: MODEL,
        max_tokens: 3000,
        system: SYSTEM,
        messages,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
      });
      text = res.content.map((b) => (b.type === "text" ? b.text : "")).join("").trim();
      if (res.stop_reason !== "pause_turn") break;
      messages.push({ role: "assistant", content: res.content });
    }
    const s = text.indexOf("{");
    const e = text.lastIndexOf("}");
    if (s < 0 || e <= s) throw new Error("no json");
    const raw = JSON.parse(text.slice(s, e + 1)) as Partial<Found>;
    const ok = (u: unknown) => typeof u === "string" && u.startsWith("https://");
    const found: Found = {
      news: (raw.news ?? []).filter((x) => ok(x.url)).slice(0, 5),
      buyers: (raw.buyers ?? []).filter((x) => ok(x.url)).slice(0, 5),
    };
    return NextResponse.json(found);
  } catch {
    return NextResponse.json({ error: "Internetdan qidirishda xato. Birozdan keyin qayta urining." }, { status: 502 });
  }
}
