---
title: "Unix Timestamp & Date Converter"
description: "Convert Unix epoch timestamps (seconds or milliseconds) to human-readable UTC and local dates, or convert any date back to Unix epoch."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "dev"
weight: 12
---

<div class="tool-box">
  <div class="result-grid" style="margin-top:0; margin-bottom:1.25rem;">
    <div class="result-card highlight">
      <div class="result-label">Current Unix Epoch (Seconds)</div>
      <div class="result-value" id="ut-now">0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Current UTC Time</div>
      <div class="result-value" id="ut-now-utc" style="font-size:1rem;">-</div>
    </div>
  </div>

  <div class="tool-grid">
    <div class="field">
      <label for="ut-in">Unix Timestamp (sec or ms)</label>
      <input type="number" id="ut-in" placeholder="e.g. 1765238400">
    </div>
    <div class="field">
      <label for="ut-date">Or Pick Date &amp; Time (Local)</label>
      <input type="datetime-local" id="ut-date" style="width:100%; padding:0.62rem 0.8rem; border:1.5px solid var(--border); border-radius:8px;">
    </div>
  </div>
  <div class="btn-row">
    <button class="btn" id="ut-to-date">Timestamp → Date</button>
    <button class="btn btn-secondary" id="ut-to-ts">Date → Timestamp</button>
    <button class="btn btn-secondary" id="ut-use-now">Use Current Time</button>
  </div>
  <div class="result-grid">
    <div class="result-card">
      <div class="result-label">UTC (ISO 8601)</div>
      <div class="result-value" id="ut-res-utc" style="font-size:0.98rem;">-</div>
    </div>
    <div class="result-card">
      <div class="result-label">Your Local Time</div>
      <div class="result-value" id="ut-res-loc" style="font-size:0.98rem;">-</div>
    </div>
    <div class="result-card highlight">
      <div class="result-label">Epoch (Seconds)</div>
      <div class="result-value" id="ut-res-sec" style="font-size:1.15rem;">-</div>
    </div>
  </div>
</div>

<script>
(function(){
  const nowEl = document.getElementById('ut-now');
  const nowUtc = document.getElementById('ut-now-utc');
  const tsIn = document.getElementById('ut-in');
  const dtIn = document.getElementById('ut-date');

  function tick() {
    const d = new Date();
    nowEl.textContent = Math.floor(d.getTime() / 1000);
    nowUtc.textContent = d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
  }
  tick(); setInterval(tick, 1000);

  function showDate(d) {
    if (isNaN(d.getTime())) return;
    document.getElementById('ut-res-utc').textContent = d.toISOString();
    document.getElementById('ut-res-loc').textContent = d.toLocaleString();
    document.getElementById('ut-res-sec').textContent = Math.floor(d.getTime() / 1000);
  }
  function fromTs() {
    let v = parseFloat(tsIn.value);
    if (isNaN(v)) return;
    if (Math.abs(v) < 1e12) v *= 1000; // auto-detect seconds vs ms
    showDate(new Date(v));
  }
  function fromDate() {
    if (!dtIn.value) return;
    const d = new Date(dtIn.value);
    tsIn.value = Math.floor(d.getTime() / 1000);
    showDate(d);
  }
  document.getElementById('ut-to-date').addEventListener('click', fromTs);
  document.getElementById('ut-to-ts').addEventListener('click', fromDate);
  document.getElementById('ut-use-now').addEventListener('click', () => {
    const d = new Date();
    tsIn.value = Math.floor(d.getTime() / 1000);
    showDate(d);
  });
  tsIn.value = Math.floor(Date.now() / 1000);
  fromTs();
})();
</script>

## Seconds vs. Milliseconds: How to Tell Them Apart

- **10-digit Unix timestamps** (like `1765238400`) count **seconds** since `1970-01-01T00:00:00Z` (used by Linux, PostgreSQL, Python `time.time()`, PHP, and Stripe).
- **13-digit Unix timestamps** (like `1765238400000`) count **milliseconds** (used by JavaScript `Date.now()`, Java `System.currentTimeMillis()`, and most browser APIs).

Our converter automatically detects whether you entered seconds or milliseconds so you never get stuck staring at a date in the year `57000`.
