# Mya Chel — Portfolio

A complete static interactive portfolio for GitHub Pages. No framework, package installation, build command, backend, or API key is needed.

## Publish on GitHub Pages

1. Keep a backup of your existing website (or create a backup branch) before replacing it.
2. Extract this ZIP. Upload the **extracted contents** to the GitHub Pages repository root, so `index.html`, `style.css`, `script.js`, `case-sketches.js`, `.nojekyll` and the `assets/` directory are at the top level.
3. Commit the files, preserving the `assets/` directory structure.

If GitHub Pages is already configured for this repository, leave its settings unchanged. Otherwise, go to the repository's Settings → Pages, choose Deploy from a branch, select the branch containing these files (normally `main`) and the root folder, then save. Wait for the Pages deployment to finish.

## Edit locally

- `index.html`: structure, text, inline vector illustrations and hero art
- `style.css`: layout, typography, responsive styling, and animations
- `script.js`: drawing, character customization, paper toss, scroll motion, and work dialogs
- `case-sketches.js`: conceptual case study illustrations
- `assets/`: portrait, character sprite sheet, self-hosted fonts and font licenses

For the full interactive experience, preview the extracted website through a local HTTP server, such as VS Code Live Server or `python3 -m http.server 8000` in the extracted directory.

## Before making the site public

Review the case study descriptions, links, and conceptual illustrations for any employer or client confidentiality concerns. The site uses line-art representations rather than original project screenshots. The portrait and character art are included in the asset directory.

The Caveat and DM Sans font license texts are included in `assets/fonts/`.
