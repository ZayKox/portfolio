import { readFile, writeFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import { printResume, withResumePreview } from "../scripts/print-resume.mjs";
import { profile } from "../src/data/profile.ts";
import routes from "../src/data/routes.json" with { type: "json" };

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.dirname(fileURLToPath(import.meta.url));
const resume = JSON.parse(await readFile(path.join(root, "src/data/resume.json"), "utf8"));
const variants = JSON.parse(await readFile(path.join(output, "variantes.json"), "utf8"));
await withResumePreview(async (openResume) => {
  const report = [];
  for (const variant of variants)
    for (const locale of profile.languages) {
      const page = await openResume(routes[locale].resume);
      assert.equal(
        await page.locator(".resume-summary").innerText(),
        resume[locale].summary,
        "Rebuild the portfolio before generating variants",
      );
      await page.evaluate(
        ({ variant, locale, source }) => {
          document.querySelector(".resume-role").textContent = variant[locale].role;
          document.querySelector(".resume-summary").textContent = variant[locale].summary;
          const list = document.querySelector(".resume-entry ul");
          list.replaceChildren(
            ...variant.highlights.map((index) => {
              const li = document.createElement("li");
              const text = source.experience[0].highlights[index];
              const split = text.indexOf(" — ");
              if (split < 0) li.textContent = text;
              else {
                const strong = document.createElement("strong");
                strong.textContent = text.slice(0, split);
                li.append(strong, text.slice(split));
              }
              return li;
            }),
          );
          const skills = document.querySelector(".resume-skill-list");
          const elements = [...skills.children];
          skills.replaceChildren(
            ...variant.skills.map(
              (id) => elements[source.skillGroups.findIndex((group) => group.id === id)],
            ),
          );
        },
        { variant, locale, source: resume[locale] },
      );
      const stem = `ethan-brosselard-${variant.id}-${locale}`;
      await printResume(page, path.join(output, `${stem}.pdf`));
      const styles = await page.evaluate(() =>
        [...document.styleSheets]
          .map((sheet) => [...sheet.cssRules].map((rule) => rule.cssText).join("\n"))
          .join("\n"),
      );
      const article = await page.locator(".resume-document").evaluate((el) => el.outerHTML);
      const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${locale === "fr" ? "CV" : "Resume"} — Ethan Brosselard</title><style>${styles}</style></head><body>${article}</body></html>`;
      const htmlPath = path.join(output, `${stem}.html`);
      await writeFile(
        htmlPath,
        html
          .split("\n")
          .map((line) => line.trimEnd())
          .join("\n") + "\n",
      );
      // Verify the standalone HTML, including its offline styles and language.
      await page.goto(pathToFileURL(htmlPath).href, { waitUntil: "load" });
      await page.emulateMedia({ media: "print" });
      assert.equal(await page.locator("html").getAttribute("lang"), locale);
      assert.equal(await page.locator(".resume-role").innerText(), variant[locale].role);
      const loading = getDocument({ url: pathToFileURL(path.join(output, `${stem}.pdf`)).href });
      const pdf = await loading.promise;
      assert.equal(pdf.numPages, 1, `${stem} must fit on one page`);
      const info = await pdf.getMetadata();
      assert.equal(info.info.Language, locale);
      assert.equal(info.hasStructTree, true);
      const pdfPage = await pdf.getPage(1);
      const projectLinks = resume[locale].projectGroups.flatMap(({ items }) =>
        items.filter(({ slug }) => slug).map(({ slug }) => `${routes[locale].projects}${slug}/`),
      );
      const expectedLinks = new Set([
        `mailto:${profile.email}`,
        ...Object.values(profile.socials),
        ...[routes[locale].home, ...projectLinks].map(
          (href) => new URL(href, profile.siteUrl).href,
        ),
      ]);
      const htmlLinks = await page
        .locator(".resume-document a[href]")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
      const pdfLinks = (await pdfPage.getAnnotations()).map(({ url }) => url).filter(Boolean);
      assert.deepEqual(new Set(htmlLinks), expectedLinks, `${stem}: invalid offline HTML links`);
      assert.deepEqual(new Set(pdfLinks), expectedLinks, `${stem}: invalid PDF links`);
      const content = (await pdfPage.getTextContent()).items
        .map((item) => item.str)
        .join(" ")
        .replace(/\s+/g, " ");
      for (const text of [
        variant[locale].role,
        resume[locale].objective,
        "Thésorimed",
        "Primotheus",
        "ID-Xplore",
      ])
        assert(content.includes(text), `${stem}: missing ${text}`);
      assert(!/\bjunior\b|Professional working proficiency/.test(content));
      await loading.destroy();
      await page.close();
      report.push({ file: `${stem}.pdf`, language: locale, pages: 1, tagged: true });
      console.log("Validated", `${stem}.pdf`);
    }
  await writeFile(
    path.join(output, "validation.json"),
    JSON.stringify({ generatedAt: new Date().toISOString(), variants: report }, null, 2) + "\n",
  );
});
