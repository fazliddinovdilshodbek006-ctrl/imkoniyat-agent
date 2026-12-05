"use client";

import { useState } from "react";
import { Profile } from "@/lib/profile";

type Fit = "yuqori" | "o'rta" | "past";
interface ProgItem { id: string; cat: string; title: string; benefit: string; when: string; urgent?: boolean; docs: string; law: string; src: string; srcName: string; note?: string; reason: string; near: boolean }
interface PartItem { id: string; type: string; name: string; what: string; how: string; cost: string; src: string; srcName: string; note?: string; reason: string }
interface MatchRes {
  ai: { enabled: boolean; error: string };
  programs: { passed: ProgItem[]; failed: ProgItem[]; ai: { summary: string; items: { id: string; fit: Fit; why: string; next_step: string; ask: string }[] } | null };
  partners: { passed: PartItem[]; failed: PartItem[]; ai: { summary: string; items: { id: string; fit: Fit; why: string; approach: string; ask: string }[]; drafts: { id: string; lang: string; subject: string; body: string }[] } | null };
}
interface SearchRes { news: { title: string; url: string; date: string; why: string }[]; buyers: { name: string; country: string; url: string; signal: string; why: string }[]; error?: string }

const TG = "fazliddinovdilshodbek";
const PHONE = "+998907942006";
const PHONE_TXT = "+998 90 794 20 06";

const SAMPLE =
  "Namanganda tikuv fabrikamiz bor, 180 ga yaqin ishchi. Futbolka, xudi va bolalar kiyimi tikamiz. Rossiya va Qozog'istonga sotamiz, o'tgan yili 600 ming dollarga yaqin eksport bo'ldi. Bankdan aylanma mablag'ga kredit olganmiz. Ishchilarning 12 foizi ijtimoiy reyestrdan. Sertifikatimiz yo'q. Qishda tovar skladda qolib ketadi, Wildberries'ga chiqmoqchimiz, Yevropaga ham chiqish niyatimiz bor.";

const BLANK: Profile = {
  name: "", region: "Namangan", sector: "tikuv", employees: 0, registry: 0, products: "", exporter: false, exportVol: 0,
  markets: [], market: "yoq", solar: "yoq", hasLoan: false, overdue: false, certs: "", goals: "",
};

const SECTOR: Record<string, string> = { tikuv: "Tikuv-trikotaj", toqima: "To'qimachilik", klaster: "Klaster", poyabzal: "Poyabzal, charm" };
const LANG: Record<string, string> = { ru: "rus tilida", en: "ingliz tilida", uz: "o'zbek tilida" };
const rank: Record<string, number> = { yuqori: 0, "o'rta": 1, past: 2 };
const safe = (u: string) => (u.startsWith("https://") ? u : "#");
const usd = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

function FitPill({ fit }: { fit?: Fit }) {
  if (!fit) return <span className="pill">Shartlarga mos</span>;
  return <span className={"pill " + (fit === "yuqori" ? "hi" : fit === "o'rta" ? "mid" : "")}>Moslik: {fit}</span>;
}

