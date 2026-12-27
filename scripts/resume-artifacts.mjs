import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { profile } from "../src/data/profile.ts";
import routes from "../src/data/routes.json" with { type: "json" };

export const jobs = profile.languages.map((locale) => ({
  route: routes[locale].resume,
  filename: path.basename(profile.resume[locale]),
}));
export const manifestPath = "docs/resume-artifacts.json";
const hash = (contents) => createHash("sha256").update(contents).digest("hex");

async function walk(root, directory) {
  const entries = await readdir(path.join(root, directory), { withFileTypes: true });
  return (
    await Promise.all(
      entries.map(async (entry) => {
        const file = `${directory}/${entry.name}`;
        if (entry.isSymbolicLink()) throw new Error(`Unsupported symlink: ${file}`);
        return entry.isDirectory() ? walk(root, file) : [file];
      }),
    )
  ).flat();
}

// Project summaries in the resume come from resume.json. Keep hashing all shared
// styles, routes and unknown sources, including new files in project directories.
const projectViews = new Set([
  "src/components/pages/ProjectPage.astro",
  "src/components/pages/ProjectsPage.astro",
  "src/components/projects/Infrastructure.astro",
  "src/components/projects/ProjectCapture.astro",
  "src/components/projects/ProjectCard.astro",
  "src/components/projects/ProjectList.astro",
  "src/components/projects/ProjectPreview.astro",
  "src/components/projects/TmdbCredit.astro",
  "src/data/project-previews.ts",
  "src/lib/project-paths.ts",
  "src/pages/projets/[slug].astro",
  "src/pages/projets/index.astro",
  "src/pages/en/projects/[slug].astro",
  "src/pages/en/projects/index.astro",
]);

function affectsResume(file) {
  return (
    !projectViews.has(file) &&
    !/^src\/content\/projects\/(fr|en)\/[^/]+\.mdx$/.test(file) &&
    !/^src\/assets\/projects\/[^/]+\/[^/]+\.webp$/.test(file)
  );
}

export async function sourceFingerprint(root) {
  const files = [
    ...(await walk(root, "src")).filter(affectsResume),
    ...(await walk(root, "vendor")),
    "astro.config.mjs",
    "tsconfig.json",
    "package.json",
    "package-lock.json",
    "scripts/generate-resume-pdfs.mjs",
    "scripts/print-resume.mjs",
    "scripts/resume-artifacts.mjs",
  ];
  const inputs = await Promise.all(
    files.sort().map(async (file) => [file, hash(await readFile(path.join(root, file)))]),
  );
  return hash(JSON.stringify(inputs));
}

export async function artifactManifest(root) {
  const outputs = {};
  for (const job of jobs) {
    outputs[job.filename] = hash(await readFile(path.join(root, "public/cv", job.filename)));
  }
  return { version: 1, sourceSha256: await sourceFingerprint(root), outputs };
}

export async function validateResumeArtifacts(root) {
  const saved = JSON.parse(await readFile(path.join(root, manifestPath), "utf8"));
  const current = await artifactManifest(root);
  if (
    saved.version !== current.version ||
    saved.sourceSha256 !== current.sourceSha256 ||
    JSON.stringify(Object.entries(saved.outputs ?? {}).sort()) !==
      JSON.stringify(Object.entries(current.outputs).sort())
  ) {
    throw new Error(
      "Resume PDFs are stale or modified. Run npm run generate:resume-pdfs and review both languages.",
    );
  }
}
