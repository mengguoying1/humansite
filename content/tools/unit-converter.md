---
title: "All-in-One Unit Converter"
description: "Convert length, weight, temperature, and digital data storage (KB, MB, GB, TB) accurately in real time."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "dev"
weight: 15
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="uc-cat">Category</label>
      <select id="uc-cat">
        <option value="length">Length (m, km, ft, mi, in)</option>
        <option value="weight">Weight (kg, g, lb, oz)</option>
        <option value="temp">Temperature (°C, °F, K)</option>
        <option value="data">Data Storage (B, KB, MB, GB, TB)</option>
      </select>
    </div>
    <div class="field">
      <label for="uc-val">Value</label>
      <input type="number" id="uc-val" value="100" step="any">
    </div>
    <div class="field">
      <label for="uc-from">From Unit</label>
      <select id="uc-from"></select>
    </div>
    <div class="field">
      <label for="uc-to">To Unit</label>
      <select id="uc-to"></select>
    </div>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Converted Result</div>
      <div class="result-value" id="uc-res">-</div>
    </div>
  </div>
</div>

<script>
(function(){
  const units = {
    length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344 },
    weight: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237, oz: 0.0283495231 },
    data: { B: 1, KB: 1024, MB: 1048576, GB: 1073741824, TB: 1099511627776 },
    temp: { C: 1, F: 1, K: 1 }
  };
  const cat = document.getElementById('uc-cat'), val = document.getElementById('uc-val');
  const fromEl = document.getElementById('uc-from'), toEl = document.getElementById('uc-to'), res = document.getElementById('uc-res');

  function populate() {
    const keys = Object.keys(units[cat.value]);
    fromEl.innerHTML = keys.map(k => '<option value="' + k + '">' + k + '</option>').join('');
    toEl.innerHTML = keys.map(k => '<option value="' + k + '">' + k + '</option>').join('');
    if (keys.length > 1) toEl.selectedIndex = 1;
    convert();
  }
  function convert() {
    const v = parseFloat(val.value);
    if (isNaN(v)) { res.textContent = '-'; return; }
    const f = fromEl.value, t = toEl.value;
    let out = v;
    if (cat.value === 'temp') {
      let c = f === 'C' ? v : f === 'F' ? (v - 32) * 5/9 : v - 273.15;
      out = t === 'C' ? c : t === 'F' ? (c * 9/5) + 32 : c + 273.15;
    } else {
      const base = v * units[cat.value][f];
      out = base / units[cat.value][t];
    }
    res.textContent = Number(out.toPrecision(8)).toString() + ' ' + t;
  }
  cat.addEventListener('change', populate);
  [val, fromEl, toEl].forEach(el => el.addEventListener('input', convert));
  populate();
})();
</script>

## Quick Conversion Reference Constants

- **1 inch** = `2.54 cm` (exact)
- **1 mile** = `1.609344 km`
- **1 kilogram** = `2.20462 lb`
- **1 GB (binary / GiB)** = `1,024 MB` = `1,073,741,824 bytes`
- **Celsius to Fahrenheit:** `(°C × 9/5) + 32`
