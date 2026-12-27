import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { chromium } from "@playwright/test";
import sharp from "sharp";
import { profile } from "../src/data/profile.ts";
import { getCopy } from "../src/i18n/copy.ts";

const outputDirectory = path.join(process.cwd(), "public");
const globalStyles = await readFile(
  path.join(process.cwd(), "src", "styles", "global.css"),
  "utf8",
);
const lightTokenBlock = globalStyles.match(/:root\s*\{([\s\S]*?)\}/)?.[1];
const darkTokenBlock = globalStyles.match(/:root\[data-theme="dark"\]\s*\{([\s\S]*?)\}/)?.[1];

function token(block, name) {
  const value = block?.match(new RegExp(`--${name}:\\s*([^;]+);`))?.[1]?.trim();
  if (!value) throw new Error(`Could not resolve --${name} from the Violet Field tokens.`);
  return value;
}

const brandVariables = `
  --brand-bg: ${token(darkTokenBlock, "bg")};
  --brand-surface: ${token(darkTokenBlock, "surface")};
  --brand-soft: ${token(darkTokenBlock, "accent-soft")};
  --brand-text: ${token(darkTokenBlock, "text")};
  --brand-muted: ${token(darkTokenBlock, "text-muted")};
  --brand-border: ${token(darkTokenBlock, "border")};
  --brand-accent: ${token(darkTokenBlock, "accent")};
  --brand-grid: ${token(darkTokenBlock, "grid-line")};
  --brand-accent-strong: ${token(lightTokenBlock, "accent")};
`;

function document(content, styles, locale) {
  return `<!doctype html>
<html lang="${locale}">
  <head>
    <meta charset="utf-8">
    <style>
      * { box-sizing: border-box; }
      html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }
      body { ${styles} }
    </style>
  </head>
  <body>${content}</body>
</html>`;
}

// The mark uses the same proportions in the browser tab and the card byline.
const mark = '<span class="mark"></span>';
const markStyles = `
  --violet: #a98dff;
  .mark {
    display: block;
    position: relative;
    width: 1em;
    height: 1em;
  }
  .mark::before, .mark::after {
    content: "";
    position: absolute;
    transform: skewX(-21deg);
    width: 24%;
    height: 65%;
    border-radius: 0.044em;
    background: #faf9ff;
    left: 23%;
    top: 12%;
  }
  .mark::after {
    top: 23%;
    left: 54%;
    background: var(--violet);
  }
`;

const iconStyles = `
  ${markStyles}
  font-size: 100vw;
  .mark { background: #19162a; }
`;

function socialMarkup(locale) {
  const { title, eyebrow } = getCopy(locale).home;
  return `
    <div class="grid"></div>
    <div class="traces"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="identity">${mark}${profile.name}</div>
    <h1>${title[0]}<br><em>${title[1]}</em><span>.</span></h1>
    <div class="fields">${eyebrow}</div>
    <div class="emblem"><i></i><i></i></div>`;
}

