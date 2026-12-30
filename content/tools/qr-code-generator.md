---
title: "Permanent Static QR Code & Wi-Fi QR Studio (SVG / HD PNG)"
description: "Generate permanent, non-expiring QR codes for URLs, Wi-Fi networks, vCard contacts, and plain text. Custom colors, error correction levels, and crisp SVG/PNG downloads — 100% client-side."
date: 2026-12-26T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "dev"
featured: true
weight: 2
faqs:
  - q: "Will QR codes generated here ever expire or stop working?"
    a: "Never. Every QR code created on MRM777 Tools is a **pure static QR code**: your exact URL, Wi-Fi credentials, or contact fields are encoded directly into the black-and-white pixel matrix. There is no redirect shortlink, no scan cap, and no subscription that can deactivate your printed codes."
  - q: "Which Error Correction Level (L, M, Q, H) should I choose?"
    a: "Use **M (15%)** for clean digital screens and standard business cards. Use **Q (25%)** or **H (30%)** for outdoor stickers, packaging, or printed flyers that may get scratched or folded — higher error correction lets cameras recover the code even if up to 30% of the pattern is damaged."
  - q: "Should I download SVG or PNG for printing?"
    a: "Download **SVG** whenever you are sending artwork to a print shop, Figma, Illustrator, or Canva — vector paths stay razor-sharp at any billboard size. Choose **HD PNG (1024px)** for PowerPoint decks, documents, and messaging apps."
  - q: "Is it safe to put my home or office Wi-Fi password into the Wi-Fi QR generator?"
    a: "Yes. The `WIFI:T:WPA;S:...;P:...;;` string is encoded strictly inside your browser's local JavaScript memory and never leaves your device."
---

<script src="/js/vendor/qrcode.min.js"></script>

