import { execFileSync } from "node:child_process";
import { jobs, manifestPath, sourceFingerprint, artifactManifest } from "./resume-artifacts.mjs";
import { printResume, withResumePreview } from "./print-resume.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const outputDirectory = path.join(root, "public", "cv");
const sourceBefore = await sourceFingerprint(root);
execFileSync(process.execPath, ["node_modules/astro/bin/astro.mjs", "build"], {
  cwd: root,
  stdio: "inherit",
  env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1", SITE_URL: "", SITE_NOINDEX: "false" },
});

await mkdir(outputDirectory, { recursive: true });
await withResumePreview(async (openResume) => {
  for (const job of jobs) {
    const page = await openResume(job.route);
    await printResume(page, path.join(outputDirectory, job.filename));
    await page.close();
  }
});

console.log(`Generated ${jobs.length} resume PDFs in ${path.relative(root, outputDirectory)}.`);

if ((await sourceFingerprint(root)) !== sourceBefore) {
  throw new Error("Sources changed during PDF generation. Regenerate the PDFs.");
}
await writeFile(
  path.join(root, manifestPath),
  JSON.stringify(await artifactManifest(root), null, 2) + "\n",
);
