// Builds the Figma plugin UI (figma-plugin/ui.html) from the English homepage.
// Run after scripts/build.mjs:  node scripts/build-figma.mjs <node_modules folder>
// The node_modules folder must hold qrcode-generator@1.4.4, @fontsource-variable/archivo and @fontsource/geist-mono.
//
// The plugin has no network access, so the QR library and both fonts are built into the HTML.
// Saving becomes "Place on canvas": a vector (SVG) or an image (PNG) node, sent to code.js.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const NM = process.argv[2];
if (!NM) throw new Error('Usage: node scripts/build-figma.mjs <node_modules folder>');

let s = readFileSync(join(ROOT, 'index.html'), 'utf8');
const b64 = (p) => readFileSync(join(NM, p)).toString('base64');

function rep(a, b, what) {
  if (!s.includes(a)) throw new Error('Figma build: could not find ' + what);
  s = s.split(a).join(b);
}
function drop(re, what) {
  const before = s.length;
  s = s.replace(re, '');
  if (s.length === before) throw new Error('Figma build: could not find ' + what);
}

// --- head: no SEO, no external requests ---
drop(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/, 'structured data');
s = s.replace(/<link rel="(?:canonical|alternate|icon|apple-touch-icon|manifest|preconnect)"[^>]*>\n?/g, '');
s = s.replace(/<meta (?:name|property)="(?:description|keywords|robots|author|application-name|theme-color|og:[^"]*|twitter:[^"]*)"[^>]*>\n?/g, '');
const fonts = `<style>
@font-face{font-family:"Archivo";src:url(data:font/woff2;base64,${b64('@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2')}) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:block}
@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${b64('@fontsource/geist-mono/files/geist-mono-latin-400-normal.woff2')}) format("woff2");font-weight:400;font-display:block}
@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${b64('@fontsource/geist-mono/files/geist-mono-latin-500-normal.woff2')}) format("woff2");font-weight:500;font-display:block}
@font-face{font-family:"Geist Mono";src:url(data:font/woff2;base64,${b64('@fontsource/geist-mono/files/geist-mono-latin-600-normal.woff2')}) format("woff2");font-weight:600;font-display:block}
</style>`;
drop(/<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/, 'Google Fonts link');
s = s.replace('</head>', fonts + '\n</head>');
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>',
  '<script>\n' + readFileSync(join(NM, 'qrcode-generator/qrcode.js'), 'utf8') + '\n</script>', 'QR library script tag');
s = s.replace(/<title>[^<]*<\/title>/, '<title>No BS QR</title>');

// zip and PDF are not used in Figma, so their loaders point nowhere
s = s.replace(/const LIBS=\{[^}]*\};/, "const LIBS={};");

// --- body: only the tool ---
drop(/\s*<a class="langflip"[\s\S]*?<\/a>/, 'language switch');
drop(/\s*<nav class="more"[\s\S]*?<\/nav>/, 'page links');
drop(/\s*<a class="lang"[^>]*>[^<]*<\/a>/, 'footer language link');
s = s.replace(/\s*<section class="faq about"[\s\S]*?<\/section>/g, '');
drop(/\s*<section class="faq howto"[\s\S]*?<\/section>/, 'how-to section');
drop(/\s*<section class="faq"[\s\S]*?<\/section>/, 'FAQ section');
// the language switch script is not needed
drop(/<script>\n\/\* Language switch\.[\s\S]*?<\/script>/, 'language switch script');

// --- Export becomes Place ---
rep('<h2 id="h4w"><span>5</span>Export</h2><small>Several formats arrive as one .zip</small>',
  '<h2 id="h4w"><span>5</span>Place</h2><small>Lands next to your selection</small>', 'Export heading');
rep('<label class="k" for="fname">File name</label>', '<label class="k" for="fname">Layer name</label>', 'file name label');
rep('<label class="k" for="size">Image size</label>', '<label class="k" for="size">Size</label>', 'size label');
s = s.replace(/<div class="field"><span class="k">Formats<\/span>[\s\S]*?<\/div><\/div>/, `<div class="field"><span class="k">Place as</span>
            <div class="seg" role="group" aria-label="Place as">
              <button type="button" data-fmt="svg" aria-pressed="true">Vector</button>
              <button type="button" data-fmt="png" aria-pressed="false">Image</button>
            </div>
            <span class="note">Vector stays editable and sharp at any size. Image is a PNG at the size above.</span></div>`);
if (!s.includes('aria-label="Place as"')) throw new Error('Figma build: could not find format chips');
rep('Your content never leaves this page.', 'Your content never leaves this plugin.', 'privacy line');
rep("size:1024,name:''", "size:512,name:''", 'default size');
rep('<option value="512">512 px</option>', '<option value="512" selected>512 px</option>', '512 option');
rep(`  $$('[data-fmt]').forEach(b=>b.addEventListener('click',()=>{
    const f=b.dataset.fmt, order=['svg','png','jpg','webp','pdf'];
    S.fmts=S.fmts.includes(f)?S.fmts.filter(x=>x!==f):S.fmts.concat(f);
    S.fmts.sort((a,c)=>order.indexOf(a)-order.indexOf(c)); render();
  }));`, `  $$('[data-fmt]').forEach(b=>b.addEventListener('click',()=>{ S.fmts=[b.dataset.fmt]; render(); }));`, 'format toggle');
