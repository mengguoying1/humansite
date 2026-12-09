---
title: "Image Compressor (JPG, PNG, WebP)"
description: "Compress JPG, PNG, and WebP images right inside your browser with live quality control and exact size savings — 100% private with zero file uploads."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "image"
weight: 5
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
        <option value="image/jpeg">JPEG (Universal)</option>
        <option value="image/png">PNG (Lossless)</option>
      </select>
    </div>
    <div class="field">
      <label for="ic-quality">Quality: <span id="ic-qval">80</span>%</label>
      <input type="range" id="ic-quality" min="10" max="100" value="80" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field">
      <label for="ic-maxw">Max Width (px, optional)</label>
      <input type="number" id="ic-maxw" placeholder="Keep original" min="100" max="8000">
    </div>
  </div>

  <div id="ic-results" style="display:none;">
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
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => { currentImg = img; compress(); };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function compress() {
    if (!currentImg) return;
    const fmt = formatEl.value;
    const q = parseInt(qualityEl.value) / 100;
    qvalEl.textContent = qualityEl.value;
    let w = currentImg.width, h = currentImg.height;
    const maxW = parseInt(maxwEl.value);
    if (maxW && w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }

    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
    ctx.drawImage(currentImg, 0, 0, w, h);

    canvas.toBlob(blob => {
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
    }, fmt, q);
  }

  [formatEl, qualityEl, maxwEl].forEach(el => el.addEventListener('input', compress));
})();
</script>

## Why Client-Side Image Compression Matters

Most online image compressors upload your photos to a remote cloud server, run a script, and send the file back. For sensitive documents, product mockups, or personal photos, uploading to an unknown third-party server is an unnecessary privacy risk.

This tool uses your browser's native **HTML5 Canvas encoder** to re-encode images directly in local RAM. Your files never touch a network connection, which also makes compression nearly instantaneous even on multi-megabyte photos.

## Recommended Settings for Websites & Blogs

- **Hero & blog photos:** Choose **WebP at 75%–82% quality** and set Max Width to `1200` or `1600` pixels. This routinely cuts a 3 MB phone photo down to under 120 KB with no visible quality loss.
- **Compatibility with older email clients:** Choose **JPEG at 80% quality**.
- **Screenshots with sharp UI text:** Use **WebP at 85%–90%** or keep **PNG** if lossless crispness is required.

For a deeper technical comparison of file sizes and browser support, read our [WebP vs. PNG vs. JPG Complete Guide](/guides/webp-vs-png-vs-jpg/).
