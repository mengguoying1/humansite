---
title: "Compound Interest Calculator"
description: "Calculate compound interest growth with monthly contributions, custom compounding frequency, and a full year-by-year breakdown table."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "finance"
weight: 1
faqs:
  - q: "What is the difference between monthly and annual compounding?"
    a: "Monthly compounding folds earned interest back into principal 12 times per year (`n = 12`) instead of once (`n = 1`). At 8% nominal APR, monthly compounding produces an effective annual yield (APY) of **8.30%**."
  - q: "How do I adjust my projection for inflation?"
    a: "Subtract expected annual inflation (typically `2.5%–3%`) from your expected nominal market return — for example, enter `6%` instead of `9%` — so the final balance reflects today's purchasing power."
  - q: "Can I bookmark or share my exact calculation?"
    a: "Yes. Use the shareable URL parameters or read our [Compound Interest Explained Guide](/guides/compound-interest-explained/) for the Rule of 72 and fee-drag benchmarks."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="ci-principal">Initial Investment ($)</label>
      <input type="number" id="ci-principal" value="10000" min="0" step="100">
    </div>
    <div class="field">
      <label for="ci-monthly">Monthly Contribution ($)</label>
      <input type="number" id="ci-monthly" value="500" min="0" step="50">
    </div>
    <div class="field">
      <label for="ci-rate">Annual Interest Rate (%)</label>
      <input type="number" id="ci-rate" value="7.5" min="0" max="100" step="0.1">
    </div>
    <div class="field">
      <label for="ci-years">Time Horizon (Years)</label>
      <input type="number" id="ci-years" value="15" min="1" max="60" step="1">
    </div>
    <div class="field">
      <label for="ci-freq">Compounding Frequency</label>
      <select id="ci-freq">
        <option value="12" selected>Monthly (12/yr)</option>
        <option value="4">Quarterly (4/yr)</option>
        <option value="1">Annually (1/yr)</option>
        <option value="365">Daily (365/yr)</option>
      </select>
    </div>
  </div>
  <div class="btn-row">
    <button class="btn" id="ci-calc">Calculate Growth</button>
    <button class="btn btn-secondary" id="ci-share">Copy link with inputs</button>
    <button class="btn btn-secondary" id="ci-reset">Reset Defaults</button>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Future Value</div>
      <div class="result-value" id="ci-final">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Total Contributions</div>
      <div class="result-value" id="ci-contrib">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Total Interest Earned</div>
      <div class="result-value" id="ci-interest">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Interest Share</div>
      <div class="result-value" id="ci-interest-share">0%</div>
    </div>
  </div>
  <div class="chart-box">
    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem; font-size:0.82rem; font-weight:700;">
      <span>Growth Curve: Principal vs. Compounded Interest</span>
      <span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--primary);margin-right:4px;"></span>Contributions <span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:var(--accent);margin:0 4px 0 10px;"></span>Interest</span>
    </div>
    <div id="ci-chart" style="width:100%; overflow-x:auto;"></div>
  </div>
  <div id="ci-table-wrap" style="margin-top:1.25rem; max-height:320px; overflow:auto;"></div>
</div>

