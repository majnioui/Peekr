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
              width: 42,
              height: 42,
              borderRadius: 10,
              background: "linear-gradient(135deg, #2dd4bf, #0d9488)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            <Image
              src="/logo.png"
              alt="Peekr Logo"
              width={34}
              height={34}
              style={{ objectFit: 'contain' }}
            />
          </div>
          <span
            style={{
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: "1.15rem",
              color: "#f0f4ff",
            }}
          >
            Peekr
          </span>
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
            background: "rgba(45, 212, 191, 0.1)",
            border: "1px solid rgba(45, 212, 191, 0.25)",
            borderRadius: 999,
            padding: "6px 18px",
            fontSize: "0.78rem",
            fontWeight: 600,
            color: "#5eead4",
            marginBottom: 24,
            letterSpacing: "0.03em",
          }}
        >
          <span>✨</span> Powered by headless Chromium
        </div>

        <h1
          style={{
            fontFamily: "'Space Grotesk', sans-serif",
            fontSize: "clamp(2.2rem, 5vw, 3.4rem)",
            fontWeight: 800,
            lineHeight: 1.12,
            marginBottom: 20,
            background: "linear-gradient(135deg, #e6fcf5 0%, #2dd4bf 60%, #0d9488 100%)",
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
          Paste a link someone sent you. We&apos;ll open it inside a secure
          server-side browser and give you a screenshot - no risks to your device.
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


      {/* Loading Skeleton */}
      {loading && (
        <section className="relative z-10 max-w-[95%] mx-auto px-6 pb-20">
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
            color: "#2dd4bf",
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
          className="relative z-10 max-w-[95%] mx-auto px-6 pb-24"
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
                style={{ width: "100%", height: "auto", display: "block", maxHeight: 1200, objectFit: "cover", objectPosition: "top" }}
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
                  background: "linear-gradient(135deg, #2dd4bf, #0d9488)",
                  color: "#05080a",
                  borderRadius: 10,
                  fontSize: "0.85rem",
                  fontWeight: 700,
                  textDecoration: "none",
                  transition: "opacity 0.2s, box-shadow 0.2s",
                  boxShadow: "0 4px 18px rgba(45, 212, 191, 0.4)",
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
              color: "#5eead4",
              background: "rgba(45, 212, 191, 0.05)",
              border: "1px solid rgba(45, 212, 191, 0.15)",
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
        © 2026 Peekr
      </footer>
    </main>
  );
}
