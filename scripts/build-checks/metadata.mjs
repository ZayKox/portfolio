import { attribute, tags } from "./html.mjs";
import { pathname } from "./links.mjs";
import { validateStructuredData } from "./structured-data.mjs";

function validateLanguageLinks({ html, relativePath, route }, pair, errors) {
  const alternateLinks = tags(html, "link").filter(
    (tag) => attribute(tag, "rel")?.toLowerCase() === "alternate",
  );
  const alternateByLocale = new Map(
    alternateLinks.map((tag) => [attribute(tag, "hreflang"), attribute(tag, "href")]),
  );

  for (const language of ["fr", "en", "x-default"]) {
    if (!alternateByLocale.has(language)) {
      errors.push(`${relativePath}: missing ${language} alternate link`);
    }
  }

  if (!pair) return;

  for (const [language, expectedPath] of [
    ["fr", pair.fr],
    ["en", pair.en],
    ["x-default", pair.fr],
  ]) {
    const actualPath = pathname(alternateByLocale.get(language));
    if (actualPath !== expectedPath) {
      errors.push(
        `${relativePath}: ${language} alternate points to ${actualPath ?? "nothing"}, expected ${expectedPath}`,
      );
    }
  }

  const otherLanguage = route === pair.fr ? "en" : "fr";
  const expectedSwitchPath = pair[otherLanguage];
  const languageSwitch = tags(html, "a").find(
    (tag) => attribute(tag, "hreflang") === otherLanguage,
  );
  const actualSwitchPath = pathname(languageSwitch && attribute(languageSwitch, "href"));
  if (actualSwitchPath !== expectedSwitchPath) {
    errors.push(
      `${relativePath}: language switch points to ${actualSwitchPath ?? "nothing"}, expected ${expectedSwitchPath}`,
    );
  }
  if (attribute(languageSwitch ?? "", "lang") !== otherLanguage) {
    errors.push(`${relativePath}: language switch is missing lang=${otherLanguage}`);
  }
  if (!attribute(languageSwitch ?? "", "aria-label")?.trim()) {
    errors.push(`${relativePath}: language switch has no accessible name`);
  }
}

function validateSocialMetadata(
  { html, relativePath, route },
  { title, description, locale },
  { socialImage, siteUrl },
  errors,
) {
  const metaTags = tags(html, "meta");
  const linkTags = tags(html, "link");
  const canonicalTag = linkTags.find((tag) => attribute(tag, "rel")?.toLowerCase() === "canonical");
  const sitemapTag = linkTags.find((tag) => attribute(tag, "rel")?.toLowerCase() === "sitemap");
  const openGraphUrlTag = metaTags.find(
    (tag) => attribute(tag, "property")?.toLowerCase() === "og:url",
  );
  const socialMeta = (attributeName, value) =>
    metaTags.find((tag) => attribute(tag, attributeName)?.toLowerCase() === value.toLowerCase());
  const openGraphImageTag = socialMeta("property", "og:image");
  const twitterImageTag = socialMeta("name", "twitter:image");
  const twitterCardTag = socialMeta("name", "twitter:card");
  for (const [attributeName, name, expectedContent] of [
    ["property", "og:type", "website"],
    ["property", "og:title", title],
    ["property", "og:description", description],
    ["property", "og:site_name", "Ethan Brosselard"],
    ["property", "og:locale", locale === "fr" ? "fr_FR" : "en_US"],
    ["property", "og:locale:alternate", locale === "fr" ? "en_US" : "fr_FR"],
    ["name", "twitter:title", title],
    ["name", "twitter:description", description],
  ]) {
    const tag = socialMeta(attributeName, name);
    if (attribute(tag ?? "", "content") !== expectedContent) {
      errors.push(`${relativePath}: ${name} does not match ${expectedContent}`);
    }
  }
  if (siteUrl) {
    const expectedUrl = new URL(route, siteUrl).href;
    if (attribute(canonicalTag ?? "", "href") !== expectedUrl) {
      errors.push(`${relativePath}: canonical does not match ${expectedUrl}`);
    }
    if (attribute(openGraphUrlTag ?? "", "content") !== expectedUrl) {
      errors.push(`${relativePath}: og:url does not match ${expectedUrl}`);
    }
    const expectedSitemapUrl = new URL("sitemap-index.xml", siteUrl).href;
    if (attribute(sitemapTag ?? "", "href") !== expectedSitemapUrl) {
      errors.push(`${relativePath}: sitemap link does not match ${expectedSitemapUrl}`);
    }
    const expectedSocialImageUrl = new URL(socialImage, siteUrl).href;
    for (const [attributeName, name, expectedContent] of [
      ["property", "og:image", expectedSocialImageUrl],
      ["property", "og:image:width", "1200"],
      ["property", "og:image:height", "630"],
      ["property", "og:image:type", "image/png"],
      ["name", "twitter:image", expectedSocialImageUrl],
      ["name", "twitter:card", "summary_large_image"],
    ]) {
      const tag = socialMeta(attributeName, name);
      if (attribute(tag ?? "", "content") !== expectedContent) {
        errors.push(`${relativePath}: ${name} does not match ${expectedContent}`);
      }
    }
    for (const [attributeName, name] of [
      ["property", "og:image:alt"],
      ["name", "twitter:image:alt"],
    ]) {
      const tag = socialMeta(attributeName, name);
      if (!attribute(tag ?? "", "content")?.trim()) {
        errors.push(`${relativePath}: ${name} is missing alt text`);
      }
    }
  } else if (canonicalTag || openGraphUrlTag || sitemapTag) {
    errors.push(`${relativePath}: absolute metadata exists without SITE_URL`);
  } else {
    if (openGraphImageTag || twitterImageTag) {
      errors.push(`${relativePath}: absolute social image metadata exists without SITE_URL`);
    }
    if (attribute(twitterCardTag ?? "", "content") !== "summary") {
      errors.push(`${relativePath}: no-site build must use the summary Twitter card`);
    }
  }
}

