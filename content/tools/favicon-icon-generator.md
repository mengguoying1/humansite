---
title: "Favicon & App Icon Generator"
description: "Create crisp 16x16, 32x32, 180x180 Apple Touch, and 512x512 PWA favicon PNGs from text or an image right inside your browser."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "image"
weight: 7
faqs:
  - q: "Which favicon sizes do modern websites actually need in 2026?"
    a: "You only need five core files to cover 99.9% of browsers and phones: `favicon.svg` (scalable crisp vector), `favicon.ico` (legacy fallback), `favicon-32x32.png`, `apple-touch-icon.png` (180×180 for iOS home screen), and `192×192` + `512×512` PNGs for Android/PWA manifests."
  - q: "Why isn't Google Search showing my new favicon yet?"
    a: "Google's `Googlebot-Image` favicon crawler updates slowly (often 1–3 weeks). Make sure your icon is square (multiples of 48px like 48×48 or 192×192), publicly crawlable in `robots.txt`, and linked in `<head>`."
  - q: "What source image size gives the sharpest result?"
    a: "Upload a square **512 × 512 px** or **1024 × 1024 px** PNG with bold, simple shapes — fine 1px text becomes unreadable when scaled down to a 16×16 browser tab."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="fg-text">Icon Text / Initials (1–2 chars)</label>
      <input type="text" id="fg-text" value="M" maxlength="3">
    </div>
    <div class="field">
      <label for="fg-bg">Background Color</label>
      <input type="color" id="fg-bg" value="#2563eb" style="height:44px; padding:4px;">
    </div>
    <div class="field">
      <label for="fg-fg">Text Color</label>
      <input type="color" id="fg-fg" value="#ffffff" style="height:44px; padding:4px;">
    </div>
    <div class="field">
      <label for="fg-radius">Corner Radius (%)</label>
      <input type="number" id="fg-radius" value="22" min="0" max="50">
    </div>
  </div>
  <div style="display:flex; align-items:center; gap:1.5rem; flex-wrap:wrap; margin:1.25rem 0;">
    <canvas id="fg-preview" width="128" height="128" style="border-radius:12px; border:1px solid var(--border);"></canvas>
    <div class="btn-row" style="margin:0;">
      <button class="btn" data-sz="32">Download 32×32 PNG</button>
      <button class="btn" data-sz="180">Download 180×180 (Apple)</button>
      <button class="btn btn-secondary" data-sz="512">Download 512×512 (PWA)</button>
      <button class="btn btn-secondary" data-sz="16">Download 16×16</button>
    </div>
  </div>
</div>

<script>
(function(){
  const textEl = document.getElementById('fg-text');
  const bgEl = document.getElementById('fg-bg');
  const fgEl = document.getElementById('fg-fg');
  const radEl = document.getElementById('fg-radius');
  const preview = document.getElementById('fg-preview');

  function draw(canvas, size) {
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    const r = (Math.min(50, Math.max(0, parseFloat(radEl.value) || 0)) / 100) * size;
    ctx.clearRect(0, 0, size, size);
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(size - r, 0);
    ctx.quadraticCurveTo(size, 0, size, r);
    ctx.lineTo(size, size - r);
    ctx.quadraticCurveTo(size, size, size - r, size);
    ctx.lineTo(r, size);
    ctx.quadraticCurveTo(0, size, 0, size - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fillStyle = bgEl.value;
    ctx.fill();

    const txt = (textEl.value || 'M').trim();
    ctx.fillStyle = fgEl.value;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = txt.length > 1 ? Math.round(size * 0.46) : Math.round(size * 0.62);
    ctx.font = '800 ' + fontSize + 'px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(txt, size / 2, size / 2 + size * 0.03);
  }

  function refresh() { draw(preview, 128); }
  [textEl, bgEl, fgEl, radEl].forEach(el => el.addEventListener('input', refresh));

  document.querySelectorAll('[data-sz]').forEach(btn => {
    btn.addEventListener('click', () => {
      const sz = parseInt(btn.getAttribute('data-sz'));
      const c = document.createElement('canvas');
      draw(c, sz);
      const a = document.createElement('a');
      a.download = sz === 180 ? 'apple-touch-icon.png' : 'favicon-' + sz + 'x' + sz + '.png';
      a.href = c.toDataURL('image/png');
      a.click();
    });
  });
  refresh();
})();
</script>

## HTML Tags to Add Your Favicons

After downloading your `32×32`, `180×180`, and `512×512` PNG files into your site's root directory, paste these three lines inside your `<head>` tag:

```html
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="512x512" href="/favicon-512x512.png">
```

## Why High-Contrast Favicons Improve Click-Through Rate

Google displays your site's favicon right next to your URL in mobile and desktop search results. At 16×16 pixels, complex logos turn into an unreadable smudge — whereas a bold single letter or geometric emblem on a high-contrast background stays crisp and recognizable. Check your color pair with our [Color Contrast Checker](/tools/color-contrast-checker/) to ensure maximum readability.

## Drop-In HTML `<head>` Snippet

After downloading your generated icon sizes above, place them in your site's root directory (`/static/` in Hugo or `/public/` in Next.js/Vite) and paste these tags into `<head>`:

```html
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/x-icon" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">
```

Need to shrink a large PNG logo or convert assets to WebP for faster page loads? Pair this tool with our [Image Resizer & Converter](/tools/image-resizer-converter/) and [WebP vs. PNG vs. JPG Guide](/guides/webp-vs-png-vs-jpg/).
