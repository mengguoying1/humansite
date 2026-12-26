---
title: "Image Resizer & Format Converter"
description: "Resize images to exact pixel dimensions with aspect-ratio lock and convert between WebP, PNG, and JPG locally in your browser."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "image"
weight: 6
faqs:
  - q: "Will resizing an image distort its proportions?"
    a: "Not when **Lock Aspect Ratio** is enabled — entering a new width automatically computes the exact proportional height so portraits and product photos never look stretched."
  - q: "What happens to transparent PNG backgrounds when converting to JPEG?"
    a: "JPEG does not support alpha transparency. This converter fills transparent pixels with clean solid white (`#FFFFFF`) instead of turning them black."
  - q: "Should I resize before or after compressing?"
    a: "Always **resize dimensions first**. Shrinking a 4000px phone photo down to 1400px cuts 88% of raw pixels before compression even runs."
---

<div class="tool-box">
  <div class="dropzone" id="ir-drop">
    <strong>Click to choose an image</strong> or drag &amp; drop JPG, PNG, WebP, or GIF<br>
    <span style="font-size:0.84rem; color:var(--text-muted);">100% browser-based resizing and conversion.</span>
    <input type="file" id="ir-file" accept="image/*" style="display:none;">
  </div>

  <div class="tool-grid" style="margin-top:1.1rem;">
    <div class="field">
      <label for="ir-w">Target Width (px)</label>
      <input type="number" id="ir-w" min="1" max="8000" placeholder="Width">
    </div>
    <div class="field">
      <label for="ir-h">Target Height (px)</label>
      <input type="number" id="ir-h" min="1" max="8000" placeholder="Height">
    </div>
    <div class="field">
      <label for="ir-fmt">Convert To</label>
      <select id="ir-fmt">
        <option value="image/png">PNG</option>
        <option value="image/jpeg">JPG</option>
        <option value="image/webp">WebP</option>
      </select>
    </div>
    <div class="field" style="display:flex; align-items:flex-end;">
      <label style="display:flex; align-items:center; gap:0.45rem; cursor:pointer; margin-bottom:0.65rem;">
        <input type="checkbox" id="ir-lock" checked> Lock Aspect Ratio
      </label>
    </div>
  </div>

  <div class="btn-row">
    <button class="btn" id="ir-go">Resize &amp; Convert</button>
    <button class="btn btn-secondary" data-preset="1200x630">OG Social (1200×630)</button>
    <button class="btn btn-secondary" data-preset="1080x1080">Square (1080×1080)</button>
    <button class="btn btn-secondary" data-preset="1920x1080">Full HD (1920×1080)</button>
  </div>

  <div id="ir-out" style="display:none; margin-top:1rem;">
    <div class="result-grid">
      <div class="result-card">
        <div class="result-label">Original</div>
        <div class="result-value" id="ir-orig-dim">-</div>
      </div>
      <div class="result-card highlight">
        <div class="result-label">New Dimensions</div>
        <div class="result-value" id="ir-new-dim">-</div>
      </div>
      <div class="result-card">
        <div class="result-label">Output File Size</div>
        <div class="result-value" id="ir-size">-</div>
      </div>
    </div>
    <div class="btn-row" style="margin-top:1rem;">
      <a class="btn" id="ir-dl" download="resized.png">Download Resized Image</a>
    </div>
  </div>
</div>

