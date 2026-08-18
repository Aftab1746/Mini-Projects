import { useState, useRef } from "react";
import {
  Link2,
  Copy,
  Check,
  Trash2,
  Settings2,
  ArrowRight,
  AlertCircle,
  BarChart2,
  RotateCcw,
  ExternalLink,
} from "lucide-react";

/* ────────────────────────────────────────────────────────────
   Design tokens — kept in one place so the whole UI stays
   consistent and easy to re-theme later.
   ──────────────────────────────────────────────────────────── */
const C = {
  paper: "#F5F3EE",
  surface: "#FFFFFF",
  ink: "#16211A",
  inkSoft: "#5B6B60",
  accent: "#1F7A5C",
  accentDeep: "#165C45",
  accentSoft: "#E4F0EA",
  amber: "#D9822B",
  amberSoft: "#F3E3CE",
  hairline: "#DEDAD0",
  error: "#B3432B",
  errorSoft: "#F4E1DC",
};

function relativeTime(ts) {
  const s = Math.floor(Math.max(0, Date.now() - ts) / 1000);
  if (s < 5) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

/* ── Small presentational pieces ─────────────────────────────── */

function LoopMark({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="9" width="16" height="14" rx="7" stroke={C.accent} strokeWidth="2.5" />
      <rect x="13" y="9" width="16" height="14" rx="7" stroke={C.ink} strokeWidth="2.5" fill={C.paper} />
    </svg>
  );
}

function GlobalStyles() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
      .mono { font-family: 'JetBrains Mono', monospace; }
      .display { font-family: 'Space Grotesk', sans-serif; }
      .lp-focus:focus-visible { outline: 2px solid ${C.accent}; outline-offset: 2px; }
      @keyframes lp-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
      @keyframes lp-pop { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }
      .lp-row { animation: lp-rise 0.35s ease both; }
      .lp-panel { animation: lp-pop 0.25s ease both; }
      @media (prefers-reduced-motion: reduce) {
        .lp-row, .lp-panel { animation: none; }
      }
    `}</style>
  );
}

/* ── Header ───────────────────────────────────────────────────── */

function Header({ showSettings, onToggleSettings }) {
  return (
    <div className="flex items-center justify-between mb-8">
      <div className="flex items-center gap-2.5">
        <LoopMark />
        <div>
          <h1 className="display text-xl font-semibold leading-none" style={{ color: C.ink }}>
            Loopline
          </h1>
          <p className="text-xs mt-1" style={{ color: C.inkSoft }}>
            paste a link, get one that fits in a text
          </p>
        </div>
      </div>
      <button
        onClick={onToggleSettings}
        className="lp-focus p-2 rounded-full transition-colors"
        style={{ color: showSettings ? C.accent : C.inkSoft }}
        aria-label="API settings"
        title="API settings"
      >
        <Settings2 size={18} />
      </button>
    </div>
  );
}

function SettingsPanel({ apiBase, setApiBase }) {
  return (
    <div className="lp-row mb-6 p-4 rounded-2xl text-sm" style={{ background: C.surface, border: `1px solid ${C.hairline}` }}>
      <label className="block mb-2 font-medium" style={{ color: C.ink }}>
        API base URL
      </label>
      <input
        value={apiBase}
        onChange={(e) => setApiBase(e.target.value)}
        className="lp-focus w-full px-3 py-2 rounded-lg mono text-sm"
        style={{ border: `1px solid ${C.hairline}`, background: C.paper, color: C.ink }}
        placeholder="http://localhost:8080"
      />
      <p className="mt-2 text-xs" style={{ color: C.inkSoft }}>
        Should match your running Express server — CORS is already enabled there.
      </p>
    </div>
  );
}

/* ── Step 1: paste-and-shorten form ──────────────────────────── */

function ShortenForm({ inputUrl, setInputUrl, onSubmit, loading, error, inputRef }) {
  return (
    <div className="lp-panel rounded-2xl p-6 sm:p-8" style={{ background: C.surface, border: `1px solid ${C.hairline}` }}>
      <div className="text-center mb-6">
        <h2 className="display text-2xl sm:text-[28px] font-semibold" style={{ color: C.ink }}>
          Paste the URL to be shortened
        </h2>
      </div>

      <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-2.5">
        <input
          ref={inputRef}
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          type="text"
          inputMode="url"
          placeholder="Enter the link here"
          className="lp-focus mono flex-1 px-4 py-3.5 rounded-xl text-sm"
          style={{ border: `1px solid ${C.hairline}`, background: C.paper, color: C.ink }}
          autoFocus
        />
        <button
          type="submit"
          disabled={loading}
          className="lp-focus flex items-center justify-center gap-1.5 px-6 py-3.5 rounded-xl font-semibold text-sm text-white transition-colors disabled:opacity-60 whitespace-nowrap"
          style={{ background: C.accent }}
          onMouseEnter={(e) => !loading && (e.currentTarget.style.background = C.accentDeep)}
          onMouseLeave={(e) => (e.currentTarget.style.background = C.accent)}
        >
          {loading ? "Shortening…" : "Shorten URL"}
          {!loading && <ArrowRight size={16} />}
        </button>
      </form>

      {error ? (
        <div className="lp-row mt-4 flex items-start gap-2 px-3 py-2 rounded-lg text-sm" style={{ background: C.errorSoft, color: C.error }}>
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : (
        <p className="mt-4 text-xs text-center" style={{ color: C.inkSoft }}>
          Loopline is a free tool to shorten links and keep a private ledger of every one you make.
        </p>
      )}
    </div>
  );
}

/* ── Step 2: result panel ────────────────────────────────────── */

function ResultPanel({ result, onCopy, copied, onReset, showClicks, onToggleClicks, statsLoading, statsError }) {
  return (
    <div className="lp-panel rounded-2xl p-6 sm:p-8" style={{ background: C.surface, border: `1px solid ${C.hairline}` }}>
      <div className="mb-6">
        <h2 className="display text-2xl sm:text-[28px] font-semibold" style={{ color: C.ink }}>
          Your shortened link
        </h2>
        <p className="text-sm mt-1.5" style={{ color: C.inkSoft }}>
          Copy it and share it anywhere — messages, posts, docs, or a text.
        </p>
      </div>

      <div
        className="flex items-center gap-2 px-4 py-3.5 rounded-xl mb-4"
        style={{ border: `1px solid ${C.hairline}`, background: C.paper }}
      >
        <span className="mono text-sm flex-1 truncate" style={{ color: C.accent }}>
          {result.shortUrl}
        </span>
        <a
          href={result.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lp-focus p-2 rounded-lg shrink-0 transition-colors"
          style={{ color: C.inkSoft }}
          title="Open short link in a new tab"
          aria-label="Open short link"
        >
          <ExternalLink size={16} />
        </a>
        <button
          onClick={onCopy}
          className="lp-focus flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-semibold text-white shrink-0 transition-colors"
          style={{ background: copied ? C.accentDeep : C.accent }}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy URL"}
        </button>
      </div>

      <p className="text-sm mb-6 truncate" style={{ color: C.inkSoft }}>
        Long URL:{" "}
        <span className="mono" style={{ color: C.ink }} title={result.originalUrl}>
          {result.originalUrl}
        </span>
      </p>

      <p className="text-xs mb-6 -mt-4" style={{ color: C.inkSoft }}>
        Visiting the short link (not just checking clicks) is what makes the count go up — open it with the{" "}
        <ExternalLink size={11} className="inline align-text-top" /> icon above to test it.
      </p>

      <div className="flex flex-col sm:flex-row gap-2.5">
        <button
          onClick={onToggleClicks}
          disabled={statsLoading}
          className="lp-focus flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
          style={{ background: C.accentSoft, color: C.accentDeep }}
        >
          <BarChart2 size={15} />
          {statsLoading ? "Checking…" : "Total clicks of your short URL"}
        </button>
        <button
          onClick={onReset}
          className="lp-focus flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors"
          style={{ background: C.paper, color: C.ink, border: `1px solid ${C.hairline}` }}
        >
          <RotateCcw size={15} />
          Shorten another URL
        </button>
      </div>

      {statsError && (
        <div className="lp-row mt-4 flex items-start gap-2 px-3 py-2 rounded-lg text-sm" style={{ background: C.errorSoft, color: C.error }}>
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <span>{statsError}</span>
        </div>
      )}

      {showClicks && !statsError && (
        <div
          className="lp-row mt-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
          style={{ background: C.amberSoft, color: C.amber }}
        >
          <span className="font-semibold mono text-base">{result.clicks}</span>
          <span>{result.clicks === 1 ? "click so far" : "clicks so far"}</span>
        </div>
      )}
    </div>
  );
}

/* ── History ledger ──────────────────────────────────────────── */

function HistoryLedger({ links, onCopy, copiedId, onRemove }) {
  if (links.length === 0) return null;

  return (
    <div className="mt-10">
      <h2 className="display text-sm font-semibold tracking-wide uppercase mb-3" style={{ color: C.inkSoft }}>
        Your links this session
      </h2>
      <div className="rounded-2xl overflow-hidden" style={{ background: C.surface, border: `1px solid ${C.hairline}` }}>
        <div
          className="hidden sm:grid text-[11px] font-semibold tracking-widest uppercase px-5 py-3"
          style={{ gridTemplateColumns: "1fr 1fr auto auto auto", gap: "1rem", color: C.inkSoft, borderBottom: `1px solid ${C.hairline}` }}
        >
          <span>Original</span>
          <span>Short link</span>
          <span>Clicks</span>
          <span>Created</span>
          <span></span>
        </div>

        {links.map((l, i) => (
          <div
            key={l.id}
            className="lp-row grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto_auto_auto] gap-2 sm:gap-4 items-center px-5 py-4"
            style={{ borderBottom: i === links.length - 1 ? "none" : `1px solid ${C.hairline}`, animationDelay: `${Math.min(i, 6) * 40}ms` }}
          >
            <span className="text-sm truncate" style={{ color: C.ink }} title={l.originalUrl}>
              {l.originalUrl}
            </span>
            <button onClick={() => onCopy(l.id, l.shortUrl)} className="lp-focus mono text-sm flex items-center gap-1.5 w-fit" style={{ color: C.accent }}>
              <span className="truncate max-w-[220px]">{l.shortUrl.replace(/^https?:\/\//, "")}</span>
              {copiedId === l.id ? <Check size={14} /> : <Copy size={14} />}
            </button>
            <div className="flex items-center gap-3">
              <a
                href={l.shortUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-focus text-xs font-semibold px-2 py-1 rounded-full w-fit mono flex items-center gap-1"
                style={{ background: C.amberSoft, color: C.amber }}
                title="Open short link in a new tab"
              >
                {l.clicks} clicks
              </a>
            </div>
            <span className="text-xs" style={{ color: C.inkSoft }}>{relativeTime(l.createdAt)}</span>
            <button onClick={() => onRemove(l.id)} className="lp-focus p-1.5 rounded-lg w-fit transition-colors" style={{ color: C.inkSoft }} title="Remove from this list" aria-label="Remove">
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
      <p className="mt-3 text-xs flex items-center gap-1.5" style={{ color: C.inkSoft }}>
        <Link2 size={12} />
        Click counts shown here update when you check "Total clicks" on a link — this row itself refreshes only after that.
      </p>
    </div>
  );
}

/* ── Root component ──────────────────────────────────────────── */

export default function URLShortenerUI() {
  const [apiBase, setApiBase] = useState(window.location.origin);
  const [showSettings, setShowSettings] = useState(false);

  const [view, setView] = useState("form"); // 'form' | 'result'
  const [inputUrl, setInputUrl] = useState("");
  const [result, setResult] = useState(null);
  const [showClicks, setShowClicks] = useState(false);

  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");
  const inputRef = useRef(null);

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      return false;
    }
  };

  const handleCopyResult = async () => {
    if (await copyText(result.shortUrl)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleCopyRow = async (id, text) => {
    if (await copyText(text)) {
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1600);
    }
  };

  const handleRemove = (id) => setLinks((prev) => prev.filter((l) => l.id !== id));

  const handleReset = () => {
    setView("form");
    setResult(null);
    setShowClicks(false);
    setStatsError("");
    setInputUrl("");
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const handleToggleClicks = async () => {
    // Collapsing back — no need to refetch.
    if (showClicks) {
      setShowClicks(false);
      return;
    }

    setStatsError("");
    setStatsLoading(true);
    try {
      const code = result.shortUrl.split("/").pop();
      const res = await fetch(`${apiBase.replace(/\/$/, "")}/api/stats/${code}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Couldn't fetch click count");

      const updated = { ...result, clicks: data.clicks };
      setResult(updated);
      setLinks((prev) => prev.map((l) => (l.id === updated.id ? { ...l, clicks: data.clicks } : l)));
      setShowClicks(true);
    } catch (err) {
      setStatsError(err.message === "Failed to fetch" ? `Can't reach ${apiBase} — is your server running?` : err.message);
    } finally {
      setStatsLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = inputUrl.trim();
    if (!trimmed) return setError("Paste a link first.");
    try {
      new URL(trimmed);
    } catch {
      return setError("That doesn't look like a valid URL — include https://");
    }

    setLoading(true);
    try {
      const res = await fetch(`${apiBase.replace(/\/$/, "")}/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Something went wrong");

      const entry = { id: data.shortUrl, originalUrl: trimmed, shortUrl: data.shortUrl, clicks: 0, createdAt: Date.now() };
      setResult(entry);
      setLinks((prev) => {
        const withoutDupe = prev.filter((l) => l.id !== entry.id);
        return [entry, ...withoutDupe];
      });
      setView("result");
      setShowClicks(false);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? `Can't reach ${apiBase} — is your server running?` : err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: C.paper, color: C.ink, minHeight: "100%", fontFamily: "'Inter', sans-serif" }} className="w-full min-h-screen flex flex-col items-center px-4 py-10 sm:py-16">
      <GlobalStyles />
      <div className="w-full max-w-2xl">
        <Header showSettings={showSettings} onToggleSettings={() => setShowSettings((s) => !s)} />
        {showSettings && <SettingsPanel apiBase={apiBase} setApiBase={setApiBase} />}

        {view === "form" ? (
          <ShortenForm inputUrl={inputUrl} setInputUrl={setInputUrl} onSubmit={handleSubmit} loading={loading} error={error} inputRef={inputRef} />
        ) : (
          <ResultPanel
            result={result}
            onCopy={handleCopyResult}
            copied={copied}
            onReset={handleReset}
            showClicks={showClicks}
            onToggleClicks={handleToggleClicks}
            statsLoading={statsLoading}
            statsError={statsError}
          />
        )}

        <HistoryLedger links={links} onCopy={handleCopyRow} copiedId={copiedId} onRemove={handleRemove} />
      </div>
    </div>
  );
}
