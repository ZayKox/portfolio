export function attribute(tag, name) {
  const match = tag.match(new RegExp(`\\b${name}=(["'])(.*?)\\1`, "i"));
  return match?.[2];
}

export function tags(html, name) {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map(([tag]) => tag);
}

export function decodeHtml(value) {
  return value
    ?.replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#(?:39|x27);/gi, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

const forbiddenPlaceholders = [
  "À REMPLIR",
  "À CONFIRMER",
  "TODO",
  "TBD",
  "coming soon",
  "Cette page évoluera",
  "This page will evolve",
  "Conçu comme un espace en évolution",
  "Designed as an evolving space",
  "Étude en construction",
  "Case study in progress",
  "L’étude de cas finale ajoutera",
  "The final case study will add",
];

export function validatePageStructure({ html, relativePath }, errors) {
  const h1Count = (html.match(/<h1\b/gi) ?? []).length;
  if (h1Count !== 1) errors.push(`${relativePath}: expected one h1, found ${h1Count}`);
  const headingLevels = [...html.matchAll(/<h([1-6])\b/gi)].map((match) => Number(match[1]));
  for (let index = 1; index < headingLevels.length; index += 1) {
    if (headingLevels[index] > headingLevels[index - 1] + 1) {
      errors.push(
        `${relativePath}: heading level jumps from h${headingLevels[index - 1]} to h${headingLevels[index]}`,
      );
    }
  }

  const mainTags = tags(html, "main");
  if (mainTags.length !== 1) {
    errors.push(`${relativePath}: expected one main, found ${mainTags.length}`);
  } else if (attribute(mainTags[0], "id") !== "main-content") {
    errors.push(`${relativePath}: main landmark is not the skip-link target`);
  }
  const siteHeaderCount = tags(html, "header").filter((tag) =>
    /\bdata-site-header(?:\s|>|=)/i.test(tag),
  ).length;
  if (siteHeaderCount !== 1) {
    errors.push(`${relativePath}: expected one site header, found ${siteHeaderCount}`);
  }
  const navigationTags = tags(html, "nav");
  if (
    navigationTags.filter((tag) => attribute(tag, "class")?.split(/\s+/).includes("main-nav"))
      .length !== 1
  ) {
    errors.push(`${relativePath}: expected one primary navigation landmark`);
  }
  const navigationNames = navigationTags.map((tag) => attribute(tag, "aria-label")?.trim());
  if (
    navigationNames.some((name) => !name) ||
    new Set(navigationNames).size !== navigationNames.length
  ) {
    errors.push(`${relativePath}: navigation landmarks need distinct accessible names`);
  }
  const footerCount = tags(html, "footer").length;
  if (footerCount !== 1) {
    errors.push(`${relativePath}: expected one footer landmark, found ${footerCount}`);
  }
  if (relativePath !== "404.html") {
    const currentPageCount = tags(html, "a").filter(
      (tag) => attribute(tag, "aria-current") === "page",
    ).length;
    if (currentPageCount !== 1) {
      errors.push(
        `${relativePath}: expected one current navigation link, found ${currentPageCount}`,
      );
    }
  }
  const viewportTag = tags(html, "meta").find(
    (tag) => attribute(tag, "name")?.toLowerCase() === "viewport",
  );
  const viewport = attribute(viewportTag ?? "", "content");
  if (!viewport) {
    errors.push(`${relativePath}: viewport meta is missing`);
  } else if (/user-scalable\s*=\s*no|maximum-scale\s*=/i.test(viewport)) {
    errors.push(`${relativePath}: viewport meta restricts browser zoom`);
  }
  if (!html.includes('name="color-scheme"')) {
    errors.push(`${relativePath}: color-scheme meta is missing`);
  }
  if (Buffer.byteLength(html) > 100 * 1024) {
    errors.push(`${relativePath}: HTML exceeds the 100 KiB budget`);
  }
  const ids = [...html.matchAll(/\bid=(["'])(.*?)\1/gi)].map((match) => match[2]);
  const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicateIds.length > 0) {
    errors.push(`${relativePath}: duplicate id(s): ${[...new Set(duplicateIds)].join(", ")}`);
  }
  if (!html.includes('href="#main-content"') || !html.includes('id="main-content"')) {
    errors.push(`${relativePath}: skip link or target is missing`);
  }

  for (const image of tags(html, "img")) {
    if (attribute(image, "alt") === undefined) {
      errors.push(`${relativePath}: image is missing alt text`);
    }
  }

  for (const match of html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi)) {
    const openingTag = `<button${match[1]}>`;
    const textContent = match[2].replace(/<[^>]+>/g, "").trim();
    if (!attribute(openingTag, "aria-label") && !textContent) {
      errors.push(`${relativePath}: button has no accessible name`);
    }
  }
  const themeSelect = tags(html, "select").find((tag) => /\bdata-theme-select\b/i.test(tag));
  if (!attribute(themeSelect ?? "", "aria-label")?.trim()) {
    errors.push(`${relativePath}: theme select has no accessible name`);
  }
  const themeOptions =
    html.match(/<select\b[^>]*data-theme-select[^>]*>([\s\S]*?)<\/select>/i)?.[1] ?? "";
  for (const value of ["system", "light", "dark"]) {
    if (!tags(themeOptions, "option").some((tag) => attribute(tag, "value") === value)) {
      errors.push(`${relativePath}: theme select is missing ${value}`);
    }
  }

  for (const placeholder of forbiddenPlaceholders) {
    if (html.includes(placeholder)) {
      errors.push(`${relativePath}: visible placeholder: ${placeholder}`);
    }
  }
}