<script>
(function(){
  const fmt = n => '$' + n.toLocaleString('en-US', {maximumFractionDigits: 2, minimumFractionDigits: 2});
  function calc() {
    const P = Math.max(0, parseFloat(document.getElementById('ci-principal').value) || 0);
    const M = Math.max(0, parseFloat(document.getElementById('ci-monthly').value) || 0);
    const r = Math.max(0, parseFloat(document.getElementById('ci-rate').value) || 0) / 100;
    const Y = Math.min(60, Math.max(1, parseInt(document.getElementById('ci-years').value) || 1));
    const n = parseInt(document.getElementById('ci-freq').value) || 12;

    let balance = P;
    let totalContrib = P;
    const pts = [];
    let rows = '<table><thead><tr><th>Year</th><th>Total Contributed</th><th>Interest Earned</th><th>Ending Balance</th></tr></thead><tbody>';
    for (let y = 1; y <= Y; y++) {
      for (let m = 1; m <= 12; m++) {
        balance += M;
        totalContrib += M;
        if (n === 12) {
          balance *= (1 + r / 12);
        } else if (n === 365) {
          balance *= Math.pow(1 + r / 365, 365 / 12);
        } else if (n === 4 && m % 3 === 0) {
          balance *= (1 + r / 4);
        } else if (n === 1 && m === 12) {
          balance *= (1 + r);
        }
      }
      const earned = balance - totalContrib;
      pts.push({ y, contrib: totalContrib, earned, total: balance });
      rows += '<tr><td>Year ' + y + '</td><td>' + fmt(totalContrib) + '</td><td>' + fmt(earned) + '</td><td><strong>' + fmt(balance) + '</strong></td></tr>';
    }
    rows += '</tbody></table>';
    const totalInt = balance - totalContrib;
    const share = balance > 0 ? ((totalInt / balance) * 100).toFixed(1) + '%' : '0%';
    document.getElementById('ci-final').textContent = fmt(balance);
    document.getElementById('ci-contrib').textContent = fmt(totalContrib);
    document.getElementById('ci-interest').textContent = fmt(totalInt);
    document.getElementById('ci-interest-share').textContent = share;
    document.getElementById('ci-table-wrap').innerHTML = rows;

    // Render crisp SVG stacked bar chart
    const maxVal = Math.max(1, balance);
    const W = 680, H = 175, padB = 22, chartH = H - padB;
    const barW = Math.max(6, Math.min(28, (W - 20) / pts.length - 4));
    const step = (W - 20) / pts.length;
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%; height:auto; display:block;" role="img" aria-label="Compound interest growth chart">';
    pts.forEach((p, idx) => {
      const x = 10 + idx * step + (step - barW) / 2;
      const hTot = (p.total / maxVal) * (chartH - 8);
      const hCon = (p.contrib / maxVal) * (chartH - 8);
      const hInt = Math.max(0, hTot - hCon);
      svg += '<rect x="' + x.toFixed(1) + '" y="' + (chartH - hTot).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + hInt.toFixed(1) + '" rx="2" fill="var(--accent)"/>';
      svg += '<rect x="' + x.toFixed(1) + '" y="' + (chartH - hCon).toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + hCon.toFixed(1) + '" rx="2" fill="var(--primary)"/>';
      if (pts.length <= 15 || idx === 0 || idx === pts.length - 1 || (idx + 1) % Math.ceil(pts.length / 8) === 0) {
        svg += '<text x="' + (x + barW/2).toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="10" fill="var(--text-muted)">Y' + p.y + '</text>';
      }
    });
    svg += '</svg>';
    document.getElementById('ci-chart').innerHTML = svg;
  }
  ['ci-principal','ci-monthly','ci-rate','ci-years','ci-freq'].forEach(id => {
    document.getElementById(id).addEventListener('input', calc);
  });
  document.getElementById('ci-calc').addEventListener('click', calc);
  document.getElementById('ci-share').addEventListener('click', function(){
    const q = new URLSearchParams({
      p: document.getElementById('ci-principal').value,
      m: document.getElementById('ci-monthly').value,
      r: document.getElementById('ci-rate').value,
      y: document.getElementById('ci-years').value,
      n: document.getElementById('ci-freq').value
    });
    const url = location.origin + location.pathname + '#' + q.toString();
    navigator.clipboard.writeText(url);
    this.textContent = 'Link Copied!';
    setTimeout(() => { this.textContent = 'Copy link with inputs'; }, 1800);
  });
  (function loadParams(){
    const sp = new URLSearchParams(location.hash.slice(1) || location.search);
    if (sp.has('p')) document.getElementById('ci-principal').value = sp.get('p');
    if (sp.has('m')) document.getElementById('ci-monthly').value = sp.get('m');
    if (sp.has('r')) document.getElementById('ci-rate').value = sp.get('r');
    if (sp.has('y')) document.getElementById('ci-years').value = sp.get('y');
    if (sp.has('n')) document.getElementById('ci-freq').value = sp.get('n');
  })();
  document.getElementById('ci-reset').addEventListener('click', function(){
    document.getElementById('ci-principal').value = 10000;
    document.getElementById('ci-monthly').value = 500;
    document.getElementById('ci-rate').value = 7.5;
    document.getElementById('ci-years').value = 15;
    document.getElementById('ci-freq').value = 12;
    calc();
  });
  calc();
})();
</script>

## How Compound Interest Works

Unlike simple interest — which only pays a return on your original principal — **compound interest** pays interest on both your original deposit and all previously earned interest. Over short periods (1 to 3 years), the difference looks modest. Over 15 to 30 years, compounding becomes the dominant driver of your final balance.

### The Standard Compound Interest Formula

For a lump-sum deposit without monthly additions, the formula is:

`A = P × (1 + r / n)^(n × t)`

- **A** = Final accumulated balance
- **P** = Initial principal deposited
- **r** = Annual nominal interest rate (as a decimal, so 7.5% = `0.075`)
- **n** = Number of compounding periods per year (12 for monthly, 4 for quarterly, 365 for daily)
- **t** = Time in years

When you also add a **monthly contribution**, each deposit begins compounding from the month it enters your account. That is why our calculator steps month-by-month and prints a complete year-by-year schedule so you can see the exact crossover point where annual interest exceeds your annual deposits.

## Worked Example: Starting Early vs. Starting Late

Suppose two savers both earn an average **7.5% annual return** compounded monthly:
- **Saver A** starts with $10,000 and adds $500/month for **20 years**. Total contributed: $130,000. Ending balance: roughly **$321,000** (over $191,000 in pure interest).
- **Saver B** waits 10 years, then contributes **$1,000/month** for 10 years with the same $10,000 start. Total contributed: the exact same $130,000 — yet the ending balance is only roughly **$199,000**.

Even though both people invested the exact same amount of cash, the extra decade of compounding creates a **$122,000 gap**.

## Practical Tips & Frequently Asked Questions

### Does compounding frequency matter much?
Switching from annual to monthly compounding adds a noticeable bump (especially at rates above 6%), whereas switching from monthly to daily compounding adds only a tiny fraction of a percent. Focus far more on **time in the market, contribution consistency, and low fees** than chasing daily vs. monthly compounding.

### What return rate should I enter for realistic planning?
- **High-yield savings accounts / CDs:** 3.5% – 5.0%
- **Balanced 60/40 portfolio:** 5.5% – 7.0%
- **Broad stock index funds (long-term historical nominal average):** 7.0% – 9.0% (use 5%–6% if you want to model inflation-adjusted purchasing power in today's dollars).

### Are taxes and inflation included?
No — this calculator models gross pre-tax growth. If you are planning in a taxable brokerage account, reduce your expected annual return rate by 1%–1.5% to account for dividend/capital gains drag, or read our full guide on [How Compound Interest Really Works](/guides/compound-interest-explained/).
