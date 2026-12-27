import { mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

import { chromium } from "@playwright/test";
import sharp from "sharp";
import { profile, projectSocialCard } from "../src/data/profile.ts";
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

const socialFrame = `
    <div class="grid"></div>
    <div class="traces"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="identity">${mark}${profile.name}</div>`;

function socialMarkup(locale) {
  const { title, eyebrow } = getCopy(locale).home;
  return `${socialFrame}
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

async function projectSocialCards() {
  const { loadProjects } = await import("./project-content.mjs");
  // Only the playing surface from the reviewed local demo. The surrounding UI is French.
  const board = await sharp("src/assets/projects/ludosaic/grid-duel.webp")
    .extract({ left: 432, top: 494, width: 576, height: 497 })
    .png()
    .toBuffer();

  const projects = {
    zaykohub: {
      subtitle: { fr: "Serveur personnel", en: "Home server" },
      stackIndexes: [0, 3, 4],
      artwork: `<div class="server">
          <div><i></i><i></i><i></i></div>
          <div><i></i><i></i><i></i></div>
          <div><i></i><i></i><i>${mark}</i></div>
        </div>`,
    },
    palimia: {
      subtitle: { fr: "Bibliothèque privée", en: "Private library" },
      stackIndexes: [0, 1, 2],
      // A CSS collection keeps third-party movie posters out of previews.
      artwork: '<div class="library"><i></i><i></i><i><b></b></i></div>',
    },
    ludosaic: {
      subtitle: { fr: "Jeux sur navigateur", en: "Browser games" },
      stackIndexes: [0, 2, 4],
      artwork: `<div class="board"><img src="data:image/png;base64,${board.toString("base64")}" width="576" height="497" alt=""></div>`,
    },
  };

  const escapeText = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
  return loadProjects().flatMap(
    ({ data: { locale, slug, title, stack, publication, socialImage } }) => {
      if (publication === "draft" || !socialImage || !Object.hasOwn(projects, slug)) return [];
      const card = projects[slug];
      const fields = card.stackIndexes.map((index) => escapeText(stack[index])).join(" · ");
      return [
        {
          locale,
          filename: new URL(projectSocialCard(locale, socialImage), profile.siteUrl).pathname.slice(
            1,
          ),
          content: `${socialFrame}
        <h1>${escapeText(title)}<em>${card.subtitle[locale]}</em></h1>
        <div class="fields">${fields}</div>
        ${card.artwork}`,
        },
      ];
    },
  );
}

const projectSocialStyles = `
  ${socialStyles}
  h1 {
    top: 33%;
    font-size: 10vw;
    line-height: 0.98;
  }
  h1 em {
    display: block;
    margin-top: 1.5vw;
    color: #e3dafb;
    font: italic 400 0.53em/1.1 Georgia, "Times New Roman", serif;
    letter-spacing: -0.045em;
  }
  .server, .library, .board {
    position: absolute;
    top: 16.5%;
    right: 6.6%;
    font-size: 32vw;
    width: 1em;
    height: 34vw;
    filter: drop-shadow(0 0.08em 0.12em #0007);
  }
  .server > div {
    position: absolute;
    bottom: 0;
    width: 100%;
    height: 0.145em;
  }
  .server > div:nth-child(2) { bottom: 0.211em; }
  .server > div:nth-child(3) { bottom: 0.422em; }
  .server i {
    position: absolute;
    width: 50%;
    height: 100%;
    border: 2px solid #ded5ff78;
    border-radius: 0.024em;
    box-shadow: 0 0.018em 0.05em #b596ffcc;
  }
  .server i:first-child {
    left: 0;
    transform-origin: bottom right;
    transform: skewY(26.565deg);
    background:
      radial-gradient(circle at 12% 50%, white 0.009em, #b9a2ff 0.018em, transparent 0.022em),
      radial-gradient(circle at 23% 50%, #c2b1ff 0.01em, transparent 0.015em),
      repeating-linear-gradient(90deg, #16132a 0 0.014em, transparent 0.014em 0.026em) 85% 50% / 53% 48% no-repeat,
      linear-gradient(#8d82a6, #4a4160);
  }
  .server i:nth-child(2) {
    right: 0;
    transform-origin: bottom left;
    transform: skewY(-26.565deg);
    background: linear-gradient(160deg, #2c2243, #544672);
  }
  .server i:last-child {
    left: 0;
    bottom: 95%;
    height: 0.5em;
    transform-origin: bottom right;
    transform: matrix(1, 0.5, -1, 0.5, 0, 0);
    background: linear-gradient(135deg, #a898c9, #584785);
    box-shadow: inset 0 0 0 0.015em #dfcbff69, inset 0 0 0.12em #aa8cff;
    display: grid;
    place-items: center;
  }
  .server .mark {
    font-size: 0.207em;
    border-radius: 15%;
    background: #554180;
    box-shadow: 0 0 0 0.04em #e7deff, 0 0 0 0.13em #b099f978, 0 0 1em #d2afff;
  }
  .library i {
    position: absolute;
    width: 0.6em;
    height: 0.84em;
    left: 0.2em;
    top: 0.1em;
    border-radius: 0.055em;
    border: 0.008em solid #d5c7fc;
    box-shadow:
      inset 0 0 0.038em #eee1ff88,
      0.01em 0.013em #7050b8, 0.014em 0.021em #442e78, 0.02em 0.025em #a185ea,
      0 0.035em 0.1em #100c21aa;
    background: linear-gradient(136deg, #d6c7ff, #7656c4 48%, #301759);
  }
  .library i:first-child { transform: translate(-0.15em, 0.015em) rotate(-21deg); }
  .library i:nth-child(2) {
    transform: translate(0.15em, 0.015em) rotate(21deg);
    background: linear-gradient(154deg, #c0aaff, #5c39c2 48%, #34216d);
  }
  .library i:last-child {
    display: grid;
    place-items: center;
    top: 0.035em;
    background:
      linear-gradient(152deg, #eddcff22 39%, transparent 39.4%),
      linear-gradient(135deg, #716199 0, #463764 33%, #28203f 72%, #49396e);
  }
  .library i:last-child::before, .library i:last-child::after {
    content: "";
    position: absolute;
    left: 7%;
    width: 86%;
    height: 0.046em;
    background: repeating-linear-gradient(90deg, #d9c9ff 0 6%, transparent 6% 13.43%);
  }
  .library i:last-child::before { top: 6%; }
  .library i:last-child::after { bottom: 6%; }
  .library b {
    display: grid;
    place-items: center;
    width: 0.32em;
    height: 0.32em;
    border: 0.007em solid #d7ceff;
    border-radius: 50%;
    background: linear-gradient(145deg, #cfbaff, #7850e5 70%, #a690ef);
    box-shadow: 0 0.014em 0.008em #3d2c68, inset 0 0 0.03em #fff7, 0 0 0.15em #9565ff9c;
  }
  .library b::before {
    content: "";
    width: 0.2em;
    height: 0.19em;
    margin-bottom: 0.012em;
    clip-path: polygon(50% 0, 65% 32%, 100% 37%, 75% 62%, 81% 100%, 50% 82%,
      19% 100%, 25% 62%, 0 37%, 35% 32%);
    background: linear-gradient(150deg, #fff 50%, #eadfff 50%);
  }
  .board {
    width: 1.08em;
    height: auto;
    top: 21%;
    right: 6.2%;
    transform: perspective(4em) rotateY(-14deg) rotateZ(9deg);
    border-radius: 0.045em;
    border: 0.008em solid #d3bfff;
    box-shadow:
      0 0.01em #9b7ae6, 0 0.02em #7553bc, 0 0.035em #4b357e, 0 0.04em #9070de,
      0 0.035em 0.16em #926aff99;
  }
  .board img {
    display: block;
    width: 100%;
    height: auto;
    border-radius: 0.037em;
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
  const projects = process.argv.includes("--portfolio-only") ? [] : await projectSocialCards();
  for (const card of projects) {
    await capture(page, {
      width: 1200,
      height: 630,
      ...card,
      styles: projectSocialStyles,
      palette: true,
    });
  }
} finally {
  await browser.close();
}

console.log("Generated the requested brand assets.");
