import { NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";

export const maxDuration = 60; // seconds

export async function GET(req: NextRequest) {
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

  // Validate the URL before attempting navigation
  try {
    new URL(url);
  } catch {
    return NextResponse.json(
      { error: "Invalid URL provided." },
      { status: 400 },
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
      fullPage: false,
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
