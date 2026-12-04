import { Profile, RuleResult, wantsBuyers, wantsCIS, wantsEU } from "./profile";

export interface Partner {
  id: string;
  type: string;
  name: string;
  what: string;
  how: string;
  lang: "ru" | "en" | "uz";
  cost: string;
  src: string;
  srcName: string;
  note?: string;
  rule: (p: Profile) => RuleResult;
}

const noCert = (p: Profile) => !p.certs || /yo'q|yoq|^-$|нет/i.test(p.certs.trim());

/**
 * Hamkorlar bazasi: xaridor topish kanallari, tashkilotlar, laboratoriyalar.
 * Bu yerda xususiy shaxslar yoki tasdiqlanmagan kontaktlar yo'q — faqat ochiq tashkilotlar.
 */
export const partners: Partner[] = [
  {
    id: "h1", type: "Xaridor platformasi", name: "Foursource",
    what: "Kiyim va to'qimachilik bo'yicha B2B tarmoq: brendlar fabrikalarni topadi, narx takliflarini solishtiradi va buyurtma beradi.",
    how: "Fabrika profilini ingliz tilida, real rasmlar, minimal buyurtma va quvvat bilan to'ldirish; brendlarning so'rovlariga javob berish.",
    lang: "en", cost: "Bepul tarif bor, qo'shimcha imkoniyatlar pullik",
    src: "https://foursource.com", srcName: "foursource.com",
    rule: (p) => (wantsBuyers(p) ? [true, "Yangi xaridor maqsad qilingan"] : [false, "Yangi xaridor maqsadi yo'q"]),
  },
  {
    id: "h2", type: "Xaridor platformasi", name: "Sewport",
    what: "Moda brendlarini kiyim ishlab chiqaruvchilar bilan bog'laydigan britaniya platformasi. O'zto'qimachiliksanoat huzuridagi agentlik u bilan memorandum imzolagan.",
    how: "Profil ochish va memorandum bo'yicha uyushma orqali qo'llab-quvvatlash bormi, so'rash.",
    lang: "en", cost: "Aniqlash kerak",
    src: "https://kun.uz/en/news/2019/03/16/uzbek-textile-products-to-be-sold-through-the-british-online-platform", srcName: "Kun.uz, 2019",
    note: "Memorandum 2019-yilda imzolangan — hozirgi holatini uyushmadan so'rang.",
    rule: (p) => (wantsEU(p) ? [true, "YeI/xalqaro brendlar maqsad"] : [false, "YeI maqsadda yo'q"]),
  },
  {
    id: "h3", type: "Xaridor ma'lumotlari", name: "Volza (bojxona ma'lumotlari)",
    what: "Bojxona yozuvlari asosida kim qaysi kiyimni kimdan import qilayotganini ko'rsatadi; xaridorlarni HS kod va davlat bo'yicha saralash mumkin.",
    how: "HS 61/62 kodlari bo'yicha O'zbekiston va Turkiyadan kiyim olayotgan importyorlarni topish, ro'yxatni saralash.",
    lang: "en", cost: "Pullik obuna",
    src: "https://www.volza.com/p/garments/buyers/", srcName: "volza.com",
    rule: (p) => (wantsBuyers(p) ? [true, "Xaridor qidirish maqsadi"] : [false, "Xaridor qidirish maqsadi yo'q"]),
  },
  {
    id: "h4", type: "Marketpleys", name: "Wildberries — \"Made in Uzbekistan\" bo'limi",
    what: "Wildberries O'zbekistonda ishlab chiqarilgan mahsulotlar uchun alohida bo'lim ochgan; Savdo-sanoat palatasi bilan sotuvchilarni o'qitish dasturi ham bo'lgan.",
    how: "Sotuvchi sifatida ro'yxatdan o'tish yoki o'z brendini qurayotgan WB sotuvchilariga tikuv xizmatini taklif qilish.",
    lang: "ru", cost: "Platforma komissiyasi",
    src: "https://gov.uz/en/miit/news/view/53648", srcName: "Investitsiyalar vazirligi",
    rule: (p) => (p.market !== "yoq" || wantsCIS(p) ? [true, "Marketpleys yoki MDH bozori"] : [false, "Marketpleys rejada yo'q"]),
  },
  {
    id: "h5", type: "Xaridor ma'lumotlari", name: "MPSTATS (WB/Ozon sotuvchilari)",
    what: "Wildberries, Ozon va Yandex Market'dagi sotuvchilarning aylanmasi va nishalarini ko'rsatadi.",
    how: "Sizning mahsulotingiz (masalan, xudi) bo'yicha eng ko'p sotayotgan sotuvchilarni topib, ularga tikuv quvvatini taklif qilish.",
    lang: "ru", cost: "Pullik obuna",
    src: "https://mpstats.io", srcName: "mpstats.io",
    rule: (p) => (wantsCIS(p) || p.market !== "yoq" ? [true, "MDH bozori yoki marketpleys"] : [false, "MDH bozori maqsadda yo'q"]),
  },
  {
    id: "h6", type: "Uyushma", name: "O'zto'qimachiliksanoat — B2B missiyalar",
    what: "Uyushma Savdo-sanoat palatasi bilan Moskvada Rossiya importyorlari va ulgurji xaridorlari bilan B2B uchrashuvlar tashkil qilgan.",
    how: "Keyingi savdo missiyasiga yozilish, uchrashuvga tayyor katalog va narxlar bilan borish.",
    lang: "uz", cost: "Aniqlash kerak",
    src: "https://www.uzdaily.uz/uz/moskvada-b2b-uchrashuvlari-ozbekiston-toqimachilik-mahsulotlari-yangi-bozorlarga-yol-olmoqda/", srcName: "UzDaily, 14.03.2025",
    rule: (p) => (wantsCIS(p) || wantsBuyers(p) ? [true, "Yangi xaridor maqsadi"] : [false, "Xaridor qidirish maqsadi yo'q"]),
  },
  {
    id: "h7", type: "Yevropa tarmog'i", name: "Enterprise Europe Network",
    what: "Yevropa kompaniyalarining hamkorlik e'lonlari bazasi: ishlab chiqarish hamkori qidirayotganlar ham e'lon beradi.",
    how: "Tikuv xizmati bo'yicha hamkorlik e'loni joylashtirish va mavjud so'rovlarni kuzatish.",
    lang: "en", cost: "Bepul",
    src: "https://een.ec.europa.eu", srcName: "een.ec.europa.eu",
    rule: (p) => (wantsEU(p) ? [true, "YeI maqsad qilingan"] : [false, "YeI maqsadda yo'q"]),
  },
  {
    id: "h8", type: "Yevropa tarmog'i", name: "CBI (Niderlandiya eksportni qo'llab-quvvatlash markazi)",
    what: "Rivojlanayotgan davlatlar eksportyorlari uchun Yevropa kiyim bozori talablari bo'yicha bepul qo'llanmalar.",
    how: "Yevropa xaridorlarining talablari bo'yicha qo'llanmani o'qib, fabrika uchun bo'shliqlar ro'yxatini tuzish.",
    lang: "en", cost: "Bepul",
    src: "https://www.cbi.eu/market-information/apparel/buyer-requirements", srcName: "cbi.eu",
    rule: (p) => (wantsEU(p) ? [true, "YeI maqsad qilingan"] : [false, "YeI maqsadda yo'q"]),
  },
  {
    id: "h9", type: "Laboratoriya", name: "Hohenstein (OEKO-TEX)",
    what: "OEKO-TEX tizimining asosiy hamkori bo'lgan Germaniya laboratoriyasi; o'zbek kompaniyalarini sertifikatlagan.",
    how: "OEKO-TEX Standard 100 uchun so'rov yuborish; namunalarni boshqa fabrikalar bilan birga jo'natish.",
    lang: "en", cost: "Pullik (sertifikat xarajati qoplanishi mumkin)",
    src: "https://www.hohenstein.com", srcName: "hohenstein.com",
    rule: (p) => (wantsEU(p) && noCert(p) ? [true, "YeI maqsad, sertifikat yo'q"] : [false, wantsEU(p) ? "Sertifikat bor" : "YeI maqsadda yo'q"]),
  },
  {
    id: "h10", type: "Audit", name: "Sedex (SMETA audit)",
    what: "Bir marta o'tkazilgan ijtimoiy auditni bir nechta xaridor bilan bo'lishish imkonini beradigan platforma.",
    how: "Platformada ro'yxatdan o'tish, o'z-o'zini baholash so'rovnomasini to'ldirish, keyin akkreditatsiyalangan auditor bilan SMETA o'tkazish.",
    lang: "en", cost: "A'zolik va audit pullik",
    src: "https://www.sedex.com", srcName: "sedex.com",
    rule: (p) => (wantsEU(p) ? [true, "Yevropa brendlari audit talab qiladi"] : [false, "YeI maqsadda yo'q"]),
  },
  {
    id: "h11", type: "Muvofiqlik", name: "Better Work (XMT)",
    what: "Mehnat sharoiti va muvofiqlik bo'yicha maslahat dasturi; qatnashuvchi o'zbek fabrikalari ro'yxati xalqaro xaridorlarga ochiq.",
    how: "Qatnashish shartlari va narxini so'rash; ro'yxatdagi fabrikalar tajribasini o'rganish.",
    lang: "en", cost: "Aniqlash kerak",
    src: "https://betterwork.org/?p=140100", srcName: "Better Work",
    rule: (p) => (wantsEU(p) || wantsBuyers(p) ? [true, "Xalqaro xaridor maqsadi"] : [false, "Xalqaro xaridor maqsadi yo'q"]),
  },
  {
    id: "h12", type: "Ko'rgazma", name: "TextileExpo Uzbekistan",
    what: "Toshkentdagi to'qimachilik va tikuv sanoati xalqaro ko'rgazmasi.",
    how: "Tashrif buyuruvchi xaridorlar bilan uchrashuv rejalashtirish; ishtirok xarajatini kompensatsiya orqali qoplashni so'rash.",
    lang: "uz", cost: "Stend pullik",
    src: "https://textileexpo.uz", srcName: "textileexpo.uz",
    rule: (p) => (wantsBuyers(p) ? [true, "Yangi xaridor maqsadi"] : [false, "Xaridor qidirish maqsadi yo'q"]),
  },
];
