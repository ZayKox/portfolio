import { profile } from "../../src/data/profile.ts";
import { decodeHtml } from "./html.mjs";

const expectedPerson = {
  "@type": "Person",
  name: profile.name,
  homeLocation: { "@type": "Place", name: profile.location },
  sameAs: Object.values(profile.socials),
};

function sameJsonValue(actual, expected) {
  return JSON.stringify(actual) === JSON.stringify(expected);
}

function unexpectedKeys(value, allowedKeys) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.keys(value).filter((key) => !allowedKeys.includes(key));
}

export function validateStructuredData(
  { html, relativePath, route },
  { title, description, locale, noindex },
  { expectedType, siteUrl },
  errors,
) {
  const jsonLdBlocks = [
    ...html.matchAll(
      /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi,
    ),
  ].map((match) => match[1]);
  if (noindex && jsonLdBlocks.length > 0) {
    errors.push(`${relativePath}: noindex page exposes JSON-LD`);
  }
  if (!noindex && jsonLdBlocks.length !== 1) {
    errors.push(`${relativePath}: expected one JSON-LD block, found ${jsonLdBlocks.length}`);
  }
  for (const jsonLd of jsonLdBlocks) {
    try {
      const data = JSON.parse(jsonLd);
      const personProperty = expectedType === "ProfilePage" ? "mainEntity" : "author";
      const otherPersonProperty = personProperty === "mainEntity" ? "author" : "mainEntity";
      const person = data[personProperty];
      const expectedPageKeys = [
        "@context",
        "@type",
        "name",
        "description",
        "inLanguage",
        personProperty,
        ...(siteUrl ? ["url"] : []),
      ];
      const unexpectedPageKeys = unexpectedKeys(data, expectedPageKeys);
      if (unexpectedPageKeys.length > 0) {
        errors.push(
          `${relativePath}: JSON-LD has unapproved page properties: ${unexpectedPageKeys.join(", ")}`,
        );
      }
      for (const [actual, expected, label] of [
        [data["@context"], "https://schema.org", "context"],
        [data["@type"], expectedType, "type"],
        [data.name, decodeHtml(title), "name"],
        [data.description, decodeHtml(description), "description"],
        [data.inLanguage, locale, "language"],
      ]) {
        if (actual !== expected) {
          errors.push(`${relativePath}: JSON-LD ${label} does not match the rendered page`);
        }
      }
      if (data[otherPersonProperty] !== undefined) {
        errors.push(
          `${relativePath}: JSON-LD uses ${otherPersonProperty} instead of ${personProperty}`,
        );
      }
      const expectedPersonKeys = [
        "@type",
        "name",
        "homeLocation",
        "sameAs",
        ...(siteUrl ? ["url"] : []),
      ];
      const unexpectedPersonKeys = unexpectedKeys(person, expectedPersonKeys);
      if (unexpectedPersonKeys.length > 0) {
        errors.push(
          `${relativePath}: JSON-LD has unapproved Person properties: ${unexpectedPersonKeys.join(", ")}`,
        );
      }
      for (const key of Object.keys(expectedPerson)) {
        if (!sameJsonValue(person?.[key], expectedPerson[key])) {
          errors.push(`${relativePath}: JSON-LD Person ${key} is invalid`);
        }
      }
      if (siteUrl) {
        const expectedPageUrl = new URL(route, siteUrl).href;
        const expectedPersonUrl = new URL(locale === "fr" ? "/" : "/en/", siteUrl).href;
        if (data.url !== expectedPageUrl) {
          errors.push(`${relativePath}: JSON-LD page URL does not match ${expectedPageUrl}`);
        }
        if (person?.url !== expectedPersonUrl) {
          errors.push(`${relativePath}: JSON-LD person URL does not match ${expectedPersonUrl}`);
        }
      } else if (data.url !== undefined || person?.url !== undefined) {
        errors.push(`${relativePath}: JSON-LD exposes an absolute URL without SITE_URL`);
      }
    } catch {
      errors.push(`${relativePath}: invalid JSON-LD`);
    }
    if (/mailto:|[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(jsonLd)) {
      errors.push(`${relativePath}: public email leaked in JSON-LD`);
    }
  }
}
