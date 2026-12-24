---
title: "Cron Expression Builder & Explainer"
description: "Build standard 5-field Linux/Unix cron schedules with quick presets and instant plain-English schedule explanations."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "dev"
weight: 16
---

<div class="tool-box">
  <div class="btn-row" style="margin-top:0;">
    <button class="btn btn-secondary" data-cron="*/5 * * * *">Every 5 mins</button>
    <button class="btn btn-secondary" data-cron="0 * * * *">Every hour</button>
    <button class="btn btn-secondary" data-cron="0 9 * * 1-5">Weekdays 9:00 AM</button>
    <button class="btn btn-secondary" data-cron="0 0 * * *">Daily at midnight</button>
    <button class="btn btn-secondary" data-cron="0 2 * * 0">Sundays 2:00 AM</button>
  </div>
  <div class="tool-grid">
    <div class="field"><label for="cr-min">Minute (0-59)</label><input type="text" id="cr-min" value="0"></div>
    <div class="field"><label for="cr-hr">Hour (0-23)</label><input type="text" id="cr-hr" value="9"></div>
    <div class="field"><label for="cr-dom">Day of Month (1-31)</label><input type="text" id="cr-dom" value="*"></div>
    <div class="field"><label for="cr-mon">Month (1-12)</label><input type="text" id="cr-mon" value="*"></div>
    <div class="field"><label for="cr-dow">Day of Week (0-6)</label><input type="text" id="cr-dow" value="1-5"></div>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Cron Expression</div>
      <div class="result-value" id="cr-expr" style="font-family:var(--font-mono);">0 9 * * 1-5</div>
    </div>
    <div class="result-card">
      <div class="result-label">Human Summary</div>
      <div class="result-value" id="cr-desc" style="font-size:1rem; font-weight:600;">-</div>
    </div>
  </div>
</div>

<script>
(function(){
  const ids = ['cr-min','cr-hr','cr-dom','cr-mon','cr-dow'];
  function update() {
    const [m, h, dom, mon, dow] = ids.map(id => document.getElementById(id).value.trim() || '*');
    document.getElementById('cr-expr').textContent = [m, h, dom, mon, dow].join(' ');
    let d = 'Runs ';
    if (m.startsWith('*/')) d += 'every ' + m.slice(2) + ' minutes';
    else if (m === '*' && h === '*') d += 'every minute';
    else if (h === '*') d += 'at minute ' + m + ' of every hour';
    else d += 'at ' + h.padStart(2,'0') + ':' + m.padStart(2,'0');
    if (dom !== '*') d += ', on day ' + dom + ' of the month';
    if (mon !== '*') d += ', in month ' + mon;
    if (dow === '1-5') d += ', Monday through Friday';
    else if (dow === '0' || dow === '7') d += ', on Sundays';
    else if (dow !== '*') d += ', on weekday ' + dow;
    document.getElementById('cr-desc').textContent = d + '.';
  }
  ids.forEach(id => document.getElementById(id).addEventListener('input', update));
  document.querySelectorAll('[data-cron]').forEach(btn => {
    btn.addEventListener('click', () => {
      const parts = btn.getAttribute('data-cron').split(' ');
      ids.forEach((id, i) => document.getElementById(id).value = parts[i]);
      update();
    });
  });
  update();
})();
</script>

## Understanding the 5 Cron Fields

| Position | Field | Allowed Values | Special Characters |
| :--- | :--- | :--- | :--- |
| 1 | Minute | `0 - 59` | `*` `,` `-` `/` |
| 2 | Hour | `0 - 23` | `*` `,` `-` `/` |
| 3 | Day of Month | `1 - 31` | `*` `,` `-` `/` |
| 4 | Month | `1 - 12` | `*` `,` `-` `/` |
| 5 | Day of Week | `0 - 6` (0 = Sunday) | `*` `,` `-` `/` |

Remember that **GitHub Actions** and most cloud schedulers evaluate cron expressions in **UTC**, not your local timezone. Always double-check UTC offsets when scheduling backups or email digests.
