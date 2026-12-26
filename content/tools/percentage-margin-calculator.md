---
title: "Percentage, Discount & Profit Margin Calculator"
description: "All-in-one percentage calculator for percentage of a number, percent increase/decrease, retail discounts, and gross profit margin vs. markup."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "finance"
weight: 4
faqs:
  - q: "What is the quickest way to convert a desired profit margin into a selling price?"
    a: "Divide your unit cost by `(1 − Target Margin)`. For example, to earn a **40% gross margin** on a `$60` product, calculate `$60 ÷ (1 − 0.40) = $100`."
  - q: "Why is a 50% markup only a 33.3% profit margin?"
    a: "Because markup divides profit (`$50`) by cost (`$100`), while margin divides that same `$50` profit by the final selling price (`$150`)."
  - q: "How do I calculate percentage increase vs. percentage change?"
    a: "Subtract the old value from the new value, divide by the old value, and multiply by 100: `((New − Old) ÷ Old) × 100%`."
---

<div class="tool-box">
  <h3 style="margin-top:0;">1. Gross Profit Margin &amp; Markup Calculator</h3>
  <div class="tool-grid">
    <div class="field">
      <label for="pm-cost">Product Cost ($)</label>
      <input type="number" id="pm-cost" value="40" min="0" step="0.5">
    </div>
    <div class="field">
      <label for="pm-price">Selling Price ($)</label>
      <input type="number" id="pm-price" value="65" min="0" step="0.5">
    </div>
  </div>
  <div class="result-grid" style="margin-bottom:1.75rem;">
    <div class="result-card highlight">
      <div class="result-label">Gross Profit</div>
      <div class="result-value" id="pm-profit">$0</div>
    </div>
    <div class="result-card highlight">
      <div class="result-label">Profit Margin</div>
      <div class="result-value" id="pm-margin">0%</div>
    </div>
    <div class="result-card">
      <div class="result-label">Markup</div>
      <div class="result-value" id="pm-markup">0%</div>
    </div>
  </div>

  <h3>2. Percentage Change (Increase / Decrease)</h3>
  <div class="tool-grid">
    <div class="field">
      <label for="pc-from">Original Value</label>
      <input type="number" id="pc-from" value="120" step="1">
    </div>
    <div class="field">
      <label for="pc-to">New Value</label>
      <input type="number" id="pc-to" value="150" step="1">
    </div>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Percentage Change</div>
      <div class="result-value" id="pc-res">+25.00%</div>
    </div>
    <div class="result-card">
      <div class="result-label">Absolute Difference</div>
      <div class="result-value" id="pc-diff">+30.00</div>
    </div>
  </div>
</div>

<script>
(function(){
  function calcPM() {
    const cost = Math.max(0, parseFloat(document.getElementById('pm-cost').value) || 0);
    const price = Math.max(0, parseFloat(document.getElementById('pm-price').value) || 0);
    const profit = price - cost;
    const margin = price > 0 ? (profit / price) * 100 : 0;
    const markup = cost > 0 ? (profit / cost) * 100 : 0;
    document.getElementById('pm-profit').textContent = '$' + profit.toFixed(2);
    document.getElementById('pm-margin').textContent = margin.toFixed(2) + '%';
    document.getElementById('pm-markup').textContent = markup.toFixed(2) + '%';
  }
  function calcPC() {
    const a = parseFloat(document.getElementById('pc-from').value) || 0;
    const b = parseFloat(document.getElementById('pc-to').value) || 0;
    const diff = b - a;
    const pct = a !== 0 ? (diff / Math.abs(a)) * 100 : 0;
    const sign = diff > 0 ? '+' : '';
    document.getElementById('pc-res').textContent = sign + pct.toFixed(2) + '%';
    document.getElementById('pc-diff').textContent = sign + diff.toFixed(2);
  }
  ['pm-cost','pm-price'].forEach(id => document.getElementById(id).addEventListener('input', calcPM));
  ['pc-from','pc-to'].forEach(id => document.getElementById(id).addEventListener('input', calcPC));
  calcPM(); calcPC();
})();
</script>

## Profit Margin vs. Markup: Why Mixing Them Up Costs Money

One of the most common pricing mistakes in retail and e-commerce is treating **margin** and **markup** as the same number. They use the exact same profit in the numerator, but different denominators:

- **Gross Profit Margin** = `(Selling Price − Cost) ÷ Selling Price`
- **Markup** = `(Selling Price − Cost) ÷ Cost`

For example, if an item costs **$40** and sells for **$65**:
- Your profit is **$25**.
- Your **markup** is `$25 ÷ $40 = 62.5%`.
- Your **profit margin** is `$25 ÷ $65 = 38.46%`.

Notice that **margin is always lower than markup** (and can never exceed 100%). If you want a true 50% gross margin on a $40 product, you need a **100% markup** (selling price = $80). For a full reference chart of margin-to-markup conversions, read our [Gross Profit Margin vs. Markup Pricing Guide](/guides/profit-margin-vs-markup/).

## Essential Business Percentage Formulas

- **Gross Profit Margin:** `(Price − Cost) ÷ Price × 100%`
- **Markup on Cost:** `(Price − Cost) ÷ Cost × 100%`
- **Target Margin Pricing:** `Price = Cost ÷ (1 − Target Margin)`
- **Percentage Change:** `(New − Old) ÷ Old × 100%`

Remember that **discounts come 100% out of profit**, not cost — a 10% promo code on a 30%-margin product cuts your profit by a full third. Read our full conversion table and discount breakeven math in the [Profit Margin vs. Markup Guide](/guides/profit-margin-vs-markup/).
