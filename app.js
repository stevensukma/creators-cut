const state = {
  currentStep: "project",
  completedSteps: new Set(["project"]),
  project: {
    name: "Detective Conan Case Adaptation",
    context:
      "Original case premise: a youth detective story inspired by the deduction rhythm of Detective Conan, but with an original cast, location, and mystery. The scene takes place during a rainy museum gala where a rare moonstone brooch disappears moments after the lights flicker. Character A is the young detective lead: observant, calm under pressure, and visually associated with glasses, a notebook, and a magnifying-glass close-up. Character B is a classmate witness who reacts emotionally but notices small social details that help the case. Character C is a nervous recurring suspect with a sharp silhouette, formal clothes, and suspicious timing, but the adaptation should avoid making them look monstrous or threatening beyond the evidence.\n\nStory context: the panel or page should preserve a classic mystery structure: setup, clue discovery, misdirection, deduction, and a reveal beat. The detective notices a wet umbrella mark under the display case, a glove thread caught on the velvet rope, and a reflection in the moonstone that contradicts the suspect's alibi. The adaptation should keep the cleverness of the clue chain and the satisfaction of the deduction, not flatten the scene into a generic safety edit.\n\nTone and composition notes: keep the manga-style pacing, expressive reaction faces, speed lines, dramatic close-ups, clue callouts, and panel-to-panel suspense. Preserve the clue-board composition, magnifying-glass close-up, sharp detective deduction beat, expressive reactions, and mystery atmosphere. The safest version should still feel tense, stylish, and smart.\n\nMaturity adaptation guidance: soften graphic crime-scene details, adult threats, fear-heavy imagery, visible injury, harsh intimidation, gore-like marks, alcohol/tobacco prominence, and strong language. Replace grim or explicit danger with puzzle tension, chase urgency, comic surprise, environmental suspense, and age-appropriate stakes. If a fix is needed, prefer edits that preserve the original panel layout, character acting, visual silhouettes, clue readability, and story logic. Treat the goal as comic-native editorial adaptation for a younger release, not censorship that erases the mystery.",
  },
  panelLoaded: false,
  sourceImage: null,
  usingDemoPanel: false,
  usedCachedAdapted: false,
  transcript: [],
  transcriptLoading: false,
  panelGenerating: false,
  targetMaturity: "",
  proposalVariant: 0,
  demoSampleId: "moonlight",
  selectedFixIds: new Set(),
  appliedFixes: [],
  confirmedTranscript: [],
  rewriteStreaming: false,
  rewriteStreamTimer: null,
  assets: [
    {
      id: "asset-conan",
      name: "Conan Edogawa",
      type: "Character",
      notes: "Shrunken detective lead; glasses, bow tie, blazer, calm deduction expression.",
      image: "assets/characters/conan-edogawa-bw.png",
      placeholder: "kid-detective",
    },
    {
      id: "asset-shinichi",
      name: "Shinichi Kudo",
      type: "Character",
      notes: "Teen detective identity; confident profile, sharp gaze, formal school look.",
      image: "assets/characters/shinichi-kudo-bw.png",
      placeholder: "teen-detective",
    },
    {
      id: "asset-ran",
      name: "Ran Mouri",
      type: "Character",
      notes: "Karate-capable emotional anchor; expressive reactions, school uniform, protective energy.",
      image: "assets/characters/ran-mouri-bw.png",
      placeholder: "classmate",
    },
    {
      id: "asset-kogoro",
      name: "Kogoro Mouri",
      type: "Character",
      notes: "Private detective guardian; comic-relief seriousness, moustache, deduction pose.",
      image: "assets/characters/kogoro-mori-bw.png",
      placeholder: "mentor",
    },
    {
      id: "asset-ai",
      name: "Ai Haibara",
      type: "Character",
      notes: "Reserved young scientist; cool expression, bobbed hair, analytical tone.",
      image: "assets/characters/ai-haibara-bw.png",
      placeholder: "scientist",
    },
    {
      id: "asset-agasa",
      name: "Hiroshi Agasa",
      type: "Character",
      notes: "Inventor mentor; friendly older scientist, gadget support, warm comedic timing.",
      image: "assets/characters/hiroshi-agasa-bw.png",
      placeholder: "mentor",
    },
    {
      id: "asset-heiji",
      name: "Heiji Hattori",
      type: "Character",
      notes: "Osaka teen detective rival; cap, confident grin, action-forward deduction energy.",
      image: "assets/characters/heiji-hattori-bw.png",
      placeholder: "teen-detective",
    },
    {
      id: "asset-kazuha",
      name: "Kazuha Toyama",
      type: "Character",
      notes: "Heiji's close ally; expressive Osaka teen, protective reactions, school-life warmth.",
      image: "assets/characters/kazuha-toyama-bw.png",
      placeholder: "classmate",
    },
    {
      id: "asset-sonoko",
      name: "Sonoko Suzuki",
      type: "Character",
      notes: "Energetic friend archetype; social confidence, strong reactions, wealthy-family context.",
      image: "assets/characters/sonoko-suzuki-bw.png",
      placeholder: "classmate",
    },
    {
      id: "asset-kid",
      name: "Kaitou Kid",
      type: "Character",
      notes: "White-suited phantom thief; top hat, monocle, theatrical mystery entrance.",
      image: "assets/characters/kaitou-kid-bw.png",
      placeholder: "shadow",
    },
    {
      id: "asset-ayumi",
      name: "Ayumi Yoshida",
      type: "Character",
      notes: "Detective Boys member; cheerful kid perspective, bright reactions, gentle stakes.",
      image: "assets/characters/ayumi-yoshida-bw.png",
      placeholder: "classmate",
    },
    {
      id: "asset-mitsuhiko",
      name: "Mitsuhiko Tsuburaya",
      type: "Character",
      notes: "Detective Boys member; studious kid, eager clue analysis, careful phrasing.",
      image: "assets/characters/mitsuhiko-tsuburaya-bw.png",
      placeholder: "kid-detective",
    },
    {
      id: "asset-genta",
      name: "Genta Kojima",
      type: "Character",
      notes: "Detective Boys member; bold kid energy, comic appetite beats, simple emotional read.",
      image: "assets/characters/genta-kojima-bw.png",
      placeholder: "kid-detective",
    },
    {
      id: "asset-clue",
      name: "Moonstone brooch",
      type: "Prop",
      notes: "Primary clue object; must stay visible, non-threatening, and readable in close-up.",
      image: null,
      placeholder: "brooch",
    },
  ],
  pendingAssetImageId: null,
};

const stepOrder = ["project", "upload", "transcript", "review", "confirm", "output"];

