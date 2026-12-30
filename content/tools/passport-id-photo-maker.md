---
title: "Passport, Visa & ID Photo Cropper + 4×6 Printable Sheet Maker"
description: "Crop your real photo to exact US Passport (2x2 in), Schengen/UK (35x45mm), or 1-inch/2-inch ID dimensions and export an 1800 × 1200 pixel print sheet — 100% locally."
date: 2026-12-10T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "image"
featured: true
weight: 3
faqs:
  - q: "Does this tool output true 300 DPI dimensions for printing?"
    a: "The sheet is 1800 × 1200 pixels. Select 6 × 4 inches in print settings for 300 pixels per inch. File metadata alone does not set the print size."
  - q: "What if the online visa portal rejects files over 200 KB?"
    a: "After cropping your ID photo here, run the exported JPEG through our [Image Compressor](/tools/image-compressor/) and click **Under 200 KB** (or **Under 100 KB**) to hit the portal limit without cropping again."
  - q: "Is my face photo sent to any AI cloud server?"
    a: "Never. Cropping, alignment guides, and 4×6 sheet tiling execute 100% locally via HTML5 Canvas."
---

<div class="tool-box">
  <div class="dropzone" id="id-drop" style="padding:1.35rem 1rem; margin-bottom:1.1rem;">
    <strong>Click to select a portrait photo</strong> or drag &amp; drop here<br>
    <span style="font-size:0.83rem; color:var(--text-muted);">Check the issuing authority’s requirements. Cropping alone cannot guarantee acceptance.</span>
    <input type="file" id="id-file" accept="image/*" style="display:none;">
  </div>

  <div class="tool-grid">
    <div class="field">
      <label for="id-std">Official ID / Visa Standard</label>
      <select id="id-std">
        <option value="us" selected>US Passport / Visa (2×2 in · 600×600 px)</option>
        <option value="eu">Schengen / UK / EU (35×45 mm · 413×531 px)</option>
        <option value="cn1">China 1-Inch ID (25×35 mm · 295×413 px)</option>
        <option value="cn2">China 2-Inch / Passport (33×48 mm · 390×567 px)</option>
      </select>
    </div>
    <div class="field">
      <label for="id-zoom">Zoom: <span id="id-zv">100</span>%</label>
      <input type="range" id="id-zoom" min="50" max="260" value="100" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field">
      <label for="id-bg">Backdrop Fill (if zoomed out)</label>
      <select id="id-bg">
        <option value="#ffffff" selected>Pure White (US / EU / Passport)</option>
        <option value="#f1f5f9">Off-White / Light Gray</option>
        <option value="#2563eb">Standard Blue</option>
        <option value="#dc2626">Standard Red</option>
      </select>
    </div>
  </div>

  <div class="btn-row">
    <output id="print-spec" style="width:100%"></output>
    <button type="button" class="btn" id="id-dl-single" disabled>Download single JPEG</button>
    <button type="button" class="btn" id="id-dl-sheet" disabled>Download 4×6" Printable Sheet</button>
    <button type="button" class="btn btn-secondary" id="id-center" disabled>Re-Center</button>
  </div>

  <div style="display:flex; gap:1.5rem; flex-wrap:wrap; align-items:flex-start; justify-content:center; margin-top:1rem;">
    <div style="text-align:center;">
      <div style="font-size:0.8rem; font-weight:700; color:var(--text-muted); margin-bottom:0.4rem;">Drag photo to align eyes &amp; chin with dashed guides</div>
      <canvas id="id-canvas" width="320" height="320" style="border:2px solid var(--primary); border-radius:8px; cursor:grab; background:#fff; touch-action:none;"></canvas>
    </div>
    <div style="text-align:center;">
      <div style="font-size:0.8rem; font-weight:700; color:var(--text-muted); margin-bottom:0.4rem;">4×6" Printable Sheet Preview (300 DPI)</div>
      <canvas id="id-sheet-prev" width="360" height="240" style="border:1px solid var(--border-strong); border-radius:8px; background:#fff;"></canvas>
    </div>
  </div>
</div>

