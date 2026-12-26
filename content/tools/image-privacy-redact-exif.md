---
title: "Image Privacy Redact, Mosaic Blur & EXIF GPS Scrubber"
description: "Paint mosaic, blur, or blackout bars over sensitive text, faces, and license plates while stripping hidden EXIF GPS & camera metadata — 100% locally in your browser."
date: 2026-12-10T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "image"
featured: true
weight: 2
faqs:
  - q: "Does this tool upload my unredacted photo to remove EXIF data?"
    a: "Never. Your image is decoded into a local HTML5 `<canvas>` strictly in your device's RAM. Re-exporting from canvas discards all `APP1`/EXIF GPS, camera model, and embedded thumbnail headers locally."
  - q: "Which redaction brush is safest for bank numbers, emails, and IDs?"
    a: "Always choose **Solid Blackout** for text and numbers. Light blur and small-block mosaic can sometimes be partially reversed using character-width matching; solid blackout destroys the underlying pixels permanently."
  - q: "Can I paste a screenshot straight from my clipboard?"
    a: "Yes — press `Ctrl+V` (Windows) or `Cmd+V` (macOS) anywhere on this page to load your clipboard screenshot immediately."
---

<div class="tool-box">
  <div class="dropzone" id="rd-drop" style="padding:1.35rem 1rem; margin-bottom:1.1rem;">
    <strong>Press Ctrl+V (Cmd+V) to paste a screenshot</strong>, or click / drag any JPG, PNG, or WebP photo here<br>
    <span style="font-size:0.83rem; color:var(--text-muted);">Strips 100% of hidden EXIF GPS coordinates &amp; camera metadata automatically · Zero server uploads</span>
    <input type="file" id="rd-file" accept="image/*" style="display:none;">
  </div>

  <div class="tool-grid">
    <div class="field">
      <label for="rd-mode">Redaction Style</label>
      <select id="rd-mode">
        <option value="mosaic" selected>Pixelate / Mosaic (Irreversible)</option>
        <option value="black">Solid Blackout Bar (Legal / Secure)</option>
        <option value="blur">Heavy Blur</option>
      </select>
    </div>
    <div class="field">
      <label for="rd-strength">Block Size / Strength: <span id="rd-str-v">16</span>px</label>
      <input type="range" id="rd-strength" min="6" max="36" value="16" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field">
      <label for="rd-fmt">Export Format (Clean, No EXIF)</label>
      <select id="rd-fmt">
        <option value="image/png" selected>PNG (Sharp Screenshots)</option>
        <option value="image/jpeg">JPEG (Photos, Smaller)</option>
      </select>
    </div>
  </div>

  <div class="btn-row">
    <button type="button" class="btn" id="rd-dl" disabled>Download Clean Redacted Image</button>
    <button type="button" class="btn btn-secondary" id="rd-undo" disabled>Undo Last Box</button>
    <button type="button" class="btn btn-secondary" id="rd-reset" disabled>Reset All</button>
  </div>

  <div id="rd-info" style="font-size:0.86rem; color:var(--success); font-weight:600; margin-bottom:0.75rem;"></div>

  <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:12px; padding:0.75rem; text-align:center; overflow:auto;">
    <canvas id="rd-canvas" style="max-width:100%; height:auto; cursor:crosshair; border-radius:6px; display:none; margin:0 auto; touch-action:none;"></canvas>
    <div id="rd-placeholder" style="padding:2.5rem 1rem; color:var(--text-muted); font-size:0.92rem;">Load or paste an image above, then <strong>click and drag rectangles</strong> over any phone number, address, face, or balance to redact it permanently.</div>
  </div>
</div>

