---
title: "FIRE & Retirement Independence Calculator"
description: "Calculate your FIRE target number (25x rule), savings rate, and exact years to financial independence based on spending and investment returns."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
category: "finance"
weight: 6
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field"><label for="fr-age">Current Age</label><input type="number" id="fr-age" value="30" min="18" max="80"></div>
    <div class="field"><label for="fr-port">Current Invested Portfolio ($)</label><input type="number" id="fr-port" value="50000" min="0" step="1000"></div>
    <div class="field"><label for="fr-inc">Annual Net Income ($)</label><input type="number" id="fr-inc" value="85000" min="1000" step="1000"></div>
    <div class="field"><label for="fr-exp">Annual Living Expenses ($)</label><input type="number" id="fr-exp" value="45000" min="1000" step="1000"></div>
    <div class="field"><label for="fr-ret">Expected Real Return (% / yr)</label><input type="number" id="fr-ret" value="6.0" min="1" max="15" step="0.2"></div>
    <div class="field"><label for="fr-swr">Safe Withdrawal Rate (%)</label><input type="number" id="fr-swr" value="4.0" min="2" max="6" step="0.1"></div>
  </div>
  <div class="btn-row">
    <button type="button" class="btn btn-secondary" id="fr-share">Copy Shareable Plan Link</button>
  </div>
  <div class="result-grid">
    <div class="result-card highlight"><div class="result-label">FIRE Target Number</div><div class="result-value" id="fr-target">$0</div></div>
    <div class="result-card highlight"><div class="result-label">Years to FIRE</div><div class="result-value" id="fr-years">-</div></div>
    <div class="result-card"><div class="result-label">Retirement Age</div><div class="result-value" id="fr-retage">-</div></div>
    <div class="result-card"><div class="result-label">Savings Rate</div><div class="result-value" id="fr-srate">0%</div></div>
  </div>
  <div class="chart-box">
    <div style="display:flex; justify-content:space-between; font-size:0.84rem; font-weight:700; margin-bottom:0.45rem;">
      <span>Current Progress Toward FIRE Target</span>
      <span id="fr-pct">0%</span>
    </div>
    <div style="height:14px; background:var(--surface-alt); border-radius:999px; overflow:hidden;">
      <div id="fr-bar" style="height:100%; width:0%; background:linear-gradient(90deg, var(--primary), var(--accent)); border-radius:999px; transition:width 0.25s;"></div>
    </div>
  </div>
</div>

<script>
(function(){
  const fmt = n => '$' + Math.round(n).toLocaleString('en-US');
  function calc() {
    const age = parseInt(document.getElementById('fr-age').value) || 30;
    const port = Math.max(0, parseFloat(document.getElementById('fr-port').value) || 0);
    const inc = Math.max(1, parseFloat(document.getElementById('fr-inc').value) || 1);
    const exp = Math.max(1, parseFloat(document.getElementById('fr-exp').value) || 1);
    const r = (parseFloat(document.getElementById('fr-ret').value) || 6) / 100;
    const swr = Math.max(0.01, (parseFloat(document.getElementById('fr-swr').value) || 4) / 100);

    const target = exp / swr;
    const annualSave = inc - exp;
    const srate = Math.max(0, (annualSave / inc) * 100);
    const pct = Math.min(100, (port / target) * 100);

    let bal = port, yrs = 0;
    if (annualSave <= 0 && port < target) {
      yrs = -1;
    } else {
      while (bal < target && yrs < 80) {
        bal = bal * (1 + r) + annualSave;
        yrs++;
      }
    }

    document.getElementById('fr-target').textContent = fmt(target);
    document.getElementById('fr-srate').textContent = srate.toFixed(1) + '%';
    document.getElementById('fr-years').textContent = yrs < 0 ? 'N/A' : (yrs >= 80 ? '80+ yrs' : yrs + ' yrs');
    document.getElementById('fr-retage').textContent = (yrs < 0 || yrs >= 80) ? '-' : 'Age ' + (age + yrs);
    document.getElementById('fr-pct').textContent = pct.toFixed(1) + '%';
    document.getElementById('fr-bar').style.width = pct.toFixed(1) + '%';
  }
  ['fr-age','fr-port','fr-inc','fr-exp','fr-ret','fr-swr'].forEach(id => document.getElementById(id).addEventListener('input', calc));
  document.getElementById('fr-share').addEventListener('click', function(){
    const q = new URLSearchParams({
      age: document.getElementById('fr-age').value,
      port: document.getElementById('fr-port').value,
      inc: document.getElementById('fr-inc').value,
      exp: document.getElementById('fr-exp').value,
      ret: document.getElementById('fr-ret').value,
      swr: document.getElementById('fr-swr').value
    });
    navigator.clipboard.writeText(location.origin + location.pathname + '?' + q.toString());
    this.textContent = 'Plan Link Copied!';
    setTimeout(() => { this.textContent = 'Copy Shareable Plan Link'; }, 1800);
  });
  (function(){
    const sp = new URLSearchParams(location.search);
    ['age','port','inc','exp','ret','swr'].forEach(k => { if (sp.has(k)) document.getElementById('fr-' + k).value = sp.get(k); });
  })();
  calc();
})();
</script>

## Why Savings Rate Beats Income Alone

In Financial Independence, Retire Early (**FIRE**) math, cutting $5,000 from annual living expenses helps twice: it increases your annual savings by $5,000 **and** reduces your 25× FIRE target by **$125,000**.

Read our deep dive into [The 4% Rule & FIRE Retirement Planning](/guides/fire-retirement-4-percent-rule/) to see how inflation and sequence-of-returns risk affect early retirement.