const socialStyles = `
  ${brandVariables}
  position: relative;
  color: #faf9fe;
  font-family: Arial, sans-serif;
  background:
    radial-gradient(ellipse 52% 85% at 87% 45%, #3b285f, #201937 48%, transparent 100%),
    linear-gradient(112deg, #15151d, #101016 68%);
  ${markStyles}
  .grid, .traces {
    position: absolute;
    inset: 0;
  }
  .grid {
    background-image:
      linear-gradient(to right, var(--brand-grid) 2px, transparent 2px),
      linear-gradient(to bottom, var(--brand-grid) 2px, transparent 2px);
    background-size: 5.2vw 5.2vw;
    background-position: center;
    mask-image: linear-gradient(90deg, transparent 29%, black 78%);
  }
  .identity {
    position: absolute;
    top: 11.5%;
    left: 6.5%;
    display: flex;
    align-items: center;
    gap: 1.6vw;
    font-size: 3.47vw;
    font-weight: 600;
    letter-spacing: -0.04em;
    line-height: 1;
  }
  .identity .mark { font-size: 5.4vw; margin-left: -0.07em; }
  h1 {
    position: absolute;
    left: 6.4%;
    top: 31%;
    margin: 0;
    font-size: 8.6vw;
    line-height: 1.09;
    letter-spacing: -0.055em;
  }
  h1 em {
    font: italic 400 1.14em/0.9 Georgia, "Times New Roman", serif;
    letter-spacing: -0.043em;
  }
  h1 span { color: var(--violet); }
  .fields {
    position: absolute;
    bottom: 11.8%;
    left: 6.8%;
    font-size: 3.28vw;
    line-height: 1.25;
    letter-spacing: 0.01em;
    color: #d4cbef;
  }
  .traces {
    mask-image: linear-gradient(to right, transparent 50%, black 70%);
    opacity: 0.88;
  }
  .traces i {
    position: absolute;
    background: linear-gradient(90deg, #9370ec, #cabaff);
    height: 2px;
    width: 29%;
    left: 59%;
    top: 22%;
    opacity: 0.48;
  }
  .traces i::before {
    content: "";
    position: absolute;
    left: -0.54vw;
    top: calc(50% - 0.59vw);
    width: 1.18vw;
    aspect-ratio: 1;
    border-radius: 50%;
    border: 2px solid #d5c9ff;
    background: #4b3489;
  }
  .traces i:nth-child(2) { left: 63%; top: 37%; opacity: 0.83; }
  .traces i:nth-child(3) { left: 85%; top: 51%; width: 34%; }
  .traces i:nth-child(4) { left: 51%; top: 64%; width: 35%; }
  .traces i:nth-child(5) { left: 58%; top: 79%; width: 44%; opacity: 0.73; }
  .traces i:nth-child(2)::before, .traces i:nth-child(5)::before {
    box-shadow: 0 0 0 0.8vw #a58aff27, 0 0 2vw 0.15vw #9a65ff;
    background: #e8e2ff;
  }
  .emblem {
    position: absolute;
    right: 4%;
    top: 18%;
    width: 1em;
    height: 1em;
    font-size: 33vw;
    filter: drop-shadow(0.02em 0.08em 0.06em #0c081c90);
  }
  .emblem i {
    position: absolute;
    top: 8%;
    left: 19%;
    width: 23%;
    height: 72%;
    transform: skewX(-21deg);
    border-radius: 0.04em;
    background: linear-gradient(140deg, #fff 3%, #d1c1ff 37%, #aa87ef 69%, #e0dbff);
    box-shadow:
      inset 0 0 0 0.007em #f0eeff, inset 0.013em 0.012em 0.026em #fff,
      0.005em 0.006em #9574ea, 0.013em 0.012em #8666de, 0.022em 0.020em #785ac2,
      0.031em 0.026em #6645aa, 0.040em 0.033em #7656c4, 0.049em 0.04em #4b357e,
      0.053em 0.042em 0.003em #ab8eff, 0.02em 0.03em 0.15em #9367ff80;
  }
  .emblem i + i {
    top: 19%;
    left: 50%;
    background: linear-gradient(145deg, #deceff -3%, var(--violet) 36%, #6741d6 78%, #a895ff);
    box-shadow:
      inset 0 0 0 0.007em #e2d4ff, inset 0.013em 0.012em 0.03em #e3cfff99,
      0.006em 0.006em #714de2, 0.013em 0.012em #5535c1, 0.022em 0.020em #4d2daa,
      0.031em 0.026em #3d2488, 0.040em 0.033em #4e30a4, 0.049em 0.04em #341e75,
      0.053em 0.042em 0.003em #9267f3, 0.02em 0.03em 0.2em #9c75ff50;
  }
  .emblem i::before {
    content: "";
    position: absolute;
    inset: 10% 0 auto;
    height: 50%;
    background: linear-gradient(152deg, transparent 28%, #fff5 29%, #ffffff05 51%, transparent 52%);
  }
`;

