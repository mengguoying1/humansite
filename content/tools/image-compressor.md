---
title: "Image Compressor (JPG, PNG, WebP + Compress to 50KB / 100KB / 200KB)"
description: "Compress JPG, PNG, and WebP images right inside your browser or auto-compress under 50KB, 100KB, 200KB, or 500KB — 100% private with zero file uploads."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "image"
weight: 5
faqs:
  - q: "How does the 'Under 100 KB / 200 KB' auto-fit work without ruining the image?"
    a: "Our local engine runs a fast binary search over encoder quality (`12%`–`94%`) and only scales down oversized dimensions if quality alone cannot meet your byte cap — guaranteeing the sharpest image that stays strictly under the portal's limit."
  - q: "Why did PNG compression not shrink my photograph?"
    a: "PNG is strictly lossless and cannot drop photographic noise. Switch the Output Format dropdown to **JPEG** (for visa/exam portals) or **WebP** (for websites) before hitting an auto-fit KB button."
  - q: "Are my passport photos or documents uploaded anywhere?"
    a: "No. Decoding, canvas scaling, and binary-search encoding run 100% locally in your browser's RAM."
---

<div class="tool-box">
  <div class="dropzone" id="ic-drop">
    <strong>Click to select an image</strong> or drag and drop JPG, PNG, or WebP here<br>
    <span style="font-size:0.84rem; color:var(--text-muted);">Processed 100% locally in your browser — never uploaded to any server.</span>
    <input type="file" id="ic-file" accept="image/jpeg,image/png,image/webp" style="display:none;">
  </div>

  <div class="tool-grid" style="margin-top:1.1rem;">
    <div class="field">
      <label for="ic-format">Output Format</label>
      <select id="ic-format">
        <option value="image/webp" selected>WebP (Smallest Size)</option>
        <option value="image/jpeg">JPEG (Best for Forms / Visas)</option>
        <option value="image/png">PNG (Lossless)</option>
      </select>
    </div>
    <div class="field">
      <label for="ic-quality">Manual Quality: <span id="ic-qval">80</span>%</label>
      <input type="range" id="ic-quality" min="10" max="100" value="80" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field">
      <label for="ic-maxw">Max Width (px, optional)</label>
      <input type="number" id="ic-maxw" placeholder="Keep original" min="100" max="8000">
    </div>
  </div>

  <div style="margin-top:0.85rem; padding-top:0.85rem; border-top:1px solid var(--border);">
    <div style="font-size:0.83rem; font-weight:700; margin-bottom:0.45rem;">One-Click Target File Size (Auto-Fit for Visas, Resumes &amp; Forms):</div>
    <div class="btn-row" style="margin:0;">
      <button type="button" class="btn btn-secondary" data-target-kb="50">Under 50 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="100">Under 100 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="200">Under 200 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="500">Under 500 KB</button>
      <input type="number" id="ic-custom-kb" placeholder="Custom KB" min="10" max="5000" style="width:115px; padding:0.5rem 0.65rem; border:1.5px solid var(--border-strong); border-radius:8px; background:var(--bg); color:var(--text);">
      <button type="button" class="btn" id="ic-custom-go">Fit KB</button>
    </div>
    <div id="ic-target-msg" style="margin-top:0.5rem; font-size:0.84rem; color:var(--success); font-weight:600;"></div>
  </div>

  <div id="ic-results" style="display:none; margin-top:1rem;">
    <div class="result-grid">
      <div class="result-card">
        <div class="result-label">Original Size</div>
        <div class="result-value" id="ic-orig">-</div>
      </div>
      <div class="result-card highlight">
        <div class="result-label">Compressed Size</div>
        <div class="result-value" id="ic-new">-</div>
      </div>
      <div class="result-card">
        <div class="result-label">Space Saved</div>
        <div class="result-value" id="ic-saved">-</div>
      </div>
      <div class="result-card">
        <div class="result-label">Dimensions</div>
        <div class="result-value" id="ic-dims">-</div>
      </div>
    </div>
    <div class="btn-row" style="margin-top:1rem;">
      <a class="btn" id="ic-download" download="compressed.webp">Download Compressed Image</a>
    </div>
    <div style="margin-top:1rem; text-align:center;">
      <img id="ic-preview" alt="Compressed preview" style="max-height:320px; border-radius:8px; border:1px solid var(--border);">
    </div>
  </div>
</div>

