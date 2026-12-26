---
title: "LLM API Token & Cost Calculator (GPT, Claude, Gemini, DeepSeek)"
description: "Estimate LLM token counts and compare monthly API costs across GPT-4.1, GPT-4o, Claude Sonnet, Gemini 2.5 Pro/Flash, and DeepSeek V3/R1."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
weight: 8
faqs:
  - q: "How many tokens equal 1,000 English words?"
    a: "Roughly **1,300–1,400 tokens** for English prose (about 0.75 words per token). Source code, JSON, and Chinese/Japanese characters typically consume more tokens per word."
  - q: "Why do output tokens cost 3× to 5× more than input tokens?"
    a: "Generating each output token requires a sequential autoregressive forward pass through the model weights (memory-bandwidth bound), whereas input prompt tokens are processed in parallel during prefill — and can often be discounted 50%–90% with prompt caching."
  - q: "How can I cut monthly LLM API bills quickly?"
    a: "Route classification and extraction tasks to fast lightweight models, enable prompt caching for long system instructions, and trim redundant JSON keys before sending requests."
---

<div class="tool-box">
  <div class="field" style="margin-bottom:1rem;">
    <label for="llm-sample">Paste Sample Prompt (Optional — Auto-Estimates Input Tokens)</label>
    <textarea id="llm-sample" rows="3" placeholder="Paste a sample system prompt + user message to auto-calculate token count..."></textarea>
  </div>
  <div class="tool-grid">
    <div class="field"><label for="llm-in">Input Tokens / Request</label><input type="number" id="llm-in" value="1500" min="1" step="100"></div>
    <div class="field"><label for="llm-out">Output Tokens / Request</label><input type="number" id="llm-out" value="600" min="1" step="100"></div>
    <div class="field"><label for="llm-req">Requests per Day</label><input type="number" id="llm-req" value="1000" min="1" step="100"></div>
    <div class="field"><label for="llm-days">Active Days / Month</label><input type="number" id="llm-days" value="30" min="1" max="31"></div>
  </div>

  <div class="result-grid" style="margin-bottom:1.25rem;">
    <div class="result-card highlight"><div class="result-label">Monthly Input Tokens</div><div class="result-value" id="llm-tot-in">0</div></div>
    <div class="result-card highlight"><div class="result-label">Monthly Output Tokens</div><div class="result-value" id="llm-tot-out">0</div></div>
    <div class="result-card"><div class="result-label">Monthly Requests</div><div class="result-value" id="llm-tot-req">0</div></div>
  </div>

  <div id="llm-table-wrap" style="overflow-x:auto;"></div>
  <p style="font-size:0.8rem; color:var(--text-muted); margin-top:0.75rem; margin-bottom:0;">Pricing reference uses standard published API list rates (USD per 1M tokens) and excludes prompt-caching or batch discounts.</p>
</div>

<script>
(function(){
  const models = [
    { name: 'Gemini 2.5 Flash', inP: 0.15, outP: 0.60, tier: 'Fast / Budget' },
    { name: 'DeepSeek V3', inP: 0.27, outP: 1.10, tier: 'Open-Weight Value' },
    { name: 'GPT-4o mini', inP: 0.15, outP: 0.60, tier: 'Fast / Budget' },
    { name: 'DeepSeek R1 (Reasoning)', inP: 0.55, outP: 2.19, tier: 'Reasoning' },
    { name: 'Gemini 2.5 Pro', inP: 1.25, outP: 10.00, tier: 'Flagship' },
    { name: 'GPT-4.1 / GPT-4o', inP: 2.00, outP: 8.00, tier: 'Flagship' },
    { name: 'Claude 3.7 Sonnet', inP: 3.00, outP: 15.00, tier: 'Flagship Coding' }
  ];

  const fmtUSD = n => n < 0.01 ? '$' + n.toFixed(5) : '$' + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const fmtM = n => n >= 1e6 ? (n / 1e6).toFixed(2) + 'M' : n.toLocaleString('en-US');

  document.getElementById('llm-sample').addEventListener('input', function() {
    const t = this.value.trim();
    if (!t) return;
    // Heuristic: ~4 chars/token for English, ~1.5 chars/token for CJK
    const cjk = (t.match(/[\u4e00-\u9fff]/g) || []).length;
    const other = t.length - cjk;
    const est = Math.max(1, Math.round(other / 4 + cjk / 1.5));
    document.getElementById('llm-in').value = est;
    calc();
  });

  function calc() {
    const inT = Math.max(0, parseFloat(document.getElementById('llm-in').value) || 0);
    const outT = Math.max(0, parseFloat(document.getElementById('llm-out').value) || 0);
    const reqD = Math.max(0, parseFloat(document.getElementById('llm-req').value) || 0);
    const days = Math.max(1, parseFloat(document.getElementById('llm-days').value) || 30);

    const mReq = reqD * days;
    const mIn = inT * mReq;
    const mOut = outT * mReq;

    document.getElementById('llm-tot-in').textContent = fmtM(mIn);
    document.getElementById('llm-tot-out').textContent = fmtM(mOut);
    document.getElementById('llm-tot-req').textContent = mReq.toLocaleString('en-US');

    let rows = '<table><thead><tr><th>Model</th><th>Tier</th><th>Input / 1M</th><th>Output / 1M</th><th>Cost / 1K Reqs</th><th>Est. Monthly Cost</th></tr></thead><tbody>';
    models.forEach(m => {
      const per1k = ((inT * 1000) / 1e6) * m.inP + ((outT * 1000) / 1e6) * m.outP;
      const monthly = (mIn / 1e6) * m.inP + (mOut / 1e6) * m.outP;
      rows += '<tr><td><strong>' + m.name + '</strong></td><td>' + m.tier + '</td><td>$' + m.inP.toFixed(2) + '</td><td>$' + m.outP.toFixed(2) + '</td><td>' + fmtUSD(per1k) + '</td><td><strong>' + fmtUSD(monthly) + '</strong></td></tr>';
    });
    rows += '</tbody></table>';
    document.getElementById('llm-table-wrap').innerHTML = rows;
  }

  ['llm-in','llm-out','llm-req','llm-days'].forEach(id => document.getElementById(id).addEventListener('input', calc));
  calc();
})();
</script>

## How LLM Token Pricing Works

Every major AI API provider bills separately for **Input Tokens** (your system prompt, chat history, and retrieved context) and **Output Tokens** (the model's generated reply). Output tokens typically cost **3× to 5× more** than input tokens because autoregressive generation is memory-bandwidth bound.

### Quick Token Estimation Rules
- **English prose:** 1 token ≈ 4 characters ≈ 0.75 words (`1,000 words ≈ 1,330 tokens`).
- **Source code / JSON:** Slightly denser due to punctuation and indentation (`~3.2–3.5 characters per token`).
- **Chinese / Japanese / Korean (CJK):** 1 character typically takes `0.6–1.5 tokens` depending on the tokenizer.

## Three Ways to Cut Production LLM Bills by 60%+

1. **Model routing:** Send classification, extraction, and simple Q&A to fast budget models (`Gemini 2.5 Flash`, `GPT-4o mini`, `DeepSeek V3`) and reserve flagship models only for complex multi-step reasoning.
2. **Enable Prompt Caching:** If your app sends a 4,000-token system prompt on every turn, prefix caching cuts repeated input token costs by **50%–90%**.
3. **Cap `max_tokens` and trim chat history:** Summarizing older turns instead of re-sending 30 messages prevents quadratic token growth.
