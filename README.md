# Imkoniyat agenti

Tikuv va to'qimachilik fabrikalariga mos davlat imtiyozlari, kreditlar, kompensatsiyalar va hamkorlarni **manbasi bilan** topib beradigan AI agent.

## Qanday ishlaydi

1. **Fabrika pasporti.** Fabrika formani to'ldiradi yoki erkin matn yozadi, Claude matndan pasport ajratadi (`/api/extract`).
2. **Qoidalar filtri.** Soha, xodimlar soni, reyestr ulushi, eksport hajmi kabi aniq shartlarni oddiy kod tekshiradi (`lib/programs.ts`, `lib/partners.ts`). Bu yerda AI ishlatilmaydi.
3. **AI baholash.** Qoidadan o'tgan dasturlar va hamkorlarni Claude fabrikaga moslab baholaydi, keyingi qadamni va hamkorga birinchi xat qoralamasini yozadi (`/api/match`).
4. **Manba bilan natija.** Har bir tavsiyada qaror raqami va havola bor.

## Ishga tushirish (lokal)

```bash
npm install
cp .env.example .env.local   # ANTHROPIC_API_KEY ni yozing
npm run dev
```

Kalitsiz yoki `AI_ENABLED=1` siz ham ishlaydi — faqat qoidalar filtri natijasi chiqadi.

## Vercel'ga chiqarish

1. https://vercel.com/new — shu repo'ni import qiling
2. Environment Variables: `ANTHROPIC_API_KEY`, `AI_ENABLED=1` (va ixtiyoriy `CLAUDE_MODEL`). `AI_ENABLED` bo'lmasa, AI o'chiq turadi va pul ketmaydi.
3. Deploy

## Baza

- `lib/programs.ts` — imtiyoz, kredit, kompensatsiya dasturlari (4-dekabr 2026 holatiga)
- `lib/partners.ts` — hamkor va xaridor kanallari

Baza qo'lda yig'ilgan. Ariza berishdan oldin shartlarni rasmiy manbadan tekshirish kerak. Bu yuridik yoki soliq maslahati emas.
