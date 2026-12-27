import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  jobs,
  manifestPath,
  artifactManifest,
  sourceFingerprint,
  validateResumeArtifacts,
} from "./resume-artifacts.mjs";

async function fixture(t) {
  const root = await mkdtemp(path.join(tmpdir(), "resume-proof-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const dir of ["src/nested", "vendor/cache", "scripts", "docs", "public/cv"])
    await mkdir(path.join(root, dir), { recursive: true });
  for (const file of [
    "src/nested/content.ts",
    "vendor/cache/index.js",
    "astro.config.mjs",
    "tsconfig.json",
    "package.json",
    "package-lock.json",
    "scripts/generate-resume-pdfs.mjs",
    "scripts/print-resume.mjs",
    "scripts/resume-artifacts.mjs",
    ...jobs.map((j) => `public/cv/${j.filename}`),
  ]) {
    await writeFile(path.join(root, file), "original");
  }
  return root;
}

test("project views, case studies and screenshots do not invalidate resume PDFs", async (t) => {
  const root = await fixture(t);
  const original = await sourceFingerprint(root);
  for (const file of [
    "src/components/pages/ProjectsPage.astro",
    "src/components/projects/ProjectCard.astro",
    "src/data/project-previews.ts",
    "src/lib/project-paths.ts",
    "src/pages/projets/index.astro",
    "src/pages/en/projects/[slug].astro",
    "src/content/projects/fr/zaykohub.mdx",
    "src/content/projects/en/zaykohub.mdx",
    "src/assets/projects/palimia/library.webp",
  ]) {
    const target = path.join(root, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, "project content");
  }
  assert.equal(await sourceFingerprint(root), original);
  await writeFile(path.join(root, "src/content/projects/fr/zaykohub.mdx"), "updated case study");
  await rm(path.join(root, "src/assets/projects/palimia/library.webp"));
  assert.equal(await sourceFingerprint(root), original);
});

test("resume data, shared sources, print code and unknown files still invalidate PDFs", async (t) => {
  const root = await fixture(t);
  let previous = await sourceFingerprint(root);
  for (const file of [
    "src/data/profile.ts",
    "src/data/resume.json",
    "src/data/routes.json",
    "src/components/pages/ResumePage.astro",
    "src/styles/print.css",
    "src/styles/projects.css",
    "src/content/projects/fr/shared.ts",
    "src/assets/projects/palimia/shared.json",
    "src/components/projects/Shared.astro",
    "src/pages/en/projects/new.astro",
    "src/assets/resume/image.webp",
    "scripts/generate-resume-pdfs.mjs",
    "scripts/print-resume.mjs",
  ]) {
    const target = path.join(root, file);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, "new source");
    const current = await sourceFingerprint(root);
    assert.notEqual(current, previous, file);
    previous = current;
  }
});

test("PDF validation rejects changed, added, removed sources and missing or tampered PDFs", async (t) => {
  const root = await fixture(t);
  const record = async () =>
    writeFile(path.join(root, manifestPath), JSON.stringify(await artifactManifest(root)));
  await record();
  await validateResumeArtifacts(root);
  const saved = JSON.parse(await readFile(path.join(root, manifestPath), "utf8"));
  await writeFile(path.join(root, manifestPath), JSON.stringify({ ...saved, version: 2 }));
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await writeFile(path.join(root, manifestPath), JSON.stringify({ ...saved, outputs: undefined }));
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await writeFile(path.join(root, "vendor/cache/index.js"), "patched dependency");
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await writeFile(path.join(root, "src/nested/content.ts"), "changed");
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await writeFile(path.join(root, "src/nested/new.ts"), "new import");
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await rm(path.join(root, "src/nested/new.ts"));
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await writeFile(path.join(root, "public/cv", jobs[0].filename), "tampered");
  await assert.rejects(validateResumeArtifacts(root), /stale/);
  await record();
  await rm(path.join(root, "public/cv", jobs[1].filename));
  await assert.rejects(validateResumeArtifacts(root), /ENOENT/);
});

test("resume source fingerprints reject symlinks even in excluded project content", async (t) => {
  const root = await fixture(t);
  const directory = path.join(root, "src/content/projects/fr");
  await mkdir(directory, { recursive: true });
  await symlink(path.join(root, "src/nested/content.ts"), path.join(directory, "linked.mdx"));
  await assert.rejects(sourceFingerprint(root), /Unsupported symlink/);
});
