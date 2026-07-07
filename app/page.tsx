"use client";

import { useState } from "react";
import type { AnalysisResult, RiskLabel } from "@/lib/schema";

type Tab = "draft" | "analyze";

const BADGE_CLASS: Record<RiskLabel, string> = {
  "Looks normal": "normal",
  "Verify first": "verify",
  Suspicious: "suspicious",
  "Likely scam": "scam",
  Inappropriate: "inappropriate",
};

export default function Home() {
  const [tab, setTab] = useState<Tab>("draft");
  return (
    <main className="wrap">
      <header className="hero">
        <h1>🇵🇰 Pakistan Notice Helper</h1>
        <p>Draft formal notices, or check a message for scam risk — bilingual.</p>
      </header>

      <div className="tabs">
        <button
          className={`tab ${tab === "draft" ? "active" : ""}`}
          onClick={() => setTab("draft")}
        >
          Draft a Notice
        </button>
        <button
          className={`tab ${tab === "analyze" ? "active" : ""}`}
          onClick={() => setTab("analyze")}
        >
          Analyze a Notice
        </button>
      </div>

      {tab === "draft" ? <DraftPanel /> : <AnalyzePanel />}
    </main>
  );
}

function DraftPanel() {
  const [noticeType, setNoticeType] = useState("legal");
  const [context, setContext] = useState("");
  const [tone, setTone] = useState("strict");
  const [language, setLanguage] = useState("bilingual");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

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
      while (true) {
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
    a.download = `notice-${noticeType}-${Date.now()}.doc`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="card">
      <label htmlFor="type">Notice type</label>
      <select id="type" value={noticeType} onChange={(e) => setNoticeType(e.target.value)}>
        <option value="legal">Legal (strict)</option>
        <option value="business">Business circular</option>
        <option value="government">Government notification</option>
        <option value="custom">Custom</option>
      </select>

      <label htmlFor="ctx">Describe the notice you need</label>
      <textarea
        id="ctx"
        placeholder="e.g. Legal notice to a tenant for 3 months of unpaid rent totalling Rs. 150,000, demanding payment within 15 days."
        value={context}
        onChange={(e) => setContext(e.target.value)}
      />

      <div className="row">
        <div>
          <label htmlFor="tone">Tone</label>
          <select id="tone" value={tone} onChange={(e) => setTone(e.target.value)}>
            <option value="strict">Strict (legal)</option>
            <option value="professional">Professional (business)</option>
            <option value="public">Clear (public)</option>
          </select>
        </div>
        <div>
          <label htmlFor="lang">Language</label>
          <select id="lang" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="english">English</option>
            <option value="urdu">Urdu</option>
            <option value="bilingual">Bilingual</option>
          </select>
        </div>
      </div>

      <button className="primary" onClick={generate} disabled={loading || context.trim().length < 5}>
        {loading ? "Generating…" : "Generate Notice"}
      </button>

      {error && <div className="error">{error}</div>}

      {output && (
        <div className="output">
          <div className="output-head">
            <strong>Draft</strong>
            <div className="actions">
              <button onClick={() => navigator.clipboard.writeText(output)}>Copy</button>
              <button onClick={download}>Download .doc</button>
            </div>
          </div>
          <pre className={`notice ${language !== "english" ? "urdu" : ""}`}>{output}</pre>
        </div>
      )}

      <div className="disclaimer">
        This is a formatting template, not legal advice. Review all placeholders
        and consult a qualified lawyer before serving a legal notice.
      </div>
    </section>
  );
}

function AnalyzePanel() {
  const [text, setText] = useState("");
  const [language, setLanguage] = useState("english");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function analyze() {
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text, language }),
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

  return (
    <section className="card">
      <label htmlFor="msg">Paste the notice, SMS, or bill to check</label>
      <textarea
        id="msg"
        placeholder="e.g. Your account is blocked. Send your OTP to 0300-XXXXXXX to reactivate within 2 hours or pay Rs. 5000."
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      <label htmlFor="alang">Response language</label>
      <select id="alang" value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="english">English</option>
        <option value="urdu">Urdu</option>
        <option value="bilingual">Bilingual</option>
      </select>

      <button className="primary" onClick={analyze} disabled={loading || text.trim().length < 3}>
        {loading ? "Checking…" : "Check for Scam Risk"}
      </button>

      {error && <div className="error">{error}</div>}

      {result && (
        <div className="output">
          <div className="output-head">
            <span className={`badge ${BADGE_CLASS[result.risk_label]}`}>
              {result.risk_label}
            </span>
          </div>

          <p className={language !== "english" ? "urdu" : ""} style={{ marginTop: ".75rem" }}>
            {result.simple_explanation}
          </p>

          {result.red_flags.length > 0 && (
            <>
              <div className="section-title">Red flags</div>
              <ul className="flags">
                {result.red_flags.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </>
          )}

          {result.safe_next_steps.length > 0 && (
            <>
              <div className="section-title">Safe next steps</div>
              <ul className="flags">
                {result.safe_next_steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </>
          )}

          {result.reply_draft && (
            <>
              <div className="section-title">Suggested safe reply</div>
              <pre className="notice">{result.reply_draft}</pre>
            </>
          )}
        </div>
      )}

      <div className="disclaimer">
        Not official verification. This checks common scam signals only. Always
        verify through official websites or helplines before making payments or
        sharing personal information.
      </div>
    </section>
  );
}
