import { Profile, RuleResult, wantsBuyers, wantsEU } from "./profile";

export interface Program {
  id: string;
  cat: string;
  title: string;
  benefit: string;
  who: string;
  when: string;
  urgent?: boolean;
  docs: string;
  law: string;
  src: string;
  srcName: string;
  note?: string;
  rule: (p: Profile) => RuleResult;
}

const usd = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

/**
 * Imkoniyatlar bazasi. 4-dekabr 2026 holatiga qo'lda yig'ilgan.
 * Har bir yozuv rasmiy manba yoki ishonchli nashrga havola qiladi.
 * Ariza berishdan oldin shartlarni rasmiy manbadan tekshirish kerak.
 */
export const programs: Program[] = [
  {
    id: "p1", cat: "Kredit",
    title: "Kredit ta'tili: qarzni qaytarishni 36 oyga surish",
    benefit: "Investitsiya va aylanma mablag' uchun olingan kreditlar bo'yicha qarzni qaytarish muddati 36 oygacha uzaytiriladi, foizning bir qismi qoplanadi.",
    who: "Yengil sanoat korxonalari", when: "2026–2029",
    docs: "Kredit shartnomasi, bankka ariza", law: "PQ-407, 26.11.2026",
    src: "https://daryo.uz/2026/11/30/yengil-sanoat-korxonalariga-kredit-tatili-berilib-foiz-tolovlarining-bir-qismi-qoplab-beriladi/",
    srcName: "Daryo, 30.11.2026",
    note: "Qaror yangi: banklardagi aniq tartibni bankning o'zidan so'rang.",
    rule: (p) => (p.hasLoan ? [true, "Bank krediti bor"] : [false, "Bank krediti yo'q"]),
  },
  {
    id: "p2", cat: "Kompensatsiya",
    title: "Marketpleys savdosining 3 foizini qoplash",
    benefit: "Elektron savdo platformalari orqali sotilgan mahsulot qiymatining 3 foizi va platformadagi reklama xarajatlarining bir qismi qoplanadi.",
    who: "Yengil sanoat korxonalari", when: "2028-yil 1-yanvargacha",
    docs: "Platformadagi savdo hisoboti, reklama xarajatlari", law: "PQ-407, 26.11.2026",
    src: "https://buxgalter.uz/publish/doc/text218550_kakie_mery_podderjki_predpriyatiy_legproma_predusmotreny_postanovleniem_pp-407",
    srcName: "Buxgalter.uz",
    note: "To'lov tartibi Vazirlar Mahkamasiga 2026-yil dekabrda kiritilishi kerak — hali ishga tushmagan bo'lishi mumkin.",
    rule: (p) =>
      p.market !== "yoq"
        ? [true, p.market === "ha" ? "Marketpleysda sotadi" : "Marketpleysga chiqish rejada"]
        : [false, "Marketpleysda sotmaydi va rejada yo'q"],
  },
  {
    id: "p3", cat: "Eksport",
    title: "Eksport tushumi muddati 365 kungacha",
    benefit: "Eksport tushumini qaytarish muddati 365 kungacha uzaytiriladi, bu muddatda jarima va cheklovlar qo'llanmaydi.",
    who: "Yengil sanoat eksportyorlari", when: "2028-yil 1-yanvargacha",
    docs: "Eksport shartnomasi", law: "PQ-407, 26.11.2026",
    src: "https://daryo.uz/2026/11/30/yengil-sanoat-korxonalariga-kredit-tatili-berilib-foiz-tolovlarining-bir-qismi-qoplab-beriladi/",
    srcName: "Daryo, 30.11.2026",
    rule: (p) => (p.exporter ? [true, "Eksport qiladi"] : [false, "Eksport qilmaydi"]),
  },
  {
    id: "p4", cat: "Soliq",
    title: "Foyda solig'i 2%, ijtimoiy soliq 1% (reyestrdan ishchi olganlar uchun)",
    benefit: "Ijtimoiy himoya yoki kambag'al oilalar reyestridagi ishchilarni yetarli ulushda olgan korxonalarga pasaytirilgan stavkalar.",
    who: "Tikuv-trikotaj, poyabzal, charm-attorlik korxonalari", when: "2025-01-01 — 2028-01-01",
    docs: "Reyestrdagi xodimlar ro'yxati", law: "PF-229, 27.12.2024",
    src: "https://buxgalter.uz/oz/publish/doc/text211018_pf-229-son_va_pq-290-son_hujjatlar_buyicha_tikuv-trikotaj_korhonalariga_imtiezlarni_qanday_qullash_kerak",
    srcName: "Buxgalter.uz",
    rule: (p) => {
      if (!["tikuv", "poyabzal"].includes(p.sector)) return [false, "Soha mos emas"];
      const have = Math.round((p.employees * p.registry) / 100);
      if (p.employees <= 1000) {
        const need = Math.ceil(p.employees * 0.15);
        return p.registry >= 15
          ? [true, `Reyestr ulushi ${p.registry}% (kamida 15% kerak)`]
          : [false, `Reyestr ulushi ${p.registry}%, kamida 15% kerak: yana ${Math.max(1, need - have)} kishi`, true];
      }
      return p.registry >= 10 && have >= 150
        ? [true, `Reyestrdan ${have} kishi`]
        : [false, "1000 dan ortiq xodimda kamida 10% va 150 kishi kerak", p.registry >= 7];
    },
  },
  {
    id: "p5", cat: "Soliq",
    title: "Ijtimoiy soliq 1%",
    benefit: "To'qimachilik va tikuv-trikotaj korxonalari hamda klasterlar uchun ijtimoiy soliq stavkasi 1 foiz.",
    who: "Klasterlar, to'qimachilik va tikuv-trikotaj korxonalari", when: "2025-yil 1-sentyabrdan 3 yil",
    docs: "Soliq hisobotida imtiyoz kodi", law: "PQ-290, 19.09.2025",
    src: "https://lex.uz/uz/docs/-7736682", srcName: "Lex.uz",
    note: "Boshqa imtiyozlar bilan qanday birga qo'llanishini buxgalter bilan aniqlang.",
    rule: (p) => (["tikuv", "toqima", "klaster"].includes(p.sector) ? [true, "Soha mos"] : [false, "Soha mos emas"]),
  },
  {
    id: "p6", cat: "Kredit",
    title: "Xomashyo garovi ostida 2 mln $ gacha kredit",
    benefit: "Banklar Yengil sanoatni rivojlantirish agentligi resurslari hisobidan 2 mln dollargacha kredit beradi; garov — ishlab chiqarilgan yoki sotib olingan xomashyo.",
    who: "To'qimachilik korxonalari", when: "PF-4 bo'yicha",
    docs: "Bankka kredit arizasi, xomashyo hujjatlari", law: "PF-4, 12.01.2026",
    src: "https://textileexpo.uz/en/news/textile-enterprises-will-receive-loans-of-up-to-2-million-secured-by-raw-materials",
    srcName: "TextileExpo Uzbekistan",
    note: "Tikuv korxonalariga ham berilishini bankda aniqlang.",
    rule: () => [true, "Yengil sanoat korxonasi"],
  },
  {
    id: "p7", cat: "Energiya",
    title: "Ortiqcha quyosh elektrini sotish (5 MW gacha)",
    benefit: "O'z ehtiyojidan ortiq ishlab chiqarilgan quyosh elektrini sotish huquqi.",
    who: "Yengil sanoat korxonalari", when: "2026-yil 1-yanvardan",
    docs: "Ulanish uchun energetika tashkilotiga ariza", law: "PF-4, 12.01.2026",
    src: "https://www.uzdaily.uz/en/president-of-uzbekistan-signs-decree-to-boost-exports-and-financial-recovery-of-light-industry/",
    srcName: "UzDaily",
    rule: (p) =>
      p.solar !== "yoq"
        ? [true, p.solar === "bor" ? "Quyosh panel bor" : "Quyosh panel rejada"]
        : [false, "Quyosh panel rejada yo'q"],
  },
  {
    id: "p8", cat: "Kredit",
    title: "NBU: eksport hajmiga bog'liq kredit",
    benefit: "Aylanma mablag' va investitsiya uchun, 10 yilgacha, 6 oy imtiyozli davr, yillik 5% dan. Summa oxirgi 12 oylik eksportga bog'liq.",
    who: "Eksport qiluvchi to'qimachilik va tikuv-trikotaj korxonalari", when: "Bank dasturi",
    docs: "Eksport hujjatlari, bank talablari", law: "NBU dasturi",
    src: "https://nbu.uz/en/textile-and-sewing-and-knitted-industry", srcName: "NBU sayti",
    note: "Bank shartlari o'zgarishi mumkin.",
    rule: (p) => {
      if (!p.exporter || !p.exportVol) return [false, "Eksport hajmi yo'q"];
      const v = p.exportVol;
      const m = v <= 5e6 ? 1 : v <= 1e7 ? 2 : v <= 1.5e7 ? 3 : v <= 2e7 ? 4 : 5;
      return [true, `Eksport ${usd(v)} $ → ${m} mln $ gacha`];
    },
  },
  {
    id: "p9", cat: "Kompensatsiya",
    title: "Xalqaro sertifikat xarajatini qoplash",
    benefit: "Xalqaro standart va sertifikatlarni joriy etish xarajati 100% gacha (20 000 $ dan oshmagan), xalqaro tenderda ishtirok 50% qoplanadi.",
    who: "Eksport qiluvchi tashkilotlar", when: "Eksportni rag'batlantirish agentligi tartibi",
    docs: "Sertifikatlash shartnomasi, to'lov hujjatlari", law: "VMQ-756, 11.09.2019",
    src: "https://www.spot.uz/oz/2019/09/13/eksport", srcName: "Spot, 2019",
    note: "Manba 2019-yilgi tartib; nizomga keyin o'zgartirishlar kiritilgan — amaldagi tahrirni lex.uz'da tekshirish shart.",
    rule: (p) => (p.exporter || wantsEU(p) ? [true, "Eksportyor"] : [false, "Eksport qilmaydi"]),
  },
  {
    id: "p10", cat: "Kompensatsiya",
    title: "Eksport transport xarajatining 50 foizigacha",
    benefit: "Eksport qilinayotgan mahsulotni tashish xarajatlarining 50 foizigacha kompensatsiya.",
    who: "Eksport qiluvchi korxonalar", when: "Amaldagi tartibga ko'ra",
    docs: "Eksport shartnomasi, bojxona deklaratsiyasi, transport hujjatlari", law: "Hukumat qarori, 2020",
    src: "https://kun.uz/news/2020/07/23/eksport-qiluvchilarga-transport-xarajatlari-kompensatsiya-qilinadi",
    srcName: "Kun.uz, 2020",
    note: "Manba 2020-yilga oid — hozir amalda ekanini tekshirish kerak.",
    rule: (p) => (p.exporter ? [true, "Eksport qiladi"] : [false, "Eksport qilmaydi"]),
  },
  {
    id: "p11", cat: "Bozor",
    title: "Elchixonalardagi showroomda bepul namoyish",
    benefit: "Xorijdagi elchixonalar huzuridagi doimiy showroomlarda mahsulot ko'rsatiladi; namunalarni yetkazish xarajatini Savdoni rivojlantirish kompaniyasi qoplaydi.",
    who: "Eksportchi korxonalar", when: "2026-yil iyundan",
    docs: "Mahsulot namunalari", law: "Gov.uz e'loni, 20.06.2026",
    src: "https://gov.uz/oz/karantin/news/view/182562", srcName: "Gov.uz, 20.06.2026",
    rule: (p) => (p.exporter || wantsBuyers(p) ? [true, "Yangi bozor maqsad qilingan"] : [false, "Eksport maqsadi yo'q"]),
  },
  {
    id: "p12", cat: "Bozor",
    title: "YeI bozori: GSP+ orqali bojsiz kirish",
    benefit: "Yevropa Ittifoqi tarif pozitsiyalarining taxminan uchdan ikki qismi bo'yicha bojsiz kirish; REX tizimida ro'yxatdan o'tish kerak.",
    who: "O'zbekistonlik eksportyorlar", when: "Amalda; 2027-yildan yangi GSP qoidalari",
    docs: "REX ro'yxati, kelib chiqish deklaratsiyasi", law: "YeI GSP+",
    src: "https://taxation-customs.ec.europa.eu/online-services/online-services-and-databases-customs/rex-registered-exporter-system_en",
    srcName: "Yevropa Komissiyasi",
    note: "Kiyimda kelib chiqish qoidalari qat'iy: chetdan kelgan matodan tikilsa, imtiyoz bo'lmasligi mumkin.",
    rule: (p) => (wantsEU(p) ? [true, "YeI maqsad qilingan"] : [false, "YeI maqsadda yo'q"]),
  },
  {
    id: "p13", cat: "Eksport",
    title: "Muddati o'tgan eksport qarzlarini yopish aksiyasi",
    benefit: "Muddati o'tgan eksport debitorlik qarzlarini yopish uchun bir martalik umumdavlat aksiyasi.",
    who: "Muddati o'tgan eksport qarzi bor eksportyorlar", when: "2027-yil 1-yanvargacha", urgent: true,
    docs: "Eksport shartnomasi, qarz hujjatlari", law: "PF-176, 27.08.2026",
    src: "https://gov.uz/oz/soliq/news/view/215523", srcName: "Soliq qo'mitasi, 02.09.2026",
    rule: (p) => (p.overdue ? [true, "Muddati o'tgan eksport qarzi bor"] : [false, "Muddati o'tgan eksport qarzi yo'q"]),
  },
];
