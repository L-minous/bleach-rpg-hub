# bleach-rpg-hub# Bleach RPG Hub (SillyTavern Extension)

A mobile-first Bleach RPG overlay built for SillyTavern on Android Chrome.

## Features
- **System Tab**: Editable Bleach stats (`Reiatsu`, `Strength`, `Speed`, `Kido`, `Zanjutsu`, `Hakuda`, `Hohō`, `Defense`), World Rules editor, and automatic prompt injection via `setExtensionPrompt`.
- **World Tab**: Interactive SVG realm atlas (Seireitei, Rukongai, Hueco Mundo, Soul King's Palace, Hell, Karakura Town) with sub-location maps and one-tap `TRAVEL` commands.
- **Cast Tab**: Scans SillyTavern Lorebooks/World Info using your active AI into validated JSON profiles, compresses device portraits to `128×128` base64, sets chat colours, and formats `Name: "Dialogue"` lines in chat without modifying saved chat text.
- **Progression Tab**: Built-in Bleach race paths (`Soul Reaper`, `Hollow`, `Human`, `Quincy`, `Fullbringer`, `Visored`) plus a Custom Race stage builder injected directly into AI context.

## Installation (GitHub URL)
1. Upload `manifest.json`, `index.js`, `style.css`, and `README.md` to the root of a public GitHub repository.
2. Open SillyTavern in Chrome on your phone (or desktop).
3. Go to **Extensions** (stacked blocks icon) → **Install extension**.
4. Paste your GitHub repository URL (e.g. `https://github.com/YOUR_USERNAME/bleach-rpg-hub`) and tap **Save / Install**.
5. Reload the SillyTavern page. Tap the glowing floating round blade button in the bottom-right corner (or run `/bleach-hub` in chat) to open the overlay.

## Manual Installation (Optional)
Place `manifest.json`, `index.js`, and `style.css` inside:
`SillyTavern/public/scripts/extensions/third-party/bleach-rpg-hub/`
and refresh SillyTavern.