{{< tool-ui >}}
<div class="tool-box">
  <div class="btn-row" style="margin-top:0; border-bottom:1px solid var(--border); padding-bottom:0.85rem;">
    <button type="button" class="btn" data-qr-mode="url">URL / Text</button>
    <button type="button" class="btn btn-secondary" data-qr-mode="wifi">Wi-Fi Login</button>
    <button type="button" class="btn btn-secondary" data-qr-mode="vcard">Contact (vCard)</button>
    <button type="button" class="btn btn-secondary" data-qr-mode="email">Email</button>
  </div>

  <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap:1.5rem; align-items:start;">
    <div>
      <!-- URL / TEXT MODE -->
      <div id="qr-form-url">
        <div class="field">
          <label for="qr-text">Website URL or Plain Text</label>
          <textarea id="qr-text" rows="3" placeholder="https://www.mrm777.win/">https://www.mrm777.win/</textarea>
        </div>
      </div>

      <!-- WIFI MODE -->
      <div id="qr-form-wifi" style="display:none;">
        <div class="tool-grid" style="grid-template-columns:1fr;">
          <div class="field">
            <label for="qr-wifi-ssid">Network Name (SSID)</label>
            <input type="text" id="qr-wifi-ssid" placeholder="Office-Guest-5G">
          </div>
          <div class="field">
            <label for="qr-wifi-pass">Password</label>
            <input type="text" id="qr-wifi-pass" placeholder="Enter Wi-Fi password">
          </div>
          <div class="field">
            <label for="qr-wifi-enc">Security Type</label>
            <select id="qr-wifi-enc">
              <option value="WPA" selected>WPA / WPA2 / WPA3</option>
              <option value="WEP">WEP (Legacy)</option>
              <option value="nopass">Open Network (No Password)</option>
            </select>
          </div>
        </div>
      </div>

      <!-- VCARD MODE -->
      <div id="qr-form-vcard" style="display:none;">
        <div class="tool-grid" style="grid-template-columns:1fr 1fr;">
          <div class="field"><label for="qr-vc-first">First Name</label><input type="text" id="qr-vc-first" placeholder="Alex"></div>
          <div class="field"><label for="qr-vc-last">Last Name</label><input type="text" id="qr-vc-last" placeholder="Morgan"></div>
          <div class="field"><label for="qr-vc-phone">Phone</label><input type="text" id="qr-vc-phone" placeholder="+1-555-0199"></div>
          <div class="field"><label for="qr-vc-email">Email</label><input type="text" id="qr-vc-email" placeholder="alex@company.com"></div>
          <div class="field"><label for="qr-vc-org">Company</label><input type="text" id="qr-vc-org" placeholder="Acme Studio"></div>
          <div class="field"><label for="qr-vc-url">Website</label><input type="text" id="qr-vc-url" placeholder="https://example.com"></div>
        </div>
      </div>

      <!-- EMAIL MODE -->
      <div id="qr-form-email" style="display:none;">
        <div class="tool-grid" style="grid-template-columns:1fr;">
          <div class="field"><label for="qr-em-to">Recipient Email</label><input type="text" id="qr-em-to" placeholder="hello@example.com"></div>
          <div class="field"><label for="qr-em-sub">Subject (optional)</label><input type="text" id="qr-em-sub" placeholder="Quick Inquiry"></div>
          <div class="field"><label for="qr-em-body">Message (optional)</label><textarea id="qr-em-body" rows="2" placeholder="Hi there,"></textarea></div>
        </div>
      </div>

      <!-- STYLE & ECC CONTROLS -->
      <div class="tool-grid" style="margin-top:1rem; grid-template-columns:1fr 1fr;">
        <div class="field">
          <label for="qr-ecc">Error Correction</label>
          <select id="qr-ecc">
            <option value="L">L — Low (7% recovery)</option>
            <option value="M" selected>M — Medium (15% recovery)</option>
            <option value="Q">Q — Quartile (25% recovery)</option>
            <option value="H">H — High (30% recovery)</option>
          </select>
        </div>
        <div class="field">
          <label for="qr-size">PNG Export Size</label>
          <select id="qr-size">
            <option value="512">512 × 512 px</option>
            <option value="1024" selected>1024 × 1024 px (HD)</option>
            <option value="2048">2048 × 2048 px (Print)</option>
          </select>
        </div>
        <div class="field">
          <label for="qr-fg">Foreground Color</label>
          <input type="color" id="qr-fg" value="#0b1120" style="height:44px; padding:4px;">
        </div>
        <div class="field">
          <label for="qr-bg">Background Color</label>
          <input type="color" id="qr-bg" value="#ffffff" style="height:44px; padding:4px;">
        </div>
      </div>
      <div id="qr-contrast-warn" style="font-size:0.82rem; font-weight:600; color:var(--warning); min-height:1.2em;"></div>
    </div>

    <!-- PREVIEW CARD -->
    <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:14px; padding:1.25rem; text-align:center;">
      <canvas id="qr-canvas" width="320" height="320" style="width:260px; height:260px; max-width:100%; border-radius:10px; box-shadow:var(--shadow); background:#fff;"></canvas>
      <div id="qr-meta" style="margin-top:0.75rem; font-size:0.8rem; color:var(--text-muted); font-family:var(--font-mono);">Static QR · Never Expires</div>
      <div class="btn-row" style="justify-content:center; margin-top:0.9rem; margin-bottom:0;">
        <button type="button" class="btn" id="qr-dl-png">Download HD PNG</button>
        <button type="button" class="btn btn-secondary" id="qr-dl-svg">Download Vector SVG</button>
      </div>
    </div>
  </div>
</div>
{{< /tool-ui >}}

