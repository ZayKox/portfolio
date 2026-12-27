import path from "node:path";
import { chromium } from "@playwright/test";
import { preview } from "astro";
import { profile } from "../src/data/profile.ts";

export async function withResumePreview(generate) {
  const host = "127.0.0.1";
  const server = await preview({
    root: path.resolve(import.meta.dirname, ".."),
    server: { host, port: 0 },
    logLevel: "error",
  });
  let browser;
  try {
    browser = await chromium.launch();
    await generate(async (route) => {
      const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });
      const response = await page.goto(`http://${host}:${server.port}${route}`);
      if (!response?.ok()) throw new Error(`Could not load resume at ${route}`);
      return page;
    });
  } finally {
    await Promise.all([browser?.close(), server.stop()]);
  }
}

export async function printResume(page, outputPath) {
  await page.emulateMedia({ media: "print" });
  // Only the export needs permanent public links. The offline HTML uses this same article.
  await page.locator(".resume-document").evaluate(async (article, siteUrl) => {
    for (const link of article.querySelectorAll('a[href^="/"]')) {
      link.href = new URL(link.getAttribute("href"), siteUrl).href;
    }
    await document.fonts.ready;
  }, profile.siteUrl);
  await page.pdf({
    path: outputPath,
    format: "A4",
    printBackground: true,
    preferCSSPageSize: true,
    tagged: true,
    outline: true,
  });
}
