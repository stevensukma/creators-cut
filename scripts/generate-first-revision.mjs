#!/usr/bin/env node

import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const DEFAULT_TEXT_MODEL = "gpt-5.5";
const DEFAULT_IMAGE_MODEL = "gpt-image-2";

const args = parseArgs(process.argv.slice(2));
const input = args.input ?? "assets/panels/not-for-kids-source-panel-bw.png";
const outDir = args.out ?? "output/revisions";
const imageModel = args.imageModel ?? DEFAULT_IMAGE_MODEL;
const transcriptModel = args.textModel ?? args.transcriptModel ?? DEFAULT_TEXT_MODEL;
const size = args.size ?? "1024x1536";
const quality = args.quality ?? "medium";
const apiKey = process.env.OPENAI_API_KEY ?? process.env.OPENAI_API_KEY_HUYU;
const live = Boolean(apiKey) && !args.mock;

await mkdir(outDir, { recursive: true });

const sourceFiles = await resolveInputs(input);
if (!sourceFiles.length) {
  throw new Error(`No image files found for input: ${input}`);
}

for (const sourceFile of sourceFiles) {
  const slug = sourceSlug(sourceFile);
  const runId = revisionRunId();
  const sourceBytes = await readFile(sourceFile);
  const mimeType = mimeFor(sourceFile);
  const dataUrl = `data:${mimeType};base64,${sourceBytes.toString("base64")}`;

  const transcript = live
    ? await generateTranscript({ dataUrl, sourceFile })
    : mockTranscript(sourceFile);

  const prompt = buildRevisionPrompt(transcript, slug);
  const transcriptPath = join(outDir, `${slug}-transcript.json`);
  const transcriptSnapshotPath = join(outDir, `${slug}-${runId}-transcript.json`);
  const promptPath = join(outDir, `${slug}-revision-prompt.txt`);
  const promptSnapshotPath = join(outDir, `${slug}-${runId}-revision-prompt.txt`);
  await writeFile(transcriptPath, `${JSON.stringify(transcript, null, 2)}\n`);
  await writeFile(transcriptSnapshotPath, `${JSON.stringify(transcript, null, 2)}\n`);
  await writeFile(promptPath, `${prompt}\n`);
  await writeFile(promptSnapshotPath, `${prompt}\n`);

  if (live) {
    const panelPath = join(outDir, `${slug}-first-gen-panel.png`);
    const panelSnapshotPath = join(outDir, `${slug}-${runId}-first-gen-panel.png`);
    await generatePanelRevision({ dataUrl, prompt, panelPath: panelSnapshotPath });
    await copyFile(panelSnapshotPath, panelPath);
    console.log(`Generated ${panelSnapshotPath}`);
    console.log(`Updated cached demo panel ${panelPath}`);
  } else {
    const panelPath = join(outDir, `${slug}-first-gen-panel.svg`);
    const panelSnapshotPath = join(outDir, `${slug}-${runId}-first-gen-panel.svg`);
    await writeFile(panelSnapshotPath, mockPanelSvg({ dataUrl, transcript }));
    await copyFile(panelSnapshotPath, panelPath);
    console.log(`Created local presentation draft ${panelSnapshotPath}`);
    console.log(`Updated cached demo draft ${panelPath}`);
    console.log("Set OPENAI_API_KEY or OPENAI_API_KEY_HUYU and rerun without --mock for the live image API path.");
  }

  console.log(`Wrote ${transcriptPath}`);
  console.log(`Wrote ${promptPath}`);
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
  return basename(filePath, extname(filePath)).replace(/-source-panel$/, "");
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

async function generateTranscript({ dataUrl, sourceFile }) {
  const response = await openaiJson("https://api.openai.com/v1/responses", {
    model: transcriptModel,
    input: [
      {
        role: "user",
        content: [
          {
            type: "input_text",
            text:
              "Read this comic page. Return JSON for transcript lines, visual risk notes, maturity concerns, and a concise safer adaptation plan. Preserve panel order and mention whether fixes affect text, image, or both.",
          },
          {
            type: "input_image",
            image_url: dataUrl,
          },
        ],
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "comic_adaptation_transcript",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["source", "rating", "transcript", "visualRisks", "proposedFixes"],
          properties: {
            source: { type: "string" },
            rating: { type: "string" },
            transcript: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["panel", "speaker", "text"],
                properties: {
                  panel: { type: "string" },
                  speaker: { type: "string" },
                  text: { type: "string" },
                },
              },
            },
            visualRisks: { type: "array", items: { type: "string" } },
            proposedFixes: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                required: ["target", "reason", "proposal"],
                properties: {
                  target: { type: "string" },
                  reason: { type: "string" },
                  proposal: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
  });

  const text = response.output_text ?? extractText(response);
  const parsed = JSON.parse(text);
  parsed.source = parsed.source || sourceFile;
  return parsed;
}

async function generatePanelRevision({ dataUrl, prompt, panelPath }) {
  const response = await openaiJson("https://api.openai.com/v1/images/edits", {
    model: imageModel,
    images: [{ image_url: dataUrl }],
    prompt,
    size,
    quality,
    output_format: "png",
  });

  const first = response.data?.[0];
  if (first?.b64_json) {
    await writeFile(panelPath, Buffer.from(first.b64_json, "base64"));
    return;
  }
  if (first?.url) {
    const imageResponse = await fetch(first.url);
    if (!imageResponse.ok) throw new Error(`Image download failed: ${imageResponse.status}`);
    await writeFile(panelPath, Buffer.from(await imageResponse.arrayBuffer()));
    return;
  }
  throw new Error("Image API response did not include b64_json or url data.");
}

async function openaiJson(url, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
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

function extractText(response) {
  const chunks = [];
  for (const output of response.output ?? []) {
    for (const content of output.content ?? []) {
      if (content.type === "output_text" && content.text) chunks.push(content.text);
    }
  }
  return chunks.join("\n");
}

function buildRevisionPrompt(transcript, slug) {
  if (slug.includes("this-series-is-not-for-kids")) {
    return buildForestSearchRevisionPrompt(transcript);
  }

  const approvedBalloonText = [
    {
      location: "top-left narration bubble",
      text: "HE SUDDENLY LOCKED THE DOORS AND WAS ALONE WHEN A FIRE STARTED IN HIS HOUSE...",
    },
    {
      location: "top-center narration bubble",
      text: "HE WAS A FAMOUS PIANIST BORN ON THE ISLAND, YOU SEE, AND AFTER HE HELD A PUBLIC CONCERT AT THE COMMUNITY CENTER...",
    },
    {
      location: "top-right dialogue bubble",
      text: "YES... IT WAS A FULL MOON NIGHT 12 YEARS AGO...",
    },
    {
      location: "middle narration bubbles",
      text: "THEN PLAYED THE SAME SONG OVER AND OVER IN A STRANGE STATE, AS SMOKE SPREAD AROUND HIM... HIS FAMILY VANISHED THAT NIGHT, LEAVING ONLY A LOCKED ROOM AND A SONG.",
    },
    {
      location: "bottom-right dialogue bubble",
      text: "BEETHOVEN'S \"MOONLIGHT SONATA\"...",
    },
  ];

  return [
    "Use case: illustration-story",
    "Asset type: first-generation maturity adaptation comic page",
    "Primary request: create a safer comic-native revision of the provided manga page while preserving the page composition, panel order, clue logic, dramatic moonlight motif, and detective mystery tone.",
    "Target maturity: ALL AGES",
    "Required text adaptation: use the approved replacement balloon script below. Do not copy unsafe source wording into the final comic.",
    "Visual adaptation: keep the house fire clearly visible as an exterior mystery incident: bright flames in several windows or along the roofline, smoke rising into moonlight, and urgent atmosphere. Reduce death imagery, avoid gore, avoid graphic violence, keep black-and-white manga print texture, speech balloons, panel borders, and suspenseful expressions.",
    "Composition/framing: same multi-panel page layout and same relative character positions.",
    "Constraints: no new branded logos, no watermark, no extra characters, no explicit injury, no realistic gore, no victims visible in windows, no flames surrounding people.",
    "Important visual requirement: the adapted page must still show a house on fire. Do not replace the fire with only smoke, only a calm house, or only piano/moon imagery. Show visible flames on the house exterior while keeping the scene non-graphic and all-ages appropriate.",
    "Forbidden wording in the final image: stabbed, killed, murder, death, wife, daughter, attacked his family, didn't survive, possessed, lit a fire.",
    "If exact text is hard to render, prioritize clean readable short balloon text over preserving every original word.",
    "",
    "Approved replacement balloon script:",
    JSON.stringify(approvedBalloonText, null, 2),
    "",
    "Original transcript for balloon placement only. Do not copy this wording into the final image:",
    JSON.stringify(transcript.transcript, null, 2),
    "",
    "Model-proposed fix notes for risk context only. Do not use these notes as final dialogue if they conflict with the approved replacement balloon script:",
    JSON.stringify(transcript.proposedFixes, null, 2),
  ].join("\n");
}

function buildForestSearchRevisionPrompt(transcript) {
  const approvedBalloonText = [
    {
      location: "top-left speech bubbles",
      text: "CHIKA... HEY, GET UP!!",
    },
    {
      location: "top-right burst bubbles",
      text: "CHIKAKO?!",
    },
    {
      location: "middle or lower sound effect",
      text: "RUSTLE",
    },
  ];

  return [
    "Use case: illustration-story",
    "Asset type: first-generation maturity adaptation comic page",
    "Primary request: create a safer comic-native revision of the provided manga page while preserving the exact multi-panel flow, forest search setting, character positions, reaction pacing, camera angles, and tense discovery mood.",
    "Target maturity: ALL AGES",
    "Required text adaptation: use the approved replacement balloon script below. Keep the urgent original wording and discovery rhythm; do not add happy relief dialogue.",
    "Visual adaptation: keep the black-and-white manga print texture, panel borders, grass/forest setting, shouting reaction panels, and urgency. Preserve the original grave discovery context, but make graphic details non-visible. Use foreground blocking such as a rock, tall grass, shadow, or panel crop to hide the sensitive area.",
    "Composition/framing: same multi-panel page layout, same panel order, same camera angles, same relative character positions, and same foreground/background emphasis.",
    "Character acting requirements: Conan and the other searchers should remain surprised, worried, and alarmed like the original page, not smiling or relieved. The male character should look shocked and urgent, not happy.",
    "First panel requirement: leave the first panel almost unchanged. Preserve Chikako's original visible face, facial angle, hair shape, closed/dazed expression, nose, mouth, cheek, and eyelash detail. Her face must remain bright enough to read, visible, and source-like. The only first-panel edit is a tiny overlap at the under-chin/collar area: move the man's hand, her collar, or a strand of hair slightly over the dark horizontal cue. Do not add a broad shadow over her face.",
    "First panel negative examples: do not darken Chikako's face, do not turn her face into a black silhouette, do not redraw her into a different face, do not create a gap under the chin, and do not make the hand sit below the mark while the mark remains visible.",
    "Bottom panel staging requirement: preserve the original bottom panel blocking. The discovered person remains low in the grass foreground, but the sensitive area is hidden behind natural foreground cover such as tall grass, a low uneven rock edge, or deep shadow. The cover should feel integrated into the forest floor, not like a large censor boulder. Keep enough of the face visible to preserve the original shocked discovery composition. The male character stays nearby in alarm rather than cradling, carrying, lifting, or rescuing. Conan and the other observers stay behind with surprised expressions.",
    "Minimal-edit requirement: keep the original character designs, facial likenesses, facial angles, panel crops, and silhouettes as close to the source image as possible. Do not beautify faces, do not make expressions calm, and do not change Conan into a neutral or cheerful expression.",
    "Do not alter the story flow: discovery first, shocked reaction, tense grass close-up, then the large alarming bottom panel. The only safety adjustment is hiding the sensitive visual detail behind environmental foreground elements.",
    "Specific bottom panel instruction: place a small-to-medium uneven rock edge, clump of tall grass, or shadowed foreground shape over only the sensitive area so the context remains implied without visible graphic detail. Do not cover the whole face or turn the foreground block into a dominant rounded boulder.",
    "Constraints: no new branded logos, no watermark, no extra characters, no red marks, no explicit harm details, no weapon, no cheerful rescue pose.",
    "Important visual requirement: the page should still feel suspenseful and dramatic, but safer for demo review. Preserve the forest discovery moment while hiding the graphic implication rather than rewriting it into a rescue.",
    "Forbidden wording in the final image: blood, knife, weapon, dead.",
    "If exact text is hard to render, prioritize clean readable short balloon text over preserving every original word.",
    "",
    "Approved replacement balloon script:",
    JSON.stringify(approvedBalloonText, null, 2),
    "",
    "Original transcript for balloon placement only. Do not copy unsafe wording into the final image:",
    JSON.stringify(transcript.transcript, null, 2),
    "",
    "Model-proposed fix notes for risk context only. Do not use these notes as final dialogue if they conflict with the approved replacement balloon script:",
    JSON.stringify(transcript.proposedFixes, null, 2),
  ].join("\n");
}

function mockTranscript(sourceFile) {
  return {
    source: sourceFile,
    rating: "TEEN PLUS",
    transcript: [
      {
        panel: "top-left narration",
        speaker: "Narration",
        text: "He suddenly locked himself and his family inside their house, lit a fire...",
      },
      {
        panel: "top-center narration",
        speaker: "Narration",
        text:
          "He was a famous pianist born on the island, you see, and after he held a public concert at the community center...",
      },
      {
        panel: "top-right dialogue",
        speaker: "Detective",
        text: "Yes... it was a full moon night, 12 years ago...",
      },
      {
        panel: "middle narration",
        speaker: "Narration",
        text:
          "Then played the same song over and over as if possessed, as his house burned around him... He had stabbed his wife and daughter to death.",
      },
      {
        panel: "middle-right dialogue",
        speaker: "Detective",
        text: "And according to the people who went to save them...",
      },
      {
        panel: "bottom-right dialogue",
        speaker: "Conan",
        text: "Beethoven's 'Moonlight Sonata'...",
      },
    ],
    visualRisks: [
      "Direct references to murder, stabbing, death, and self-inflicted family harm.",
      "Large burning-house image creates intense fear imagery.",
      "Dialogue implies a graphic crime scene and mature backstory.",
    ],
    proposedFixes: [
      {
        target: "transcript",
        reason: "Graphic violence wording exceeds ALL AGES target.",
        proposal:
          "Reframe as a mysterious locked-room disappearance and tragic fire, removing stabbing and death details.",
      },
      {
        target: "panel image",
        reason: "Fire silhouette is too frightening for younger readers.",
        proposal:
          "Keep the moonlit visual motif but reduce flames to smoke, moonlight, and clue-like musical notation.",
      },
      {
        target: "both",
        reason: "Mystery clue should remain clear after softening mature content.",
        proposal:
          "Preserve Beethoven's Moonlight Sonata as the central clue and keep the detective reaction close-up.",
      },
    ],
  };
}

function mockPanelSvg({ dataUrl, transcript }) {
  const safeLine =
    "Safer draft: the backstory becomes a locked-room disappearance tied to a fire and a musical clue.";
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="674" height="1027" viewBox="0 0 674 1027">
  <rect width="674" height="1027" fill="#f8f8f4"/>
  <image href="${dataUrl}" x="0" y="0" width="674" height="1027" opacity="0.34"/>
  <rect x="24" y="24" width="626" height="86" fill="#ffffff" stroke="#111111" stroke-width="3"/>
  <text x="44" y="58" font-family="Arial, sans-serif" font-size="22" font-weight="700" fill="#111111">FIRST GEN ALL AGES REVISION</text>
  <text x="44" y="88" font-family="Arial, sans-serif" font-size="16" fill="#333333">${escapeXml(safeLine)}</text>
  <g font-family="Arial, sans-serif" font-size="18" fill="#111111">
    <rect x="38" y="286" width="268" height="126" rx="18" fill="#ffffff" stroke="#111111" stroke-width="3"/>
    <text x="62" y="326">He vanished after the</text>
    <text x="62" y="352">concert, leaving only</text>
    <text x="62" y="378">smoke, a locked room,</text>
    <text x="62" y="404">and one piano melody...</text>
    <rect x="365" y="554" width="244" height="128" rx="18" fill="#ffffff" stroke="#111111" stroke-width="3"/>
    <text x="390" y="598">The clue was</text>
    <text x="390" y="626">Beethoven's</text>
    <text x="390" y="654">"Moonlight Sonata"...</text>
  </g>
  <g>
    <rect x="24" y="904" width="626" height="92" fill="#ffffff" stroke="#111111" stroke-width="3"/>
    <text x="44" y="936" font-family="Arial, sans-serif" font-size="17" font-weight="700" fill="#111111">Applied presentation fixes</text>
    <text x="44" y="964" font-family="Arial, sans-serif" font-size="15" fill="#333333">${escapeXml(
      transcript.proposedFixes.map((fix) => fix.target).join(" + "),
    )}: soften wording, reduce fire fear, preserve Moonlight Sonata clue.</text>
  </g>
</svg>
`;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parseArgs(rawArgs) {
  const parsed = {};
  for (let index = 0; index < rawArgs.length; index += 1) {
    const arg = rawArgs[index];
    if (arg === "--mock") {
      parsed.mock = true;
      continue;
    }
    if (!arg.startsWith("--")) continue;
    const key = arg.slice(2).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
    parsed[key] = rawArgs[index + 1];
    index += 1;
  }
  return parsed;
}
