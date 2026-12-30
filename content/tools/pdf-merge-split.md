---
title: "Local PDF Merger, Splitter & Page Extractor"
description: "Merge multiple PDFs, extract specific page ranges, rotate or delete pages, and convert JPG/PNG scans into a single PDF — strictly in your browser with zero file uploads."
date: 2026-12-26T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "image"
featured: true
weight: 1
faqs:
  - q: "Are my PDFs ever uploaded to a server when I merge or split them?"
    a: "No. Everything runs locally inside your browser's memory using the open-source `pdf-lib` engine hosted on our static site. You can even disconnect your internet connection after loading this page and continue merging or splitting confidential contracts and bank statements."
  - q: "Why does a password-protected PDF fail to load?"
    a: "Encrypted PDFs require decrypting their cross-reference streams with the owner or user password first. Unlock the file locally in your PDF viewer (Print to PDF or Save without password) before merging or splitting it here."
  - q: "How do I extract non-contiguous pages like 1, 3, and 5 through 8?"
    a: "Switch to the **Split / Extract Pages** tab, drop your PDF, and type `1, 3, 5-8` into the Page Range box. You can also choose **Reverse order** (e.g., `8-5, 1`) to reorder pages in one pass."
  - q: "Is there a file size or daily usage limit?"
    a: "There are no artificial paywalls, watermarks, or daily quotas. The only practical ceiling is your device's available RAM — most modern laptops handle 50 MB to 150 MB PDF batches smoothly."
---

<script src="/js/vendor/pdf-lib.min.js"></script>

{{< tool-ui >}}
<div class="tool-box">
  <div class="btn-row" style="margin-top:0; border-bottom:1px solid var(--border); padding-bottom:0.85rem;">
    <button type="button" class="btn" id="pdf-tab-merge">Merge PDFs &amp; Images</button>
    <button type="button" class="btn btn-secondary" id="pdf-tab-split">Split / Extract / Rotate</button>
  </div>

  <!-- MERGE PANE -->
  <div id="pdf-pane-merge">
    <div class="dropzone" id="pdf-merge-drop">
      <strong>Click to add PDF, JPG, or PNG files</strong> or drag and drop multiple files here<br>
      <span style="font-size:0.84rem; color:var(--text-muted);">100% client-side in browser RAM — bank statements, IDs &amp; contracts never leave your PC.</span>
      <input type="file" id="pdf-merge-input" accept="application/pdf,image/jpeg,image/png" multiple style="display:none;">
    </div>

    <div id="pdf-merge-list" style="margin-top:1rem; display:flex; flex-direction:column; gap:0.55rem;"></div>

    <div class="tool-grid" style="margin-top:1rem;">
      <div class="field">
        <label for="pdf-merge-name">Output Filename</label>
        <input type="text" id="pdf-merge-name" value="merged-document.pdf">
      </div>
      <div class="field">
        <label for="pdf-img-fit">Image Page Sizing (for JPG/PNG)</label>
        <select id="pdf-img-fit">
          <option value="a4" selected>Fit to A4 Portrait (with clean margin)</option>
          <option value="letter">Fit to US Letter Portrait</option>
          <option value="native">Match Native Image Dimensions</option>
        </select>
      </div>
    </div>

    <div class="btn-row">
      <button type="button" class="btn" id="pdf-merge-go">Merge &amp; Download PDF</button>
      <button type="button" class="btn btn-secondary" id="pdf-merge-clear">Clear Queue</button>
    </div>
    <div id="pdf-merge-status" style="font-size:0.86rem; font-weight:600; color:var(--success);"></div>
  </div>

  <!-- SPLIT / EXTRACT / ROTATE PANE -->
  <div id="pdf-pane-split" style="display:none;">
    <div class="dropzone" id="pdf-split-drop">
      <strong>Click to select one PDF file</strong> or drag &amp; drop here<br>
      <span style="font-size:0.84rem; color:var(--text-muted);">Extract exact page ranges, remove unwanted pages, or rotate sideways scans.</span>
      <input type="file" id="pdf-split-input" accept="application/pdf" style="display:none;">
    </div>

    <div id="pdf-split-meta" style="display:none; margin-top:1rem;">
      <div class="result-grid" style="margin-top:0;">
        <div class="result-card">
          <div class="result-label">Loaded File</div>
          <div class="result-value" id="pdf-split-fname" style="font-size:1rem;">-</div>
        </div>
        <div class="result-card highlight">
          <div class="result-label">Total Pages</div>
          <div class="result-value" id="pdf-split-pages">0</div>
        </div>
        <div class="result-card">
          <div class="result-label">File Size</div>
          <div class="result-value" id="pdf-split-size">-</div>
        </div>
      </div>

      <div class="tool-grid" style="margin-top:1.1rem;">
        <div class="field">
          <label for="pdf-split-range">Pages to Keep (e.g. <code>1-3, 5, 8-10</code>)</label>
          <input type="text" id="pdf-split-range" placeholder="1-3, 5">
        </div>
        <div class="field">
          <label for="pdf-split-rot">Rotate Extracted Pages</label>
          <select id="pdf-split-rot">
            <option value="0" selected>Keep Original Orientation (0°)</option>
            <option value="90">Rotate 90° Clockwise</option>
            <option value="180">Rotate 180° (Upside Down Fix)</option>
            <option value="270">Rotate 90° Counter-Clockwise</option>
          </select>
        </div>
        <div class="field">
          <label for="pdf-split-out">Output Filename</label>
          <input type="text" id="pdf-split-out" value="extracted-pages.pdf">
        </div>
      </div>

      <div class="btn-row">
        <button type="button" class="btn" id="pdf-split-go">Extract &amp; Download PDF</button>
        <button type="button" class="btn btn-secondary" id="pdf-split-odd">Odd Pages Only</button>
        <button type="button" class="btn btn-secondary" id="pdf-split-even">Even Pages Only</button>
        <button type="button" class="btn btn-secondary" id="pdf-split-rev">Reverse All Pages</button>
      </div>
    </div>
    <div id="page-order" role="status" style="overflow-wrap:anywhere"></div>
    <div id="pdf-split-status" style="margin-top:0.5rem; font-size:0.86rem; font-weight:600; color:var(--success);"></div>
  </div>
