import * as THREE from 'three';

export function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 6) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  const visible = lines.slice(0, maxLines);
  visible.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  return visible.length;
}

export function createCanvasTexture(
  {
    width = 512,
    height = 256,
    background = '#1c1917',
    borderColor = null,
    borderWidth = 4,
    radius = 16,
  },
  drawFn
) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (background) {
    ctx.fillStyle = background;
    drawRoundedRect(ctx, 2, 2, width - 4, height - 4, radius);
    ctx.fill();
  }

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = borderWidth;
    drawRoundedRect(
      ctx,
      borderWidth / 2 + 1,
      borderWidth / 2 + 1,
      width - borderWidth - 2,
      height - borderWidth - 2,
      radius
    );
    ctx.stroke();
  }

  if (drawFn) drawFn(ctx, width, height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
