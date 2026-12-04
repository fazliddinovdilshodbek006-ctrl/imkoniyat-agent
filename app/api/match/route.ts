import { NextResponse } from "next/server";
import { askJSON, RULES_UZ } from "@/lib/claude";
import { cleanProfile } from "@/lib/profile";
import { programs } from "@/lib/programs";
import { partners } from "@/lib/partners";

export const runtime = "nodejs";
export const maxDuration = 60;

type Fit = "yuqori" | "o'rta" | "past";
interface ProgAI { summary: string; items: { id: string; fit: Fit; why: string; next_step: string; ask: string }[] }
interface PartAI {
  summary: string;
  items: { id: string; fit: Fit; why: string; approach: string; ask: string }[];
  drafts: { id: string; lang: string; subject: string; body: string }[];
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const p = cleanProfile((body as { profile?: unknown }).profile);

  // 1-bosqich: qattiq shartlar — oddiy kod, AI yo'q
  const strip = <T extends { rule: unknown }>(x: T) => {
    const { rule, ...rest } = x;
    return rest;
  };
  const progRes = programs.map((x) => {
    const [pass, reason, near] = x.rule(p);
    return { ...strip(x), pass, reason, near: Boolean(near) };
  });
  const partRes = partners.map((x) => {
    const [pass, reason] = x.rule(p);
    return { ...strip(x), pass, reason };
  });
  const progOk = progRes.filter((x) => x.pass);
  const partOk = partRes.filter((x) => x.pass);

  // 2-bosqich: yumshoq shartlar — Claude
  let progAI: ProgAI | null = null;
  let partAI: PartAI | null = null;
  let aiError = "";
  try {
    [progAI, partAI] = await Promise.all([
      askJSON<ProgAI>(
        `Sen O'zbekistondagi tikuv va to'qimachilik fabrikalariga davlat imtiyozlari, kreditlar va kompensatsiyalarni moslashtiruvchi yordamchisan.\n${RULES_UZ}`,
        `Fabrika pasporti: ${JSON.stringify(p)}
Qoidadan o'tgan dasturlar: ${JSON.stringify(progOk.map((x) => ({ id: x.id, title: x.title, benefit: x.benefit, who: x.who, when: x.when, note: x.note, rule_result: x.reason })))}
JSON: {"summary":"2 gap: shu fabrika uchun eng muhim 2-3 imkoniyat va nega","items":[{"id":"p1","fit":"yuqori|o'rta|past","why":"bu fabrikaga nega foydali, 1-2 gap","next_step":"aniq birinchi qadam, 1 gap","ask":"aniqlash kerak bo'lgan narsa yoki bo'sh satr"}]}. Har bir dastur uchun bitta item.`,
        3000
      ),
      askJSON<PartAI>(
        `Sen O'zbekistondagi tikuv fabrikalariga xaridor va hamkor topishda yordam beruvchi yordamchisan. Vositachisiz, to'g'ridan-to'g'ri aloqa qurishga yordam berasan.\n${RULES_UZ}\nXat qoralamalari bundan mustasno: ular hamkorning tilida (lang maydoni: ru, en yoki uz) yoziladi, qisqa, tabiiy, mubolag'asiz, faqat pasportdagi faktlar bilan. Pasportda yo'q raqam yoki sertifikatni yozma; kerak bo'lsa [qavs ichida] bo'sh joy qoldir.`,
        `Fabrika pasporti: ${JSON.stringify(p)}
Qoidadan o'tgan hamkorlar: ${JSON.stringify(partOk.map((x) => ({ id: x.id, type: x.type, name: x.name, what: x.what, how: x.how, lang: x.lang, note: x.note, rule_result: x.reason })))}
JSON: {"summary":"2 gap: shu fabrika uchun xaridor topishning eng to'g'ri yo'li","items":[{"id":"h1","fit":"yuqori|o'rta|past","why":"nega mos, 1-2 gap","approach":"qanday murojaat qilish, 1-2 gap","ask":"aniqlash kerak bo'lgan narsa yoki bo'sh satr"}],"drafts":[{"id":"h1","lang":"ru|en|uz","subject":"mavzu","body":"5-8 qatorlik birinchi xat"}]}. Har bir hamkor uchun item; drafts faqat eng mos 3 ta hamkor uchun.`,
        4000
      ),
    ]);
  } catch {
    aiError = "Claude bilan bog'lanishda xato. Quyida faqat qoidalar natijasi.";
  }

  return NextResponse.json({
    profile: p,
    ai: { enabled: progAI !== null || partAI !== null, error: aiError },
    programs: { passed: progOk, failed: progRes.filter((x) => !x.pass), ai: progAI },
    partners: { passed: partOk, failed: partRes.filter((x) => !x.pass), ai: partAI },
  });
}