</div>
{{< /tool-ui >}}

<script>
(function(){
  const tabMerge = document.getElementById('pdf-tab-merge');
  const tabSplit = document.getElementById('pdf-tab-split');
  const paneMerge = document.getElementById('pdf-pane-merge');
  const paneSplit = document.getElementById('pdf-pane-split');

  function setTab(mode) {
    const isM = mode === 'merge';
    paneMerge.style.display = isM ? 'block' : 'none';
    paneSplit.style.display = isM ? 'none' : 'block';
    tabMerge.className = isM ? 'btn' : 'btn btn-secondary';
    tabSplit.className = isM ? 'btn btn-secondary' : 'btn';
  }
  tabMerge.addEventListener('click', () => setTab('merge'));
  tabSplit.addEventListener('click', () => setTab('split'));

  const fmtBytes = b => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';

  function triggerDownload(bytes, filename) {
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename.toLowerCase().endsWith('.pdf') ? filename : filename + '.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  // --- MERGE LOGIC ---
  const mergeDrop = document.getElementById('pdf-merge-drop');
  const mergeInput = document.getElementById('pdf-merge-input');
  const mergeList = document.getElementById('pdf-merge-list');
  const mergeStatus = document.getElementById('pdf-merge-status');
  let queue = [];

  mergeDrop.addEventListener('click', () => mergeInput.click());
  mergeDrop.addEventListener('dragover', e => { e.preventDefault(); mergeDrop.style.borderColor = 'var(--primary)'; });
  mergeDrop.addEventListener('dragleave', () => { mergeDrop.style.borderColor = ''; });
  mergeDrop.addEventListener('drop', e => {
    e.preventDefault(); mergeDrop.style.borderColor = '';
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files);
  });
  mergeInput.addEventListener('change', e => { if (e.target.files) addFiles(e.target.files); mergeInput.value = ''; });

  async function addFiles(fileList) {
    mergeStatus.style.color = 'var(--text-muted)';
    mergeStatus.textContent = 'Reading files locally...';
    for (const file of Array.from(fileList)) {
      const buf = await file.arrayBuffer();
      const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
      let pages = 1;
      if (isPdf) {
        try {
          const doc = await PDFLib.PDFDocument.load(buf);
          pages = doc.getPageCount();
        } catch (err) {
          mergeStatus.style.color = 'var(--danger)';
          mergeStatus.textContent = 'Skipped "' + file.name + '" (encrypted or corrupted PDF).';
          continue;
        }
      }
      queue.push({ name: file.name, type: isPdf ? 'pdf' : file.type, size: file.size, pages, buf });
    }
    mergeStatus.style.color = 'var(--success)';
    mergeStatus.textContent = queue.length ? (queue.length + ' file(s) ready in local RAM.') : '';
    renderQueue();
  }

  function renderQueue() {
    mergeList.textContent = queue.length ? 'Drag rows or use the arrows · '+queue.reduce((n,x)=>n+x.pages,0)+' pages total' : '';
    mergeStatus.textContent = '';
    queue.forEach((item, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:0.75rem;padding:0.65rem 0.9rem;background:var(--surface-alt);border:1px solid var(--border);border-radius:10px;flex-wrap:wrap;';
      row.draggable = true;
      row.ondragstart = e => e.dataTransfer.setData('application/x-mrm-item',String(idx));
      row.ondragover = e => e.preventDefault();
      row.ondrop = e => {
        e.preventDefault();
        const raw=e.dataTransfer.getData('application/x-mrm-item');
        if (!/^\d+$/.test(raw) || +raw>=queue.length) return;
        queue.splice(idx,0,queue.splice(+raw,1)[0]);
        renderQueue();
      };
      const info = document.createElement('div');
      info.innerHTML = '<strong>' + (idx + 1) + '. ' + item.name.replace(/</g, '&lt;') + '</strong> <span style="font-size:0.8rem;color:var(--text-muted);">(' + item.pages + ' ' + (item.pages === 1 ? 'page' : 'pages') + ' · ' + fmtBytes(item.size) + ')</span>';
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;gap:0.35rem;';

      const mkBtn = (label, fn, disabled) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.disabled = !!disabled;
        b.className = 'btn btn-secondary';
        b.style.cssText = 'padding:0.3rem 0.6rem;font-size:0.78rem;';
        b.addEventListener('click', fn);
        return b;
      };
      actions.appendChild(mkBtn('↑', () => { [queue[idx - 1], queue[idx]] = [queue[idx], queue[idx - 1]]; renderQueue(); }, idx === 0));
      actions.appendChild(mkBtn('↓', () => { [queue[idx + 1], queue[idx]] = [queue[idx], queue[idx + 1]]; renderQueue(); }, idx === queue.length - 1));
      actions.appendChild(mkBtn('Remove', () => { queue.splice(idx, 1); renderQueue(); }, false));

      row.appendChild(info);
      row.appendChild(actions);
      mergeList.appendChild(row);
    });
  }

  document.getElementById('pdf-merge-clear').addEventListener('click', () => {
    queue = []; renderQueue(); mergeStatus.textContent = '';
  });

  document.getElementById('pdf-merge-go').addEventListener('click', async () => {
    if (!queue.length) {
      mergeStatus.style.color = 'var(--danger)';
      mergeStatus.textContent = 'Add at least one PDF or image file first.';
      return;
    }
    try {
      mergeStatus.style.color = 'var(--text-muted)';
      mergeStatus.textContent = 'Building merged PDF in browser memory...';
      const outDoc = await PDFLib.PDFDocument.create();
      const fitMode = document.getElementById('pdf-img-fit').value;

      for (const item of queue) {
        if (item.type === 'pdf') {
          const src = await PDFLib.PDFDocument.load(item.buf);
          const copied = await outDoc.copyPages(src, src.getPageIndices());
          copied.forEach(p => outDoc.addPage(p));
        } else {
          const isPng = item.type === 'image/png' || item.name.toLowerCase().endsWith('.png');
          const img = isPng ? await outDoc.embedPng(item.buf) : await outDoc.embedJpg(item.buf);
          const dims = img.scale(1);
          if (fitMode === 'native') {
            const page = outDoc.addPage([dims.width, dims.height]);
            page.drawImage(img, { x: 0, y: 0, width: dims.width, height: dims.height });
          } else {
            const [pw, ph] = fitMode === 'letter' ? [612, 792] : [595.28, 841.89];
            const margin = 36;
            const scale = Math.min((pw - margin * 2) / dims.width, (ph - margin * 2) / dims.height);
            const dw = dims.width * scale, dh = dims.height * scale;
            const page = outDoc.addPage([pw, ph]);
            page.drawImage(img, { x: (pw - dw) / 2, y: (ph - dh) / 2, width: dw, height: dh });
          }
        }
      }
      const outBytes = await outDoc.save();
      const fname = document.getElementById('pdf-merge-name').value.trim() || 'merged-document.pdf';
      triggerDownload(outBytes, fname);
      mergeStatus.style.color = 'var(--success)';
      mergeStatus.textContent = 'Done! Downloaded ' + fname + ' (' + outDoc.getPageCount() + ' pages, ' + fmtBytes(outBytes.byteLength) + ').';
    } catch (err) {
      mergeStatus.style.color = 'var(--danger)';
      mergeStatus.textContent = 'Merge failed: ' + err.message;
    }
  });

  // --- SPLIT / EXTRACT LOGIC ---
  const splitDrop = document.getElementById('pdf-split-drop');
  const splitInput = document.getElementById('pdf-split-input');
  const splitMeta = document.getElementById('pdf-split-meta');
  const splitStatus = document.getElementById('pdf-split-status');
  const rangeEl = document.getElementById('pdf-split-range');
  let splitBuf = null, splitTotal = 0;

  splitDrop.addEventListener('click', () => splitInput.click());
  splitDrop.addEventListener('dragover', e => { e.preventDefault(); splitDrop.style.borderColor = 'var(--primary)'; });
  splitDrop.addEventListener('dragleave', () => { splitDrop.style.borderColor = ''; });
  splitDrop.addEventListener('drop', e => {
    e.preventDefault(); splitDrop.style.borderColor = '';
    if (e.dataTransfer.files && e.dataTransfer.files[0]) loadSplitPdf(e.dataTransfer.files[0]);
  });
  splitInput.addEventListener('change', e => { if (e.target.files[0]) loadSplitPdf(e.target.files[0]); splitInput.value = ''; });

  async function loadSplitPdf(file) {
    try {
      const buf = await file.arrayBuffer();
      const doc = await PDFLib.PDFDocument.load(buf);
      splitBuf = buf;
      splitTotal = doc.getPageCount();
      document.getElementById('pdf-split-fname').textContent = file.name;
      document.getElementById('pdf-split-pages').textContent = splitTotal;
      document.getElementById('pdf-split-size').textContent = fmtBytes(file.size);
      rangeEl.value = '1-' + splitTotal; previewOrder();
      document.getElementById('pdf-split-out').value = file.name.replace(/\.pdf$/i, '') + '-extracted.pdf';
      splitMeta.style.display = 'block';
      splitStatus.style.color = 'var(--success)';
      splitStatus.textContent = 'Loaded locally. Enter the pages you want to keep.';
    } catch (err) {
      splitMeta.style.display = 'none';
      splitStatus.style.color = 'var(--danger)';
      splitStatus.textContent = 'Could not read PDF (check if password-protected or corrupted).';
    }
  }

  function previewOrder(){
    const order=parsePageRange(rangeEl.value,splitTotal);
    document.getElementById('page-order').textContent = order.length ? 'Output order ('+order.length+'): '+order.slice(0,24).map(i=>i+1).join(' → ')+(order.length>24?' …':'') : 'Check the page numbers before exporting.';
  }
  rangeEl.addEventListener('input',previewOrder);
  function parsePageRange(str, max) {
    const indices = [];
    for (const part of str.split(',')) {
      const match = part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
      if (!match) return [];
      const a = Number(match[1]), b = Number(match[2] || match[1]);
      if (a < 1 || b < 1 || a > max || b > max) return [];
      const step = a <= b ? 1 : -1;
      for (let i = a; ; i += step) {
        if (indices.length >= Math.max(max,10000)) return [];
        indices.push(i - 1);
        if (i === b) break;
      }
    }
    return indices;
  }

  document.getElementById('pdf-split-odd').addEventListener('click', () => {
    const arr = []; for (let i = 1; i <= splitTotal; i += 2) arr.push(i);
    rangeEl.value = arr.join(', '); previewOrder();
  });
  document.getElementById('pdf-split-even').addEventListener('click', () => {
    const arr = []; for (let i = 2; i <= splitTotal; i += 2) arr.push(i);
    rangeEl.value = arr.join(', '); previewOrder();
  });
  document.getElementById('pdf-split-rev').addEventListener('click', () => {
    rangeEl.value = splitTotal + '-1'; previewOrder();
  });

  document.getElementById('pdf-split-go').addEventListener('click', async () => {
    if (!splitBuf) return;
    const indices = parsePageRange(rangeEl.value, splitTotal);
    if (!indices.length) {
      splitStatus.style.color = 'var(--danger)';
      splitStatus.textContent = 'Check every range. Use whole page numbers from 1 to ' + splitTotal + '.';
      return;
    }
    try {
      const src = await PDFLib.PDFDocument.load(splitBuf);
      const out = await PDFLib.PDFDocument.create();
      const rot = parseInt(document.getElementById('pdf-split-rot').value, 10) || 0;
      const pages = await out.copyPages(src, indices);
      pages.forEach(p => {
        if (rot !== 0) {
          const cur = p.getRotation().angle || 0;
          p.setRotation(PDFLib.degrees((cur + rot) % 360));
        }
        out.addPage(p);
      });
      const bytes = await out.save();
      const fname = document.getElementById('pdf-split-out').value.trim() || 'extracted-pages.pdf';
      triggerDownload(bytes, fname);
      splitStatus.style.color = 'var(--success)';
      splitStatus.textContent = 'Extracted ' + indices.length + ' page(s) into ' + fname + ' (' + fmtBytes(bytes.byteLength) + ').';
    } catch (err) {
      splitStatus.style.color = 'var(--danger)';
      splitStatus.textContent = 'Extraction failed: ' + err.message;
    }
  });
})();
</script>