<script>
(function(){
  const drop = document.getElementById('rd-drop');
  const fileIn = document.getElementById('rd-file');
  const canvas = document.getElementById('rd-canvas');
  const ctx = canvas.getContext('2d');
  const ph = document.getElementById('rd-placeholder');
  const info = document.getElementById('rd-info');
  const modeEl = document.getElementById('rd-mode');
  const strEl = document.getElementById('rd-strength');
  const fmtEl = document.getElementById('rd-fmt');

  let baseImg = null, boxes = [], drawing = false, startX = 0, startY = 0, curX = 0, curY = 0, fileName = 'redacted';

  strEl.addEventListener('input', () => { document.getElementById('rd-str-v').textContent = strEl.value; });

  function loadFile(file) {
    if (!file) return;
    fileName = file.name ? file.name.replace(/\.[^.]+$/, '') : 'screenshot';
    const r = new FileReader();
    r.onload = ev => {
      const img = new Image();
      img.onload = () => {
        baseImg = img;
        boxes = [];
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.style.display = 'block';
        ph.style.display = 'none';
        document.getElementById('rd-dl').disabled = false;
        document.getElementById('rd-undo').disabled = true;
        document.getElementById('rd-reset').disabled = false;
        info.textContent = 'Loaded ' + img.width + '×' + img.height + ' — Drag across any area to redact. Export automatically strips all EXIF GPS & camera metadata.';
        render();
      };
      img.src = ev.target.result;
    };
    r.readAsDataURL(file);
  }

  function applyBox(b) {
    const x = Math.max(0, Math.round(b.x)), y = Math.max(0, Math.round(b.y));
    const w = Math.min(canvas.width - x, Math.round(b.w)), h = Math.min(canvas.height - y, Math.round(b.h));
    if (w < 3 || h < 3) return;
    if (b.mode === 'black') {
      ctx.fillStyle = '#0b1120';
      ctx.fillRect(x, y, w, h);
    } else if (b.mode === 'blur') {
      ctx.save();
      ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
      ctx.filter = 'blur(' + Math.max(8, b.size) + 'px)';
      ctx.drawImage(baseImg, 0, 0);
      ctx.restore();
    } else {
      // True pixelate mosaic
      const sz = Math.max(6, b.size);
      const data = ctx.getImageData(x, y, w, h);
      const d = data.data;
      for (let py = 0; py < h; py += sz) {
        for (let px = 0; px < w; px += sz) {
          let r = 0, g = 0, bl = 0, cnt = 0;
          for (let dy = 0; dy < sz && py + dy < h; dy++) {
            for (let dx = 0; dx < sz && px + dx < w; dx++) {
              const idx = ((py + dy) * w + (px + dx)) * 4;
              r += d[idx]; g += d[idx+1]; bl += d[idx+2]; cnt++;
            }
          }
          r = Math.round(r / cnt); g = Math.round(g / cnt); bl = Math.round(bl / cnt);
          for (let dy = 0; dy < sz && py + dy < h; dy++) {
            for (let dx = 0; dx < sz && px + dx < w; dx++) {
              const idx = ((py + dy) * w + (px + dx)) * 4;
              d[idx] = r; d[idx+1] = g; d[idx+2] = bl;
            }
          }
        }
      }
      ctx.putImageData(data, x, y);
    }
  }

  function render(previewRect) {
    if (!baseImg) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(baseImg, 0, 0);
    boxes.forEach(applyBox);
    if (previewRect) {
      ctx.save();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = Math.max(2, canvas.width / 350);
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(previewRect.x, previewRect.y, previewRect.w, previewRect.h);
      ctx.restore();
    }
    document.getElementById('rd-undo').disabled = boxes.length === 0;
  }

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function startDraw(e) {
    if (!baseImg) return;
    e.preventDefault();
    const p = getPos(e);
    drawing = true; startX = curX = p.x; startY = curY = p.y;
  }
  function moveDraw(e) {
    if (!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    curX = p.x; curY = p.y;
    render({ x: Math.min(startX, curX), y: Math.min(startY, curY), w: Math.abs(curX - startX), h: Math.abs(curY - startY) });
  }
  function endDraw() {
    if (!drawing) return;
    drawing = false;
    const w = Math.abs(curX - startX), h = Math.abs(curY - startY);
    if (w > 4 && h > 4) {
      boxes.push({ x: Math.min(startX, curX), y: Math.min(startY, curY), w, h, mode: modeEl.value, size: parseInt(strEl.value) || 16 });
    }
    render();
  }

  canvas.addEventListener('mousedown', startDraw);
  window.addEventListener('mousemove', moveDraw);
  window.addEventListener('mouseup', endDraw);
  canvas.addEventListener('touchstart', startDraw, { passive: false });
  canvas.addEventListener('touchmove', moveDraw, { passive: false });
  canvas.addEventListener('touchend', endDraw);

  drop.addEventListener('click', () => fileIn.click());
  drop.addEventListener('dragover', e => e.preventDefault());
  drop.addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });
  fileIn.addEventListener('change', e => loadFile(e.target.files[0]));
  document.addEventListener('paste', e => {
    const items = (e.clipboardData || {}).items || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) { loadFile(items[i].getAsFile()); break; }
    }
  });

  document.getElementById('rd-undo').addEventListener('click', () => { boxes.pop(); render(); });
  document.getElementById('rd-reset').addEventListener('click', () => { boxes = []; render(); });
  document.getElementById('rd-dl').addEventListener('click', () => {
    render();
    const fmt = fmtEl.value;
    const ext = fmt === 'image/jpeg' ? 'jpg' : 'png';
    const a = document.createElement('a');
    a.download = fileName + '-clean.' + ext;
    a.href = canvas.toDataURL(fmt, 0.92);
    a.click();
  });
})();
</script>

## Why You Should Never Upload Sensitive Photos to Cloud Tools or AI Chats

Before sharing a bank screenshot, contract, chat log, or smartphone photo online, two hidden privacy leaks catch people off guard:
1. **Hidden EXIF Metadata:** Smartphone photos embed exact **GPS latitude/longitude coordinates**, device model, and capture timestamps inside the JPEG header. Re-encoding through our local Canvas engine strips 100% of EXIF tags automatically.
2. **Reversible Blur vs. True Redaction:** For maximum security on passwords, account numbers, or personal IDs, use **Solid Blackout Bar** or high-block-size **Pixelate / Mosaic** — once flattened into PNG/JPEG pixels, the original characters are permanently destroyed.

## Why Local Canvas Redaction Beats Cloud "EXIF Removers"

Uploading an **unredacted** photo of your ID, home, or financial dashboard to a remote "privacy scrubber" defeats the entire point of privacy — the raw file with GPS coordinates and sensitive numbers just crossed a third-party server. Running the scrub inside your local browser guarantees the sensitive pixels never leave your machine.

### Quick Privacy Checklist Before Sharing Screenshots
- **Use Solid Blackout** over phone numbers, account IDs, email addresses, QR codes, and license plates.
- **Check browser chrome:** Crop or black out open tab titles, bookmark bars, and desktop notifications.
- **Export a fresh file** so hidden EXIF GPS coordinates and uncropped camera thumbnails are stripped cleanly.

Learn more about what smartphones hide inside JPEGs in our [EXIF Privacy & Safe Screenshot Redaction Guide](/guides/exif-privacy-redaction-guide/).
