---
title: "Salary to Hourly Pay Calculator"
description: "Convert annual salary to hourly, daily, weekly, biweekly, and monthly pay — or convert an hourly wage into annual income with custom hours."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "finance"
weight: 3
faqs:
  - q: "Why is 2,080 hours used as the standard full-time year?"
    a: "A standard 40-hour workweek multiplied by 52 weeks equals `2,080` paid hours per year (assuming paid time off is included in your annual salary)."
  - q: "How do I compare a W-2 salary against a 1099 freelance hourly rate?"
    a: "As a rule of thumb, freelancers should charge **1.35× to 1.5×** the equivalent W-2 hourly rate to cover self-employment taxes, health insurance, unpaid PTO, and non-billable admin hours. Check your true net rate in our [Real Hourly Wage Calculator](/tools/real-hourly-wage-calculator/)."
  - q: "What is the difference between biweekly and semi-monthly paychecks?"
    a: "Biweekly pays every two weeks (**26 paychecks/year**, with two 3-paycheck months), while semi-monthly pays twice a month on fixed dates like the 1st and 15th (**24 paychecks/year**)."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="sh-mode">Conversion Mode</label>
      <select id="sh-mode">
        <option value="salary">Annual Salary → Hourly</option>
        <option value="hourly">Hourly Rate → Annual Salary</option>
      </select>
    </div>
    <div class="field">
      <label for="sh-amount" id="sh-label">Annual Salary ($)</label>
      <input type="number" id="sh-amount" value="75000" min="0" step="100">
    </div>
    <div class="field">
      <label for="sh-hours">Hours per Week</label>
      <input type="number" id="sh-hours" value="40" min="1" max="120" step="0.5">
    </div>
    <div class="field">
      <label for="sh-weeks">Paid Weeks per Year</label>
      <input type="number" id="sh-weeks" value="52" min="1" max="52" step="1">
    </div>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Hourly Rate</div>
      <div class="result-value" id="sh-hourly">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Daily (8h)</div>
      <div class="result-value" id="sh-daily">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Weekly</div>
      <div class="result-value" id="sh-weekly">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Biweekly (26/yr)</div>
      <div class="result-value" id="sh-biweekly">$0</div>
    </div>
    <div class="result-card">
      <div class="result-label">Monthly</div>
      <div class="result-value" id="sh-monthly">$0</div>
    </div>
    <div class="result-card highlight">
      <div class="result-label">Annual Gross</div>
      <div class="result-value" id="sh-annual">$0</div>
    </div>
  </div>
</div>

<script>
(function(){
  const fmt = n => '$' + n.toLocaleString('en-US', {maximumFractionDigits: 2, minimumFractionDigits: 2});
  function calc() {
    const mode = document.getElementById('sh-mode').value;
    const amt = Math.max(0, parseFloat(document.getElementById('sh-amount').value) || 0);
    const hrs = Math.max(1, parseFloat(document.getElementById('sh-hours').value) || 40);
    const wks = Math.max(1, parseFloat(document.getElementById('sh-weeks').value) || 52);
    document.getElementById('sh-label').textContent = mode === 'salary' ? 'Annual Salary ($)' : 'Hourly Wage ($)';
    const annual = mode === 'salary' ? amt : amt * hrs * wks;
    const hourly = annual / (hrs * wks);
    const weekly = annual / wks;
    const daily = weekly / 5;
    document.getElementById('sh-hourly').textContent = fmt(hourly);
    document.getElementById('sh-daily').textContent = fmt(daily);
    document.getElementById('sh-weekly').textContent = fmt(weekly);
    document.getElementById('sh-biweekly').textContent = fmt(annual / 26);
    document.getElementById('sh-monthly').textContent = fmt(annual / 12);
    document.getElementById('sh-annual').textContent = fmt(annual);
  }
  ['sh-mode','sh-amount','sh-hours','sh-weeks'].forEach(id => document.getElementById(id).addEventListener('input', calc));
  document.getElementById('sh-mode').addEventListener('change', function(){
    document.getElementById('sh-amount').value = this.value === 'salary' ? 75000 : 36;
    calc();
  });
  calc();
})();
</script>

## The Quick 2,080-Hour Rule

For a standard full-time job (40 hours/week × 52 paid weeks/year), there are **2,080 working hours in a year**. That gives a fast mental shortcut:

- **Annual Salary → Hourly:** Divide by `2,080` (or divide by `2,000` for a rough estimate assuming 2 weeks unpaid time off).
- **Hourly → Annual Salary:** Multiply by `2,080`. For example, **$25/hour = $52,000/year**, and **$50/hour = $104,000/year**.

## Comparing W-2 Salary vs. Freelance Hourly Rates

If you are comparing a full-time salaried job offer against an independent contractor / freelance hourly rate, **never compare the raw numbers 1-to-1**. As a contractor, you pay self-employment taxes, health insurance, retirement contributions, and unpaid vacation/sick days out of pocket.

A practical rule of thumb: set **Paid Weeks per Year** to **46 or 48** (to account for unpaid holidays and sick time) and multiply the equivalent W-2 hourly rate by **1.25× to 1.40×** to reach a fair freelance rate.

## Frequently Asked Questions

### What is the difference between biweekly and semi-monthly pay?
**Biweekly** means you are paid every two weeks (**26 paychecks per year**), which creates two "three-paycheck months" each year. **Semi-monthly** means you are paid twice a month (e.g., the 1st and 15th = **24 paychecks per year**), so each paycheck is slightly larger even though the annual salary is identical.
