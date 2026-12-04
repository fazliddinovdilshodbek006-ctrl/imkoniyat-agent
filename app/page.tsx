"use client";

import { useState } from "react";
import { Profile, sampleProfile } from "@/lib/profile";

type Fit = "yuqori" | "o'rta" | "past";
interface ProgItem { id: string; cat: string; title: string; benefit: string; who: string; when: string; urgent?: boolean; docs: string; law: string; src: string; srcName: string; note?: string; pass: boolean; reason: string; near: boolean }
interface PartItem { id: string; type: string; name: string; what: string; how: string; lang: string; cost: string; src: string; srcName: string; note?: string; pass: boolean; reason: string }
interface Result {
  ai: { enabled: boolean; error: string };
  programs: { passed: ProgItem[]; failed: ProgItem[]; ai: { summary: string; items: { id: string; fit: Fit; why: string; next_step: string; ask: string }[] } | null };
  partners: { passed: PartItem[]; failed: PartItem[]; ai: { summary: string; items: { id: string; fit: Fit; why: string; approach: string; ask: string }[]; drafts: { id: string; lang: string; subject: string; body: string }[] } | null };
}

const FREE_TEXT =
  "Namanganda tikuv fabrikamiz bor, 180 ga yaqin ishchi. Futbolka, xudi va bolalar kiyimi tikamiz. Rossiya va Qozog'istonga sotamiz, o'tgan yili 600 ming dollarga yaqin eksport bo'ldi. Bankdan aylanma mablag'ga kredit olganmiz. Ishchilarning 12 foizi ijtimoiy reyestrdan. Sertifikatimiz yo'q. Wildberries'ga chiqmoqchimiz, tomga quyosh panel qo'ymoqchimiz, Yevropaga ham chiqish niyatimiz bor.";

const rank: Record<string, number> = { yuqori: 0, "o'rta": 1, past: 2 };
const fitLabel = (f?: Fit) => (f ? `Moslik: ${f}` : "Qoidadan o'tdi");
const safe = (u: string) => (u.startsWith("https://") ? u : "#");
const LANG: Record<string, string> = { ru: "Rus tilida", en: "Ingliz tilida", uz: "O'zbek tilida" };

