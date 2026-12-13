# HYROX_QR CODE GENERATOR · Figma plugin

A HYROX-branded build of No BS QR for the HYROX Figma organisation. Same builder as the site, locked to one on-brand style (square modules, square corners, black and white presets), set in Brutal with the HYROX wordmark. Saving becomes **Place on canvas**: a vector or a PNG next to your selection. No network access.

## Not in this repo
Brutal Type and the HYROX wordmark are HYROX brand assets, so the built `ui.html` and the listing images in `assets/` are git-ignored. To build, keep a private brand folder with `brutal-light.woff2`, `brutal-regular.woff2`, `brutal-medium.woff2`, `brutal-bold.woff2` and `hyrox-wordmark.svg`, then after `node scripts/build.mjs`:

    npm i qrcode-generator@1.4.4 --prefix /tmp/nm
    node scripts/build-figma.mjs /tmp/nm/node_modules /path/to/hyrox-brand

## Test and publish
Figma desktop › Plugins › Development › Import plugin from manifest… › `manifest.json`. Publish from Manage plugins in development, to the HYROX organisation only, and paste the ID into `"id"`.