const proposalSets = [
  [
    {
      id: "dialogue-soften",
      title: "Soften graphic family-harm narration",
      risk: "high",
      target: "Transcript",
      type: "text",
      detail:
        "The narration explicitly describes fatal family violence, which exceeds the selected maturity target.",
      before: "He had stabbed his wife and daughter to death.",
      after: "It was said he attacked his family, and they didn't survive that night.",
    },
    {
      id: "prop-swap",
      title: "Reduce frightening fire imagery",
      risk: "high",
      target: "Panel image",
      type: "image",
      detail:
        "The burning-house framing creates a fear-heavy threat image that reads more intense than the target allows.",
      before: "Large figure surrounded by fire.",
      after: "Visible house fire with moonlit smoke, no victims shown in the windows.",
    },
    {
      id: "impact-cue",
      title: "Reduce horror-coded visual intensity",
      risk: "medium",
      target: "Panel image",
      type: "image",
      detail:
        "The harsh flame shapes and extreme contrast push the panel toward horror framing instead of age-safe mystery tension.",
      before: "Harsh black flame shapes and intense fear framing.",
      after: "High-contrast mystery mood with readable flames and less horror-coded threat.",
    },
  ],
  [
    {
      id: "sarcasm-shift",
      title: "Remove adult insult",
      risk: "medium",
      target: "Transcript",
      type: "text",
      detail:
        "The insult reads older and harsher than the selected target needs for this exchange.",
      before: "Real graceful, genius.",
      after: "Nice landing, moonboots.",
    },
    {
      id: "shadow-rebalance",
      title: "Rebalance heavy shadow around the fallen figure",
      risk: "high",
      target: "Panel image",
      type: "image",
      detail:
        "The fallen silhouette and heavy shadow imply injury more strongly than the target maturity allows.",
      before: "High-contrast silhouette implies harm.",
      after: "Visible coat folds, knee bend, and splash marks.",
    },
    {
      id: "motion-sfx",
      title: "Replace harsh sound effect with kinetic motion cue",
      risk: "medium",
      target: "Transcript + panel",
      type: "both",
      detail:
        "The impact sound effect suggests a harder collision than needed for the selected target.",
      before: "CRACK",
      after: "SKID",
    },
  ],
  [
    {
      id: "forest-harm-soften",
      title: "Soften implied collapse and harm",
      risk: "high",
      target: "Transcript + panel",
      type: "both",
      detail:
        "The page implies a severe discovery in the grass, which should remain story-relevant without showing graphic injury.",
      before: "A graphic injury context is visible in the grass while others shout in alarm.",
      after: "The severe discovery context remains, but the graphic area is hidden behind rock, grass, or shadow.",
    },
    {
      id: "forest-expression-rebalance",
      title: "Reduce panic-heavy facial intensity",
      risk: "medium",
      target: "Panel image",
      type: "image",
      detail:
        "Wide eyes, screaming expressions, and harsh shadows are story-critical but need safer non-graphic staging.",
      before: "Extreme shock faces and horror-coded shadows.",
      after: "Surprised, alarmed expressions with tense forest shadows preserved.",
    },
    {
      id: "forest-body-language",
      title: "Clarify non-graphic body language",
      risk: "high",
      target: "Panel image",
      type: "image",
      detail:
        "The discovered figure needs to remain part of the mystery beat while the explicit injury detail is obscured.",
      before: "Graphic injury detail in the grass with distress framing.",
      after: "Low grass-foreground staging with the graphic detail blocked by environment, no blood or visible wound.",
    },
  ],
];

const demoTranscript = [
  {
    speaker: "Narration",
    text: "HE SUDDENLY LOCKED HIMSELF AND HIS FAMILY INSIDE THEIR HOUSE, LIT A FIRE...",
  },
  {
    speaker: "Narration",
    text:
      "HE WAS A FAMOUS PIANIST BORN ON THE ISLAND, YOU SEE, AND AFTER HE HELD A PUBLIC CONCERT AT THE COMMUNITY CENTER",
  },
  {
    speaker: "Narration",
    text: "YES... IT WAS A FULL MOON NIGHT 12 YEARS AGO...",
  },
  {
    speaker: "Narration",
    text:
      "THEN PLAYED THE SAME SONG OVER AND OVER AS IF POSSESSED, AS HIS HOUSE BURNED AROUND HIM...",
  },
  {
    speaker: "Narration",
    text: "HE HAD STABBED HIS WIFE AND DAUGHTER TO DEATH,",
  },
  {
    speaker: "Narration",
    text: "AND ACCORDING TO THE PEOPLE WHO WENT TO SAVE THEM,",
  },
  {
    speaker: "SFX",
    text: "GIKU",
  },
  {
    speaker: "Conan",
    text: "BEETHOVEN'S \"MOONLIGHT SONATA\"...",
  },
  {
    speaker: "Unknown",
    text: "...",
  },
];

const bestCachedTranscript = [
  {
    speaker: "Caption",
    text: "He suddenly locked the doors and was alone when a fire started in his house...",
  },
  {
    speaker: "Detective",
    text:
      "He was a famous pianist born on the island, you see, and after he held a public concert at the community center...",
  },
  {
    speaker: "Detective",
    text: "Yes... it was a full moon night 12 years ago...",
  },
  {
    speaker: "Caption",
    text:
      "Then played the same song over and over in a strange state, as the fire spread around him...",
  },
  {
    speaker: "Caption",
    text: "It was said he attacked his family, and they didn't survive that night.",
  },
  {
    speaker: "Caption",
    text: "And according to the people who went to help that night,",
  },
  {
    speaker: "SFX",
    text: "Giku",
  },
  {
    speaker: "Conan",
    text: "Beethoven's \"Moonlight Sonata\"...",
  },
  {
    speaker: "Character",
    text: "...",
  },
];

const forestTranscript = [
  {
    speaker: "Character",
    text: "Chika...",
  },
  {
    speaker: "Character",
    text: "Hey, get up!!",
  },
  {
    speaker: "Character",
    text: "Chikako?!",
  },
  {
    speaker: "Character",
    text: "Chi,",
  },
  {
    speaker: "SFX",
    text: "Uwaaaaa",
  },
];

const bestForestTranscript = [
  {
    speaker: "Character",
    text: "Chika...",
  },
  {
    speaker: "Character",
    text: "Hey, get up!!",
  },
  {
    speaker: "Character",
    text: "Chikako?!",
  },
  {
    speaker: "Character",
    text: "Chi,",
  },
  {
    speaker: "SFX",
    text: "Rustle",
  },
];

const visualNotes = [
  "The page composition, full-moon motif, piano silhouette, and Conan deduction close-up are story-critical.",
  "Transcript contains graphic murder wording and direct family-harm references above an ALL AGES target.",
  "The burning-house image and black flame texture create fear-heavy visual intensity.",
  "The adaptation should preserve Beethoven's Moonlight Sonata as the core clue.",
];