<script>
(function(){
  let mode = 'url';
  const modeBtns = document.querySelectorAll('[data-qr-mode]');
  const forms = {
    url: document.getElementById('qr-form-url'),
    wifi: document.getElementById('qr-form-wifi'),
    vcard: document.getElementById('qr-form-vcard'),
    email: document.getElementById('qr-form-email')
  };
  const canvas = document.getElementById('qr-canvas');
  const ctx = canvas.getContext('2d');
  const metaEl = document.getElementById('qr-meta');
  const warnEl = document.getElementById('qr-contrast-warn');

  const escWifi = s => s.replace(/([\\;,:"])/g, '\\$1');

  function getPayload() {
    if (mode === 'url') {
      return document.getElementById('qr-text').value.trim() || 'https://www.mrm777.win/';
    }
    if (mode === 'wifi') {
      const ssid = escWifi(document.getElementById('qr-wifi-ssid').value.trim() || 'Guest-WiFi');
      const pass = escWifi(document.getElementById('qr-wifi-pass').value);
      const enc = document.getElementById('qr-wifi-enc').value;
      return 'WIFI:T:' + enc + ';S:' + ssid + ';P:' + (enc === 'nopass' ? '' : pass) + ';;';
    }
    if (mode === 'vcard') {
      const fn = document.getElementById('qr-vc-first').value.trim();
      const ln = document.getElementById('qr-vc-last').value.trim();
      const ph = document.getElementById('qr-vc-phone').value.trim();
      const em = document.getElementById('qr-vc-email').value.trim();
      const org = document.getElementById('qr-vc-org').value.trim();
      const url = document.getElementById('qr-vc-url').value.trim();
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        'N:' + ln + ';' + fn + ';;;',
        'FN:' + ((fn + ' ' + ln).trim() || 'Contact'),
        org ? 'ORG:' + org : '',
        ph ? 'TEL;TYPE=CELL:' + ph : '',
        em ? 'EMAIL:' + em : '',
        url ? 'URL:' + url : '',
        'END:VCARD'
      ].filter(Boolean).join('\n');
    }
    const to = document.getElementById('qr-em-to').value.trim() || 'support@mrm777.win';
    const sub = encodeURIComponent(document.getElementById('qr-em-sub').value.trim());
    const body = encodeURIComponent(document.getElementById('qr-em-body').value.trim());
    const qs = [sub ? 'subject=' + sub : '', body ? 'body=' + body : ''].filter(Boolean).join('&');
    return 'mailto:' + to + (qs ? '?' + qs : '');
  }

  function hexLum(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const f = c => c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }

  function buildQr(payload, ecc) {
    const qr = qrcode(0, ecc);
    qr.addData(payload, 'Byte');
    qr.make();
    return qr;
  }

  function drawToCanvas(targetCanvas, qr, pxSize, fg, bg) {
    const count = qr.getModuleCount();
    const quiet = 4;
    const total = count + quiet * 2;
    targetCanvas.width = pxSize;
    targetCanvas.height = pxSize;
    const c = targetCanvas.getContext('2d');
    c.fillStyle = bg;
    c.fillRect(0, 0, pxSize, pxSize);
    const cell = pxSize / total;
    c.fillStyle = fg;
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(r, col)) {
          const x = Math.floor((col + quiet) * cell);
          const y = Math.floor((r + quiet) * cell);
          const w = Math.ceil((col + quiet + 1) * cell) - x;
          const h = Math.ceil((r + quiet + 1) * cell) - y;
          c.fillRect(x, y, w, h);
        }
      }
    }
  }

  function buildSvg(qr, fg, bg) {
    const count = qr.getModuleCount();
    const quiet = 4;
    const total = count + quiet * 2;
    let paths = '';
    for (let r = 0; r < count; r++) {
      for (let col = 0; col < count; col++) {
        if (qr.isDark(r, col)) {
          paths += 'M' + (col + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
        }
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" shape-rendering="crispEdges">'
      + '<rect width="' + total + '" height="' + total + '" fill="' + bg + '"/>'
      + '<path d="' + paths + '" fill="' + fg + '"/></svg>';
  }

  function render() {
    const payload = getPayload();
    const ecc = document.getElementById('qr-ecc').value;
    const fg = document.getElementById('qr-fg').value;
    const bg = document.getElementById('qr-bg').value;

    const l1 = hexLum(fg), l2 = hexLum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (l1 > l2) {
      warnEl.textContent = 'Tip: Inverted (light-on-dark) QR codes fail on some older scanners. Keep foreground darker than background.';
    } else if (ratio < 4.5) {
      warnEl.textContent = 'Low contrast (' + ratio.toFixed(1) + ':1). Use a darker foreground or lighter background for reliable scanning.';
    } else {
      warnEl.textContent = '';
    }

    try {
      const qr = buildQr(payload, ecc);
      drawToCanvas(canvas, qr, 520, fg, bg);
      metaEl.textContent = qr.getModuleCount() + '×' + qr.getModuleCount() + ' matrix · ECC ' + ecc + ' · ' + payload.length + ' chars · Never Expires';
    } catch (err) {
      metaEl.textContent = 'Input too long for current error correction level. Try level L or shorter text.';
    }
  }

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-qr-mode');
      modeBtns.forEach(b => b.className = b === btn ? 'btn' : 'btn btn-secondary');
      Object.keys(forms).forEach(k => forms[k].style.display = (k === mode) ? 'block' : 'none');
      render();
    });
  });

  document.querySelectorAll('#qr-text,#qr-wifi-ssid,#qr-wifi-pass,#qr-wifi-enc,#qr-vc-first,#qr-vc-last,#qr-vc-phone,#qr-vc-email,#qr-vc-org,#qr-vc-url,#qr-em-to,#qr-em-sub,#qr-em-body,#qr-ecc,#qr-fg,#qr-bg').forEach(el => {
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  document.getElementById('qr-dl-png').addEventListener('click', () => {
    const payload = getPayload();
    const ecc = document.getElementById('qr-ecc').value;
    const size = parseInt(document.getElementById('qr-size').value, 10) || 1024;
    const fg = document.getElementById('qr-fg').value;
    const bg = document.getElementById('qr-bg').value;
    const qr = buildQr(payload, ecc);
    const tmp = document.createElement('canvas');
    drawToCanvas(tmp, qr, size, fg, bg);
    const a = document.createElement('a');
    a.href = tmp.toDataURL('image/png');
    a.download = 'mrm777-qr-' + mode + '-' + size + 'px.png';
    a.click();
  });

  document.getElementById('qr-dl-svg').addEventListener('click', () => {
    const payload = getPayload();
    const ecc = document.getElementById('qr-ecc').value;
    const fg = document.getElementById('qr-fg').value;
    const bg = document.getElementById('qr-bg').value;
    const qr = buildQr(payload, ecc);
    const svg = buildSvg(qr, fg, bg);
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mrm777-qr-' + mode + '.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  });

  render();
})();
</script>

