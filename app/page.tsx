"use client";

import { useRef, useState } from "react";
import type { AnalysisResult, ImagePart, RiskLabel } from "@/lib/schema";

type Tab = "draft" | "analyze";
type UiLang = "en" | "ur";

/** Risk label -> CSS modifier used by .risk-seal. */
const BADGE_CLASS: Record<RiskLabel, string> = {
  "Looks normal": "normal",
  "Verify first": "verify",
  Suspicious: "suspicious",
  "Likely scam": "scam",
  Inappropriate: "inappropriate",
};

/** Short stamp text shown inside the circular risk seal. */
const SEAL_TEXT: Record<RiskLabel, string> = {
  "Looks normal": "Looks Safe",
  "Verify first": "Verify First",
  Suspicious: "Caution",
  "Likely scam": "Scam Alert",
  Inappropriate: "Flagged",
};

/** Bilingual chrome. UI text only — the LLM output language is chosen separately. */
const T = {
  en: {
    dir: "ltr" as const,
    status: "AI-assisted",
    eyebrow: "Official Notices · Scam Defence",
    h1: "Draft official notices.",
    h1accent: "Verify suspicious ones.",
    lede:
      "Write formal Pakistani legal, business, and government notices — or paste a message, bill, or SMS and check it for scam risk. Urdu & English.",
    ctaDraft: "Draft a notice",
    ctaCheck: "Check a message",
    tabDraft: "Draft a Notice",
    tabAnalyze: "Check for Scams",
    // draft panel
    dType: "Notice type",
    dTypeLegal: "Legal (strict)",
    dTypeBusiness: "Business circular",
    dTypeGov: "Government notification",
    dTypeCustom: "Custom",
    dCtx: "Describe the notice you need",
    dCtxPh:
      "e.g. Legal notice to a tenant for 3 months of unpaid rent totalling Rs. 150,000, demanding payment within 15 days.",
    dTone: "Tone",
    dToneStrict: "Strict (legal)",
    dToneProf: "Professional (business)",
    dTonePublic: "Clear (public)",
    dLang: "Output language",
    generate: "Generate Notice",
    generating: "Generating…",
    draftHead: "Draft notice",
    copy: "Copy",
    download: "Download .doc",
    copied: "Copied",
    dDisc:
      "This is a formatting template, not legal advice. Review every placeholder and consult a qualified lawyer before serving a legal notice.",
    // analyze panel
    aText: "Paste the notice, SMS, or bill",
    aTextPh:
      "e.g. Your account is blocked. Send your OTP to 0300-XXXXXXX to reactivate within 2 hours or pay Rs. 5000.",
    aOr: "or upload a screenshot",
    dropTitle: "Drop a screenshot or click to upload",
    dropHint: "PNG, JPG or WebP — SMS, bill, or notice photo",
    remove: "Remove",
    aLang: "Response language",
    check: "Check for Scam Risk",
    checking: "Checking…",
    redFlags: "Red flags",
    nextSteps: "Safe next steps",
    safeReply: "Suggested safe reply",
    aDisc:
      "Not official verification. This checks common scam signals only. Always verify through official websites or helplines before making payments or sharing personal information.",
    // examples
    exEyebrow: "Common Pakistani scams",
    exHead: "Not sure? Try a real example",
    exHint: "Tap any card to load it into the checker.",
    // shared
    langEnglish: "English",
    langUrdu: "Urdu",
    langBilingual: "Bilingual",
    safetyTitle: "Stay safe",
    safetyBody:
      "No genuine bank, NADRA, FBR, or utility asks for your OTP, PIN, or full card number by SMS or WhatsApp. When in doubt, verify on the official website or call the published helpline.",
    footer: "Built for Pakistan · Not affiliated with any government body.",
  },
  ur: {
    dir: "rtl" as const,
    status: "اے آئی مدد",
    eyebrow: "سرکاری نوٹس · فراڈ سے تحفظ",
    h1: "سرکاری نوٹس تیار کریں۔",
    h1accent: "مشکوک پیغامات جانچیں۔",
    lede:
      "پاکستانی قانونی، کاروباری اور سرکاری نوٹس لکھیں — یا کوئی پیغام، بل یا ایس ایم ایس یہاں لگا کر فراڈ کے خطرے کی جانچ کریں۔ اردو اور انگریزی میں۔",
    ctaDraft: "نوٹس تیار کریں",
    ctaCheck: "پیغام جانچیں",
    tabDraft: "نوٹس تیار کریں",
    tabAnalyze: "فراڈ جانچیں",
    dType: "نوٹس کی قسم",
    dTypeLegal: "قانونی (سخت)",
    dTypeBusiness: "کاروباری سرکلر",
    dTypeGov: "سرکاری نوٹیفکیشن",
    dTypeCustom: "حسبِ ضرورت",
    dCtx: "جو نوٹس چاہیے اُس کی تفصیل لکھیں",
    dCtxPh:
      "مثلاً: کرایہ دار کو 3 ماہ کے واجب الادا کرایہ 150,000 روپے کے لیے قانونی نوٹس، 15 دن میں ادائیگی کا مطالبہ۔",
    dTone: "لہجہ",
    dToneStrict: "سخت (قانونی)",
    dToneProf: "پیشہ ورانہ (کاروباری)",
    dTonePublic: "سادہ (عوامی)",
    dLang: "نوٹس کی زبان",
    generate: "نوٹس بنائیں",
    generating: "بن رہا ہے…",
    draftHead: "تیار شدہ نوٹس",
    copy: "کاپی",
    download: "ڈاؤن لوڈ .doc",
    copied: "کاپی ہو گیا",
    dDisc:
      "یہ صرف ایک فارمیٹنگ نمونہ ہے، قانونی مشورہ نہیں۔ ہر خالی جگہ کا جائزہ لیں اور نوٹس بھیجنے سے پہلے مستند وکیل سے رجوع کریں۔",
    aText: "نوٹس، ایس ایم ایس یا بل یہاں لگائیں",
    aTextPh:
      "مثلاً: آپ کا اکاؤنٹ بلاک ہے۔ 2 گھنٹے میں دوبارہ فعال کرنے کے لیے اپنا OTP 0300-XXXXXXX پر بھیجیں یا 5000 روپے ادا کریں۔",
    aOr: "یا اسکرین شاٹ اپلوڈ کریں",
    dropTitle: "اسکرین شاٹ یہاں چھوڑیں یا کلک کریں",
    dropHint: "PNG، JPG یا WebP — ایس ایم ایس، بل یا نوٹس کی تصویر",
    remove: "ہٹائیں",
    aLang: "جواب کی زبان",
    check: "فراڈ کے خطرے کی جانچ کریں",
    checking: "جانچ ہو رہی ہے…",
    redFlags: "خطرے کی علامات",
    nextSteps: "محفوظ اگلے قدم",
    safeReply: "تجویز کردہ محفوظ جواب",
    aDisc:
      "یہ سرکاری تصدیق نہیں۔ یہ صرف عام فراڈ علامات جانچتا ہے۔ ادائیگی یا ذاتی معلومات دینے سے پہلے ہمیشہ سرکاری ویب سائٹ یا ہیلپ لائن سے تصدیق کریں۔",
    exEyebrow: "پاکستان میں عام فراڈ",
    exHead: "یقین نہیں؟ ایک اصل مثال آزمائیں",
    exHint: "کسی بھی کارڈ پر ٹیپ کر کے جانچ میں ڈالیں۔",
    langEnglish: "انگریزی",
    langUrdu: "اردو",
    langBilingual: "دو زبانی",
    safetyTitle: "محفوظ رہیں",
    safetyBody:
      "کوئی حقیقی بینک، نادرا، ایف بی آر یا یوٹیلیٹی کبھی ایس ایم ایس یا واٹس ایپ پر آپ کا OTP، پن یا مکمل کارڈ نمبر نہیں مانگتا۔ شک ہو تو سرکاری ویب سائٹ پر یا شائع شدہ ہیلپ لائن پر تصدیق کریں۔",
    footer: "پاکستان کے لیے بنایا گیا · کسی سرکاری ادارے سے وابستہ نہیں۔",
  },
};

