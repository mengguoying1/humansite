---
title: "Color Converter & WCAG Contrast Checker"
description: "Convert HEX, RGB, and HSL colors and test foreground/background contrast ratios against WCAG 2.1 AA and AAA accessibility standards."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "dev"
weight: 13
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="cc-fg">Text (Foreground) Color</label>
      <div style="display:flex; gap:0.5rem;">
        <input type="color" id="cc-fg-pick" value="#0f172a" style="width:52px; height:42px; padding:2px;">
        <input type="text" id="cc-fg" value="#0f172a">
      </div>
    </div>
    <div class="field">
      <label for="cc-bg">Background Color</label>
      <div style="display:flex; gap:0.5rem;">
        <input type="color" id="cc-bg-pick" value="#ffffff" style="width:52px; height:42px; padding:2px;">
        <input type="text" id="cc-bg" value="#ffffff">
      </div>
    </div>
  </div>

  <div id="cc-preview" style="padding:1.5rem; border-radius:10px; border:1px solid var(--border); margin:1rem 0;">
    <div style="font-size:1.35rem; font-weight:700; margin-bottom:0.35rem;">Large Heading Sample (22px Bold)</div>
    <div style="font-size:1rem;">Normal body text sample — readable contrast makes articles effortless to scan on desktop and mobile screens.</div>
  </div>

  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Contrast Ratio</div>
      <div class="result-value" id="cc-ratio">17.85 : 1</div>
    </div>
    <div class="result-card">
      <div class="result-label">WCAG AA Normal (4.5:1)</div>
      <div class="result-value" id="cc-aa">-</div>
    </div>
    <div class="result-card">
      <div class="result-label">WCAG AAA Normal (7.0:1)</div>
      <div class="result-value" id="cc-aaa">-</div>
    </div>
    <div class="result-card">
      <div class="result-label">Foreground RGB</div>
      <div class="result-value" id="cc-rgb" style="font-size:1rem;">-</div>
    </div>
  </div>
</div>

<script>
(function(){
  const fg = document.getElementById('cc-fg'), fgP = document.getElementById('cc-fg-pick');
  const bg = document.getElementById('cc-bg'), bgP = document.getElementById('cc-bg-pick');
  function hexToRgb(h) {
    h = h.replace('#','').trim();
    if (h.length === 3) h = h.split('').map(x => x+x).join('');
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lum([r,g,b]) {
    const a = [r,g,b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function update() {
    const c1 = hexToRgb(fg.value), c2 = hexToRgb(bg.value);
    if (!c1 || !c2) return;
    const l1 = lum(c1), l2 = lum(c2);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    const prev = document.getElementById('cc-preview');
    prev.style.color = '#' + c1.map(x => x.toString(16).padStart(2,'0')).join('');
    prev.style.background = '#' + c2.map(x => x.toString(16).padStart(2,'0')).join('');
    document.getElementById('cc-ratio').textContent = ratio.toFixed(2) + ' : 1';
    document.getElementById('cc-aa').innerHTML = ratio >= 4.5 ? '<span class="status-pill status-pass">PASS</span>' : '<span class="status-pill status-fail">FAIL</span>';
    document.getElementById('cc-aaa').innerHTML = ratio >= 7.0 ? '<span class="status-pill status-pass">PASS</span>' : '<span class="status-pill status-fail">FAIL</span>';
    document.getElementById('cc-rgb').textContent = 'rgb(' + c1.join(', ') + ')';
  }
  fgP.addEventListener('input', () => { fg.value = fgP.value; update(); });
  bgP.addEventListener('input', () => { bg.value = bgP.value; update(); });
  fg.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(fg.value)) fgP.value = fg.value; update(); });
  bg.addEventListener('input', () => { if (/^#[0-9a-fA-F]{6}$/.test(bg.value)) bgP.value = bg.value; update(); });
  update();
})();
</script>

## WCAG 2.1 Contrast Thresholds Explained

- **WCAG AA Normal Text:** Requires at least **4.5 : 1** contrast ratio. This is the baseline legal and Lighthouse accessibility target for body copy and form labels.
- **WCAG AA Large Text (≥18pt or ≥14pt bold):** Requires **3.0 : 1**.
- **WCAG AAA Enhanced:** Requires **7.0 : 1** for normal text — ideal for long-form reading and high-glare mobile screens.

Read our full [Practical Guide to WCAG Color Contrast](/guides/wcag-color-contrast-guide/) for accessible color-palette pairs.
