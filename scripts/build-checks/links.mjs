import { access } from "node:fs/promises";
import path from "node:path";
import { attribute, tags } from "./html.mjs";

export function pathname(reference) {
  if (typeof reference !== "string") return undefined;

  try {
    return decodeURIComponent(new URL(reference, "https://portfolio.local").pathname);
  } catch {
    return undefined;
  }
}

export function routeFromFile(file) {
  const relativePath = file.split(path.sep).join("/");
  if (relativePath === "index.html") return "/";
  if (relativePath.endsWith("/index.html")) {
    return `/${relativePath.slice(0, -"index.html".length)}`;
  }
  return `/${relativePath}`;
}

function routeCandidates(reference, outputDirectory) {
  const cleanPath = pathname(reference);
  if (!cleanPath) return [];

  const relativePath = cleanPath.replace(/^\/+/, "");
  if (cleanPath === "/") {
    return [path.join(outputDirectory, "index.html")];
  }
  if (cleanPath.endsWith("/")) {
    return [path.join(outputDirectory, relativePath, "index.html")];
  }
  return [
    path.join(outputDirectory, relativePath),
    path.join(outputDirectory, `${relativePath}.html`),
    path.join(outputDirectory, relativePath, "index.html"),
  ];
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function resolves(reference, outputDirectory) {
  const candidates = routeCandidates(reference, outputDirectory);
  return (await Promise.all(candidates.map(exists))).some(Boolean);
}

export async function validateExpectedRoutes(expectedRoutes, outputDirectory, errors) {
  for (const route of expectedRoutes) {
    if (!(await resolves(route, outputDirectory))) {
      errors.push(`missing expected route: ${route}`);
    }
  }
}

async function validateReference(reference, source, outputDirectory, internalReferences, errors) {
  if (reference.startsWith("javascript:")) {
    errors.push(`${source}: unsafe javascript link found`);
    return;
  }
  if (reference.startsWith("http://")) {
    errors.push(`${source}: insecure external reference: ${reference}`);
    return;
  }
  if (reference.startsWith("https://")) {
    try {
      new URL(reference);
    } catch {
      errors.push(`${source}: malformed external reference: ${reference}`);
    }
    return;
  }
  if (!reference.startsWith("/") || reference.startsWith("//")) return;

  internalReferences.add(reference);
  if (!(await resolves(reference, outputDirectory))) {
    errors.push(`${source}: internal reference does not resolve: ${reference}`);
  }
}

export async function validatePageLinks(
  { html, relativePath },
  outputDirectory,
  internalReferences,
  errors,
) {
  const references = [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)].map(
    (match) => match[1],
  );
  await Promise.all(
    references.map((reference) =>
      validateReference(reference, relativePath, outputDirectory, internalReferences, errors),
    ),
  );
  return tags(html, "a")
    .map((tag) => attribute(tag, "href"))
    .filter(Boolean);
}

export function validateReachability(documents, expectedRoutes, errors) {
  const expectedRouteSet = new Set(expectedRoutes);
  const visitedRoutes = new Set(["/"]);
  const routesToVisit = ["/"];
  while (routesToVisit.length > 0) {
    const route = routesToVisit.shift();
    const document = documents.get(route);
    if (!document) continue;

    for (const reference of document.anchors) {
      const linkedRoute =
        reference.startsWith("/") && !reference.startsWith("//") ? pathname(reference) : undefined;
      if (
        linkedRoute &&
        expectedRouteSet.has(linkedRoute) &&
        linkedRoute !== "/404.html" &&
        !visitedRoutes.has(linkedRoute)
      ) {
        visitedRoutes.add(linkedRoute);
        routesToVisit.push(linkedRoute);
      }
    }
  }

  for (const route of expectedRoutes) {
    if (route !== "/404.html" && !visitedRoutes.has(route)) {
      errors.push(`${route}: page is not reachable through HTML links from /`);
    }
  }
  return visitedRoutes.size;
}
