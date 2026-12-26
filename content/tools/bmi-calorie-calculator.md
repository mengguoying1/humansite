---
title: "BMI, BMR & Daily Calorie (TDEE) Calculator"
description: "Calculate Body Mass Index (BMI), Basal Metabolic Rate (BMR), and daily calorie needs (TDEE) for weight loss, maintenance, or muscle gain."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "health"
weight: 7
faqs:
  - q: "Which calorie equation does this calculator use?"
    a: "It uses the **Mifflin-St Jeor equation** (1990), widely validated by the Academy of Nutrition and Dietetics as the most reliable general-population estimator for Basal Metabolic Rate (BMR)."
  - q: "Why can BMI be misleading for muscular or athletic people?"
    a: "BMI only compares total mass against height squared (`kg / m²`) and cannot distinguish lean muscle tissue from adipose fat. Pair BMI with waist-to-height ratio (keeping waist under half your height) for a clearer health signal."
  - q: "How big should a sustainable calorie deficit be?"
    a: "A daily deficit of **300–500 kcal** below TDEE typically yields steady fat loss of roughly `0.3–0.5 kg (0.6–1.0 lb)` per week while preserving muscle mass and energy levels."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field"><label for="bm-sex">Biological Sex</label>
      <select id="bm-sex"><option value="m">Male</option><option value="f">Female</option></select>
    </div>
    <div class="field"><label for="bm-age">Age (Years)</label><input type="number" id="bm-age" value="28" min="15" max="100"></div>
    <div class="field"><label for="bm-h">Height (cm)</label><input type="number" id="bm-h" value="175" min="100" max="240"></div>
    <div class="field"><label for="bm-w">Weight (kg)</label><input type="number" id="bm-w" value="72" min="30" max="250" step="0.5"></div>
    <div class="field"><label for="bm-act">Activity Level</label>
      <select id="bm-act">
        <option value="1.2">Sedentary (Desk job, little exercise)</option>
        <option value="1.375" selected>Lightly Active (1–3 days/week)</option>
        <option value="1.55">Moderately Active (3–5 days/week)</option>
        <option value="1.725">Very Active (6–7 days/week)</option>
        <option value="1.9">Athlete / Physical Job</option>
      </select>
    </div>
  </div>
  <div class="result-grid">
    <div class="result-card highlight"><div class="result-label">BMI</div><div class="result-value" id="bm-bmi">0</div></div>
    <div class="result-card"><div class="result-label">BMI Category</div><div class="result-value" id="bm-cat" style="font-size:1.1rem;">-</div></div>
    <div class="result-card"><div class="result-label">BMR (Resting)</div><div class="result-value" id="bm-bmr">0 kcal</div></div>
    <div class="result-card highlight"><div class="result-label">Maintain (TDEE)</div><div class="result-value" id="bm-tdee">0 kcal</div></div>
    <div class="result-card"><div class="result-label">Mild Fat Loss (-400)</div><div class="result-value" id="bm-cut">0 kcal</div></div>
    <div class="result-card"><div class="result-label">Lean Gain (+300)</div><div class="result-value" id="bm-bulk">0 kcal</div></div>
  </div>
</div>

<script>
(function(){
  function calc() {
    const sex = document.getElementById('bm-sex').value;
    const age = parseFloat(document.getElementById('bm-age').value) || 28;
    const h = Math.max(100, parseFloat(document.getElementById('bm-h').value) || 175);
    const w = Math.max(30, parseFloat(document.getElementById('bm-w').value) || 72);
    const act = parseFloat(document.getElementById('bm-act').value) || 1.375;

    const bmi = w / Math.pow(h / 100, 2);
    let cat = 'Normal';
    if (bmi < 18.5) cat = 'Underweight';
    else if (bmi >= 30) cat = 'Obese';
    else if (bmi >= 25) cat = 'Overweight';

    const bmr = (10 * w) + (6.25 * h) - (5 * age) + (sex === 'm' ? 5 : -161);
    const tdee = bmr * act;

    document.getElementById('bm-bmi').textContent = bmi.toFixed(1);
    document.getElementById('bm-cat').textContent = cat;
    document.getElementById('bm-bmr').textContent = Math.round(bmr).toLocaleString() + ' kcal';
    document.getElementById('bm-tdee').textContent = Math.round(tdee).toLocaleString() + ' kcal';
    document.getElementById('bm-cut').textContent = Math.max(1200, Math.round(tdee - 400)).toLocaleString() + ' kcal';
    document.getElementById('bm-bulk').textContent = Math.round(tdee + 300).toLocaleString() + ' kcal';
  }
  ['bm-sex','bm-age','bm-h','bm-w','bm-act'].forEach(id => document.getElementById(id).addEventListener('input', calc));
  calc();
})();
</script>

## How We Calculate Daily Calorie Needs (Mifflin-St Jeor Equation)

This calculator uses the **Mifflin-St Jeor equation**, widely validated by registered dietitians as the most accurate resting metabolic rate formula for general adults:

- **Men:** `BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age) + 5`
- **Women:** `BMR = (10 × weight in kg) + (6.25 × height in cm) − (5 × age) − 161`
- **TDEE (Total Daily Energy Expenditure)** = `BMR × Activity Multiplier`

> **Medical Note:** BMI and TDEE are population-level screening estimates and do not measure body fat percentage directly (muscular athletes often score in the "Overweight" BMI band). Consult a qualified healthcare provider before starting any restrictive diet.

## Understanding BMR vs. TDEE

- **BMR (Basal Metabolic Rate)** is the energy your body burns at complete rest just to keep organs, brain, and circulation running.
- **TDEE (Total Daily Energy Expenditure)** multiplies your BMR by an activity factor (`1.2×` sedentary desk job up to `1.9×` heavy athletic training) to estimate real daily maintenance calories.

### Mifflin-St Jeor Formula
- **Men:** `BMR = (10 × weight_kg) + (6.25 × height_cm) − (5 × age) + 5`
- **Women:** `BMR = (10 × weight_kg) + (6.25 × height_cm) − (5 × age) − 161`

Treat any formula as a **starting estimate**, not gospel: track your 14-day rolling morning weight average and adjust intake by `±150–200 kcal` if real weight trends faster or slower than expected. *Informational use only — consult a registered dietitian or physician for medical nutrition advice.*
