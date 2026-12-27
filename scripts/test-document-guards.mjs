import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { validateDocument } from "./deployment-checks.mjs";
import { profile } from "../src/data/profile.ts";
import { getCopy, routes } from "../src/i18n/copy.ts";

const html = readFileSync("dist/index.html", "utf8");
const check = (document) =>
  validateDocument(document, "/", "fr", "production", new URL("https://portfolio.example"));
test("the generated indexable document passes the deployment guard", () => {
  check(html);
});
test("each locale shares its portfolio card on the homepage and Homelab, with project overrides", () => {
  const origin = new URL("https://portfolio.example");
  assert.notEqual(profile.socialCards.fr, profile.socialCards.en);
  for (const locale of profile.languages) {
    const { home, projects } = routes[locale];
    const t = getCopy(locale);
    for (const path of [home, `${projects}zaykohub/`]) {
      const source = readFileSync(`dist${path}index.html`, "utf8");
      validateDocument(source, path, locale, "production", origin);
      const url = new URL(profile.socialCards[locale], origin).href;
      const alt = `${t.meta.title}. ${t.home.eyebrow}.`;
      for (const key of ["og:image", "twitter:image"]) {
        assert(source.includes(`"${key}" content="${url}"`));
        assert(source.includes(`"${key}:alt" content="${alt}"`));
      }
    }
    for (const slug of ["palimia", "ludosaic"]) {
      const source = readFileSync(`dist${projects}${slug}/index.html`, "utf8");
      assert(source.includes(`"${new URL(`/${slug}-social-card.png`, origin).href}"`));
    }
  }
});
for (const [name, mutate, message] of [
  ["canonical", (source) => source.replace(/<link\b[^>]*rel="canonical"[^>]*>/, ""), /canonical/],
  [
    "French alternate",
    (source) => source.replace(/<link\b[^>]*hreflang="fr"[^>]*>/, ""),
    /alternate/,
  ],
  [
    "CSP",
    (source) => source.replace(/<meta\b[^>]*http-equiv="content-security-policy"[^>]*>/i, ""),
    /CSP/,
  ],
  [
    "unsafe inline scripts",
    (source) => source.replace("default-src 'self'", "default-src 'unsafe-inline'"),
    /CSP/,
  ],
  [
    "external CSP source",
    (source) => source.replace("default-src 'self'", "default-src 'self' https://tracker.example"),
    /external source/,
  ],
  [
    "external script",
    (source) =>
      source.replace("</body>", '<script src="https://tracker.example/x.js"></script></body>'),
    /external script/,
  ],
  [
    "document language",
    (source) => source.replace('<html lang="fr"', '<html lang="en"'),
    /language/,
  ],
  ["main heading", (source) => source.replace(/<h1\b[^>]*>/i, "<h2>"), /h1/],
  ["title", (source) => source.replace(/<title>[\s\S]*?<\/title>/i, ""), /title/],
  [
    "description",
    (source) => source.replace(/<meta\b[^>]*name="description"[^>]*>/i, ""),
    /description/,
  ],
  ["visible placeholder", (source) => source.replace("</body>", "TODO</body>"), /placeholder/],
  ["favicon", (source) => source.replace(/<link\b[^>]*rel="icon"[^>]*>/i, ""), /favicon/],
  [
    "Apple touch icon",
    (source) => source.replace(/<link\b[^>]*rel="apple-touch-icon"[^>]*>/i, ""),
    /Apple touch icon/,
  ],
  [
    "JSON-LD language",
    (source) => source.replace('"inLanguage":"fr"', '"inLanguage":"en"'),
    /language/,
  ],
]) {
  test(`the guard rejects a broken ${name}`, () => {
    const changed = mutate(html);
    assert.notEqual(changed, html, "The fixture mutation must affect the actual build");
    assert.throws(() => check(changed), message);
  });
}
test("a production document is rejected in preview mode", () => {
  assert.throws(
    () => validateDocument(html, "/", "fr", "preview", new URL("https://portfolio.example")),
    /preview/,
  );
});
