#!/usr/bin/env node

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const DEFAULT_MODEL = "openai/gpt-image-2/edit";

const args = parseArgs(process.argv.slice(2));
const input = args.input ?? "assets/panels/not-for-kids-source-panel-bw.png";
const outDir = args.out ?? "output/revisions";
const model = args.model ?? DEFAULT_MODEL;
const outputFormat = args.outputFormat ?? "png";
const imageSize = args.imageSize ?? "auto";
const quality = args.quality ?? "high";
const suffix = args.suffix ?? "fal-regenerated-panel";
const updateCache = args.updateCache === "true";
const apiKey = process.env.FAL_KEY ?? process.env.FAL_API_KEY;

if (!apiKey) {
  throw new Error("Set FAL_KEY or FAL_API_KEY before running the FAL regeneration script.");
}

await mkdir(outDir, { recursive: true });

const sourceFiles = await resolveInputs(input);
if (!sourceFiles.length) {
  throw new Error(`No image files found for input: ${input}`);
}

for (const sourceFile of sourceFiles) {
  const slug = sourceSlug(sourceFile);
  const runId = revisionRunId();
  const promptPath = args.prompt ?? join(outDir, `${slug}-revision-prompt.txt`);
  const prompt = await readFile(promptPath, "utf8");
  const sourceBytes = await readFile(sourceFile);
  const dataUrl = `data:${mimeFor(sourceFile)};base64,${sourceBytes.toString("base64")}`;

  const result = await falJson(model, {
    prompt,
    image_urls: [dataUrl],
    image_size: imageSize,
    quality,
    num_images: Number(args.numImages ?? 1),
    output_format: outputFormat,
    sync_mode: args.syncMode === "true",
  });

  const extension = outputFormat === "jpeg" || outputFormat === "jpg" ? "jpg" : "png";
  const panelPath = join(outDir, `${slug}-${suffix}.${extension}`);
  const panelSnapshotPath = join(outDir, `${slug}-${runId}-${suffix}.${extension}`);
  await writeFalImage(result, panelSnapshotPath);
  if (updateCache) {
    await copyFile(panelSnapshotPath, panelPath);
  }

  const metadata = {
    source: sourceFile,
    prompt: promptPath,
    model,
    imageSize,
    quality,
    runId,
    output: panelSnapshotPath,
    cachedOutput: updateCache ? panelPath : null,
    updateCache,
    seed: result.seed,
    hasNsfwConcepts: result.has_nsfw_concepts,
    timings: result.timings,
  };
  const metadataPath = join(outDir, `${slug}-${runId}-${suffix}.json`);
  await writeFile(metadataPath, `${JSON.stringify(metadata, null, 2)}\n`);

  console.log(`Generated ${panelSnapshotPath}`);
  if (updateCache) {
    console.log(`Updated cached FAL panel ${panelPath}`);
  }
  console.log(`Wrote ${metadataPath}`);
}

async function resolveInputs(inputPath) {
  const { stat, readdir } = await import("node:fs/promises");
  const stats = await stat(inputPath);
  if (stats.isFile()) return [inputPath];
  const names = await readdir(inputPath);
  return names
    .filter((name) => IMAGE_EXTENSIONS.has(extname(name).toLowerCase()))
    .map((name) => join(inputPath, name));
}

function sourceSlug(filePath) {
  return basename(filePath, extname(filePath)).replace(/-source-panel(?:-bw)?$/, "");
}

function revisionRunId() {
  return new Date().toISOString().replaceAll(":", "").replace(/\.\d{3}Z$/, "Z");
}

function mimeFor(filePath) {
  const ext = extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  throw new Error(`Unsupported image type: ${filePath}`);
}

async function falJson(modelId, body) {
  const response = await fetch(`https://fal.run/${modelId}`, {
    method: "POST",
    headers: {
      Authorization: `Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  const json = await response.json();
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}: ${JSON.stringify(json)}`);
  }
  return json;
}

async function writeFalImage(result, outputPath) {
  const image = result.images?.[0] ?? result.image;
  if (!image?.url) {
    throw new Error(`FAL response did not include an image URL: ${JSON.stringify(result)}`);
  }

  if (image.url.startsWith("data:")) {
    const [, encoded] = image.url.split(",", 2);
    await writeFile(outputPath, Buffer.from(encoded, "base64"));
    return;
  }

  const imageResponse = await fetch(image.url);
  if (!imageResponse.ok) {
    throw new Error(`Image download failed: ${imageResponse.status} ${imageResponse.statusText}`);
  }
  await writeFile(outputPath, Buffer.from(await imageResponse.arrayBuffer()));
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}
