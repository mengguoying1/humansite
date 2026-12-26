---
title: "Cron Expression Builder & Explainer"
description: "Build standard 5-field Linux/Unix cron schedules with quick presets and instant plain-English schedule explanations."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
weight: 16
faqs:
  - q: "What do the 5 fields in a standard Unix cron expression mean?"
    a: "From left to right: **Minute (0–59)**, **Hour (0–23)**, **Day of Month (1–31)**, **Month (1–12)**, and **Day of Week (0–6, where 0 = Sunday)**."
  - q: "What is the difference between 5-field Unix cron and 6-field Quartz/Spring cron?"
    a: "Standard Linux `crontab`, GitHub Actions, and Kubernetes CronJobs use **5 fields** (minute precision). Java Quartz, AWS EventBridge, and Spring add a leading **Seconds** field (or trailing Year field) for 6–7 fields."
  - q: "What time zone do cron jobs run in?"
    a: "Linux `crontab` uses the server's local system clock, whereas **GitHub Actions** and most cloud schedulers strictly evaluate cron schedules in **UTC** — always convert local time to UTC before deploying."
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

## Standard 5-Field Cron Cheat Sheet

```text
┌───────────── minute (0 - 59)
│ ┌───────────── hour (0 - 23)
│ │ ┌───────────── day of month (1 - 31)
│ │ │ ┌───────────── month (1 - 12)
│ │ │ │ ┌───────────── day of week (0 - 6, Sunday = 0)
│ │ │ │ │
* * * * *
```

| Expression | Human Meaning | Common Use Case |
| :--- | :--- | :--- |
| `*/15 * * * *` | Every 15 minutes | Health checks, queue polling |
| `0 2 * * *` | Daily at 02:00 | Nightly database backups |
| `0 9 * * 1-5` | Weekdays at 09:00 | Morning team digest emails |
| `0 0 1 * *` | 1st of every month at 00:00 | Monthly billing / log rotation |
| `30 4 * * 0` | Every Sunday at 04:30 | Weekly index maintenance |

## Two Production Cron Pitfalls

- **Day-of-Month + Day-of-Week is an OR, not an AND:** In standard Vixie cron, `0 9 13 * 5` runs on the **13th of every month AND every Friday**, not just Friday the 13th.
- **Daylight Saving Time (DST) gaps:** Scheduling critical jobs between `02:00` and `03:00` local time on DST-observing servers can cause a job to skip or fire twice once a year. Run production cron jobs in **UTC** and verify epoch conversions with our [Unix Timestamp Converter](/tools/unix-timestamp-converter/).
