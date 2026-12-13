# No BS QR · Figma plugin

The No BS QR builder as a private Figma plugin. Same tool as the site, but saving becomes **Place on canvas**: the QR code lands next to your selection as an editable vector, or as a PNG image.

- No network access. The QR library and fonts are built into `ui.html`, so nothing leaves Figma.
- Works in Figma Design and FigJam. Follows Figma's light or dark theme.

## Build
`ui.html` is generated from the site. After `node scripts/build.mjs`, run:

    npm i qrcode-generator@1.4.4 @fontsource-variable/archivo @fontsource/geist-mono --prefix /tmp/nm
    node scripts/build-figma.mjs /tmp/nm/node_modules

## Test
Figma desktop app › Plugins › Development › Import plugin from manifest… › pick `manifest.json`.

## Publish privately
Plugins › Manage plugins › No BS QR › Publish › Publish to: your organisation. Paste the ID Figma gives you into `"id"` in `manifest.json`.

Assets for the listing are in `assets/`: `icon-128.png` (and `icon-512.png`), `cover-1920x1080.png`.