/** Real Pakistani scam patterns; clicking loads the text into the checker. */
const EXAMPLES = [
  {
    badge: "OTP",
    title: "Bank account blocked",
    desc: "Fake SMS asking for your OTP to “reactivate”.",
    text:
      "Dear Customer, your account has been temporarily blocked due to security reasons. To reactivate, share the OTP sent to your number and your ATM PIN within 2 hours, otherwise your account will be permanently closed.",
  },
  {
    badge: "BISP",
    title: "Ehsaas / BISP payment",
    desc: "Bogus registration link for a cash grant.",
    text:
      "مبارک ہو! آپ کو احساس پروگرام کے تحت 25000 روپے منظور ہو گئے ہیں۔ رقم حاصل کرنے کے لیے اس لنک پر اپنا شناختی کارڈ اور موبائل نمبر درج کریں: http://ehsaas-gov.info/claim",
  },
  {
    badge: "PRIZE",
    title: "Lottery / prize win",
    desc: "“You won 25 lakh” from a mobile network.",
    text:
      "Congratulations! Your SIM has won Rs. 2,500,000 in the Jazz lucky draw. To claim your prize, deposit Rs. 5,900 processing fee in the given easypaisa number and call 0300-XXXXXXX now.",
  },
  {
    badge: "BILL",
    title: "Electricity disconnection",
    desc: "Threat to cut power tonight unless you pay.",
    text:
      "Dear customer your electricity will be disconnected today at 9:30 PM due to unpaid bill. To avoid disconnection contact our officer immediately at 0312-XXXXXXX.",
  },
  {
    badge: "FBR",
    title: "Tax / FBR notice",
    desc: "Fake penalty demanding instant payment.",
    text:
      "This is an official notice from FBR. A penalty of Rs. 45,000 is pending against your CNIC. Pay within 24 hours through the link below to avoid legal action and account freeze.",
  },
  {
    badge: "JOB",
    title: "Work-from-home job",
    desc: "Registration fee for a fake online job.",
    text:
      "Congratulations, you are selected for an online data entry job with salary Rs. 60,000/month. Pay a one-time registration fee of Rs. 1,500 to activate your account and receive tasks on WhatsApp.",
  },
];