const projectSocialCards = [
  {
    filename: "palimia-social-card.png",
    index: "01",
    title: "PALIMIA",
    stack: "NEXT.JS · TYPESCRIPT · POSTGRESQL",
    visual: "palimia",
  },
  {
    filename: "ludosaic-social-card.png",
    index: "02",
    title: "LUDOSAIC",
    stack: "NEXT.JS · REACT · COLYSEUS",
    visual: "ludosaic",
  },
];

function projectSocialMarkup({ index, title, stack, visual }) {
  const visualMarkup =
    visual === "palimia"
      ? `<div class="orbit orbit-outer"></div>
         <div class="orbit orbit-inner"></div>
         <div class="project-core">PA</div>
         <span class="media-node node-one">FILM</span>
         <span class="media-node node-two">GAME</span>
         <span class="media-node node-three">SERIES</span>`
      : `<div class="game-tile"><span>01</span><strong>REFLEX RUSH</strong></div>
         <div class="game-tile game-tile--middle"><span>02</span><strong>MERGE FORGE</strong></div>
         <div class="game-tile"><span>03</span><strong>GRID DUEL</strong></div>
         <div class="game-status">SOLO · DAILY · LOCAL · ONLINE</div>`;

  return `<div class="grid"></div>
    <div class="glow"></div>
    <main>
      <div class="project-copy">
        <p class="kicker">PROJECT / ${index}</p>
        <h1>${title}</h1>
        <p class="stack">${stack}</p>
        <p class="signature">ETHAN BROSSELARD / PORTFOLIO</p>
      </div>
      <div class="project-field project-field--${visual}" aria-hidden="true">${visualMarkup}</div>
    </main>`;
}