<script>
(function(){
  const drop = document.getElementById('ir-drop');
  const inp = document.getElementById('ir-file');
  const wEl = document.getElementById('ir-w');
  const hEl = document.getElementById('ir-h');
  const lockEl = document.getElementById('ir-lock');
  const fmtEl = document.getElementById('ir-fmt');
  let imgObj = null, ratio = 1, baseName = 'image';

  drop.addEventListener('click', () => inp.click());
  drop.addEventListener('dragover', e => { e.preventDefault(); });
  drop.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); });
  inp.addEventListener('change', e => { if (e.target.files[0]) load(e.target.files[0]); });

  function load(file) {
    baseName = file.name.replace(/\.[^.]+$/, '');
    const r = new FileReader();
    r.onload = ev => {
      const i = new Image();
      i.onload = () => {
        imgObj = i; ratio = i.width / i.height;
        wEl.value = i.width; hEl.value = i.height;
        document.getElementById('ir-orig-dim').textContent = i.width + ' × ' + i.height;
        render();
      };
      i.src = ev.target.result;
    };
    r.readAsDataURL(file);
  }

  wEl.addEventListener('input', () => {
    if (lockEl.checked && imgObj && wEl.value) hEl.value = Math.max(1, Math.round(parseFloat(wEl.value) / ratio));
  });
  hEl.addEventListener('input', () => {
    if (lockEl.checked && imgObj && hEl.value) wEl.value = Math.max(1, Math.round(parseFloat(hEl.value) * ratio));
  });

  document.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [pw, ph] = btn.getAttribute('data-preset').split('x');
      lockEl.checked = false;
      wEl.value = pw; hEl.value = ph;
      render();
    });
  });

  function render() {
    if (!imgObj) return;
    const w = Math.max(1, parseInt(wEl.value) || imgObj.width);
    const h = Math.max(1, parseInt(hEl.value) || imgObj.height);
    const fmt = fmtEl.value;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(imgObj, 0, 0, w, h);
    c.toBlob(blob => {
      if (!blob) return;
      const ext = fmt === 'image/webp' ? 'webp' : fmt === 'image/jpeg' ? 'jpg' : 'png';
      document.getElementById('ir-new-dim').textContent = w + ' × ' + h;
      document.getElementById('ir-size').textContent = (blob.size / 1024).toFixed(1) + ' KB';
      const dl = document.getElementById('ir-dl');
      dl.href = URL.createObjectURL(blob);
      dl.download = baseName + '-' + w + 'x' + h + '.' + ext;
      document.getElementById('ir-out').style.display = 'block';
    }, fmt, 0.9);
  }
  document.getElementById('ir-go').addEventListener('click', render);
  fmtEl.addEventListener('change', render);
})();
</script>

## Common Social Media & Web Image Dimensions (2026)

| Use Case | Recommended Size (px) | Best Format |
| :--- | :--- | :--- |
| **Open Graph / X / LinkedIn Share Card** | 1200 × 630 | JPG or WebP |
| **Instagram Square Post** | 1080 × 1080 | JPG |
| **YouTube Thumbnail** | 1280 × 720 | JPG or PNG |
| **Full HD Presentation / Banner** | 1920 × 1080 | WebP or JPG |
| **Blog Content Image** | 1200 px wide (auto height) | WebP |

## Tips for Crisp Resizing

- **Always scale down, not up:** Enlarging a 400 px thumbnail to 1600 px makes pixels blurry. Start from the highest-resolution source available.
- **Keep Aspect Ratio locked** unless you intentionally want to stretch the image into a fixed social card.
- Need smaller file size without changing dimensions? Pair this with our [Image Compressor](/tools/image-compressor/).

## Common Target Pixel Dimensions (Cheat Sheet)

| Destination | Recommended Size (px) | Preferred Format |
| :--- | :--- | :--- |
| **Blog Hero / Article Image** | `1200 – 1600 px` wide | WebP (80% quality) |
| **OpenGraph / Social Share Card** | `1200 × 630 px` | PNG or WebP |
| **YouTube Thumbnail** | `1280 × 720 px` (16:9) | JPG or PNG (< 2 MB) |
| **E-Commerce Square Product** | `1000 × 1000 px` (1:1) | WebP or JPG |
| **Avatar / Profile Picture** | `400 × 400 px` | PNG or WebP |

Need to hit a strict government or form file-size cap (like under 100 KB or 200 KB)? Use our [Image Compressor (Auto-Fit Target KB)](/tools/image-compressor/) or read our [WebP vs. PNG vs. JPG Benchmark Guide](/guides/webp-vs-png-vs-jpg/).
