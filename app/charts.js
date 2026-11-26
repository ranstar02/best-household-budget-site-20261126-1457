// Hearth & Ledger — small canvas charts, drawn by hand, no libraries.
// Donut: share of spending per category. Bars: spending across six months.

function setupCanvas(canvas, cssWidth, cssHeight) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(cssWidth * ratio);
  canvas.height = Math.round(cssHeight * ratio);
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';
  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

export function drawDonut(canvas, slices, opts) {
  const size = (opts && opts.size) || 220;
  const thickness = (opts && opts.thickness) || 34;
  const ctx = setupCanvas(canvas, size, size);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 6;
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  ctx.clearRect(0, 0, size, size);
  if (total <= 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius - thickness / 2, 0, Math.PI * 2);
    ctx.strokeStyle = '#e3dac6';
    ctx.lineWidth = thickness;
    ctx.stroke();
    return;
  }
  let start = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - thickness / 2, start, start + sweep);
    ctx.strokeStyle = slice.color;
    ctx.lineWidth = thickness;
    ctx.stroke();
    start += sweep;
  }
  // Centre label: the total, in the family's serif.
  ctx.fillStyle = '#2b2b26';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText('$' + Math.round(total).toLocaleString('en-US'), cx, cy - 10);
  ctx.fillStyle = '#5c5648';
  ctx.font = '12px -apple-system, "Segoe UI", sans-serif';
  ctx.fillText(opts && opts.centreLabel ? opts.centreLabel : 'spent in Nov', cx, cy + 14);
}

export function drawBars(canvas, points, opts) {
  const width = (opts && opts.width) || 640;
  const height = (opts && opts.height) || 260;
  const ctx = setupCanvas(canvas, width, height);
  ctx.clearRect(0, 0, width, height);
  const padLeft = 52;
  const padBottom = 28;
  const padTop = 14;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const max = Math.max.apply(null, points.map((p) => p.value)) * 1.08;
  const n = points.length;
  const slot = plotW / n;
  const barW = Math.min(54, slot * 0.58);

  // Gridlines + value labels.
  ctx.font = '12px -apple-system, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let g = 0; g <= 4; g++) {
    const v = (max / 4) * g;
    const y = padTop + plotH - (v / max) * plotH;
    ctx.strokeStyle = g === 0 ? '#c9bfa4' : '#e9e1cd';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padLeft, y);
    ctx.lineTo(width - 16, y);
    ctx.stroke();
    ctx.fillStyle = '#8a8371';
    ctx.fillText('$' + Math.round(v).toLocaleString('en-US'), padLeft - 8, y);
  }

  // Bars. The current month is terracotta; earlier months are sage.
  points.forEach((point, i) => {
    const barH = (point.value / max) * plotH;
    const x = padLeft + i * slot + (slot - barW) / 2;
    const y = padTop + plotH - barH;
    ctx.fillStyle = point.highlight ? '#c96f4a' : '#4a7c59';
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, [5, 5, 0, 0]);
    ctx.fill();
    ctx.fillStyle = '#2b2b26';
    ctx.textAlign = 'center';
    ctx.font = '700 12px -apple-system, "Segoe UI", sans-serif';
    ctx.fillText('$' + point.value.toLocaleString('en-US'), x + barW / 2, y - 9);
    ctx.fillStyle = '#5c5648';
    ctx.font = '12px -apple-system, "Segoe UI", sans-serif';
    ctx.fillText(point.label, x + barW / 2, padTop + plotH + 16);
  });
}