<script>
(function(){
  const specs = {
    us:  { w: 600, h: 600, label: 'US-2x2in', cols: 3, rows: 2 },
    eu:  { w: 413, h: 531, label: 'EU-35x45mm', cols: 4, rows: 2 },
    cn1: { w: 295, h: 413, label: 'ID-1inch', cols: 5, rows: 2 },
    cn2: { w: 390, h: 567, label: 'ID-2inch', cols: 4, rows: 2 }
  };

  const drop = document.getElementById('id-drop');
  const fileIn = document.getElementById('id-file');
  const stdEl = document.getElementById('id-std');
  const zoomEl = document.getElementById('id-zoom');
  const bgEl = document.getElementById('id-bg');
  const cPrev = document.getElementById('id-canvas'), ctxP = cPrev.getContext('2d');
  const sPrev = document.getElementById('id-sheet-prev'), ctxS = sPrev.getContext('2d');

  let img = null, offX = 0, offY = 0, dragging = false, lx = 0, ly = 0;

  function getSpec() { return specs[stdEl.value] || specs.us; }

  function drawSingleToCanvas(targetC, showGuides) {
    const sp = getSpec();
    const W = targetC.width, H = targetC.height;
    const g = targetC.getContext('2d');
    g.fillStyle = bgEl.value;
    g.fillRect(0, 0, W, H);

    if (img) {
      const z = (parseFloat(zoomEl.value) || 100) / 100;
      const baseScale = Math.max(W / img.width, H / img.height);
      const dw = img.width * baseScale * z;
      const dh = img.height * baseScale * z;
      const ratioToPrev = W / cPrev.width;
      const x = (W - dw) / 2 + offX * ratioToPrev;
      const y = (H - dh) / 2 + offY * ratioToPrev;
      g.drawImage(img, x, y, dw, dh);
    }

    if (showGuides) {
      g.save();
      g.strokeStyle = 'rgba(37, 99, 235, 0.78)';
      g.lineWidth = 1.5;
      g.setLineDash([5, 4]);
      // Oval head guide
      g.beginPath();
      g.ellipse(W / 2, H * 0.44, W * 0.24, H * 0.30, 0, 0, Math.PI * 2);
      g.stroke();
      // Eye line
      g.beginPath();
      g.moveTo(0, H * 0.42); g.lineTo(W, H * 0.42);
      g.stroke();
      // Top of head & chin lines
      g.strokeStyle = 'rgba(16, 185, 129, 0.8)';
      g.beginPath();
      g.moveTo(W * 0.2, H * 0.12); g.lineTo(W * 0.8, H * 0.12);
      g.moveTo(W * 0.2, H * 0.74); g.lineTo(W * 0.8, H * 0.74);
      g.stroke();
      g.restore();
    }
  }

  function buildSheetCanvas(fullRes) {
    const sp = getSpec();
    // 6x4 inch landscape at 300 DPI = 1800 x 1200
    const SW = fullRes ? 1800 : 360, SH = fullRes ? 1200 : 240;
    const scale = SW / 1800;
    const c = document.createElement('canvas');
    c.width = SW; c.height = SH;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, SW, SH);

    // Render clean single photo first
    const single = document.createElement('canvas');
    single.width = sp.w; single.height = sp.h;
    drawSingleToCanvas(single, false);

    const pw = sp.w * scale, ph = sp.h * scale;
    const gap = Math.max(0, Math.min(14 * scale, (SW - sp.cols * pw)/(sp.cols-1), (SH - sp.rows * ph)/(sp.rows-1)));
    const totalW = sp.cols * pw + (sp.cols - 1) * gap;
    const totalH = sp.rows * ph + (sp.rows - 1) * gap;
    const startX = (SW - totalW) / 2;
    const startY = (SH - totalH) / 2;

    for (let r = 0; r < sp.rows; r++) {
      for (let col = 0; col < sp.cols; col++) {
        const px = startX + col * (pw + gap);
        const py = startY + r * (ph + gap);
        g.drawImage(single, px, py, pw, ph);
        g.strokeStyle = '#cbd5e1';
        g.lineWidth = Math.max(1, scale * 2);
        if (gap > 2) g.strokeRect(px-1, py-1, pw+2, ph+2);
      }
    }
    return c;
  }

  function refresh() {
    const sp = getSpec();
    document.getElementById('id-zv').textContent = zoomEl.value;
    document.getElementById('print-spec').textContent = sp.w+' × '+sp.h+' px per photo · '+(sp.cols*sp.rows)+' copies on a 6 × 4 inch sheet'+(sp.w===600?' · Edge-to-edge printing required':'');
    const dispH = 320;
    const dispW = Math.round(dispH * (sp.w / sp.h));
    cPrev.width = dispW; cPrev.height = dispH;
    drawSingleToCanvas(cPrev, true);

    const sh = buildSheetCanvas(false);
    ctxS.clearRect(0, 0, sPrev.width, sPrev.height);
    ctxS.drawImage(sh, 0, 0);
  }

  function loadFile(f) {
    if (!f) return;
    const r = new FileReader();
    r.onload = ev => {
      const i = new Image();
      i.onload = () => {
        img = i; offX = 0; offY = 0; zoomEl.value = 100;
        document.getElementById('id-dl-single').disabled = false;
        document.getElementById('id-dl-sheet').disabled = false;
        document.getElementById('id-center').disabled = false;
        refresh();
      };
      i.src = ev.target.result;
    };
    r.readAsDataURL(f);
  }

  drop.addEventListener('click', () => fileIn.click());
  drop.addEventListener('dragover', e => e.preventDefault());
  drop.addEventListener('drop', e => { e.preventDefault(); loadFile(e.dataTransfer.files[0]); });
  fileIn.addEventListener('change', e => loadFile(e.target.files[0]));

  function ptr(e) { return e.touches ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : { x: e.clientX, y: e.clientY }; }
  cPrev.addEventListener('mousedown', e => { if (!img) return; dragging = true; const p = ptr(e); lx = p.x; ly = p.y; });
  window.addEventListener('mousemove', e => { if (!dragging) return; const p = ptr(e); offX += p.x - lx; offY += p.y - ly; lx = p.x; ly = p.y; refresh(); });
  window.addEventListener('mouseup', () => { dragging = false; });
  cPrev.addEventListener('touchstart', e => { if (!img) return; e.preventDefault(); dragging = true; const p = ptr(e); lx = p.x; ly = p.y; }, { passive: false });
  cPrev.addEventListener('touchmove', e => { if (!dragging) return; e.preventDefault(); const p = ptr(e); offX += p.x - lx; offY += p.y - ly; lx = p.x; ly = p.y; refresh(); }, { passive: false });
  cPrev.addEventListener('touchend', () => { dragging = false; });

  [stdEl, zoomEl, bgEl].forEach(el => el.addEventListener('input', refresh));
  document.getElementById('id-center').addEventListener('click', () => { offX = 0; offY = 0; zoomEl.value = 100; refresh(); });

  document.getElementById('id-dl-single').addEventListener('click', () => {
    const sp = getSpec();
    const out = document.createElement('canvas');
    out.width = sp.w; out.height = sp.h;
    drawSingleToCanvas(out, false);
    const a = document.createElement('a');
    a.download = sp.label + '-300dpi.jpg';
    a.href = out.toDataURL('image/jpeg', 0.95);
    a.click();
  });

  document.getElementById('id-dl-sheet').addEventListener('click', () => {
    const sp = getSpec();
    const sheet = buildSheetCanvas(true);
    const a = document.createElement('a');
    a.download = sp.label + '-4x6-printable-sheet.jpg';
    a.href = sheet.toDataURL('image/jpeg', 0.95);
    a.click();
  });

  refresh();
})();
</script>

[Check size and format before submitting](/guides/fit-a-photo-to-an-upload-form/).

## Check the size before printing

Choose the 35 × 45 mm preset to make a 413 × 531 pixel portrait. The sheet fits four columns and two rows. Print at 6 × 4 inches, turn off automatic enlargement, then measure one portrait with a ruler before cutting the rest.

Six 600 × 600 pixel portraits use the entire sheet. If your printer adds margins or enlarges borderless prints, use the single JPEG and set its physical size in your print application instead. The background selector fills empty canvas only. It cannot remove the background behind a person.

For online submission, check both dimensions and file size. After [compressing a copy](/tools/image-compressor/), compare the output dimensions with the original crop.
