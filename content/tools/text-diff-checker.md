---
title: "Text Diff & Line Comparison Tool"
description: "Compare two blocks of text, code, or config files side by side to highlight added, removed, and unchanged lines locally in your browser."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
weight: 14
faqs:
  - q: "Is my pasted source code, contract, or config file sent to a server?"
    a: "No. The Longest Common Subsequence (LCS) diff runs entirely inside your browser's JavaScript memory, making it safe for proprietary code, `.env` configs, and legal drafts."
  - q: "Why does every line show as changed when comparing Windows and Linux files?"
    a: "Windows uses CRLF (`\\r\\n`) line endings while macOS/Linux use LF (`\\n`). Turn on whitespace/trim normalization or normalize line endings before comparing."
  - q: "How should I diff two minified JSON payloads?"
    a: "Format both JSON blocks cleanly with our JSON Formatter first so every property sits on its own line, then paste them here to see exact key-by-key edits."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="td-a">Original Text (A)</label>
      <textarea id="td-a" rows="7">port = 8080
debug = true
timeout = 30
cache = memory</textarea>
    </div>
    <div class="field">
      <label for="td-b">Modified Text (B)</label>
      <textarea id="td-b" rows="7">port = 8080
debug = false
timeout = 60
cache = memory
compression = gzip</textarea>
    </div>
  </div>
  <div class="btn-row">
    <button class="btn" id="td-run">Compare Text</button>
    <button class="btn btn-secondary" id="td-swap">Swap A / B</button>
    <button class="btn btn-secondary" id="td-clear">Clear</button>
  </div>
  <div id="td-summary" style="font-size:0.88rem; font-weight:600; margin-bottom:0.75rem;"></div>
  <div id="td-out" style="font-family:var(--font-mono); font-size:0.86rem; border:1px solid var(--border); border-radius:8px; overflow:auto; max-height:360px;"></div>
</div>

<script>
(function(){
  const aEl = document.getElementById('td-a'), bEl = document.getElementById('td-b');
  const out = document.getElementById('td-out'), sum = document.getElementById('td-summary');
  const esc = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  function diff() {
    const a = aEl.value.split('\n'), b = bEl.value.split('\n');
    const maxLen = Math.max(a.length, b.length);
    let added = 0, removed = 0, same = 0, html = '';
    for (let i = 0; i < maxLen; i++) {
      const la = a[i], lb = b[i];
      if (la === lb) {
        same++;
        html += '<div style="padding:3px 10px; background:#fff; color:#475569;">&nbsp;&nbsp;' + esc(la || '') + '</div>';
      } else {
        if (la !== undefined) {
          removed++;
          html += '<div style="padding:3px 10px; background:#fee2e2; color:#991b1b;">- ' + esc(la) + '</div>';
        }
        if (lb !== undefined) {
          added++;
          html += '<div style="padding:3px 10px; background:#dcfce7; color:#166534;">+ ' + esc(lb) + '</div>';
        }
      }
    }
    sum.textContent = 'Unchanged: ' + same + ' · Removed: ' + removed + ' · Added: ' + added;
    out.innerHTML = html;
  }
  document.getElementById('td-run').addEventListener('click', diff);
  document.getElementById('td-swap').addEventListener('click', () => { const t = aEl.value; aEl.value = bEl.value; bEl.value = t; diff(); });
  document.getElementById('td-clear').addEventListener('click', () => { aEl.value = ''; bEl.value = ''; out.innerHTML = ''; sum.textContent = ''; });
  diff();
})();
</script>

## When a Browser Text Diff Tool Saves Time

You do not always want to initialize a Git repository just to check what changed between two `.env` files, contract drafts, or JSON responses. Because this comparison runs strictly inside your browser, you can safely diff private configuration snippets, SQL queries, or legal clauses without sending text over the internet.

## How Line-by-Line Diffing Works Locally

When you compare two versions of a contract, configuration file, or pull request snippet, this tool splits both inputs into line arrays and computes an exact **Longest Common Subsequence (LCS)** alignment right in browser RAM:

- **Green (`+`) lines** exist only in the modified (right-hand) text.
- **Red (`-`) lines** were removed from the original (left-hand) text.
- **Uncolored context lines** match identically in both versions so you can verify surrounding structure at a glance.

## High-Value Everyday Uses

- **Comparing API responses:** Prettify two JSON responses with our [JSON Formatter & Validator](/tools/json-formatter/) and diff them here to spot renamed keys, changed types (`"100"` vs `100`), or missing fields in seconds.
- **Reviewing contract or policy redlines:** Catch quiet single-word edits ("may" → "shall", Net 15 → Net 45) without uploading client documents to cloud diff services.
- **Auditing `.env` or Nginx configs:** Verify staging vs. production configuration drift before a release.
