// HYROX QR · Figma plugin (built on No BS QR)
// The UI (ui.html) makes the QR code; this file only places it on the canvas.

figma.showUI(__html__, { width: 440, height: 760, themeColors: true, title: 'HYROX_QR CODE GENERATOR' });

// Put a new node next to the current selection, or in the middle of the viewport.
function place(node) {
  const sel = figma.currentPage.selection;
  if (sel.length) {
    let right = -Infinity, top = Infinity;
    for (const n of sel) {
      const b = n.absoluteBoundingBox || { x: n.x, y: n.y, width: n.width, height: 0 };
      right = Math.max(right, b.x + b.width);
      top = Math.min(top, b.y);
    }
    node.x = right + 40;
    node.y = top;
  } else {
    const c = figma.viewport.center;
    node.x = Math.round(c.x - node.width / 2);
    node.y = Math.round(c.y - node.height / 2);
  }
  figma.currentPage.appendChild(node);
  figma.currentPage.selection = [node];
  figma.viewport.scrollAndZoomIntoView([node]);
}

function fit(node, size) {
  if (!size || !node.width) return;
  const k = size / node.width;
  if (Math.abs(k - 1) > 0.001) node.rescale(k);
}

figma.ui.onmessage = (msg) => {
  if (!msg || !msg.type) return;

  if (msg.type === 'place-svg') {
    let node;
    try { node = figma.createNodeFromSvg(msg.svg); }
    catch (e) { figma.ui.postMessage({ type: 'svg-failed' }); return; }
    node.name = msg.name || 'QR code';
    fit(node, msg.size);
    place(node);
    figma.notify('QR code placed as a vector');
  }

  if (msg.type === 'place-png') {
    const img = figma.createImage(new Uint8Array(msg.bytes));
    const size = msg.size || 512;
    const node = figma.createRectangle();
    node.name = msg.name || 'QR code';
    node.resize(size, size);
    node.fills = [{ type: 'IMAGE', scaleMode: 'FILL', imageHash: img.hash }];
    place(node);
    figma.notify('QR code placed as an image');
  }
};
