import { mkdir, cp, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { globSync } from "glob";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const srcRoot = resolve(projectRoot, "src");
const distRoot = resolve(projectRoot, "dist");

const patterns = [
  "**/*.html",
  "**/*.css",
  "**/*.svg",
  "**/*.png",
  "**/*.jpg",
  "**/*.webp",
  "**/*.mp3",
  "**/*.ogg",
  "**/*.json"
];

async function copyFile(file) {
  const from = resolve(srcRoot, file);
  const to = resolve(distRoot, file);
  await mkdir(dirname(to), { recursive: true });
  await cp(from, to, { recursive: false });
}

async function ensureManifest() {
  try {
    const manifestPath = resolve(projectRoot, "manifest.json");
    const manifest = await readFile(manifestPath, "utf8");
    await mkdir(distRoot, { recursive: true });
    await writeFile(resolve(distRoot, "manifest.json"), manifest);
  } catch {
    console.warn("manifest.json missing; skipping copy");
  }
}

async function main() {
  await ensureManifest();
  const matches = patterns
    .flatMap((pattern) => globSync(pattern, { cwd: srcRoot, nodir: true }));

  await Promise.all(matches.map(copyFile));
}

main().catch((error) => {
  console.error("Failed to copy static assets", error);
  process.exitCode = 1;
});