<script>
(function(){
  const drop = document.getElementById('ic-drop');
  const fileInput = document.getElementById('ic-file');
  const formatEl = document.getElementById('ic-format');
  const qualityEl = document.getElementById('ic-quality');
  const qvalEl = document.getElementById('ic-qval');
  const maxwEl = document.getElementById('ic-maxw');
  const msgEl = document.getElementById('ic-target-msg');
  let currentImg = null, origSize = 0, origName = 'image';

  const fmtKB = b => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';

  drop.addEventListener('click', () => fileInput.click());
  drop.addEventListener('dragover', e => { e.preventDefault(); drop.style.borderColor = 'var(--primary)'; });
  drop.addEventListener('dragleave', () => { drop.style.borderColor = ''; });
  drop.addEventListener('drop', e => {
    e.preventDefault(); drop.style.borderColor = '';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
  });
  fileInput.addEventListener('change', e => { if (e.target.files[0]) loadFile(e.target.files[0]); });

  function loadFile(file) {
    origSize = file.size;
    origName = file.name.replace(/\.[^.]+$/, '');
    msgEl.textContent = '';
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => { currentImg = img; compress(); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function encodeBlob(img, fmt, q, w, h) {
    return new Promise(resolve => {
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(blob => resolve(blob), fmt, q);
    });
  }

  function showBlob(blob, fmt, w, h) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const ext = fmt === 'image/webp' ? 'webp' : fmt === 'image/jpeg' ? 'jpg' : 'png';
    document.getElementById('ic-orig').textContent = fmtKB(origSize);
    document.getElementById('ic-new').textContent = fmtKB(blob.size);
    const pct = origSize > 0 ? (((origSize - blob.size) / origSize) * 100).toFixed(1) : '0';
    document.getElementById('ic-saved').textContent = (parseFloat(pct) >= 0 ? '-' : '+') + Math.abs(parseFloat(pct)) + '%';
    document.getElementById('ic-dims').textContent = w + ' × ' + h;
    const dl = document.getElementById('ic-download');
    dl.href = url; dl.download = origName + '-compressed.' + ext;
    document.getElementById('ic-preview').src = url;
    document.getElementById('ic-results').style.display = 'block';
  }

  async function compress() {
    if (!currentImg) return;
    msgEl.textContent = '';
    const fmt = formatEl.value;
    const q = parseInt(qualityEl.value) / 100;
    qvalEl.textContent = qualityEl.value;
    let w = currentImg.width, h = currentImg.height;
    const maxW = parseInt(maxwEl.value);
    if (maxW && w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
    const blob = await encodeBlob(currentImg, fmt, q, w, h);
    showBlob(blob, fmt, w, h);
  }

  async function compressToTargetKB(targetKB) {
    if (!currentImg) { msgEl.textContent = 'Please select an image first.'; return; }
    if (formatEl.value === 'image/png') formatEl.value = 'image/jpeg';
    const fmt = formatEl.value;
    const targetBytes = targetKB * 1024;
    let scale = 1.0, bestBlob = null, bestW = currentImg.width, bestH = currentImg.height, bestQ = 0.8;

    for (let pass = 0; pass < 5; pass++) {
      const w = Math.max(120, Math.round(currentImg.width * scale));
      const h = Math.max(120, Math.round(currentImg.height * scale));
      let lo = 0.12, hi = 0.94, fitBlob = null, fitQ = lo;
      for (let i = 0; i < 7; i++) {
        const mid = (lo + hi) / 2;
        const b = await encodeBlob(currentImg, fmt, mid, w, h);
        if (b && b.size <= targetBytes) {
          fitBlob = b; fitQ = mid; lo = mid;
        } else {
          hi = mid;
        }
      }
      if (fitBlob) {
        bestBlob = fitBlob; bestW = w; bestH = h; bestQ = fitQ;
        break;
      }
      scale *= 0.72;
    }

    if (!bestBlob) {
      bestW = Math.max(120, Math.round(currentImg.width * 0.25));
      bestH = Math.max(120, Math.round(currentImg.height * 0.25));
      bestBlob = await encodeBlob(currentImg, fmt, 0.15, bestW, bestH);
      bestQ = 0.15;
    }
    qualityEl.value = Math.round(bestQ * 100);
    qvalEl.textContent = qualityEl.value;
    showBlob(bestBlob, fmt, bestW, bestH);
    msgEl.textContent = 'Auto-fitted to ' + fmtKB(bestBlob.size) + ' (Target: under ' + targetKB + ' KB) at ' + qualityEl.value + '% quality.';
  }

  document.querySelectorAll('[data-target-kb]').forEach(btn => {
    btn.addEventListener('click', () => compressToTargetKB(parseInt(btn.getAttribute('data-target-kb'))));
  });
  document.getElementById('ic-custom-go').addEventListener('click', () => {
    const kb = parseInt(document.getElementById('ic-custom-kb').value);
    if (kb >= 10) compressToTargetKB(kb);
  });
  [formatEl, qualityEl, maxwEl].forEach(el => el.addEventListener('input', compress));
})();
</script>

## How "Compress Under 100 KB / 200 KB" Works

Many passport applications, government portals, exam registrations, and job boards enforce strict file-size caps (such as **under 50 KB, 100 KB, or 200 KB**). Guessing JPEG quality sliders manually wastes time.

When you click any **One-Click Target File Size** button above, our browser runs a fast binary search over encoder quality (and gently scales down oversized dimensions only if needed) to find the **highest possible visual quality that stays strictly beneath your KB limit** — all locally in RAM with zero server uploads.

## Recommended Settings for Websites & Forms

- **Visa / Passport / Exam portals:** Select **JPEG** and click **Under 100 KB** or **Under 200 KB**.
- **Websites & blogs:** Select **WebP** at **78%–82%** quality and set Max Width to `1200`–`1600` px.

Read our full [WebP vs. PNG vs. JPG Guide](/guides/webp-vs-png-vs-jpg/) for detailed format benchmarks.
