import { createHash } from "node:crypto";
import { attribute, tags } from "./html.mjs";

const secretPatterns = [
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /gh[pousr]_[A-Za-z0-9]{36,}/,
  /sk-(?:proj-)?[A-Za-z0-9_-]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /AIza[0-9A-Za-z_-]{35}/,
];

function resourceReferences(value) {
  if (!value) return [];
  return value
    .split(",")
    .map((candidate) => candidate.trim().split(/\s+/)[0])
    .filter(Boolean);
}

function isExternalResource(reference) {
  return /^(?:https?:)?\/\//i.test(reference);
}

function validateCsp(html, relativePath, errors) {
  const cspMeta = tags(html, "meta").find(
    (tag) => attribute(tag, "http-equiv")?.toLowerCase() === "content-security-policy",
  );
  const csp = cspMeta && attribute(cspMeta, "content");
  for (const directive of [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "form-action 'none'",
    "script-src",
    "style-src",
  ]) {
    if (!csp?.includes(directive)) errors.push(`${relativePath}: CSP is missing ${directive}`);
  }
  if (!csp?.includes("sha256-")) errors.push(`${relativePath}: CSP has no generated hashes`);
  if (csp?.includes("'unsafe-inline'")) errors.push(`${relativePath}: CSP allows unsafe-inline`);
  if (/(?:^|[;\s])(?:https?:|\/\/|\*)/i.test(csp ?? "")) {
    errors.push(`${relativePath}: CSP allows an external source`);
  }

  const cspPosition = cspMeta ? html.indexOf(cspMeta) : -1;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const openingTag = `<script${match[1]}>`;
    if ((match.index ?? -1) < cspPosition) {
      errors.push(`${relativePath}: script appears before the CSP meta element`);
    }
    if (attribute(openingTag, "src")) continue;

    const hash = `sha256-${createHash("sha256").update(match[2]).digest("base64")}`;
    if (!csp?.includes(`'${hash}'`)) {
      errors.push(`${relativePath}: CSP is missing inline script hash ${hash}`);
    }
  }

  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    if ((match.index ?? -1) < cspPosition) {
      errors.push(`${relativePath}: style appears before the CSP meta element`);
    }
    const hash = `sha256-${createHash("sha256").update(match[1]).digest("base64")}`;
    if (!csp?.includes(`'${hash}'`)) {
      errors.push(`${relativePath}: CSP is missing inline style hash ${hash}`);
    }
  }

  for (const stylesheet of tags(html, "link").filter(
    (tag) => attribute(tag, "rel")?.toLowerCase() === "stylesheet",
  )) {
    if (html.indexOf(stylesheet) < cspPosition) {
      errors.push(`${relativePath}: stylesheet appears before the CSP meta element`);
    }
  }
}

export function validatePagePrivacy({ html, relativePath }, errors) {
  validateCsp(html, relativePath, errors);

  for (const script of tags(html, "script")) {
    const source = attribute(script, "src");
    if (isExternalResource(source)) {
      errors.push(`${relativePath}: unexpected external script: ${source}`);
    }
  }

  for (const [tagName, attributeNames] of [
    ["img", ["src", "srcset"]],
    ["source", ["src", "srcset"]],
    ["video", ["src", "poster"]],
    ["audio", ["src"]],
    ["track", ["src"]],
  ]) {
    for (const tag of tags(html, tagName)) {
      for (const attributeName of attributeNames) {
        for (const reference of resourceReferences(attribute(tag, attributeName))) {
          if (isExternalResource(reference)) {
            errors.push(
              `${relativePath}: unexpected external ${tagName} ${attributeName}: ${reference}`,
            );
          }
        }
      }
    }
  }

  const resourceLinkRelations = new Set([
    "stylesheet",
    "preload",
    "modulepreload",
    "manifest",
    "icon",
    "apple-touch-icon",
    "preconnect",
    "dns-prefetch",
  ]);
  for (const link of tags(html, "link")) {
    const relation = attribute(link, "rel")?.toLowerCase();
    const reference = attribute(link, "href");
    if (relation && resourceLinkRelations.has(relation) && isExternalResource(reference)) {
      errors.push(`${relativePath}: unexpected external ${relation} resource: ${reference}`);
    }
  }

  for (const embeddedTag of ["iframe", "embed", "object"]) {
    if (tags(html, embeddedTag).length > 0) {
      errors.push(`${relativePath}: unexpected ${embeddedTag} embed`);
    }
  }

  if (/<form\b/i.test(html)) {
    errors.push(`${relativePath}: form found while CSP form-action is disabled`);
  }
}

export function validateOutputFile(contents, extension, relativePath, errors) {
  if ([".css", ".js"].includes(extension) && Buffer.byteLength(contents) > 100 * 1024) {
    errors.push(`${relativePath}: asset exceeds the 100 KiB budget`);
  }
  for (const pattern of secretPatterns) {
    if (pattern.test(contents)) {
      errors.push(`${relativePath}: output matches a secret pattern`);
    }
  }

  const contentsWithoutThemeStorage = contents.replace(
    /\blocalStorage\.(?:getItem|setItem|removeItem)\(\s*(["'`])portfolio-theme\1/g,
    "",
  );
  if (/\b(?:localStorage|sessionStorage)\b/.test(contentsWithoutThemeStorage)) {
    errors.push(`${relativePath}: uses browser storage outside the approved theme preference`);
  }
  for (const [pattern, mechanism] of [
    [/\bdocument\.cookie\b/, "document.cookie"],
    [/\bindexedDB\b/, "IndexedDB"],
    [/\bnavigator\.sendBeacon\b/, "sendBeacon"],
  ]) {
    if (pattern.test(contents)) {
      errors.push(`${relativePath}: unexpected client data mechanism ${mechanism}`);
    }
  }
  if (extension === ".css" && /(?:url\(\s*["']?|@import\s+["'])(?:https?:)?\/\//i.test(contents)) {
    errors.push(`${relativePath}: stylesheet loads an external resource`);
  }
}

export function validateHeaders(headers, errors) {
  for (const header of [
    "Content-Security-Policy: base-uri 'self'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests",
    "Permissions-Policy:",
    "Referrer-Policy:",
    "X-Content-Type-Options: nosniff",
    "X-Frame-Options: DENY",
  ]) {
    if (!headers.includes(header)) errors.push(`dist/_headers: missing ${header}`);
  }
}
