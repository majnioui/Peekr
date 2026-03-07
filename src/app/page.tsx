"use client";

import { useState, useRef, FormEvent } from "react";
import Image from "next/image";

interface PreviewResult {
  screenshot: string;
  title: string;
  finalUrl: string;
  statusCode: number;
  originalUrl: string;
}

const features = [
  {
    icon: "🛡️",
    title: "No iframes",
    desc: "Bypasses all X-Frame-Options and CSP restrictions",
  },
  {
    icon: "🔒",
    title: "Sandboxed",
    desc: "Code never runs in your browser — only on the server",
  },
  {
    icon: "⚡",
    title: "Fast previews",
    desc: "Full-page screenshots in seconds with a real browser",
  },
];

export default function Home() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PreviewResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch(
        `/api/preview?url=${encodeURIComponent(url.trim())}`
      );
      const data = await res.json();

      if (!res.ok || data.error) {
        setError(data.error ?? "Something went wrong. Please try another URL.");
      } else {
        setResult(data);
        setTimeout(
          () => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
          100
        );
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (code: number) => {
    if (code >= 200 && code < 300) return { cls: "badge-success", label: `${code} OK` };
    if (code >= 300 && code < 400) return { cls: "badge-warning", label: `${code} Redirect` };
    return { cls: "badge-error", label: `${code} Error` };
  };

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-grid">
      {/* Spotlight */}
      <div className="spotlight" />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 pt-8 pb-4 max-w-6xl mx-auto">
        <div className="flex items-center gap-3">
          <div
            className="glow-pulse"
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            🔍
          </div>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: "1.15rem",
              color: "#f0f4ff",
            }}
          >
            LinkGuard
          </span>
        </div>
        <div
          style={{
            fontSize: "0.78rem",
            color: "#6366f1",
            fontWeight: 600,
            background: "rgba(99,102,241,0.1)",
            padding: "5px 14px",
            borderRadius: 999,
            border: "1px solid rgba(99,102,241,0.25)",
          }}
        >
          🟢 Safe Preview Mode
        </div>
      </header>

      {/* Hero */}
      <section
        className="relative z-10 text-center px-6 pt-16 pb-12 max-w-3xl mx-auto"
        style={{ animation: "fadeSlideUp 0.5s ease" }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(99,102,241,0.12)",
            border: "1px solid rgba(99,102,241,0.28)",
            borderRadius: 999,
            padding: "6px 18px",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#a5b4fc",
            marginBottom: 24,
            letterSpacing: "0.03em",
          }}
        >
          <span>✨</span> Powered by headless Chromium — no iframes, ever
        </div>

        <h1
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(2.2rem, 5vw, 3.4rem)",
            fontWeight: 800,
            lineHeight: 1.12,
            marginBottom: 20,
            background: "linear-gradient(135deg, #f0f4ff 0%, #a5b4fc 60%, #8b5cf6 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}
        >
          Preview any link.
          <br />
          Stay completely safe.
        </h1>

        <p
          style={{
            color: "#8892a4",
            fontSize: "1.05rem",
            lineHeight: 1.75,
            maxWidth: 520,
            margin: "0 auto 40px",
          }}
        >
          Paste a link someone sent you in-game. We&apos;ll open it inside a secure
          server-side browser and give you a screenshot — no risks to your device.
        </p>

        {/* URL Input Form */}
        <form onSubmit={handleSubmit}>
          <div className="url-input-wrapper">
            <span style={{ fontSize: "1.1rem", marginRight: 4, opacity: 0.55 }}>🔗</span>
            <input
              id="url-input"
              className="url-input"
              type="text"
              placeholder="Paste a URL here, e.g. https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              autoFocus
              spellCheck={false}
            />
            <button
              id="preview-btn"
              className="preview-btn"
              type="submit"
              disabled={loading || !url.trim()}
            >
              {loading ? (
                <>
                  <div className="spinner" />
                  Loading…
                </>
              ) : (
                <>
                  <span>Preview</span>
                  <span style={{ fontSize: "0.9rem" }}>→</span>
                </>
              )}
            </button>
          </div>
        </form>
      </section>

      {/* Feature Pills */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-14">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
          }}
        >
          {features.map((f) => (
            <div key={f.title} className="feature-card">
              <span style={{ fontSize: "1.5rem" }}>{f.icon}</span>
              <div>
                <div
                  style={{ fontWeight: 600, fontSize: "0.88rem", color: "#f0f4ff" }}
                >
                  {f.title}
                </div>
                <div style={{ fontSize: "0.76rem", color: "#8892a4", marginTop: 2 }}>
                  {f.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Loading Skeleton */}
      {loading && (
        <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
          <div className="result-panel">
            <div className="result-panel-header">
              <div className="browser-dots">
                <div className="browser-dot dot-red" />
                <div className="browser-dot dot-yellow" />
                <div className="browser-dot dot-green" />
              </div>
              <div
                className="address-bar skeleton-shimmer"
                style={{ height: 28, flex: 1, margin: "0 14px" }}
              />
              <div style={{ width: 60 }} />
            </div>
            <div style={{ padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="skeleton-shimmer" style={{ height: 500, borderRadius: 12 }} />
              <div style={{ display: "flex", gap: 10 }}>
                <div className="skeleton-shimmer" style={{ height: 28, width: "30%", borderRadius: 8 }} />
                <div className="skeleton-shimmer" style={{ height: 28, width: "50%", borderRadius: 8 }} />
              </div>
            </div>
          </div>
          <p
            style={{
              textAlign: "center",
              color: "#6366f1",
              fontSize: "0.85rem",
              marginTop: 16,
              fontWeight: 500,
            }}
          >
            🖥️ A real browser is loading this page on our server…
          </p>
        </section>
      )}

      {/* Error */}
      {error && !loading && (
        <section className="relative z-10 max-w-3xl mx-auto px-6 pb-20">
          <div className="error-card">
            <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>⚠️</div>
            <h2
              style={{
                fontFamily: "'Space Grotesk', sans-serif",
                fontSize: "1.1rem",
                fontWeight: 700,
                color: "#f87171",
                marginBottom: 8,
              }}
            >
              Preview Failed
            </h2>
            <p style={{ color: "#8892a4", fontSize: "0.9rem" }}>{error}</p>
            <button
              onClick={() => setError(null)}
              style={{
                marginTop: 20,
                background: "rgba(239,68,68,0.15)",
                border: "1px solid rgba(239,68,68,0.3)",
                color: "#f87171",
                borderRadius: 10,
                padding: "9px 22px",
                cursor: "pointer",
                fontWeight: 600,
                fontSize: "0.85rem",
              }}
            >
              Try Again
            </button>
          </div>
        </section>
      )}

      {/* Preview Result */}
      {result && !loading && (
        <section
          ref={resultRef}
          className="relative z-10 max-w-5xl mx-auto px-6 pb-24"
          style={{ animation: "fadeSlideUp 0.4s ease" }}
        >
          <div className="result-panel">
            {/* Fake browser chrome */}
            <div className="result-panel-header">
              <div className="browser-dots">
                <div className="browser-dot dot-red" />
                <div className="browser-dot dot-yellow" />
                <div className="browser-dot dot-green" />
              </div>
              <div className="address-bar">
                🔒 {result.finalUrl}
              </div>
              <div className={`badge ${getStatusBadge(result.statusCode).cls}`}>
                <span
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "currentColor",
                    display: "inline-block",
                  }}
                />
                {getStatusBadge(result.statusCode).label}
              </div>
            </div>

            {/* Screenshot */}
            <div style={{ position: "relative", background: "#000" }}>
              <Image
                src={result.screenshot}
                alt={`Screenshot of ${result.finalUrl}`}
                width={1440}
                height={900}
                style={{ width: "100%", height: "auto", display: "block", maxHeight: 600, objectFit: "cover", objectPosition: "top" }}
                unoptimized
              />
            </div>

            {/* Page info bar */}
            <div
              style={{
                padding: "14px 20px",
                background: "var(--bg-secondary)",
                borderTop: "1px solid var(--border-subtle)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              <div>
                <div
                  style={{
                    fontWeight: 600,
                    fontSize: "0.95rem",
                    color: "#f0f4ff",
                    marginBottom: 3,
                    fontFamily: "'Space Grotesk', sans-serif",
                  }}
                >
                  {result.title || "Untitled Page"}
                </div>
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "#8892a4",
                    wordBreak: "break-all",
                  }}
                >
                  {result.finalUrl}
                </div>
              </div>

              <a
                id="open-link-btn"
                href={result.finalUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "10px 20px",
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "white",
                  borderRadius: 10,
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  textDecoration: "none",
                  transition: "opacity 0.2s, box-shadow 0.2s",
                  boxShadow: "0 4px 18px rgba(99,102,241,0.4)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.opacity = "0.85";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.opacity = "1";
                }}
              >
                Open in new tab ↗
              </a>
            </div>
          </div>

          <div
            style={{
              margin: "16px auto 0",
              textAlign: "center",
              fontSize: "0.78rem",
              color: "#6892a4",
              background: "rgba(99,102,241,0.06)",
              border: "1px solid rgba(99,102,241,0.15)",
              borderRadius: 10,
              padding: "10px 18px",
              maxWidth: 480,
            }}
          >
            💡 This is a live screenshot. No scripts from this site ran on your device.
          </div>
        </section>
      )}

      {/* Footer */}
      <footer
        className="relative z-10"
        style={{
          textAlign: "center",
          padding: "24px",
          color: "#4a5568",
          fontSize: "0.75rem",
          borderTop: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        LinkGuard • Safe link previews for gamers ⚔️
      </footer>
    </main>
  );
}
