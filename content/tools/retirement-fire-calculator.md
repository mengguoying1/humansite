---
title: "FIRE & Retirement Independence Calculator"
description: "Calculate your FIRE target number (25x rule), savings rate, and exact years to financial independence based on spending and investment returns."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "finance"
weight: 6
faqs:
  - q: "How is the FIRE Target Number calculated?"
    a: "Your target portfolio equals `Annual Retirement Spending ÷ Safe Withdrawal Rate`. At the classic 4% withdrawal rate, that is `Annual Spending × 25`. At a more conservative 3.5% rate for 40+ year retirements, it is `Annual Spending × 28.6`."
  - q: "Should I use nominal (9%) or real inflation-adjusted (6%) returns?"
    a: "Use **real (inflation-adjusted) returns** — typically `5.5%` to `7%` for a diversified equity-heavy portfolio — so your projected FIRE target stays expressed in today's dollars rather than inflated future dollars."
  - q: "Can I share my FIRE scenario with a partner?"
    a: "Yes. Click **Copy link with inputs** to encode your inputs directly into the URL fragment — no account or cloud database required."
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
    <button type="button" class="btn btn-secondary" id="fr-share">Copy link with inputs</button>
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
    navigator.clipboard.writeText(location.origin + location.pathname + '#' + q.toString());
    this.textContent = 'Plan Link Copied!';
    setTimeout(() => { this.textContent = 'Copy link with inputs'; }, 1800);
  });
  (function(){
    const sp = new URLSearchParams(location.hash.slice(1) || location.search);
    ['age','port','inc','exp','ret','swr'].forEach(k => { if (sp.has(k)) document.getElementById('fr-' + k).value = sp.get(k); });
  })();
  calc();
})();
</script>

## Why Savings Rate Beats Income Alone

In Financial Independence, Retire Early (**FIRE**) math, cutting $5,000 from annual living expenses helps twice: it increases your annual savings by $5,000 **and** reduces your 25× FIRE target by **$125,000**.

Read our deep dive into [The 4% Rule & FIRE Retirement Planning](/guides/fire-retirement-4-percent-rule/) to see how inflation and sequence-of-returns risk affect early retirement.

## How the FIRE Math Works Behind the Scenes

Financial Independence happens the moment your invested portfolio can cover your annual living expenses indefinitely without requiring active paycheck income:

`	ext
FIRE Target = Annual Expenses / Safe Withdrawal Rate (SWR)
`

Every dollar you cut from recurring annual spending pulls your retirement date closer from **both sides**: it increases the cash you invest every month *and* permanently shrinks the 25×–28.6× finish line.

### Common FIRE Variants

- **Lean FIRE:** Covering bare-essentials living costs (often $30,000–$45,000/yr → $750k–$1.12M target).
- **Regular FIRE:** Replacing a comfortable middle-class budget ($60,000–$85,000/yr → $1.5M–$2.1M target).
- **Coast FIRE:** Investing enough early so compound growth alone carries you to a traditional retirement age with zero additional contributions.

Read our full deep dive on sequence-of-returns risk and 3.5% vs. 4% survival rates in the [FIRE 4% Rule Guide](/guides/fire-retirement-4-percent-rule/), or test long-term portfolio growth in our [Compound Interest Calculator](/tools/compound-interest-calculator/).