export default function Home() {
  const [p, setP] = useState<Profile>(sampleProfile);
  const [free, setFree] = useState(FREE_TEXT);
  const [extractMsg, setExtractMsg] = useState("");
  const [busy, setBusy] = useState<"" | "extract" | "match">("");
  const [stage, setStage] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<"prog" | "part">("prog");
  const [copied, setCopied] = useState("");

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((o) => ({ ...o, [k]: v }));
  const toggleMarket = (m: string) =>
    setP((o) => ({ ...o, markets: o.markets.includes(m) ? o.markets.filter((x) => x !== m) : [...o.markets, m] }));

  async function extract() {
    setBusy("extract");
    setExtractMsg("Claude matnni o'qiyapti…");
    try {
      const r = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: free }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Xato");
      const v = j.profile as Record<string, unknown>;
      setP((o) => {
        const n = { ...o } as Record<string, unknown>;
        for (const [k, val] of Object.entries(v)) if (val !== null && val !== undefined && k in o) n[k] = val;
        return n as unknown as Profile;
      });
      setExtractMsg("Pasport to'ldirildi. Tekshirib, «Imkoniyatlarni topish»ni bosing.");
    } catch (e) {
      setExtractMsg(e instanceof Error ? e.message : "Xato yuz berdi");
    }
    setBusy("");
  }

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy("match");
    setErr("");
    setRes(null);
    setStage(2);
    const t = setTimeout(() => setStage(3), 400);
    try {
      const r = await fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: p }) });
      if (!r.ok) throw new Error("Server xatosi");
      setRes(await r.json());
      setStage(5);
    } catch {
      setErr("So'rov bajarilmadi. Qayta urinib ko'ring.");
      setStage(0);
    }
    clearTimeout(t);
    setBusy("");
  }

  async function copy(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 1500);
    } catch {
      setCopied("");
    }
  }

  const st = (n: number) => (stage > n ? "on" : stage === n ? "run" : "");
  const progAI = new Map((res?.programs.ai?.items ?? []).map((i) => [i.id, i]));
  const partAI = new Map((res?.partners.ai?.items ?? []).map((i) => [i.id, i]));
  const drafts = new Map((res?.partners.ai?.drafts ?? []).map((d) => [d.id, d]));
  const progs = [...(res?.programs.passed ?? [])].sort(
    (a, b) => (rank[progAI.get(a.id)?.fit ?? ""] ?? 3) - (rank[progAI.get(b.id)?.fit ?? ""] ?? 3) || Number(!!b.urgent) - Number(!!a.urgent)
  );
  const parts = [...(res?.partners.passed ?? [])].sort(
    (a, b) => (rank[partAI.get(a.id)?.fit ?? ""] ?? 3) - (rank[partAI.get(b.id)?.fit ?? ""] ?? 3) || Number(drafts.has(b.id)) - Number(drafts.has(a.id))
  );
  const near = (res?.programs.failed ?? []).filter((x) => x.near);
  const aiNote = res && !res.ai.enabled ? res.ai.error || "AI ulanmagan (ANTHROPIC_API_KEY yo'q). Quyida faqat qoidalar filtri natijasi." : "";

  return (
    <main>
      <header className="top">
        <h1>Fabrikangizga mos imtiyoz, kredit va hamkorlarni manbasi bilan topadi</h1>
        <p>Imkoniyat agenti fabrika pasportini o&apos;qiydi, qattiq shartlarni oddiy dastur bilan tekshiradi, qolganini Claude baholaydi. Har bir tavsiyada qaror raqami va havola bor. Hamkorlar uchun birinchi xat qoralamasini ham yozib beradi.</p>
        <span className="tag">Demo · 13 ta dastur va 12 ta hamkor, 4-dekabr 2026 holatiga · fabrika ma&apos;lumotlari namuna</span>
      </header>

      <div className="wrap">
        <form className="pasp" onSubmit={run} autoComplete="off">
          <h2>1. Fabrika pasporti</h2>
          <details className="free">
            <summary>Matndan to&apos;ldirish (suhbat yoki hujjat)</summary>
            <div className="f" style={{ marginTop: 10 }}>
              <label htmlFor="free">Fabrika haqida erkin matn</label>
              <textarea id="free" value={free} onChange={(e) => setFree(e.target.value)} />
              <button type="button" className="btn alt" onClick={extract} disabled={busy !== ""}>Pasportga aylantirish (Claude)</button>
              <small aria-live="polite">{extractMsg}</small>
            </div>
          </details>
          <div className="f"><label htmlFor="name">Fabrika nomi</label><input id="name" type="text" value={p.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div className="row2">
            <div className="f"><label htmlFor="region">Viloyat</label>
              <select id="region" value={p.region} onChange={(e) => set("region", e.target.value)}>
                {["Namangan", "Andijon", "Farg'ona", "Toshkent", "Boshqa"].map((r) => <option key={r}>{r}</option>)}
              </select></div>
            <div className="f"><label htmlFor="sector">Soha</label>
              <select id="sector" value={p.sector} onChange={(e) => set("sector", e.target.value as Profile["sector"])}>
                <option value="tikuv">Tikuv-trikotaj</option><option value="toqima">To&apos;qimachilik (mato, ip)</option>
                <option value="klaster">Paxta-to&apos;qimachilik klasteri</option><option value="poyabzal">Poyabzal, charm</option>
              </select></div>
          </div>
          <div className="row2">
            <div className="f"><label htmlFor="emp">Xodimlar soni</label><input id="emp" type="number" min={1} value={p.employees} onChange={(e) => set("employees", +e.target.value)} /></div>
            <div className="f"><label htmlFor="reg">Ijtimoiy reyestrdagi xodimlar, %</label><input id="reg" type="number" min={0} max={100} value={p.registry} onChange={(e) => set("registry", +e.target.value)} /></div>
          </div>
          <div className="f"><label htmlFor="prod">Mahsulotlar</label><input id="prod" type="text" value={p.products} onChange={(e) => set("products", e.target.value)} /></div>
          <div className="row2">
            <div className="f"><span className="lab">Eksport</span><div className="chk"><label><input type="checkbox" checked={p.exporter} onChange={(e) => set("exporter", e.target.checked)} /> Eksport qiladi</label></div></div>
            <div className="f"><label htmlFor="ev">Oxirgi 12 oy eksporti, $</label><input id="ev" type="number" min={0} step={10000} value={p.exportVol} onChange={(e) => set("exportVol", +e.target.value)} /></div>
          </div>
          <div className="f"><span className="lab">Bozorlar</span>
            <div className="chk">{["Rossiya", "Qozog'iston", "YeI", "Boshqa"].map((m) => (
              <label key={m}><input type="checkbox" checked={p.markets.includes(m)} onChange={() => toggleMarket(m)} /> {m === "YeI" ? "Yevropa Ittifoqi" : m}</label>))}</div>
          </div>
          <div className="row2">
            <div className="f"><label htmlFor="mk">Marketpleys</label>
              <select id="mk" value={p.market} onChange={(e) => set("market", e.target.value as Profile["market"])}>
                <option value="yoq">Yo&apos;q</option><option value="reja">Rejada</option><option value="ha">Sotadi</option></select></div>
            <div className="f"><label htmlFor="sol">Quyosh panel</label>
              <select id="sol" value={p.solar} onChange={(e) => set("solar", e.target.value as Profile["solar"])}>
                <option value="yoq">Yo&apos;q</option><option value="reja">Rejada</option><option value="bor">Bor</option></select></div>
          </div>
          <div className="f"><span className="lab">Moliya</span><div className="chk">
            <label><input type="checkbox" checked={p.hasLoan} onChange={(e) => set("hasLoan", e.target.checked)} /> Bank krediti bor</label>
            <label><input type="checkbox" checked={p.overdue} onChange={(e) => set("overdue", e.target.checked)} /> Muddati o&apos;tgan eksport qarzi bor</label></div></div>
          <div className="f"><label htmlFor="cert">Sertifikatlar</label><input id="cert" type="text" value={p.certs} onChange={(e) => set("certs", e.target.value)} /></div>
          <div className="f"><label htmlFor="goal">Maqsadlar</label><textarea id="goal" value={p.goals} onChange={(e) => set("goals", e.target.value)} /></div>
          <button type="submit" className="btn" disabled={busy !== ""}>{busy === "match" ? "Qidirilmoqda…" : "Imkoniyatlar va hamkorlarni topish"}</button>
        </form>

        <section className="res" aria-label="Natijalar">
          <ol className="pipe">
            <li className={st(1)}><b>Pasport</b><span>Fabrika ma&apos;lumotlari tartiblanadi</span></li>
            <li className={st(2)}><b>Qoidalar filtri</b><span>Soha, hajm, eksport — oddiy kod</span></li>
            <li className={st(3)}><b>AI baholash</b><span>Claude moslik va yo&apos;lni baholaydi</span></li>
            <li className={st(4)}><b>Manba bilan natija</b><span>Havola, qadam, xat qoralamasi</span></li>
          </ol>

          {err && <div className="empty" role="alert">{err}</div>}
          {!res && !err && <div className="empty">{busy ? "Claude baholayapti…" : "Chapdagi pasportni tekshiring va tugmani bosing. Namuna ma'lumotlar allaqachon to'ldirilgan."}</div>}

          {res && (
            <>
              <div className="tabs" role="tablist">
                <button role="tab" aria-selected={tab === "prog"} onClick={() => setTab("prog")}>Imtiyoz va kreditlar ({res.programs.passed.length})</button>
                <button role="tab" aria-selected={tab === "part"} onClick={() => setTab("part")}>Hamkorlar va xaridorlar ({res.partners.passed.length})</button>
              </div>

              {tab === "prog" && (
                <>
                  <div className="sum"><h2>{p.name || "Fabrika"}: {res.programs.passed.length} ta mos imkoniyat</h2><p>{res.programs.ai?.summary || aiNote}</p></div>
                  {near.length > 0 && (
                    <div className="c near"><h3>Deyarli mos: {near.length} ta</h3>
                      {near.map((x) => <p key={x.id}><b>{x.title}</b> — {x.reason}</p>)}</div>
                  )}
                  <div className="cards">
                    {progs.map((x) => {
                      const a = progAI.get(x.id);
                      return (
                        <article className="c" key={x.id}>
                          <div className="meta">
                            <span className={"pill" + (a?.fit === "yuqori" ? " hi" : "")}>{fitLabel(a?.fit)}</span>
                            <span className="pill g">{x.cat}</span>
                            <span className={"pill " + (x.urgent ? "warn" : "g")}>{x.urgent ? "Muddati yaqin: " : ""}{x.when}</span>
                          </div>
                          <h3>{x.title}</h3>
                          <p>{a?.why || x.benefit}</p>
                          <p className="nx"><b>{a ? "Keyingi qadam:" : "Kerakli hujjatlar:"}</b> {a?.next_step || x.docs}</p>
                          {a?.ask && <p className="nx"><b>Aniqlash kerak:</b> {a.ask}</p>}
                          <p className="rule">Qoida tekshiruvi: {x.reason}</p>
                          {x.note && <p className="nt">⚠ {x.note}</p>}
                          <p className="src">{x.law} · <a href={safe(x.src)} target="_blank" rel="noopener noreferrer">{x.srcName}</a></p>
                        </article>
                      );
                    })}
                  </div>
                  <details className="no"><summary>Mos kelmadi: {res.programs.failed.length} ta (sababi bilan)</summary>
                    <ul>{res.programs.failed.map((x) => <li key={x.id}><b>{x.title}</b> — {x.reason}</li>)}</ul></details>
                </>
              )}

              {tab === "part" && (
                <>
                  <div className="sum"><h2>{res.partners.passed.length} ta hamkor va xaridor kanali</h2><p>{res.partners.ai?.summary || aiNote}</p></div>
                  <div className="cards">
                    {parts.map((x) => {
                      const a = partAI.get(x.id);
                      const d = drafts.get(x.id);
                      return (
                        <article className="c" key={x.id}>
                          <div className="meta">
                            <span className={"pill" + (a?.fit === "yuqori" ? " hi" : "")}>{fitLabel(a?.fit)}</span>
                            <span className="pill g">{x.type}</span>
                            <span className="pill g">{x.cost}</span>
                          </div>
                          <h3>{x.name}</h3>
                          <p>{a?.why || x.what}</p>
                          <p className="nx"><b>Qanday murojaat qilish:</b> {a?.approach || x.how}</p>
                          {a?.ask && <p className="nx"><b>Aniqlash kerak:</b> {a.ask}</p>}
                          {d && (
                            <div className="draft">
                              <b>Birinchi xat qoralamasi · {LANG[d.lang] || d.lang}</b>
                              <pre>{(d.subject ? d.subject + "\n\n" : "") + d.body}</pre>
                              <button type="button" className="btn alt sm" onClick={() => copy(x.id, (d.subject ? d.subject + "\n\n" : "") + d.body)}>
                                {copied === x.id ? "Nusxa olindi" : "Nusxa olish"}
                              </button>
                            </div>
                          )}
                          <p className="rule">Qoida tekshiruvi: {x.reason}</p>
                          {x.note && <p className="nt">⚠ {x.note}</p>}
                          <p className="src"><a href={safe(x.src)} target="_blank" rel="noopener noreferrer">{x.srcName}</a></p>
                        </article>
                      );
                    })}
                  </div>
                  <details className="no"><summary>Mos kelmadi: {res.partners.failed.length} ta (sababi bilan)</summary>
                    <ul>{res.partners.failed.map((x) => <li key={x.id}><b>{x.name}</b> — {x.reason}</li>)}</ul></details>
                </>
              )}
            </>
          )}
        </section>
      </div>

      <section className="how">
        <h2 style={{ fontSize: "clamp(24px,3vw,32px)", marginBottom: 14 }}>Qanday ishlaydi</h2>
        <div className="howg">
          <div><h3>Imkoniyatlar va hamkorlar bazasi</h3><p>Qarorlar, bank dasturlari, eksport ko&apos;magi va hamkor tashkilotlar tartibli yozuvga aylantiriladi: kimga, nima beradi, muddati, qanday hujjat kerak, manba havolasi.</p></div>
          <div><h3>Qattiq shartlar — dastur</h3><p>Soha, xodimlar soni, reyestr ulushi, eksport hajmi kabi aniq shartlarni oddiy kod tekshiradi. Bu yerda AI ishlatilmaydi.</p></div>
          <div><h3>Yumshoq shartlar — Claude</h3><p>Claude faqat berilgan ma&apos;lumotdan moslikni baholaydi, keyingi qadamni va hamkorga birinchi xatni yozadi. Yo&apos;q faktni o&apos;ylab topmaydi.</p></div>
          <div><h3>Har tavsiyada manba</h3><p>Har bir natijada qaror raqami va havola bor. Eskirgan yoki tartibi hali chiqmagan dasturlar alohida belgilanadi.</p></div>
        </div>
        <p className="foot">Demo cheklovlari: baza qo&apos;lda yig&apos;ilgan, avtomatik yangilanmaydi; shartlarni ariza berishdan oldin rasmiy manbadan tekshirish kerak. Bu yuridik yoki soliq maslahati emas.</p>
      </section>
    </main>
  );
}
