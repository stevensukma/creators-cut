# Agent Notes

## Project Overview

This repository contains a static browser prototype for a comic-panel adaptation workflow. The core experience lives in `index.html`, `styles.css`, and `app.js`; generated examples and source references live under `assets/` and `output/revisions/`.

## Local Development

Serve the repository root when testing UI changes:

```bash
python3 -m http.server 5180
```

Then open `http://localhost:5180`.

## Coding Guidelines

- Keep the app dependency-free unless a task clearly requires adding a package.
- Preserve the single-page static structure unless the user asks for a framework migration.
- Match the existing visual language: editorial, dense, comic-production focused, with restrained panels and clear workflow states.
- Keep generated revision assets in `output/revisions/` when they are part of the demo evidence.
- Do not commit local browser automation logs, `.DS_Store`, dependency folders, or editor settings.

## Verification

For UI edits, run the local server and inspect the page in a browser at desktop and mobile widths. Confirm that the workflow buttons, file upload paths, demo panel loading, and output comparison still behave as expected.