export default function Home() {
  const [text, setText] = useState("");
  const [online, setOnline] = useState(true);
  const [p, setP] = useState<Profile>(BLANK);
  const [phase, setPhase] = useState<"input" | "loading" | "result">("input");
  const [stage, setStage] = useState(0);
  const [manual, setManual] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<MatchRes | null>(null);
  const [web, setWeb] = useState<SearchRes | null>(null);
  const [tab, setTab] = useState<"part" | "prog" | "web">("part");
  const [copied, setCopied] = useState("");

  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => setP((o) => ({ ...o, [k]: v }));
  const toggleMarket = (m: string) => setP((o) => ({ ...o, markets: o.markets.includes(m) ? o.markets.filter((x) => x !== m) : [...o.markets, m] }));

  async function analyse(prof: Profile) {
    setStage(2);
    const t = setTimeout(() => setStage(3), 600);
    const matchP = fetch("/api/match", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: prof }) }).then((r) => r.json());
    const webP = online
      ? fetch("/api/search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ profile: prof }) })
          .then((r) => r.json())
          .catch(() => ({ news: [], buyers: [], error: "Internetdan qidirib bo'lmadi." }))
      : Promise.resolve(null);
    if (online) setTimeout(() => setStage(4), 1400);
    const [m, w] = await Promise.all([matchP, webP]);
    clearTimeout(t);
    setRes(m as MatchRes);
    setWeb(w as SearchRes | null);
    setTab("part");
    setPhase("result");
  }

  async function start() {
    setErr("");
    setPhase("loading");
    setStage(1);
    try {
      let prof = p;
      if (!manual) {
        if (!text.trim()) { setErr("Fabrikangiz haqida bir-ikki gap yozing yoki namuna matnni qo'ying."); setPhase("input"); return; }
        const r = await fetch("/api/extract", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
        const j = await r.json();
        if (!r.ok) {
          setErr((j.error || "AI javob bermadi.") + " Ma'lumotlarni qo'lda kiriting.");
          setManual(true);
          setPhase("input");
          return;
        }
        const v = j.profile as Record<string, unknown>;
        const n = { ...BLANK } as Record<string, unknown>;
        for (const [k, val] of Object.entries(v)) if (val !== null && val !== undefined && k in BLANK) n[k] = val;
        prof = n as unknown as Profile;
        setP(prof);
      }
      await analyse(prof);
    } catch {
      setErr("Nimadir ishlamadi. Internetni tekshirib, qayta urinib ko'ring.");
      setPhase("input");
    }
  }

  async function rerun() {
    setPhase("loading");
    setStage(2);
    try { await analyse(p); } catch { setErr("Qayta hisoblab bo'lmadi."); setPhase("result"); }
  }

  async function copy(id: string, t: string) {
    try { await navigator.clipboard.writeText(t); setCopied(id); setTimeout(() => setCopied(""), 1500); } catch { setCopied(""); }
  }

  const progAI = new Map((res?.programs.ai?.items ?? []).map((i) => [i.id, i]));
  const partAI = new Map((res?.partners.ai?.items ?? []).map((i) => [i.id, i]));
  const drafts = new Map((res?.partners.ai?.drafts ?? []).map((d) => [d.id, d]));
  const progs = [...(res?.programs.passed ?? [])].sort((a, b) => (rank[progAI.get(a.id)?.fit ?? ""] ?? 3) - (rank[progAI.get(b.id)?.fit ?? ""] ?? 3) || Number(!!b.urgent) - Number(!!a.urgent));
  const parts = [...(res?.partners.passed ?? [])].sort((a, b) => Number(drafts.has(b.id)) - Number(drafts.has(a.id)) || (rank[partAI.get(a.id)?.fit ?? ""] ?? 3) - (rank[partAI.get(b.id)?.fit ?? ""] ?? 3));
  const near = (res?.programs.failed ?? []).filter((x) => x.near);
  const noAI = res && !res.ai.enabled;
  const webCount = (web?.news.length ?? 0) + (web?.buyers.length ?? 0);
  const step = phase === "input" ? 1 : phase === "loading" ? 2 : 3;

  const tags = [
    p.name, SECTOR[p.sector], p.employees ? `${p.employees} ishchi` : "", p.products,
    p.exporter ? `Eksport${p.exportVol ? " " + usd(p.exportVol) + " $" : ""}` : "Eksport yo'q",
    p.markets.join(", "), p.certs ? `Sertifikat: ${p.certs}` : "",
  ].filter(Boolean);

  const ProfileForm = (
    <div className="form">
      <div className="f"><label htmlFor="nm">Fabrika nomi</label><input id="nm" type="text" value={p.name} onChange={(e) => set("name", e.target.value)} /></div>
      <div className="f"><label htmlFor="sc">Soha</label><select id="sc" value={p.sector} onChange={(e) => set("sector", e.target.value as Profile["sector"])}>{Object.entries(SECTOR).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
      <div className="f"><label htmlFor="rg">Viloyat</label><select id="rg" value={p.region} onChange={(e) => set("region", e.target.value)}>{["Namangan", "Andijon", "Farg'ona", "Toshkent", "Boshqa"].map((r) => <option key={r}>{r}</option>)}</select></div>
      <div className="f"><label htmlFor="em">Ishchilar soni</label><input id="em" type="number" min={0} value={p.employees} onChange={(e) => set("employees", +e.target.value)} /></div>
      <div className="f"><label htmlFor="rgs">Ijtimoiy reyestrdagi ishchilar, %</label><input id="rgs" type="number" min={0} max={100} value={p.registry} onChange={(e) => set("registry", +e.target.value)} /></div>
      <div className="f"><label htmlFor="ev">Yillik eksport, $</label><input id="ev" type="number" min={0} step={10000} value={p.exportVol} onChange={(e) => set("exportVol", +e.target.value)} /></div>
      <div className="f full"><label htmlFor="pr">Nima tikasiz</label><input id="pr" type="text" value={p.products} onChange={(e) => set("products", e.target.value)} /></div>
      <div className="f full"><span className="lab">Qayerga sotasiz</span><div className="chk">
        {["Rossiya", "Qozog'iston", "YeI", "Boshqa"].map((m) => <label key={m}><input type="checkbox" checked={p.markets.includes(m)} onChange={() => toggleMarket(m)} />{m === "YeI" ? "Yevropa" : m}</label>)}
        <label><input type="checkbox" checked={p.exporter} onChange={(e) => set("exporter", e.target.checked)} />Eksport qilamiz</label>
      </div></div>
      <div className="f"><label htmlFor="mk">Marketpleys</label><select id="mk" value={p.market} onChange={(e) => set("market", e.target.value as Profile["market"])}><option value="yoq">Yo&apos;q</option><option value="reja">Rejada</option><option value="ha">Sotamiz</option></select></div>
      <div className="f"><label htmlFor="sl">Quyosh panel</label><select id="sl" value={p.solar} onChange={(e) => set("solar", e.target.value as Profile["solar"])}><option value="yoq">Yo&apos;q</option><option value="reja">Rejada</option><option value="bor">Bor</option></select></div>
      <div className="f"><span className="lab">Moliya</span><div className="chk">
        <label><input type="checkbox" checked={p.hasLoan} onChange={(e) => set("hasLoan", e.target.checked)} />Kredit bor</label>
        <label><input type="checkbox" checked={p.overdue} onChange={(e) => set("overdue", e.target.checked)} />Eksport qarzi bor</label>
      </div></div>
      <div className="f"><label htmlFor="ct">Sertifikatlar</label><input id="ct" type="text" value={p.certs} onChange={(e) => set("certs", e.target.value)} /></div>
      <div className="f full" style={{ gridColumn: "span 2" }}><label htmlFor="gl">Maqsad</label><input id="gl" type="text" value={p.goals} onChange={(e) => set("goals", e.target.value)} /></div>
    </div>
  );

  return (
    <>
      <header className="nav">
        <div className="wrap">
          <a href="#" className="logo"><i aria-hidden="true" />Imkoniyat agenti</a>
          <nav aria-label="Asosiy">
            <a href="#sinash" className="hide">Sinab ko&apos;rish</a>
            <a href="#qanday" className="hide">Qanday ishlaydi</a>
            <a href="#demo" className="btn y sm">Demo so&apos;rash</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="wrap">
            <div>
              <span className="chip">Tikuv fabrikalari uchun · vositachisiz</span>
              <h1 style={{ marginTop: 18 }}>Qishda ham tovaringiz <span className="g">sotilsin</span></h1>
              <p>Fabrikangiz haqida yozing — agent chet eldan mos xaridorlarni, davlat imtiyozlari va kreditlarni manbasi bilan topadi, xaridorga birinchi xatni ham yozib beradi.</p>
              <div className="cta">
                <a href="#sinash" className="btn">Bepul sinab ko&apos;rish</a>
                <a href="#demo" className="btn ghost">Demo so&apos;rash</a>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="row"><span className="num" style={{ background: "var(--ink)", color: "#fff" }}>1</span>Fabrika haqida yozasiz</div>
              <div className="row" style={{ background: "var(--gs)" }}><span className="num" style={{ background: "var(--g)", color: "#fff" }}>2</span>Agent xaridor va imtiyoz topadi</div>
              <div className="row" style={{ background: "var(--bs)" }}><span className="num" style={{ background: "var(--b)", color: "#fff" }}>3</span>Tayyor xatni yuborasiz</div>
            </div>
          </div>
        </section>

        <section className="sec" id="sinash">
          <div className="wrap">
            <div className="sec-h">
              <div><h2>Sinab ko&apos;ring</h2><p>Bir daqiqa ichida natija. Ma&apos;lumotingiz saqlanmaydi.</p></div>
            </div>
            <div className="tool">
              <div className="steps" aria-label="Qadamlar">
                <div className={step === 1 ? "on" : "done"}><b>{step > 1 ? "✓" : "1"}</b><span>Fabrika haqida</span></div>
                <div className={step === 2 ? "on" : step > 2 ? "done" : ""}><b>{step > 2 ? "✓" : "2"}</b><span>Agent qidiradi</span></div>
                <div className={step === 3 ? "on" : ""}><b>3</b><span>Natija va xat</span></div>
              </div>

              {phase === "input" && (
                <div className="pane">
                  {!manual ? (
                    <>
                      <label htmlFor="txt" className="sg" style={{ fontSize: 22, display: "block", marginBottom: 10 }}>Fabrikangiz haqida o&apos;z so&apos;zingiz bilan yozing</label>
                      <textarea id="txt" className="big" value={text} onChange={(e) => setText(e.target.value)}
                        placeholder="Masalan: Namanganda tikuv fabrikamiz bor, 180 ishchi. Futbolka, xudi tikamiz. Rossiyaga sotamiz, Yevropaga chiqmoqchimiz…" />
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 10 }}>
                        <button type="button" className="btn ghost sm" onClick={() => setText(SAMPLE)}>Namuna matnni qo&apos;yish</button>
                        <button type="button" className="btn ghost sm" onClick={() => setManual(true)}>Formani o&apos;zim to&apos;ldiraman</button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="sg" style={{ fontSize: 22 }}>Fabrika ma&apos;lumotlari</div>
                      {ProfileForm}
                      <button type="button" className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => setManual(false)}>Matn bilan yozish</button>
                    </>
                  )}
                  {err && <div className="err" role="alert">{err}</div>}
                  <div className="toolbar">
                    <label className="switch"><input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} />Internetdan ham qidirish <span className="hint">(yangi dasturlar va xaridorlar)</span></label>
                    <button type="button" className="btn y" onClick={start}>Natijani olish →</button>
                  </div>
                </div>
              )}

              {phase === "loading" && (
                <div className="pane">
                  <div className="load" aria-live="polite">
                    <div className={stage >= 1 ? "on" : ""}><i />Fabrika haqidagi matn o&apos;qilmoqda</div>
                    <div className={stage >= 2 ? "on" : ""}><i />Shartlar tekshirilmoqda</div>
                    <div className={stage >= 3 ? "on" : ""}><i />Claude mos xaridor va imtiyozlarni baholamoqda</div>
                    {online && <div className={stage >= 4 ? "on" : ""}><i />Internetdan yangi ma&apos;lumot qidirilmoqda (30–60 soniya)</div>}
                  </div>
                </div>
              )}

              {phase === "result" && res && (
                <div className="pane">
                  <div className="prof">
                    {tags.map((t, i) => <span key={i} className="tg">{t}</span>)}
                  </div>
                  <details className="edit">
                    <summary>Ma&apos;lumotlarni tuzatish</summary>
                    {ProfileForm}
                    <button type="button" className="btn sm" style={{ marginTop: 12 }} onClick={rerun}>Qayta hisoblash</button>
                  </details>

                  <div className="sum" style={{ marginTop: 14 }}>
                    <h3>{res.partners.passed.length} ta xaridor kanali · {res.programs.passed.length} ta imtiyoz{webCount ? ` · ${webCount} ta yangi topilma` : ""}</h3>
                    <p>{noAI ? "AI ulanmagan: natija faqat bazadagi shartlar bo'yicha." : res.partners.ai?.summary || res.programs.ai?.summary}</p>
                  </div>

                  <div className="tabs" role="tablist">
                    <button role="tab" aria-selected={tab === "part"} onClick={() => setTab("part")}>Xaridorlar ({res.partners.passed.length})</button>
                    <button role="tab" aria-selected={tab === "prog"} onClick={() => setTab("prog")}>Imtiyoz va kredit ({res.programs.passed.length})</button>
                    {web && <button role="tab" aria-selected={tab === "web"} onClick={() => setTab("web")}>Internetdan ({webCount})</button>}
                  </div>

                  {tab === "part" && (
                    <div className="cards">
                      {parts.map((x) => {
                        const a = partAI.get(x.id); const d = drafts.get(x.id);
                        const full = d ? (d.subject ? d.subject + "\n\n" : "") + d.body : "";
                        return (
                          <article key={x.id} className={"c" + (d ? " top" : "")}>
                            <div className="meta"><FitPill fit={a?.fit} /><span className="pill">{x.type}</span><span className="pill">{x.cost}</span></div>
                            <h4>{x.name}</h4>
                            <p>{a?.why || x.what}</p>
                            <p className="nx"><b>Qanday yozish:</b> {a?.approach || x.how}</p>
                            {d && (
                              <details className="dr" open>
                                <summary>Tayyor xat · {LANG[d.lang] || d.lang}</summary>
                                <pre>{full}</pre>
                                <button type="button" className="btn sm" onClick={() => copy(x.id, full)}>{copied === x.id ? "Nusxa olindi ✓" : "Nusxa olish"}</button>
                              </details>
                            )}
                            {x.note && <p className="nt">⚠ {x.note}</p>}
                            <p className="src"><a href={safe(x.src)} target="_blank" rel="noopener noreferrer">{x.srcName} ↗</a></p>
                          </article>
                        );
                      })}
                    </div>
                  )}

                  {tab === "prog" && (
                    <>
                      {near.length > 0 && <div className="near">{near.map((x) => <p key={x.id} style={{ margin: "2px 0" }}><b>Deyarli mos:</b> {x.title} — {x.reason}</p>)}</div>}
                      <div className="cards">
                        {progs.map((x) => {
                          const a = progAI.get(x.id);
                          return (
                            <article key={x.id} className={"c" + (a?.fit === "yuqori" ? " top" : "")}>
                              <div className="meta"><FitPill fit={a?.fit} /><span className="pill">{x.cat}</span><span className={"pill" + (x.urgent ? " warn" : "")}>{x.urgent ? "Muddati yaqin: " : ""}{x.when}</span></div>
                              <h4>{x.title}</h4>
                              <p>{a?.why || x.benefit}</p>
                              <p className="nx"><b>{a ? "Birinchi qadam:" : "Kerakli hujjatlar:"}</b> {a?.next_step || x.docs}</p>
                              {a?.ask && <p className="nx"><b>Aniqlash kerak:</b> {a.ask}</p>}
                              {x.note && <p className="nt">⚠ {x.note}</p>}
                              <p className="src">{x.law} · <a href={safe(x.src)} target="_blank" rel="noopener noreferrer">{x.srcName} ↗</a></p>
                            </article>
                          );
                        })}
                      </div>
                      <details className="no"><summary>Mos kelmadi: {res.programs.failed.length} ta</summary>
                        <ul>{res.programs.failed.map((x) => <li key={x.id}>{x.title} — {x.reason}</li>)}</ul></details>
                    </>
                  )}

                  {tab === "web" && web && (
                    <>
                      {web.error && <div className="err">{web.error}</div>}
                      {!web.error && webCount === 0 && <p className="empty">Bu safar internetdan yangi narsa topilmadi.</p>}
                      <div className="cards">
                        {web.buyers.map((x, i) => (
                          <article key={"b" + i} className="c top">
                            <div className="meta"><span className="pill hi">Xaridor signali</span>{x.country && <span className="pill">{x.country}</span>}</div>
                            <h4>{x.name}</h4>
                            <p>{x.signal}</p>
                            <p className="nx">{x.why}</p>
                            <p className="src"><a href={safe(x.url)} target="_blank" rel="noopener noreferrer">Manbani ochish ↗</a></p>
                          </article>
                        ))}
                        {web.news.map((x, i) => (
                          <article key={"n" + i} className="c">
                            <div className="meta"><span className="pill mid">Yangi imkoniyat</span>{x.date && <span className="pill">{x.date}</span>}</div>
                            <h4>{x.title}</h4>
                            <p>{x.why}</p>
                            <p className="src"><a href={safe(x.url)} target="_blank" rel="noopener noreferrer">Manbani ochish ↗</a></p>
                          </article>
                        ))}
                      </div>
                      <p className="hint" style={{ marginTop: 10 }}>Internetdan topilganlarni ishlatishdan oldin manbasini ochib tekshiring.</p>
                    </>
                  )}

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 }}>
                    <button type="button" className="btn ghost sm" onClick={() => { setPhase("input"); setRes(null); setWeb(null); }}>← Boshqa fabrika</button>
                    <a href="#demo" className="btn y sm">Fabrikamda sinab ko&apos;rmoqchiman</a>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="sec" id="qanday">
          <div className="wrap">
            <div className="sec-h"><div><h2>Qanday ishlaydi</h2><p>Xaridorni u qoldirgan iz orqali topamiz.</p></div></div>
            <div className="how">
              <div style={{ background: "var(--soft)" }}><div className="n">1</div><h3>Xaridor izini topadi</h3><p>Rossiya va Qozog&apos;iston uchun Wildberries, Ozon sotuvchilari. Yevropa uchun Alibaba so&apos;rovlari va bojxona ma&apos;lumotlari.</p></div>
              <div style={{ background: "var(--gs)" }}><div className="n g">2</div><h3>Fabrikaga solishtiradi</h3><p>Aniq shartlarni oddiy dastur tekshiradi, qolganini Claude baholaydi. Har bir tavsiyada manba havolasi bor.</p></div>
              <div style={{ background: "var(--bs)" }}><div className="n b">3</div><h3>Birinchi xatni yozadi</h3><p>Xaridorning tilida — rus, ingliz yoki o&apos;zbek. Siz nusxa olib yuborasiz, xaridor bilan to&apos;g&apos;ridan-to&apos;g&apos;ri gaplashasiz.</p></div>
            </div>
          </div>
        </section>

        <section className="sec" id="demo">
          <div className="wrap">
            <div className="demo">
              <div>
                <h2>Fabrikangizda <span style={{ color: "var(--y)" }}>sinab ko&apos;ramizmi?</span></h2>
                <p>Yozing yoki qo&apos;ng&apos;iroq qiling — fabrikangiz uchun xaridor va imtiyozlarni birga ko&apos;rib chiqamiz. Natija bo&apos;lmasa, pul olmaymiz.</p>
              </div>
              <div className="contacts">
                <a className="contact" href={`https://t.me/${TG}`} target="_blank" rel="noopener noreferrer">
                  <span className="ic" style={{ background: "#229ED9" }} aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M21.5 4.3 2.9 11.5c-1.1.4-1.1 1.1-.2 1.4l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.8-.4l2.3-2.2 4.8 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.3-1.5zM8.8 14.1l9.4-5.9c.4-.3.8-.1.5.2l-7.9 7.2-.3 3.3-1.7-4.8z" /></svg>
                  </span>
                  <span><small>Telegram</small><b>@{TG}</b></span>
                </a>
                <a className="contact" href={`tel:${PHONE}`}>
                  <span className="ic" style={{ background: "var(--g)" }} aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
                  </span>
                  <span><small>Telefon</small><b>{PHONE_TXT}</b></span>
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          Imkoniyat agenti · Namangan, 2026. Bazadagi dasturlar 4-dekabr 2026 holatiga qo&apos;lda yig&apos;ilgan — ariza berishdan oldin rasmiy manbadan tekshiring. Bu yuridik yoki soliq maslahati emas.
        </div>
      </footer>
    </>
  );
}
