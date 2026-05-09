# Creator's Cut

Creator's Cut is a browser-based prototype for adapting comic panels to a target maturity rating while preserving story intent, panel structure, character acting, and clue readability.

The demo walks through an editorial workflow:

1. Create an adaptation project and define the source maturity.
2. Import or load a demo comic panel.
3. Review transcript extraction and panel notes.
4. Select safety fixes.
5. Confirm a rewrite plan.
6. Compare the regenerated panel against the source.

## Project Structure

- `index.html` - Main application markup.
- `styles.css` - Responsive UI styling.
- `app.js` - Client-side workflow state and interactions.
- `assets/` - Character references and source panel assets.
- `output/revisions/` - Generated revision outputs, prompts, and transcripts.
- `scripts/generate-first-revision.mjs` - Node script for generating a first revision payload.

## Run Locally

This is a static app. Serve the repository root with any local web server:

```bash
python3 -m http.server 5180
```

Then open:

```text
http://localhost:5180
```

## Revision Script

The package includes helper scripts:

```bash
npm run revision:first
npm run revision:first:mock
npm run revision:fal
```

Use the mock script when you want to exercise the revision flow without relying on external generation services.
Use the FAL script when you want to regenerate a panel from an existing source image and revision prompt:

```bash
FAL_KEY="..." npm run revision:fal
```

The FAL script defaults to `assets/panels/not-for-kids-source-panel-bw.png`, `output/revisions/not-for-kids-revision-prompt.txt`, and FAL's `openai/gpt-image-2/edit` endpoint, then writes timestamped outputs under `output/revisions/`. Pass `-- --input <file-or-dir>`, `-- --prompt <prompt-file>`, `-- --model <fal-model-id>`, `-- --image-size <size>`, or `-- --quality <quality>` to override those defaults. Add `-- --update-cache true` only when you want to overwrite the stable cached FAL output.

## Notes

- Generated revision artifacts are intentionally kept under `output/revisions/` so demo results can be reviewed and committed.
- Local browser automation logs, machine metadata, dependency folders, and editor settings are ignored by Git.