rep("const label = n===0?'Pick a format':'Download';", "const label = 'Place on canvas';", 'button label');
rep("const dfmt = !current||n===0?'':n===1?'.'+S.fmts[0]:'.zip';", "const dfmt = !current?'':(S.fmts[0]==='png'?'image':'vector');", 'button tag');
rep('<span aria-hidden="true">↓</span></button>', '<span aria-hidden="true">+</span></button>', 'button arrow');
rep(`  $$('[data-dl]').forEach(b=>{ b.addEventListener('click',doDownload); b.addEventListener('pointerenter',warmLibs); b.addEventListener('focus',warmLibs); b.addEventListener('touchstart',warmLibs,{passive:true}); });`,
`  /* Figma: hand the QR code to code.js, which places it on the canvas */
  const toFigma=msg=>parent.postMessage({pluginMessage:msg},'*');
  async function sendPng(){
    const blob=await toBlob(canvasFor(current,'png'),'image/png');
    toFigma({type:'place-png',bytes:new Uint8Array(await blob.arrayBuffer()),name:fileBase(),size:Number(S.size)});
  }
  async function doPlace(){
    if(!current) return;
    try{
      if((S.fmts[0]||'svg')==='svg') toFigma({type:'place-svg',svg:current.svg,name:fileBase(),size:Number(S.size)});
      else await sendPng();
      setStatus('Placed on your canvas.');
    }catch(e){ setStatus((e&&e.message)||'Something went wrong while placing the QR code.'); }
  }
  window.addEventListener('message',e=>{
    const m=e.data&&e.data.pluginMessage; if(!m) return;
    if(m.type==='svg-failed'&&current){ sendPng(); setStatus('Placed as an image: Figma could not read this one as a vector.'); }
    if(m.type==='theme') applyTheme();
  });
  $$('[data-dl]').forEach(b=>b.addEventListener('click',doPlace));`, 'download wiring');

// --- theme: follow Figma's light or dark UI ---
rep('<script>\n(function(){', `<script>
function applyTheme(){ const d=document.documentElement; d.setAttribute('data-theme', d.classList.contains('figma-dark')?'dark':'light'); }
applyTheme(); new MutationObserver(applyTheme).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
</script>
<script>
(function(){`, 'main script start');

// --- layout for a narrow panel: preview on top, actions pinned to the bottom ---
const css = `<style>
/* Figma plugin panel */
.wrap{padding:12px 12px 112px!important;max-width:none}
header,footer .gh{display:none!important}
footer>span{color:var(--stone)}
.layout,.widgets{grid-template-columns:1fr!important;gap:12px}
.preview{display:block!important;position:static!important;order:-1}
.preview .dl-area,.preview .meta{display:none!important}
.preview .stage{padding:14px}
.frame{max-width:200px}
.w-head{padding:10px 12px}.w-body{padding:12px;gap:12px}
.dock{display:grid!important;position:fixed;left:0;right:0;bottom:0;z-index:10;background:var(--card);border-top:1px solid var(--ink);padding:10px 12px;
  grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)!important;grid-template-areas:"info info" "copy dl"!important;gap:8px}
.dock .thumb{display:none!important}
.dock .info{grid-area:auto!important;grid-column:1 / -1!important;grid-row:1;display:flex;gap:8px;align-items:baseline;min-width:0;white-space:nowrap;font-size:11px}
.dock .info b{font-weight:500;overflow:hidden;text-overflow:ellipsis;flex:none;max-width:55%}
.dock .info span{color:var(--stone);overflow:hidden;text-overflow:ellipsis;min-width:0}
.dock .copybtn{grid-area:auto!important;grid-column:1;grid-row:2;padding:10px 8px}
.dock .primary{grid-area:auto!important;grid-column:2;grid-row:2;justify-content:space-between;padding:12px 14px;font-size:12px}
.dock.big{grid-template-areas:"info info" "copy dl"!important}
footer{margin-top:16px;padding-top:12px;font-size:10px}
.tiles{grid-template-columns:repeat(4,minmax(0,1fr))}
</style>`;
s = s.replace('</head>', css + '\n</head>');

if (/https?:\/\/(?:cdnjs|fonts\.g)/.test(s.replace(/<a [^>]*>/g, ''))) throw new Error('Figma build: an external request is left in the page');
writeFileSync(join(ROOT, 'figma-plugin/ui.html'), s);
console.log('wrote figma-plugin/ui.html', Math.round(s.length / 1024) + ' KB');