/** Crescent-and-star wordmark — the flag reference in the nav brand.
 *  The crescent is carved with a mask so it stays transparent on any background. */
function Crescent() {
  return (
    <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true">
      <defs>
        <mask id="pk-crescent">
          <rect width="30" height="30" fill="black" />
          <circle cx="14" cy="15" r="10.5" fill="white" />
          <circle cx="18.2" cy="15" r="8.6" fill="black" />
        </mask>
      </defs>
      <rect width="30" height="30" fill="#fbfaf5" mask="url(#pk-crescent)" />
      <g transform="translate(12.4 9.2) scale(0.46)">
        <path
          d="M12 2 14.09 8.26 20.51 8.26 15.21 12.15 17.3 18.41 12 14.52 6.7 18.41 8.79 12.15 3.49 8.26 9.91 8.26Z"
          fill="#fbfaf5"
        />
      </g>
    </svg>
  );
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("draft");
  const [ui, setUi] = useState<UiLang>("en");
  const [prefill, setPrefill] = useState<string>("");
  const t = T[ui];

  function loadExample(text: string) {
    setPrefill(text);
    setTab("analyze");
    document.getElementById("tool")?.scrollIntoView({ behavior: "smooth" });
  }

  function goTo(next: Tab) {
    setTab(next);
    document.getElementById("tool")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <div dir={t.dir} className={ui === "ur" ? "urdu" : undefined}>
      <nav className="nav">
        <div className="brand">
          <Crescent />
          <span className="brand-name">Pakistan Notice Helper</span>
        </div>
        <div className="nav-right">
          <span className="status">
            <span className="dot" /> {t.status}
          </span>
          <div className="lang-toggle" role="group" aria-label="Interface language">
            <button className={ui === "en" ? "on" : ""} onClick={() => setUi("en")}>
              EN
            </button>
            <button className={ui === "ur" ? "on" : ""} onClick={() => setUi("ur")}>
              اردو
            </button>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>
              {t.h1} <span className="accent">{t.h1accent}</span>
            </h1>
            <p className="lede">{t.lede}</p>
            <div className="cta-row">
              <a className="cta-primary" href="#tool" onClick={() => goTo("draft")}>
                {t.ctaDraft}
              </a>
              <a className="cta-ghost" href="#tool" onClick={() => goTo("analyze")}>
                {t.ctaCheck}
              </a>
            </div>
          </div>

          {/* Signature sample sheet with a rubber-stamp seal. */}
          <div className="sheet" aria-hidden="true">
            <p className="kicker">In the matter of · Legal Notice</p>
            <p className="doc-title">LEGAL NOTICE</p>
            <div className="doc-body">
              To, <span className="ph">[Recipient Name]</span>, resident of{" "}
              <span className="ph">[Address]</span>. Take notice that my client{" "}
              <span className="ph">[Client]</span> hereby demands payment of Rs.{" "}
              <span className="ph">[Amount]</span> outstanding since{" "}
              <span className="ph">[Date]</span>, within{" "}
              <span className="ph">[15]</span> days of receipt, failing which legal
              proceedings shall be initiated at your risk and cost.
            </div>
            <div className="seal">
              Notice
              <strong>PK</strong>
              Verified
            </div>
          </div>
        </div>
      </header>

      <main className="wrap">
        <div id="tool" className="tool">
          <div className="tabs">
            <button
              className={`tab ${tab === "draft" ? "active" : ""}`}
              onClick={() => setTab("draft")}
            >
              {t.tabDraft}
            </button>
            <button
              className={`tab ${tab === "analyze" ? "active" : ""}`}
              onClick={() => setTab("analyze")}
            >
              {t.tabAnalyze}
            </button>
          </div>

          {tab === "draft" ? (
            <DraftPanel t={t} ui={ui} />
          ) : (
            <AnalyzePanel t={t} ui={ui} prefill={prefill} />
          )}

          <div className="safety">
            <b>{t.safetyTitle}.</b> {t.safetyBody}
          </div>
        </div>

        <section className="section">
          <p className="eyebrow-dark">{t.exEyebrow}</p>
          <h2>{t.exHead}</h2>
          <p style={{ marginTop: "-0.6rem", color: "var(--ink-soft)" }}>{t.exHint}</p>
          <div className="ex-grid">
            {EXAMPLES.map((ex) => (
              <button key={ex.badge} className="ex-card" onClick={() => loadExample(ex.text)}>
                <span className="ex-badge">{ex.badge}</span>
                <span>
                  <b>{ex.title}</b>
                  <span>{ex.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="foot">{t.footer}</footer>
    </div>
  );
}

/* --------------------------------- Draft --------------------------------- */

function DraftPanel({ t, ui }: { t: (typeof T)[UiLang]; ui: UiLang }) {
  const [noticeType, setNoticeType] = useState("legal");
  const [context, setContext] = useState("");
  const [tone, setTone] = useState("strict");
  const [language, setLanguage] = useState(ui === "ur" ? "urdu" : "english");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function generate() {
    setError("");
    setOutput("");
    setLoading(true);
    try {
      const res = await fetch("/api/draft", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ noticeType, context, tone, language }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: "" }));
        setError(error || `Request failed (${res.status}).`);
        return;
      }
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        setOutput((prev) => prev + decoder.decode(value, { stream: true }));
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function download() {
    const blob = new Blob([output], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `notice-${noticeType}-${new Date().toISOString().slice(0, 10)}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function copy() {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const urdu = language !== "english";

  return (
    <section className="card">
      <label htmlFor="type">{t.dType}</label>
      <select id="type" value={noticeType} onChange={(e) => setNoticeType(e.target.value)}>
        <option value="legal">{t.dTypeLegal}</option>
        <option value="business">{t.dTypeBusiness}</option>
        <option value="government">{t.dTypeGov}</option>
        <option value="custom">{t.dTypeCustom}</option>
      </select>

      <label htmlFor="ctx">{t.dCtx}</label>
      <textarea
        id="ctx"
        placeholder={t.dCtxPh}
        value={context}
        onChange={(e) => setContext(e.target.value)}
      />

      <div className="row">
        <div>
          <label htmlFor="tone">{t.dTone}</label>
          <select id="tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="strict">{t.dToneStrict}</option>
            <option value="professional">{t.dToneProf}</option>
            <option value="public">{t.dTonePublic}</option>
          </select>
        </div>
        <div>
          <label htmlFor="lang">{t.dLang}</label>
          <select id="lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="english">{t.langEnglish}</option>
            <option value="urdu">{t.langUrdu}</option>
            <option value="bilingual">{t.langBilingual}</option>
          </select>
        </div>
      </div>

      <button
        className="primary"
        onClick={generate}
        disabled={loading || context.trim().length < 5}
      >
        {loading ? (
          <>
            <span className="spin" />
            {t.generating}
          </>
        ) : (
          t.generate
        )}
      </button>

      {error && <div className="error">{error}</div>}

      {output && (
        <>
          <div className="output-head">
            <strong>{t.draftHead}</strong>
            <div className="actions">
              <button onClick={copy}>{copied ? t.copied : t.copy}</button>
              <button onClick={download}>{t.download}</button>
            </div>
          </div>
          <div className="sheet" style={{ marginTop: "0.7rem" }}>
            <div className={`notice-out ${urdu ? "urdu" : ""}`}>{output}</div>
          </div>
        </>
      )}

      <div className="disclaimer">{t.dDisc}</div>
    </section>
  );
}

/* -------------------------------- Analyze -------------------------------- */

const MAX_IMAGE_BYTES = 6_000_000;
const OK_IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/** Convert a File to the {mimeType, data} shape the API expects (base64, no prefix). */
function fileToImage(file: File): Promise<ImagePart> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      const comma = result.indexOf(",");
      resolve({ mimeType: file.type, data: result.slice(comma + 1) });
    };
    reader.onerror = () => reject(new Error("Could not read the image."));
    reader.readAsDataURL(file);
  });
}

function AnalyzePanel({
  t,
  ui,
  prefill,
}: {
  t: (typeof T)[UiLang];
  ui: UiLang;
  prefill: string;
}) {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState(ui === "ur" ? "urdu" : "english");
  const [image, setImage] = useState<ImagePart | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  // Apply an example loaded from the gallery. Tracks the last applied value so
  // the user's own edits aren't clobbered on re-render.
  const [appliedPrefill, setAppliedPrefill] = useState("");
  if (prefill && prefill !== appliedPrefill) {
    setText(prefill);
    setResult(null);
    setAppliedPrefill(prefill);
  }

  async function onFile(file: File | undefined) {
    setError("");
    if (!file) return;
    if (!OK_IMAGE_TYPES.includes(file.type)) {
      setError("Please upload a PNG, JPG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Image is too large. Please use one under 6 MB.");
      return;
    }
    try {
      setImage(await fileToImage(file));
      setPreview(URL.createObjectURL(file));
    } catch {
      setError("Could not read that image. Try another file.");
    }
  }

  function clearImage() {
    setImage(null);
    if (preview) URL.revokeObjectURL(preview);
    setPreview("");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function analyze() {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, language, image: image ?? undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || `Request failed (${res.status}).`);
        return;
      }
      setResult(data as AnalysisResult);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const urdu = language !== "english";
  const canSubmit = !loading && (text.trim().length >= 3 || !!image);

  return (
    <section className="card">
      <label htmlFor="msg">{t.aText}</label>
      <textarea
        id="msg"
        placeholder={t.aTextPh}
        value={text}
        maxLength={6000}
        onChange={(e) => setText(e.target.value)}
      />
      <div className="count">{text.length}/6000</div>

      <label>{t.aOr}</label>
      {preview ? (
        <div className="output-head" style={{ marginTop: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="thumb" src={preview} alt="Uploaded screenshot preview" />
          <div className="actions">
            <button onClick={clearImage}>{t.remove}</button>
          </div>
        </div>
      ) : (
        <div className="dropzone" onClick={() => fileRef.current?.click()}>
          <div className="up">📎</div>
          <strong>{t.dropTitle}</strong>
          <small>{t.dropHint}</small>
        </div>
      )}
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        hidden
        onChange={(e) => onFile(e.target.files?.[0])}
      />

      <label htmlFor="alang">{t.aLang}</label>
      <select id="alang" value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="english">{t.langEnglish}</option>
        <option value="urdu">{t.langUrdu}</option>
        <option value="bilingual">{t.langBilingual}</option>
      </select>

      <button className="primary" onClick={analyze} disabled={!canSubmit}>
        {loading ? (
          <>
            <span className="spin" />
            {t.checking}
          </>
        ) : (
          t.check
        )}
      </button>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="risk">
          <div className={`risk-seal ${BADGE_CLASS[result.risk_label]}`}>
            Risk Report
            <b>{SEAL_TEXT[result.risk_label]}</b>
          </div>
          <div className="risk-body">
            <p className={urdu ? "urdu" : ""} style={{ marginTop: 0 }}>
              {result.simple_explanation}
            </p>

            {result.red_flags.length > 0 && (
              <>
                <div className="section-title">{t.redFlags}</div>
                <ul className="flags">
                  {result.red_flags.map((f, i) => (
                    <li key={i} className={urdu ? "urdu" : ""}>
                      {f}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {result.safe_next_steps.length > 0 && (
              <>
                <div className="section-title">{t.nextSteps}</div>
                <ul className="flags">
                  {result.safe_next_steps.map((s, i) => (
                    <li key={i} className={urdu ? "urdu" : ""}>
                      {s}
                    </li>
                  ))}
                </ul>
              </>
            )}

            {result.reply_draft && (
              <>
                <div className="section-title">{t.safeReply}</div>
                <div className="sheet" style={{ marginTop: "0.4rem" }}>
                  <div className={`notice-out ${urdu ? "urdu" : ""}`}>
                    {result.reply_draft}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <div className="disclaimer">{t.aDisc}</div>
    </section>
  );
}
