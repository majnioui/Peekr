import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { resolve4 } from "dns/promises";

export const maxDuration = 60; // seconds

// ─── Rate Limiter ────────────────────────────────────────────────
const RATE_LIMIT = 5;          // max requests
const RATE_WINDOW_MS = 60_000; // per 1 minute

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateLimitStore = new Map<string, RateBucket>();

// Clean up stale entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of rateLimitStore) {
    if (now > bucket.resetAt) rateLimitStore.delete(key);
  }
}, 5 * 60_000);

function isRateLimited(ip: string): { limited: boolean; remaining: number; retryAfterSec: number } {
  const now = Date.now();
  const bucket = rateLimitStore.get(ip);

  if (!bucket || now > bucket.resetAt) {
    rateLimitStore.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, remaining: RATE_LIMIT - 1, retryAfterSec: 0 };
  }

  if (bucket.count >= RATE_LIMIT) {
    return { limited: true, remaining: 0, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }

  bucket.count++;
  return { limited: false, remaining: RATE_LIMIT - bucket.count, retryAfterSec: 0 };
}

// ─── URL Safety (SSRF Protection) ────────────────────────────────
const BLOCKED_HOSTNAMES = [
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "[::1]",
  "metadata.google.internal",
  "169.254.169.254",     // cloud metadata endpoint
];

function isPrivateIP(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4) return false;

  // 10.0.0.0/8
  if (parts[0] === 10) return true;
  // 172.16.0.0/12
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  // 192.168.0.0/16
  if (parts[0] === 192 && parts[1] === 168) return true;
  // 127.0.0.0/8 (loopback)
  if (parts[0] === 127) return true;
  // 169.254.0.0/16 (link-local)
  if (parts[0] === 169 && parts[1] === 254) return true;
  // 0.0.0.0
  if (parts.every((p) => p === 0)) return true;

  return false;
}

async function isUrlSafe(urlString: string): Promise<{ safe: boolean; reason?: string }> {
  let parsed: URL;
  try {
    parsed = new URL(urlString);
  } catch {
    return { safe: false, reason: "Invalid URL." };
  }

  // Only allow http and https
  if (!["http:", "https:"].includes(parsed.protocol)) {
    return { safe: false, reason: `Protocol "${parsed.protocol}" is not allowed. Only http/https.` };
  }

  // Check hostname against blocklist
  const hostname = parsed.hostname.toLowerCase();
  if (BLOCKED_HOSTNAMES.includes(hostname)) {
    return { safe: false, reason: "This URL points to a blocked internal address." };
  }

  // Resolve the hostname and check if it maps to a private IP
  try {
    const addresses = await resolve4(hostname);
    for (const addr of addresses) {
      if (isPrivateIP(addr)) {
        return { safe: false, reason: "This URL resolves to a private/internal IP address." };
      }
    }
  } catch {
    // DNS resolution failed — could be an IP literal, allow through if not blocked above
  }

  return { safe: true };
}

// ─── Main Handler ────────────────────────────────────────────────
export async function GET(req: NextRequest) {
  // Rate limiting
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || req.headers.get("x-real-ip")
    || "unknown";

  const rateCheck = isRateLimited(ip);
  if (rateCheck.limited) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${rateCheck.retryAfterSec}s before trying again.` },
      { status: 429, headers: { "Retry-After": String(rateCheck.retryAfterSec) } },
    );
  }

  const { searchParams } = new URL(req.url);
  const rawUrl = searchParams.get("url");

  if (!rawUrl) {
    return NextResponse.json({ error: "URL is required." }, { status: 400 });
  }

  // Ensure the URL has a protocol
  let url = rawUrl;
  if (!/^https?:\/\//i.test(url)) {
    url = `https://${url}`;
  }

  // Validate the URL
  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: "Invalid URL provided." },
      { status: 400 },
    );
  }

  // SSRF safety check
  const safety = await isUrlSafe(url);
  if (!safety.safe) {
    return NextResponse.json(
      { error: safety.reason },
      { status: 403 },
    );
  }

  let browser = null;
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-accelerated-2d-canvas",
        "--no-first-run",
        "--no-zygote",
        "--disable-gpu",
      ],
    });

    const page = await browser.newPage();

    // Set a realistic viewport and user agent to avoid bot detection
    await page.setViewport({ width: 1440, height: 900 });
    await page.setUserAgent(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    );

    // Block known ad/tracker domains to speed up loading
    await page.setRequestInterception(true);
    page.on("request", (req) => {
      const resourceType = req.resourceType();
      if (["media"].includes(resourceType)) {
        req.abort();
      } else {
        req.continue();
      }
    });

    let finalUrl = url;
    let title = "";
    let statusCode = 200;

    try {
      const response = await page.goto(url, {
        waitUntil: "domcontentloaded",
        timeout: 20000,
      });
      statusCode = response?.status() ?? 200;
      finalUrl = page.url();
      title = await page.title();
    } catch (navError) {
      // Even if navigation was slow, try to capture what's there
      try {
        finalUrl = page.url();
        title = await page.title();
      } catch {
        // ignore
      }
    }

    // Wait a bit for rendering
    await new Promise((r) => setTimeout(r, 1500));

    const screenshotBuffer = await page.screenshot({
      type: "jpeg",
      quality: 85,
      fullPage: true,
    });

    const base64 = Buffer.from(screenshotBuffer).toString("base64");

    return NextResponse.json({
      screenshot: `data:image/jpeg;base64,${base64}`,
      title,
      finalUrl,
      statusCode,
      originalUrl: url,
    });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "An unknown error occurred.";
    return NextResponse.json(
      { error: `Preview failed: ${message}` },
      { status: 500 },
    );
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}