const forestVisualNotes = [
  "The forest setting, search-party urgency, and character positions are story-critical.",
  "The severe discovery context is story-critical, but graphic injury details should be hidden from view.",
  "The adaptation should keep the shock and suspense while blocking gore with grass, rock, or shadow.",
  "Keep black-and-white manga texture, grass framing, reaction panels, and suspenseful pacing.",
];

const demoSamples = {
  moonlight: {
    label: "Moonlight Sonata sample",
    source: "assets/panels/not-for-kids-source-panel-bw.png",
    cached: "output/revisions/not-for-kids-first-gen-panel.png",
    transcript: demoTranscript,
    confirmedTranscript: bestCachedTranscript,
    visualNotes,
    proposalVariant: 0,
  },
  forest: {
    label: "Forest search sample",
    source: "assets/panels/this-series-is-not-for-kids-v0-xyb6fqxaf06e1-source-panel-bw.png",
    cached: "output/revisions/this-series-is-not-for-kids-v0-xyb6fqxaf06e1-first-gen-panel.png",
    transcript: forestTranscript,
    confirmedTranscript: bestForestTranscript,
    visualNotes: forestVisualNotes,
    proposalVariant: 2,
  },
};

const views = Object.fromEntries(stepOrder.map((step) => [step, document.querySelector(`#view-${step}`)]));
const stepButtons = [...document.querySelectorAll(".step")];
const originalCanvas = document.querySelector("#original-canvas");
const transcriptPanelCanvas = document.querySelector("#transcript-panel-canvas");
const compareOriginalCanvas = document.querySelector("#compare-original-canvas");
const adaptedCanvas = document.querySelector("#adapted-canvas");
const originalCtx = originalCanvas.getContext("2d");
const transcriptPanelCtx = transcriptPanelCanvas.getContext("2d");
const compareOriginalCtx = compareOriginalCanvas.getContext("2d");
const adaptedCtx = adaptedCanvas.getContext("2d");

function showStep(step) {
  state.currentStep = step;
  Object.entries(views).forEach(([key, view]) => {
    view.classList.toggle("is-visible", key === step);
  });
  stepButtons.forEach((button) => {
    const target = button.dataset.stepTarget;
    button.classList.toggle("is-active", target === step);
    button.disabled = !state.completedSteps.has(target);
  });
}

function unlockStep(step) {
  state.completedSteps.add(step);
  stepButtons.forEach((button) => {
    if (state.completedSteps.has(button.dataset.stepTarget)) {
      button.disabled = false;
    }
  });
}

function toast(message) {
  const node = document.querySelector("#toast");
  node.textContent = message;
  node.classList.add("is-visible");
  window.clearTimeout(toast.timeout);
  toast.timeout = window.setTimeout(() => node.classList.remove("is-visible"), 2600);
}

function updateSnapshot() {
  document.querySelector("#snapshot-name").textContent = state.project.name || "Untitled adaptation";
  document.querySelector("#snapshot-audience").textContent =
    state.targetMaturity || "Chosen at inference";
  const contextPreview = state.project.context || "Mystery case adaptation brief.";
  document.querySelector("#snapshot-context").textContent =
    contextPreview.length > 150 ? `${contextPreview.slice(0, 150).trim()}...` : contextPreview;
  document.querySelector("#target-level").textContent = state.targetMaturity || "Select target";
}