const projectSocialStyles = `
  ${brandVariables}
  position: relative;
  color: var(--brand-text);
  background: var(--brand-bg);
  font-family: Inter, "Segoe UI", Arial, sans-serif;
  .grid {
    position: absolute;
    inset: 0;
    opacity: 0.52;
    background-image:
      linear-gradient(var(--brand-grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--brand-grid) 1px, transparent 1px);
    background-size: 48px 48px;
  }
  .glow {
    position: absolute;
    top: -300px;
    right: -170px;
    width: 820px;
    height: 820px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      color-mix(in srgb, var(--brand-accent-strong) 14%, transparent),
      transparent 69%
    );
  }
  main {
    position: relative;
    display: grid;
    grid-template-columns: 1.05fr 0.95fr;
    align-items: center;
    width: 100%;
    height: 100%;
    padding: 68px 78px;
  }
  .project-copy { align-self: stretch; display: flex; flex-direction: column; }
  .kicker, .stack, .signature, .media-node, .game-tile, .game-status {
    font-family: "SFMono-Regular", Consolas, monospace;
    letter-spacing: 0.12em;
  }
  .kicker {
    margin: 4px 0 42px;
    color: var(--brand-accent);
    font-size: 18px;
    font-weight: 750;
  }
  h1 {
    max-width: 620px;
    margin: 0;
    font-size: 68px;
    font-weight: 760;
    letter-spacing: -0.065em;
    line-height: 0.94;
  }
  .stack {
    max-width: 560px;
    margin: 35px 0 0;
    color: var(--brand-muted);
    font-size: 14px;
    font-weight: 650;
    line-height: 1.7;
  }
  .signature {
    margin: auto 0 2px;
    color: var(--brand-muted);
    font-size: 11px;
    font-weight: 700;
  }
  .project-field {
    position: relative;
    display: grid;
    place-items: center;
    justify-self: end;
    width: 460px;
    aspect-ratio: 1;
    border: 1px solid var(--brand-border);
    border-radius: 28px;
    background:
      radial-gradient(
        circle,
        color-mix(in srgb, var(--brand-accent) 8%, transparent),
        transparent 55%
      ),
      linear-gradient(145deg, var(--brand-surface), var(--brand-bg));
    box-shadow: 0 30px 80px rgba(0, 0, 0, 0.34);
  }
  .orbit {
    position: absolute;
    border: 2px solid color-mix(in srgb, var(--brand-accent) 38%, transparent);
    border-radius: 50%;
  }
  .orbit-outer { width: 74%; aspect-ratio: 1; }
  .orbit-inner { width: 44%; aspect-ratio: 1; }
  .project-core {
    position: relative;
    display: grid;
    place-items: center;
    width: 112px;
    aspect-ratio: 1;
    border: 2px solid color-mix(in srgb, var(--brand-accent) 68%, var(--brand-border));
    border-radius: 50%;
    color: var(--brand-accent);
    background: var(--brand-surface);
    font-size: 38px;
    font-weight: 760;
  }
  .media-node {
    position: absolute;
    padding: 8px 11px;
    border: 1px solid var(--brand-border);
    border-radius: 7px;
    color: var(--brand-muted);
    background: var(--brand-surface);
    font-size: 9px;
    font-weight: 700;
  }
  .node-one { top: 13%; left: 43%; }
  .node-two { top: 28%; right: 7%; }
  .node-three { right: 12%; bottom: 17%; }
  .node-four { bottom: 10%; left: 39%; }
  .node-five { bottom: 23%; left: 7%; }
  .node-six { top: 23%; left: 9%; }
  .project-field--ludosaic {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-content: center;
    gap: 14px;
    padding: 58px 42px;
  }
  .game-tile {
    display: grid;
    align-content: space-between;
    height: 150px;
    padding: 18px 14px;
    border: 1px solid var(--brand-border);
    border-radius: 12px;
    color: var(--brand-text);
    background: var(--brand-surface);
    font-size: 10px;
  }
  .game-tile--middle {
    transform: translateY(16px);
  }
  .game-tile span {
    color: var(--brand-muted);
    font-size: 9px;
  }
  .game-tile strong {
    font-size: 10px;
    line-height: 1.25;
  }
  .game-status {
    grid-column: 1 / -1;
    justify-self: center;
    margin-top: 20px;
    padding: 10px 14px;
    border-radius: 8px;
    color: var(--brand-accent);
    background: var(--brand-soft);
    font-size: 10px;
    font-weight: 750;
  }
`;

async function capture(
  page,
  { width, height, content, styles, filename, locale = "en", palette = false },
) {
  await page.setViewportSize({ width, height });
  await page.setContent(document(content, styles, locale), { waitUntil: "load" });
  const output = path.join(outputDirectory, filename);
  if (palette) {
    // Keep the violet gradients within the sharing card's 200 KiB budget.
    const png = await page.screenshot();
    await sharp(png)
      .png({ palette: true, compressionLevel: 9, dither: 0.3, effort: 10 })
      .toFile(output);
  } else {
    await page.screenshot({ path: output, type: "png", omitBackground: true });
  }
}

await mkdir(outputDirectory, { recursive: true });
const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await capture(page, {
    width: 64,
    height: 64,
    content: mark,
    styles: `${iconStyles} .mark { border-radius: 24%; }`,
    filename: "favicon.png",
  });
  await capture(page, {
    width: 180,
    height: 180,
    content: mark,
    styles: iconStyles,
    filename: "apple-touch-icon.png",
  });
  for (const [locale, url] of Object.entries(profile.socialCards)) {
    await capture(page, {
      width: 1200,
      height: 630,
      content: socialMarkup(locale),
      styles: socialStyles,
      filename: new URL(url, profile.siteUrl).pathname.slice(1),
      locale,
      palette: true,
    });
  }
  const projects = process.argv.includes("--portfolio-only") ? [] : projectSocialCards;
  for (const card of projects) {
    await capture(page, {
      width: 1200,
      height: 630,
      content: projectSocialMarkup(card),
      styles: projectSocialStyles,
      filename: card.filename,
    });
  }
} finally {
  await browser.close();
}

console.log("Generated the requested brand assets.");