export function validateMetadata(page, options, errors) {
  const { html, relativePath, route } = page;
  const { previewMode, pair } = options;
  const htmlTag = tags(html, "html")[0];
  const locale = htmlTag && attribute(htmlTag, "lang");
  const expectedLocale = route.startsWith("/en/") ? "en" : "fr";
  if (!locale || !["fr", "en"].includes(locale)) {
    errors.push(`${relativePath}: missing or unsupported html lang`);
  } else if (locale !== expectedLocale) {
    errors.push(`${relativePath}: html lang=${locale}, expected ${expectedLocale}`);
  }

  const title = html.match(/<title>([^<]+)<\/title>/i)?.[1]?.trim();
  if (!title) errors.push(`${relativePath}: missing title`);

  const descriptionTag = tags(html, "meta").find(
    (tag) => attribute(tag, "name")?.toLowerCase() === "description",
  );
  const description = descriptionTag && attribute(descriptionTag, "content")?.trim();
  if (!description) errors.push(`${relativePath}: missing meta description`);

  const favicon = tags(html, "link").find((tag) => attribute(tag, "rel")?.toLowerCase() === "icon");
  if (
    attribute(favicon ?? "", "href") !== "/favicon.png" ||
    attribute(favicon ?? "", "type") !== "image/png" ||
    attribute(favicon ?? "", "sizes") !== "64x64"
  ) {
    errors.push(`${relativePath}: favicon metadata is incomplete`);
  }
  const appleTouchIcon = tags(html, "link").find(
    (tag) => attribute(tag, "rel")?.toLowerCase() === "apple-touch-icon",
  );
  if (
    attribute(appleTouchIcon ?? "", "href") !== "/apple-touch-icon.png" ||
    attribute(appleTouchIcon ?? "", "sizes") !== "180x180"
  ) {
    errors.push(`${relativePath}: Apple touch icon metadata is incomplete`);
  }

  const robotsTag = tags(html, "meta").find(
    (tag) => attribute(tag, "name")?.toLowerCase() === "robots",
  );
  const noindex = attribute(robotsTag ?? "", "content")?.includes("noindex") ?? false;
  if (previewMode && !noindex) {
    errors.push(`${relativePath}: preview page is missing noindex`);
  }
  if (!previewMode && relativePath !== "404.html" && noindex) {
    errors.push(`${relativePath}: public page unexpectedly has noindex`);
  }
  if (previewMode && attribute(robotsTag ?? "", "content") !== "noindex, nofollow") {
    errors.push(`${relativePath}: preview page must use noindex, nofollow`);
  }

  if (relativePath === "404.html" && !noindex) {
    errors.push(`${relativePath}: missing noindex directive`);
  }

  if (noindex) {
    const canonical = tags(html, "link").some(
      (tag) => attribute(tag, "rel")?.toLowerCase() === "canonical",
    );
    const alternates = tags(html, "link").some(
      (tag) => attribute(tag, "rel")?.toLowerCase() === "alternate",
    );
    const sitemap = tags(html, "link").some(
      (tag) => attribute(tag, "rel")?.toLowerCase() === "sitemap",
    );
    const socialMetadata = tags(html, "meta").some(
      (tag) =>
        attribute(tag, "property")?.toLowerCase().startsWith("og:") ||
        attribute(tag, "name")?.toLowerCase().startsWith("twitter:"),
    );
    if (canonical || alternates || sitemap || socialMetadata) {
      errors.push(`${relativePath}: noindex page exposes indexable or social metadata`);
    }
  } else {
    validateLanguageLinks(page, pair, errors);
  }

  const metadata = { description, locale, noindex, title };
  if (!noindex) validateSocialMetadata(page, metadata, options, errors);
  validateStructuredData(page, metadata, options, errors);
  return metadata;
}

export function validateUniqueMetadata(documents, errors) {
  const metadataOwners = new Map();
  for (const [route, document] of documents) {
    for (const [kind, value] of [
      ["title", document.metadata.title],
      ["description", document.metadata.description],
    ]) {
      if (!value) continue;
      const key = `${document.metadata.locale}:${kind}:${value}`;
      const previousRoute = metadataOwners.get(key);
      if (previousRoute) {
        errors.push(`${route}: duplicate ${kind} also used by ${previousRoute}`);
      } else {
        metadataOwners.set(key, route);
      }
    }
  }
}
