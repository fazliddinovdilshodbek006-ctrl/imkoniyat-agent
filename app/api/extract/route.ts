import { NextResponse } from "next/server";
import { askJSON, hasKey } from "@/lib/claude";

export const runtime = "nodejs";

export async function POST(req: Request) {
  if (!hasKey()) {
    return NextResponse.json({ error: "AI ulanmagan: ANTHROPIC_API_KEY sozlanmagan." }, { status: 503 });
  }
  const { text } = (await req.json().catch(() => ({}))) as { text?: string };
  if (!text || typeof text !== "string") {
    return NextResponse.json({ error: "Matn bo'sh." }, { status: 400 });
  }
  try {
    const profile = await askJSON<Record<string, unknown>>(
      "Sen tikuv va to'qimachilik fabrikasi haqidagi matndan tartibli pasport ajratib oluvchi yordamchisan. Matnda yo'q narsani o'ylab topma: noma'lum bo'lsa null qo'y. Faqat JSON qaytar.",
      `Matn: """${text.slice(0, 6000)}"""
JSON shakli: {"name":string|null,"region":"Namangan|Andijon|Farg'ona|Toshkent|Boshqa"|null,"sector":"tikuv|toqima|klaster|poyabzal"|null,"employees":number|null,"registry":number|null,"products":string|null,"exporter":boolean|null,"exportVol":number|null,"markets":["Rossiya"|"Qozog'iston"|"YeI"|"Boshqa"]|null,"market":"yoq|reja|ha"|null,"solar":"yoq|reja|bor"|null,"hasLoan":boolean|null,"overdue":boolean|null,"certs":string|null,"goals":string|null}`,
      1200
    );
    return NextResponse.json({ profile });
  } catch (e) {
    return NextResponse.json({ error: "Claude javobini o'qib bo'lmadi." }, { status: 502 });
  }
}
