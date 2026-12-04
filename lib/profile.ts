export type Sector = "tikuv" | "toqima" | "klaster" | "poyabzal";

export interface Profile {
  name: string;
  region: string;
  sector: Sector;
  employees: number;
  registry: number; // ijtimoiy reyestrdagi xodimlar, %
  products: string;
  exporter: boolean;
  exportVol: number; // oxirgi 12 oy, USD
  markets: string[]; // "Rossiya" | "Qozog'iston" | "YeI" | "Boshqa"
  market: "yoq" | "reja" | "ha"; // marketpleys
  solar: "yoq" | "reja" | "bor";
  hasLoan: boolean;
  overdue: boolean; // muddati o'tgan eksport qarzi
  certs: string;
  goals: string;
}

/** Qoida natijasi: [mosmi, sababi, deyarli mosmi] */
export type RuleResult = [boolean, string, boolean?];

export const sampleProfile: Profile = {
  name: "Namuna tikuv fabrikasi",
  region: "Namangan",
  sector: "tikuv",
  employees: 180,
  registry: 12,
  products: "Futbolka, xudi, bolalar kiyimi",
  exporter: true,
  exportVol: 600000,
  markets: ["Rossiya", "Qozog'iston"],
  market: "reja",
  solar: "reja",
  hasLoan: true,
  overdue: false,
  certs: "Yo'q",
  goals: "Yevropaga chiqish, yangi xaridorlar topish, quyosh panel o'rnatish, Wildberries'da sotish",
};

export const wantsEU = (p: Profile) =>
  p.markets.includes("YeI") || /evropa|yevropa|yei|europe/i.test(p.goals);
export const wantsBuyers = (p: Profile) =>
  wantsEU(p) || /xaridor|mijoz|buyurtma|eksport/i.test(p.goals);
export const wantsCIS = (p: Profile) =>
  p.markets.some((m) => m === "Rossiya" || m === "Qozog'iston") || /rossiya|qozog/i.test(p.goals);

/** Foydalanuvchidan kelgan ma'lumotni xavfsiz shaklga keltiradi */
export function cleanProfile(raw: unknown): Profile {
  const r = (raw ?? {}) as Record<string, unknown>;
  const str = (v: unknown, d = "") => (typeof v === "string" ? v.slice(0, 2000) : d);
  const num = (v: unknown) => (typeof v === "number" && isFinite(v) && v >= 0 ? v : 0);
  const sectors: Sector[] = ["tikuv", "toqima", "klaster", "poyabzal"];
  return {
    name: str(r.name),
    region: str(r.region),
    sector: sectors.includes(r.sector as Sector) ? (r.sector as Sector) : "tikuv",
    employees: num(r.employees),
    registry: Math.min(100, num(r.registry)),
    products: str(r.products),
    exporter: r.exporter === true,
    exportVol: num(r.exportVol),
    markets: Array.isArray(r.markets) ? r.markets.filter((m): m is string => typeof m === "string").slice(0, 6) : [],
    market: (["yoq", "reja", "ha"].includes(r.market as string) ? r.market : "yoq") as Profile["market"],
    solar: (["yoq", "reja", "bor"].includes(r.solar as string) ? r.solar : "yoq") as Profile["solar"],
    hasLoan: r.hasLoan === true,
    overdue: r.overdue === true,
    certs: str(r.certs),
    goals: str(r.goals),
  };
}