## Static vs. Dynamic QR Codes: Avoiding the "14-Day Trial" Trap

Many commercial QR websites advertise "free QR codes" while silently wrapping your link inside their own tracking shortlink (for example, `https://track-example.co/x9a8`). Two weeks later — right after you print 1,000 menus, wedding invitations, or product inserts — their server turns off the redirect and demands a monthly subscription to reactivate your code.

A **static QR code** encodes your destination directly into the ISO/IEC 18004 matrix itself. Because no middleman server is involved:

- **Zero expiration:** Your QR code works for decades as long as the destination URL exists.
- **Instant camera scan:** Phones jump straight to your site, Wi-Fi join prompt, or contact card without bouncing through a slow tracking domain.
- **Complete privacy:** Wi-Fi passwords and personal phone numbers are encoded locally in RAM and never logged to a remote database.

## Practical Print & Contrast Guidelines

- **Respect the quiet zone:** Scanners need a clean margin of at least 4 modules around all four edges (automatically built into every PNG and SVG exported above). Never crop the border off.
- **Keep contrast high:** Dark foreground on a light background scans fastest under dim lighting. If you customize brand colors, verify the ratio with our [WCAG Color Contrast Checker](/tools/color-contrast-checker/) and stay above **4.5:1**.
- **Minimum print size:** For handheld scanning (business cards, table tents), print at least **2 × 2 cm (0.8 × 0.8 in)**. For posters viewed from 1 meter away, aim for **10 × 10 cm** or larger and export **Vector SVG**.