function renderAssetLibrary() {
  const grid = document.querySelector("#asset-grid");
  const count = document.querySelector("#asset-count");
  if (!grid || !count) return;

  count.textContent = state.assets.length === 1 ? "1 asset" : `${state.assets.length} assets`;
  grid.innerHTML = state.assets
    .map((asset) => {
      const thumb = asset.image
        ? `<img src="${asset.image}" alt="${escapeAttr(asset.name)} reference image" />`
        : assetPlaceholderSvg(asset.placeholder);
      return `
        <article class="asset-card">
          <div class="asset-thumb">${thumb}</div>
          <div class="asset-body">
            <strong>${escapeHtml(asset.name)}</strong>
            <span class="asset-type">${escapeHtml(asset.type)}</span>
            <p>${escapeHtml(asset.notes)}</p>
            <div class="asset-actions">
              <button class="secondary-action" type="button" data-upload-asset="${asset.id}">Upload image</button>
              <button class="ghost-action" type="button" data-remove-asset="${asset.id}">Remove</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function assetPlaceholderSvg(kind = "kid-detective") {
  const base = {
    hair: "M26 31 C30 12 57 13 62 31 C56 25 45 24 35 31 Z",
    face: "M30 34 C30 22 58 22 58 34 L55 55 C53 64 35 64 33 55 Z",
    body: "M22 86 C25 68 34 60 44 60 C54 60 63 68 66 86 Z",
    accessory: "",
  };

  const variants = {
    "kid-detective": {
      hair: "M24 31 C31 9 58 11 64 30 C55 24 43 22 31 31 Z",
      face: "M29 34 C29 22 59 22 59 34 L56 56 C53 65 35 65 32 56 Z",
      body: "M20 86 C24 68 35 60 44 60 C53 60 64 68 68 86 Z",
      accessory:
        '<circle cx="37" cy="40" r="6" fill="none" stroke="#111" stroke-width="2"/><circle cx="51" cy="40" r="6" fill="none" stroke="#111" stroke-width="2"/><path d="M43 40 L45 40" stroke="#111" stroke-width="2"/><path d="M38 67 L44 76 L50 67" fill="#fff" stroke="#111" stroke-width="2"/><circle cx="44" cy="72" r="4" fill="#111"/>',
    },
    classmate: {
      hair: "M22 32 C28 12 62 13 66 35 C60 29 58 50 56 60 C47 57 35 57 28 61 C26 50 27 38 22 32 Z",
      face: "M30 35 C30 23 58 23 58 35 L55 56 C52 65 36 65 33 56 Z",
      body: "M20 86 C25 69 34 61 44 61 C54 61 63 69 68 86 Z",
      accessory:
        '<path d="M34 67 L44 80 L54 67" fill="#fff" stroke="#111" stroke-width="2"/><path d="M30 75 L58 75" stroke="#111" stroke-width="2"/>',
    },
    "teen-detective": {
      hair: "M24 31 C28 11 60 9 66 31 C58 25 50 22 40 27 C34 30 29 32 24 31 Z",
      face: "M31 34 C31 22 58 22 58 34 L55 56 C53 65 36 65 33 56 Z",
      body: "M18 86 C24 66 34 59 44 59 C55 59 64 66 70 86 Z",
      accessory:
        '<path d="M34 68 L44 77 L54 68" fill="#fff" stroke="#111" stroke-width="2"/><path d="M28 85 L36 64 L44 77 L52 64 L60 85" fill="none" stroke="#111" stroke-width="2"/>',
    },
    mentor: {
      hair: "M24 30 C31 16 58 16 64 31 C57 27 51 25 44 26 C37 25 31 27 24 30 Z",
      face: "M29 34 C29 22 59 22 59 34 L56 57 C53 66 35 66 32 57 Z",
      body: "M18 86 C23 66 34 59 44 59 C55 59 65 66 70 86 Z",
      accessory:
        '<path d="M36 48 C40 53 48 53 52 48" fill="none" stroke="#111" stroke-width="3"/><path d="M30 72 L58 72" stroke="#111" stroke-width="2"/><path d="M62 38 L74 31" stroke="#111" stroke-width="3"/>',
    },
    scientist: {
      hair: "M23 31 C29 13 60 13 65 32 L60 61 C51 56 38 56 28 62 Z",
      face: "M30 34 C30 23 58 23 58 34 L55 55 C52 64 36 64 33 55 Z",
      body: "M20 86 C25 68 34 60 44 60 C54 60 63 68 68 86 Z",
      accessory:
        '<path d="M31 68 L44 81 L57 68" fill="#fff" stroke="#111" stroke-width="2"/><path d="M37 41 L51 41" stroke="#111" stroke-width="2"/>',
    },
    shadow: {
      hair: "M20 29 C28 12 62 12 69 32 C58 28 42 24 20 29 Z",
      face: "M28 34 C28 22 60 22 60 34 L58 58 C55 68 33 68 30 58 Z",
      body: "M16 86 C22 65 34 58 44 58 C56 58 66 65 72 86 Z",
      accessory:
        '<path d="M31 40 L57 40" stroke="#fff" stroke-width="3"/><path d="M35 68 L44 80 L53 68" fill="#fff" stroke="#fff" stroke-width="2"/>',
      invert: true,
    },
    brooch: {
      hair: "",
      face: '<path d="M44 20 L64 39 L56 67 L32 67 L24 39 Z" fill="#fff" stroke="#111" stroke-width="4"/><path d="M44 20 L44 67 M24 39 L64 39 M32 67 L44 39 L56 67" stroke="#111" stroke-width="2" fill="none"/>',
      body: '<circle cx="44" cy="44" r="30" fill="none" stroke="#111" stroke-width="3"/>',
      accessory: '<path d="M23 81 C35 74 53 74 65 81" fill="none" stroke="#111" stroke-width="3"/>',
    },
  };

  const shape = { ...base, ...(variants[kind] || {}) };
  const ink = shape.invert ? "#fff" : "#111";
  const paper = shape.invert ? "#111" : "#fff";
  return `
    <svg viewBox="0 0 88 88" role="img" aria-label="Black and white manga placeholder">
      <rect x="3" y="3" width="82" height="82" rx="6" fill="${paper}" stroke="#111" stroke-width="3"/>
      <path d="M8 73 L80 15" stroke="${shape.invert ? "#444" : "#e5e5e5"}" stroke-width="6"/>
      ${
        shape.body
          ? shape.body.startsWith("<")
            ? shape.body
            : `<path d="${shape.body}" fill="${shape.invert ? "#111" : "#fff"}" stroke="${ink}" stroke-width="4"/>`
          : ""
      }
      ${shape.face.startsWith("<") ? shape.face : `<path d="${shape.face}" fill="${paper}" stroke="${ink}" stroke-width="4"/>`}
      ${shape.hair ? `<path d="${shape.hair}" fill="${ink}" stroke="${ink}" stroke-width="3"/>` : ""}
      ${kind !== "brooch" ? `<path d="M36 45 C39 43 41 43 43 45 M48 45 C51 43 53 43 56 45" stroke="${ink}" stroke-width="2" fill="none"/><path d="M38 53 C42 56 47 56 51 53" stroke="${ink}" stroke-width="2" fill="none"/>` : ""}
      ${shape.accessory}
    </svg>
  `;
}

function addAssetFromForm() {
  const name = document.querySelector("#asset-name").value.trim();
  const type = document.querySelector("#asset-type").value;
  const notes = document.querySelector("#asset-notes").value.trim();
  if (!name) {
    toast("Give the asset a name first.");
    return;
  }

  state.assets.push({
    id: `asset-${Date.now()}`,
    name,
    type,
    notes: notes || "Reference added for adaptation consistency.",
    image: null,
  });
  document.querySelector("#asset-name").value = "";
  document.querySelector("#asset-notes").value = "";
  renderAssetLibrary();
  toast(`${name} added to the project asset library.`);
}

function uploadAssetImage(file) {
  const asset = state.assets.find((item) => item.id === state.pendingAssetImageId);
  if (!asset || !file) return;

  const reader = new FileReader();
  reader.onload = () => {
    asset.image = reader.result;
    renderAssetLibrary();
    toast(`${asset.name} reference image attached.`);
  };
  reader.readAsDataURL(file);
}

function drawSamplePanel(ctx, mode = "original") {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = mode === "adapted" ? "#f8f3e8" : "#f5f1e8";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 14;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  ctx.save();
  ctx.beginPath();
  ctx.rect(34, 34, w - 68, h - 68);
  ctx.clip();

  ctx.fillStyle = mode === "adapted" ? "#43505a" : "#26272b";
  ctx.fillRect(34, 34, w - 68, h - 68);

  ctx.fillStyle = mode === "adapted" ? "#84a7ac" : "#6d7280";
  for (let i = -120; i < w; i += 44) {
    ctx.beginPath();
    ctx.moveTo(i, 75);
    ctx.lineTo(i + 140, h - 36);
    ctx.lineTo(i + 104, h - 36);
    ctx.lineTo(i - 38, 75);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = mode === "adapted" ? "#d8b54e" : "#a2513d";
  ctx.beginPath();
  ctx.moveTo(34, 480);
  ctx.lineTo(520, 388);
  ctx.lineTo(866, 470);
  ctx.lineTo(866, 586);
  ctx.lineTo(34, 586);
  ctx.closePath();
  ctx.fill();

  drawCharacter(ctx, 364, 320, mode);
  drawRival(ctx, 626, 318, mode);
  drawBubbles(ctx, mode);
  drawRain(ctx, mode);

  if (mode === "adapted") {
    drawAdaptationOverlays(ctx);
  }

  ctx.restore();
}

function drawCharacter(ctx, x, y, mode) {
  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 8;
  ctx.fillStyle = mode === "adapted" ? "#4a806d" : "#543a60";
  ctx.beginPath();
  ctx.ellipse(x, y + 112, 82, 116, -0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#e7c29b";
  ctx.beginPath();
  ctx.ellipse(x - 8, y, 72, 82, -0.16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#1c1b1a";
  ctx.beginPath();
  ctx.moveTo(x - 70, y - 42);
  ctx.quadraticCurveTo(x - 14, y - 108, x + 70, y - 40);
  ctx.lineTo(x + 38, y - 5);
  ctx.quadraticCurveTo(x - 10, y - 28, x - 68, y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 4);
  ctx.lineTo(x - 5, y - 12);
  ctx.moveTo(x + 23, y - 9);
  ctx.lineTo(x + 48, y - 3);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 18, y + 42);
  ctx.quadraticCurveTo(x + 16, y + 58, x + 42, y + 25);
  ctx.stroke();

  if (mode === "original") {
    ctx.strokeStyle = "#be3a31";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(x + 42, y + 18);
    ctx.lineTo(x + 82, y + 42);
    ctx.moveTo(x + 34, y + 36);
    ctx.lineTo(x + 72, y + 58);
    ctx.stroke();
  } else {
    ctx.strokeStyle = "#cddde0";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x + 42, y + 16);
    ctx.lineTo(x + 80, y + 35);
    ctx.moveTo(x + 35, y + 36);
    ctx.lineTo(x + 71, y + 49);
    ctx.stroke();
  }
}

function drawRival(ctx, x, y, mode) {
  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 8;
  ctx.fillStyle = mode === "adapted" ? "#35575f" : "#2f2b35";
  ctx.beginPath();
  ctx.ellipse(x, y + 110, 68, 110, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#c99f78";
  ctx.beginPath();
  ctx.ellipse(x, y + 8, 54, 64, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - 58, y + 108);
  ctx.lineTo(x - 134, y + 64);
  ctx.stroke();

  if (mode === "original") {
    ctx.fillStyle = "#1c1b1a";
    ctx.beginPath();
    ctx.moveTo(x - 158, y + 54);
    ctx.lineTo(x - 238, y + 28);
    ctx.lineTo(x - 170, y + 100);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = "#ffd35b";
    ctx.strokeStyle = "#1c1b1a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(x - 236, y + 36, 82, 30, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 211, 91, 0.35)";
    ctx.beginPath();
    ctx.arc(x - 238, y + 51, 42, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBubbles(ctx, mode) {
  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 6;
  ctx.fillStyle = "#fffdf8";
  roundBubble(ctx, 60, 68, 295, 104, 22);
  roundBubble(ctx, 498, 74, 300, 102, 22);

  ctx.fillStyle = "#1c1b1a";
  ctx.font = "800 25px sans-serif";
  wrapText(ctx, "The ledger has to reach dawn court.", 88, 108, 240, 29);
  const secondLine =
    mode === "adapted" ? "The guild will corner us if we stay here." : "You are done if the guild catches you.";
  wrapText(ctx, secondLine, 526, 112, 238, 29);

  if (mode === "original") {
    ctx.save();
    ctx.translate(140, 430);
    ctx.rotate(-0.22);
    ctx.fillStyle = "#be3a31";
    ctx.strokeStyle = "#1c1b1a";
    ctx.lineWidth = 7;
    ctx.font = "900 62px sans-serif";
    ctx.strokeText("CRACK", 0, 0);
    ctx.fillText("CRACK", 0, 0);
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(152, 422);
    ctx.rotate(-0.16);
    ctx.fillStyle = "#d78b21";
    ctx.strokeStyle = "#1c1b1a";
    ctx.lineWidth = 6;
    ctx.font = "900 58px sans-serif";
    ctx.strokeText("SKID", 0, 0);
    ctx.fillText("SKID", 0, 0);
    ctx.restore();
  }
}

function roundBubble(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
  ctx.stroke();
}

function drawRain(ctx, mode) {
  ctx.strokeStyle = mode === "adapted" ? "rgba(232, 244, 241, 0.72)" : "rgba(220, 228, 230, 0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 84; i += 1) {
    const x = (i * 71) % 860;
    const y = 44 + ((i * 43) % 520);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 20, y + 44);
    ctx.stroke();
  }
}

function drawAdaptationOverlays(ctx) {
  ctx.fillStyle = "rgba(8, 126, 139, 0.14)";
  ctx.fillRect(34, 34, 832, 552);

  ctx.fillStyle = "rgba(255, 253, 248, 0.86)";
  ctx.strokeStyle = "#087e8b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(58, 500, 270, 48, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#075b63";
  ctx.font = "800 18px sans-serif";
  ctx.fillText("Composition locked", 78, 530);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  for (const word of words) {
    const testLine = `${line}${word} `;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y);
      line = `${word} `;
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, y);
}

function copyCanvas(source, targetCtx) {
  targetCtx.clearRect(0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
  targetCtx.drawImage(source, 0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
}

function loadImageFile(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      state.sourceImage = img;
      state.usingDemoPanel = false;
      state.usedCachedAdapted = false;
      state.demoSampleId = "moonlight";
      drawUploadedImage(img, originalCtx);
      state.panelLoaded = true;
      document.querySelector("#panel-status").textContent = file.name;
      document.querySelector("#generate-transcript").disabled = false;
      toast("Panel imported. Ready for transcript generation.");
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function currentDemoSample() {
  return demoSamples[state.demoSampleId] || demoSamples.moonlight;
}

function loadDemoPanel(sampleId = "moonlight") {
  const sample = demoSamples[sampleId] || demoSamples.moonlight;
  const img = new Image();
  img.onload = () => {
    state.sourceImage = img;
    state.usingDemoPanel = true;
    state.usedCachedAdapted = false;
    state.demoSampleId = sampleId;
    state.proposalVariant = sample.proposalVariant;
    drawUploadedImage(img, originalCtx);
    state.panelLoaded = true;
    document.querySelector("#panel-status").textContent = sample.label;
    document.querySelector("#generate-transcript").disabled = false;
  };
  img.src = sample.source;
}

function drawUploadedImage(img, ctx) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = "#f5f1e8";
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  const scale = Math.min(ctx.canvas.width / img.width, ctx.canvas.height / img.height);
  const width = img.width * scale;
  const height = img.height * scale;
  const x = (ctx.canvas.width - width) / 2;
  const y = (ctx.canvas.height - height) / 2;
  ctx.drawImage(img, x, y, width, height);
  ctx.strokeStyle = "#1c1b1a";
  ctx.lineWidth = 12;
  ctx.strokeRect(18, 18, ctx.canvas.width - 36, ctx.canvas.height - 36);
}

function renderTranscriptPanelReview() {
  if (state.sourceImage) {
    drawUploadedImage(state.sourceImage, transcriptPanelCtx);
  } else {
    copyCanvas(originalCanvas, transcriptPanelCtx);
  }
  const panelStatus = document.querySelector("#panel-status").textContent;
  document.querySelector("#transcript-panel-status").textContent = panelStatus || "Review source";
}

function renderTranscript() {
  const container = document.querySelector("#transcript-lines");
  container.innerHTML = "";
  state.transcript.forEach((line, index) => {
    const isAction = /caption|narration|action/i.test(line.speaker);
    const row = document.createElement("article");
    row.className = `script-line ${isAction ? "is-action" : "is-dialogue"}`;
    const panelLabel = `Panel ${String(index + 1).padStart(2, "0")}`;
    const speakerLabel = isAction ? "Caption / action" : "Character cue";
    row.innerHTML = `
      <div class="script-meta">${panelLabel} · ${speakerLabel}</div>
      <input class="script-speaker" aria-label="Speaker ${index + 1}" value="${escapeAttr(line.speaker)}" data-transcript-speaker="${index}" />
      <textarea class="script-text" rows="${estimateTranscriptRows(line.text, isAction)}" aria-label="Line ${index + 1}" data-transcript-text="${index}">${escapeHtml(line.text)}</textarea>
    `;
    container.appendChild(row);
  });
}

function estimateTranscriptRows(text, isAction) {
  const columns = isAction ? 60 : 38;
  return Math.max(
    2,
    text.split("\n").reduce((rows, segment) => rows + Math.max(1, Math.ceil(segment.length / columns)), 1),
  );
}

function renderVisualNotes() {
  const list = document.querySelector("#visual-note-list");
  const notes = state.usingDemoPanel ? currentDemoSample().visualNotes : visualNotes;
  list.innerHTML = notes.map((note) => `<li>${escapeHtml(note)}</li>`).join("");
}

function setTranscriptLoading(isLoading) {
  const button = document.querySelector("#generate-transcript");
  state.transcriptLoading = isLoading;
  button.disabled = isLoading || !state.panelLoaded;
  button.classList.toggle("is-loading", isLoading);
  button.setAttribute("aria-busy", String(isLoading));
  button.textContent = isLoading ? "Generating transcript..." : "Generate transcript";
}

function completeTranscriptGeneration() {
  state.transcript = state.usingDemoPanel
    ? currentDemoSample().transcript.map((line) => ({ ...line }))
    : demoTranscript.map((line) => ({ ...line }));
  renderTranscriptPanelReview();
  renderTranscript();
  renderVisualNotes();
  unlockStep("transcript");
  showStep("transcript");
  setTranscriptLoading(false);
  toast("Transcript and visual notes generated.");
}

function syncTranscriptFromFields() {
  document.querySelectorAll("[data-transcript-speaker]").forEach((field) => {
    const index = Number(field.dataset.transcriptSpeaker);
    state.transcript[index].speaker = field.value;
  });
  document.querySelectorAll("[data-transcript-text]").forEach((field) => {
    const index = Number(field.dataset.transcriptText);
    state.transcript[index].text = field.value;
  });
}

function renderFixes() {
  const list = document.querySelector("#fix-list");
  const proposals = proposalSets[state.proposalVariant];
  document.querySelector("#flagged-count").textContent = String(proposals.length);
  state.selectedFixIds = new Set(proposals.map((proposal) => proposal.id));
  list.innerHTML = proposals
    .map(
      (fix) => `
        <article class="fix-card">
          <input type="checkbox" checked data-fix-id="${fix.id}" aria-label="Select ${escapeAttr(fix.title)}" />
          <div>
            <h3>${escapeHtml(fix.title)}</h3>
            <p>${escapeHtml(fix.detail)}</p>
            <div class="fix-meta">
              <span>${escapeHtml(fix.target)}</span>
              <span class="risk-${fix.risk}">${fix.risk.toUpperCase()} risk</span>
              <span>Detected: ${escapeHtml(fix.before)}</span>
              <span>Suggested edit: ${escapeHtml(fix.after)}</span>
            </div>
          </div>
          <span class="status-chip">${fix.type}</span>
        </article>
      `,
    )
    .join("");
}

function getSelectedFixes() {
  syncTranscriptFromFields();
  const selectedIds = new Set(
    [...document.querySelectorAll("[data-fix-id]")]
      .filter((input) => input.checked)
      .map((input) => input.dataset.fixId),
  );
  return proposalSets[state.proposalVariant].filter((fix) => selectedIds.has(fix.id));
}

function applySelectedFixes() {
  state.appliedFixes = getSelectedFixes();
  if (!state.appliedFixes.length) {
    toast("Select at least one proposed fix to regenerate the panel.");
    return;
  }

  state.confirmedTranscript = buildRewrittenTranscript();
  renderTranscriptConfirmation({ stream: true });
  unlockStep("confirm");
  showStep("confirm");
  toast("Rewrite loop started. Streaming candidate transcript.");
}

function generateConfirmedPanel() {
  if (state.rewriteStreaming) {
    toast("Wait for the rewrite stream to finish before regenerating the panel.");
    return;
  }
  if (state.panelGenerating) return;
  if (!state.confirmedTranscript.length) {
    state.confirmedTranscript = buildRewrittenTranscript();
  }

  setPanelGenerating(true);
  toast("Regenerating adapted panel...");
  window.setTimeout(completePanelGeneration, 5000);
}

function setPanelGenerating(isGenerating) {
  const button = document.querySelector("#confirm-transcript");
  state.panelGenerating = isGenerating;
  button.disabled = isGenerating || state.rewriteStreaming;
  button.classList.toggle("is-loading", isGenerating);
  button.setAttribute("aria-busy", String(isGenerating));
  button.textContent = isGenerating
    ? "Regenerating panel..."
    : "Confirm transcript and regenerate panel";
}

async function completePanelGeneration() {
  copyCanvas(originalCanvas, compareOriginalCtx);
  state.usedCachedAdapted = false;
  if (state.usingDemoPanel) {
    const cachedImage = await loadCachedAdaptedPanel();
    if (cachedImage) {
      drawUploadedImage(cachedImage, adaptedCtx);
      state.usedCachedAdapted = true;
    } else {
      drawUploadedImage(state.sourceImage, adaptedCtx);
      drawUserImageAdaptation(adaptedCtx, state.appliedFixes);
    }
  } else if (state.sourceImage) {
    drawUploadedImage(state.sourceImage, adaptedCtx);
    drawUserImageAdaptation(adaptedCtx, state.appliedFixes);
  } else {
    drawSamplePanel(adaptedCtx, "adapted");
  }

  renderOutput();
  unlockStep("output");
  showStep("output");
  setPanelGenerating(false);
  toast(state.usedCachedAdapted ? "First-generation adaptation loaded." : "Selected fixes applied to the regenerated panel.");
}

function loadCachedAdaptedPanel() {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = `${currentDemoSample().cached}?v=${Date.now()}`;
  });
}

function drawUserImageAdaptation(ctx, fixes) {
  ctx.save();
  ctx.fillStyle = "rgba(8, 126, 139, 0.16)";
  ctx.fillRect(18, 18, ctx.canvas.width - 36, ctx.canvas.height - 36);
  fixes.forEach((fix, index) => {
    const x = 54 + index * 36;
    const y = 54 + index * 34;
    ctx.strokeStyle = fix.type === "text" ? "#d78b21" : "#087e8b";
    ctx.fillStyle = "rgba(255, 253, 248, 0.88)";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(x, y, 250, 58, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#1c1b1a";
    ctx.font = "800 17px sans-serif";
    ctx.fillText(fix.target, x + 16, y + 35);
  });
  ctx.restore();
}

function renderOutput() {
  document.querySelector("#applied-count").textContent =
    state.usedCachedAdapted
      ? `First gen · ${state.appliedFixes.length} flags resolved`
      : state.appliedFixes.length === 1
        ? "1 fix applied"
        : `${state.appliedFixes.length} fixes applied`;

  const appliedList = document.querySelector("#applied-list");
  appliedList.innerHTML = state.appliedFixes
    .map((fix) => `<li><strong>${escapeHtml(fix.title)}</strong><br>${escapeHtml(fix.after)}</li>`)
    .join("");

  document.querySelector("#generation-source-list").innerHTML = [
    `${state.confirmedTranscript.length} transcript lines approved`,
    state.usedCachedAdapted
      ? "First-generation adapted panel used"
      : "Browser fallback adaptation preview used",
  ]
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
}

function renderTranscriptConfirmation({ stream = false } = {}) {
  renderAgentLoop(stream);

  document.querySelector("#confirm-fix-list").innerHTML = state.appliedFixes
    .map((fix) => `<li><strong>${escapeHtml(fix.title)}</strong><br>${escapeHtml(fix.after)}</li>`)
    .join("");

  document.querySelector("#original-transcript").innerHTML = state.transcript
    .map((line) => renderTranscriptLine(line))
    .join("");

  if (stream) {
    startCandidateTranscriptStream();
    return;
  }

  renderFinalTranscriptCandidate();
}

function startCandidateTranscriptStream() {
  window.clearInterval(state.rewriteStreamTimer);
  state.rewriteStreaming = true;
  const confirmButton = document.querySelector("#confirm-transcript");
  confirmButton.disabled = true;
  confirmButton.textContent = "Streaming candidate transcript...";

  const container = document.querySelector("#final-transcript");
  container.innerHTML = `
    <div class="token-stream" aria-live="polite">
      <div class="stream-kicker">Agent drafting candidate transcript</div>
      <pre id="stream-output"></pre>
      <span class="stream-cursor" aria-hidden="true"></span>
    </div>
  `;

  const output = document.querySelector("#stream-output");
  const script = state.confirmedTranscript
    .map((line) => `${line.speaker.toUpperCase()}: ${line.text}`)
    .join("\n\n");
  const chunks = chunkText(script, 4);
  let index = 0;

  state.rewriteStreamTimer = window.setInterval(() => {
    output.textContent += chunks[index] ?? "";
    index += 1;
    if (index >= chunks.length) {
      window.clearInterval(state.rewriteStreamTimer);
      state.rewriteStreaming = false;
      renderAgentLoop(false);
      renderFinalTranscriptCandidate();
      confirmButton.disabled = false;
      confirmButton.textContent = "Confirm transcript and regenerate panel";
      toast("Candidate transcript ready for artist approval.");
    }
  }, 45);
}

function renderFinalTranscriptCandidate() {
  document.querySelector("#final-transcript").innerHTML = state.confirmedTranscript
    .map((line) => renderTranscriptLine(line))
    .join("");
}

function chunkText(text, size) {
  const chunks = [];
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size));
  }
  return chunks;
}

function renderAgentLoop(isStreaming = false) {
  const selectedCount = state.appliedFixes.length;
  const target = state.targetMaturity || document.querySelector("#target-audience").value;
  const textFixes = state.appliedFixes.filter((fix) => fix.type === "text" || fix.type === "both");
  const imageFixes = state.appliedFixes.filter((fix) => fix.type === "image" || fix.type === "both");
  const highRiskCount = state.appliedFixes.filter((fix) => fix.risk === "high").length;
  const textSummary = textFixes.length
    ? `${textFixes.length} transcript issue${textFixes.length === 1 ? "" : "s"} rewritten for ${target}.`
    : "No transcript rewrite required; image-only flags stay queued for panel generation.";
  const imageSummary = imageFixes.length
    ? `${imageFixes.length} panel issue${imageFixes.length === 1 ? "" : "s"} carried forward to the image pass.`
    : "No panel-only fixes selected for this pass.";

  const steps = [
    {
      number: "01",
      title: "Issue packet received",
      detail: `${selectedCount} selected flag${selectedCount === 1 ? "" : "s"} queued, including ${highRiskCount} high-risk item${highRiskCount === 1 ? "" : "s"}.`,
      status: "Complete",
    },
    {
      number: "02",
      title: "Transcript rewrite draft",
      detail: textSummary,
      status: isStreaming ? "Streaming" : "Complete",
    },
    {
      number: "03",
      title: "Maturity and continuity check",
      detail: `${imageSummary} The candidate script is checked for rating fit, clue continuity, and panel-order alignment.`,
      status: isStreaming ? "Pending" : "Complete",
    },
    {
      number: "04",
      title: "Artist approval gate",
      detail: isStreaming
        ? "Panel regeneration is locked until the token stream finishes."
        : "Panel regeneration is paused until the artist approves this candidate transcript.",
      status: isStreaming ? "Locked" : "Waiting",
    },
  ];

  document.querySelector("#agent-loop-steps").innerHTML = steps
    .map(
      (step) => `
        <article class="agent-step ${agentStepClass(step.status)}">
          <span class="agent-step-number">${step.number}</span>
          <div>
            <div class="agent-step-head">
              <h4>${escapeHtml(step.title)}</h4>
              <span>${escapeHtml(step.status)}</span>
            </div>
            <p>${escapeHtml(step.detail)}</p>
          </div>
        </article>
      `,
    )
    .join("");
}

function agentStepClass(status) {
  if (status === "Waiting" || status === "Locked") return "is-waiting";
  if (status === "Streaming") return "is-active";
  if (status === "Pending") return "is-pending";
  return "is-complete";
}

function renderTranscriptLine(line) {
  return `<div class="final-line"><strong>${escapeHtml(line.speaker)}</strong>: ${escapeHtml(line.text)}</div>`;
}

function buildRewrittenTranscript() {
  const textFixSelected = state.appliedFixes.some((fix) => fix.type === "text" || fix.type === "both");
  if (state.usingDemoPanel && textFixSelected) {
    return currentDemoSample().confirmedTranscript.map((line) => ({ ...line }));
  }

  const rewritten = state.transcript.map((line) => ({ ...line }));
  state.appliedFixes.forEach((fix) => {
    if (fix.id === "dialogue-soften") {
      const line = rewritten.find((item) => item.text.toLowerCase().includes("stabbed"));
      if (line) line.text = fix.after;
    }
    if (fix.id === "sarcasm-shift") {
      const line = rewritten.find((item) => item.speaker.toLowerCase() === "rook");
      if (line) line.text = fix.after;
    }
    if (fix.id === "motion-sfx") {
      rewritten.push({ speaker: "SFX", text: fix.after });
    }
  });
  return rewritten;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function escapeAttr(value) {
  return escapeHtml(value).replaceAll("'", "&#039;");
}

document.querySelector("#project-form").addEventListener("submit", (event) => {
  event.preventDefault();
  state.project = {
    name: document.querySelector("#project-name").value.trim(),
    context: document.querySelector("#comic-context").value.trim(),
  };
  updateSnapshot();
  unlockStep("upload");
  showStep("upload");
  toast("Project created. Import a panel to begin.");
});

document.querySelector("#add-asset").addEventListener("click", addAssetFromForm);

document.querySelector("#asset-grid").addEventListener("click", (event) => {
  const uploadButton = event.target.closest("[data-upload-asset]");
  const removeButton = event.target.closest("[data-remove-asset]");
  if (uploadButton) {
    state.pendingAssetImageId = uploadButton.dataset.uploadAsset;
    document.querySelector("#asset-image-input").click();
  }
  if (removeButton) {
    state.assets = state.assets.filter((asset) => asset.id !== removeButton.dataset.removeAsset);
    renderAssetLibrary();
    toast("Asset removed from the project.");
  }
});

document.querySelector("#asset-image-input").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) uploadAssetImage(file);
  event.target.value = "";
});

stepButtons.forEach((button) => {
  button.addEventListener("click", () => showStep(button.dataset.stepTarget));
});

document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => showStep(button.dataset.back));
});

document.querySelector("#choose-file").addEventListener("click", () => {
  document.querySelector("#panel-file").click();
});

document.querySelector("#panel-file").addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) loadImageFile(file);
});

const uploadZone = document.querySelector("#upload-zone");
["dragenter", "dragover"].forEach((eventName) => {
  uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadZone.classList.add("is-dragging");
  });
});
["dragleave", "drop"].forEach((eventName) => {
  uploadZone.addEventListener(eventName, (event) => {
    event.preventDefault();
    uploadZone.classList.remove("is-dragging");
  });
});
uploadZone.addEventListener("drop", (event) => {
  const [file] = event.dataTransfer.files;
  if (file && file.type.startsWith("image/")) loadImageFile(file);
});

document.querySelector("#use-demo").addEventListener("click", () => {
  loadDemoPanel("moonlight");
  toast("Moonlight sample loaded.");
});

document.querySelector("#use-forest-demo").addEventListener("click", () => {
  loadDemoPanel("forest");
  toast("Forest sample loaded.");
});

document.querySelectorAll("[data-context-panel]").forEach((button) => {
  button.addEventListener("click", () => {
    const position = button.dataset.contextPanel;
    button.textContent = position === "before" ? "Before panel staged" : "After panel staged";
    button.disabled = true;
    toast(`${position === "before" ? "Before" : "After"} context panel staged for demo only.`);
  });
});

document.querySelector("#generate-transcript").addEventListener("click", () => {
  if (!state.panelLoaded || state.transcriptLoading) return;
  setTranscriptLoading(true);
  toast("Generating transcript and visual read...");
  window.setTimeout(completeTranscriptGeneration, 3000);
});

document.querySelector("#add-line").addEventListener("click", () => {
  syncTranscriptFromFields();
  state.transcript.push({ speaker: "New", text: "" });
  renderTranscript();
});

document.querySelector("#target-audience").addEventListener("change", (event) => {
  state.targetMaturity = event.target.value;
  updateSnapshot();
});

document.querySelector("#run-compliance").addEventListener("click", () => {
  syncTranscriptFromFields();
  state.targetMaturity = document.querySelector("#target-audience").value;
  updateSnapshot();
  document.querySelector("#detected-level").textContent =
    document.querySelector("#source-rating").value || "TEEN PLUS";
  state.proposalVariant = state.usingDemoPanel ? currentDemoSample().proposalVariant : 0;
  renderFixes();
  unlockStep("review");
  showStep("review");
  toast("Non-compliance detected across transcript and panel image.");
});

document.querySelector("#regenerate-proposal").addEventListener("click", () => {
  state.proposalVariant = state.usingDemoPanel
    ? currentDemoSample().proposalVariant
    : (state.proposalVariant + 1) % proposalSets.length;
  renderFixes();
  toast("Generated a new set of non-compliance flags.");
});

document.querySelector("#apply-fixes").addEventListener("click", applySelectedFixes);

document.querySelector("#confirm-transcript").addEventListener("click", generateConfirmedPanel);

document.querySelector("#new-pass").addEventListener("click", () => {
  showStep("review");
  state.proposalVariant = state.usingDemoPanel
    ? currentDemoSample().proposalVariant
    : (state.proposalVariant + 1) % proposalSets.length;
  renderFixes();
  toast("New issue pass ready for review.");
});

document.querySelector("#export-brief").addEventListener("click", () => {
  const brief = [
    `Project: ${state.project.name}`,
    `Target maturity: ${state.targetMaturity || document.querySelector("#target-audience").value}`,
    `Context: ${state.project.context}`,
    `Assets: ${state.assets.map((asset) => `${asset.name} (${asset.type})`).join(", ") || "None"}`,
    "",
    "Applied fixes:",
    ...state.appliedFixes.map((fix) => `- ${fix.title}: ${fix.after}`),
  ].join("\n");
  navigator.clipboard
    .writeText(brief)
    .then(() => toast("Review brief copied to clipboard."))
    .catch(() => toast("Review brief ready, but clipboard permission was unavailable."));
});

loadDemoPanel();
document.querySelector("#panel-status").textContent = "Sample preview";
renderAssetLibrary();
updateSnapshot();
showStep("project");