[Try the three-page PDF order test](/guides/prepare-a-private-document-packet/).

## Extract a packet in a different order

Suppose a five-page scan has a cover on page 1, receipts on pages 2 and 3, a private note on page 4 and a summary on page 5. Choose **Split / Extract / Rotate** and enter `5, 1-3`. Open the download and check for four pages with the summary first. Page numbers count from the first sheet, even when the printed numbering starts later.

If the scanner saved the receipts backwards, use `5, 1, 3-2`. An entry like `5, 1-6` stops the export for this file so you can correct it before anything is omitted.

This tool copies whole pages. It cannot hide text on a retained page or preserve the validity of a digital signature. Keep the signed original and review the exported copy before sharing it.

## Practical Workflows Supported Out of the Box

- **Combine mixed PDFs and phone scans:** Drop a multi-page PDF contract alongside JPG or PNG photos of receipts or ID cards. Choosing **Fit to A4 Portrait** or **US Letter** scales each image proportionally with clean margins so the final file prints cleanly without giant zoomed-in pages.
- **Strip blank or sensitive pages:** Load a PDF into the **Split / Extract / Rotate** tab and specify only the pages you want to keep — for instance, `1-2, 5, 9-12` skips pages 3, 4, and 6–8 automatically.
- **Fix upside-down or sideways scanner feeds:** Use the rotation dropdown (`90°`, `180°`, or `270°`) to write proper `/Rotate` metadata into the extracted pages without re-compressing or blurring the original vector text.
- **Reverse backwards duplex scans:** Click **Reverse All Pages** (which fills in `N-1`) to flip a stack scanned face-down back into ascending reading order.

## Related Privacy & Document Utilities

If your scanned images need redaction or file-size shrinking before you bundle them into a PDF, run them through our [Image Privacy Redact & EXIF Stripper](/tools/image-privacy-redact-exif/) or [Image Compressor (Auto-Fit Under 100KB / 200KB)](/tools/image-compressor/) first. Need to bill a client cleanly? Build a print-ready PDF invoice with our [Free Invoice Generator](/tools/invoice-generator/).
