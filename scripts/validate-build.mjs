import {
  publicRoutes,
  languagePairs,
  expectedSchemaTypes,
  routeSocialImages,
} from "./route-catalog.mjs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { validatePageStructure } from "./build-checks/html.mjs";
import {
  routeFromFile,
  validateExpectedRoutes,
  validatePageLinks,
  validateReachability,
} from "./build-checks/links.mjs";
import { validateMetadata, validateUniqueMetadata } from "./build-checks/metadata.mjs";
import {
  validateHeaders,
  validateOutputFile,
  validatePagePrivacy,
} from "./build-checks/privacy.mjs";
import { validateBrandAssets, validateIndexing } from "./build-checks/publishing.mjs";
import { validateBundledStyles, validateDocumentedTokens } from "./build-checks/styles.mjs";

const root = process.cwd();
const contentRoot = process.env.PORTFOLIO_CONTENT_ROOT || root;
const outputDirectory = path.join(root, "dist");
const siteUrl = process.env.SITE_URL;
const previewMode = process.env.SITE_NOINDEX === "true";
const expectedRoutes = [...publicRoutes.map((entry) => entry.path), "/404.html"];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(entryPath) : [entryPath];
    }),
  );

  return files.flat();
}

const errors = [];
const internalReferences = new Set();
const documents = new Map();
const stylesheets = [];
const allFiles = await walk(outputDirectory);

await validateBrandAssets(outputDirectory, routeSocialImages, errors);
await validateExpectedRoutes(expectedRoutes, outputDirectory, errors);

// Reuse scanned HTML and CSS for document and theme checks.
const scannableFiles = allFiles.filter((file) => /\.(?:css|html|js|json|map|txt|xml)$/.test(file));
for (const file of scannableFiles) {
  const contents = await readFile(file, "utf8");
  const extension = path.extname(file);
  const relativePath = path.relative(outputDirectory, file);
  validateOutputFile(contents, extension, relativePath, errors);
  if (extension === ".css") stylesheets.push(contents);
  if (extension !== ".html") continue;

  const route = routeFromFile(relativePath);
  const page = { html: contents, relativePath, route };
  const metadata = validateMetadata(
    page,
    {
      siteUrl,
      previewMode,
      pair: languagePairs.find((candidate) => candidate.fr === route || candidate.en === route),
      socialImage: routeSocialImages.get(route),
      expectedType: expectedSchemaTypes.get(route),
    },
    errors,
  );
  validatePageStructure(page, errors);
  validatePagePrivacy(page, errors);
  const anchors = await validatePageLinks(page, outputDirectory, internalReferences, errors);
  documents.set(route, { anchors, metadata });
}

validateUniqueMetadata(documents, errors);
const reachableCount = validateReachability(documents, expectedRoutes, errors);

// Preview inputs are data only. The validators always come from the trusted checkout.
validateBundledStyles(stylesheets.join("\n"), errors);
const sourceCss = await readFile(path.join(contentRoot, "src/styles/global.css"), "utf8");
const designSystem = await readFile(path.join(contentRoot, "docs/design-system.md"), "utf8");
validateDocumentedTokens(sourceCss, designSystem, errors);

const headers = await readFile(path.join(outputDirectory, "_headers"), "utf8").catch(() => "");
validateHeaders(headers, errors);
await validateIndexing({ outputDirectory, allFiles, expectedRoutes, siteUrl, previewMode }, errors);

if (errors.length > 0) {
  console.error(`Build validation failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(
    `Validated ${documents.size} HTML documents, ${reachableCount} reachable routes, and ${internalReferences.size} internal references.`,
  );
}
