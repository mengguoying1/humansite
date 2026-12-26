---
title: "Strong Password & Passphrase Generator"
description: "Generate cryptographically random passwords locally using window.crypto with live entropy calculation and strength ratings."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
weight: 9
faqs:
  - q: "How does this generator guarantee true randomness?"
    a: "It calls your browser's `window.crypto.getRandomValues()` API, which reads cryptographically secure entropy directly from your operating system (CSPRNG) — never predictable `Math.random()`."
  - q: "How long should a strong password be in 2026?"
    a: "Use at least **16 random characters** (~105 bits of entropy) for important accounts (email, banking, cloud consoles, SSH), and store them in a password manager so you never reuse a password across two sites."
  - q: "Why is there an option to exclude ambiguous characters?"
    a: "Characters like `l`, `1`, `I`, `0`, and `O` look nearly identical in many fonts — excluding them saves frustration when typing a Wi-Fi or server password manually."
---

<div class="tool-box">
  <div class="field">
    <label for="pg-out">Generated Password</label>
    <input type="text" id="pg-out" readonly style="font-family:var(--font-mono); font-size:1.15rem; font-weight:700; letter-spacing:0.04em;">
  </div>
  <div class="tool-grid" style="margin-top:1rem;">
    <div class="field">
      <label for="pg-len">Length: <span id="pg-len-val">18</span> characters</label>
      <input type="range" id="pg-len" min="8" max="64" value="18" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field" style="display:flex; flex-direction:column; gap:0.35rem; justify-content:center;">
      <label style="margin:0; font-weight:500;"><input type="checkbox" id="pg-up" checked> Uppercase (A-Z)</label>
      <label style="margin:0; font-weight:500;"><input type="checkbox" id="pg-lo" checked> Lowercase (a-z)</label>
      <label style="margin:0; font-weight:500;"><input type="checkbox" id="pg-num" checked> Numbers (0-9)</label>
      <label style="margin:0; font-weight:500;"><input type="checkbox" id="pg-sym" checked> Symbols (!@#$%^&amp;*)</label>
    </div>
  </div>
  <div class="btn-row">
    <button class="btn" id="pg-gen">Generate New Password</button>
    <button class="btn btn-secondary" id="pg-copy">Copy to Clipboard</button>
  </div>
  <div class="result-grid">
    <div class="result-card highlight">
      <div class="result-label">Entropy</div>
      <div class="result-value" id="pg-ent">0 bits</div>
    </div>
    <div class="result-card">
      <div class="result-label">Strength Rating</div>
      <div class="result-value" id="pg-str">-</div>
    </div>
    <div class="result-card">
      <div class="result-label">Pool Size</div>
      <div class="result-value" id="pg-pool">0 chars</div>
    </div>
  </div>
</div>

<script>
(function(){
  const sets = {
    up: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lo: 'abcdefghijklmnopqrstuvwxyz',
    num: '0123456789',
    sym: '!@#$%^&*()-_=+[]{}|;:,.<>?'
  };
  function gen() {
    let pool = '';
    if (document.getElementById('pg-up').checked) pool += sets.up;
    if (document.getElementById('pg-lo').checked) pool += sets.lo;
    if (document.getElementById('pg-num').checked) pool += sets.num;
    if (document.getElementById('pg-sym').checked) pool += sets.sym;
    if (!pool) pool = sets.lo + sets.num;

    const len = parseInt(document.getElementById('pg-len').value) || 18;
    document.getElementById('pg-len-val').textContent = len;
    const arr = new Uint32Array(len);
    window.crypto.getRandomValues(arr);
    let pw = '';
    for (let i = 0; i < len; i++) pw += pool[arr[i] % pool.length];

    const bits = Math.round(len * Math.log2(pool.length));
    let rating = 'Weak';
    if (bits >= 100) rating = 'Very Strong';
    else if (bits >= 75) rating = 'Strong';
    else if (bits >= 55) rating = 'Moderate';

    document.getElementById('pg-out').value = pw;
    document.getElementById('pg-ent').textContent = bits + ' bits';
    document.getElementById('pg-str').textContent = rating;
    document.getElementById('pg-pool').textContent = pool.length + ' chars';
  }
  ['pg-len','pg-up','pg-lo','pg-num','pg-sym'].forEach(id => document.getElementById(id).addEventListener('input', gen));
  document.getElementById('pg-gen').addEventListener('click', gen);
  document.getElementById('pg-copy').addEventListener('click', () => {
    navigator.clipboard.writeText(document.getElementById('pg-out').value);
  });
  gen();
})();
</script>

## How Cryptographic Randomness Keeps Passwords Safe

Weak online generators rely on `Math.random()`, which is predictable and not designed for security. This tool uses your browser's Web Crypto API (`window.crypto.getRandomValues()`), drawing directly from your operating system's hardware entropy pool. Nothing is transmitted over the network.

## How Long Should Your Password Be in 2026?

- **12 characters** (mixed case + numbers + symbols) ≈ 78 bits of entropy — fine for low-risk logins.
- **16–20 characters** ≈ 105–130 bits of entropy — recommended baseline for email, banking, and password manager vaults.
- **Never reuse passwords across sites:** Credential-stuffing attacks test leaked email/password pairs automatically across thousands of websites. Read our full [Password Security Guide](/guides/password-security-guide/) for best practices.

## Entropy Quick Reference

Password resistance against offline GPU cracking grows exponentially with length (`Entropy = Length × log2(Pool Size)`):

- **12 random characters** (upper + lower + digits + symbols): `~78 bits` — strong minimum baseline.
- **16 random characters**: `~105 bits` — effectively uncrackable by brute force.
- **20+ random characters**: `~131 bits` — ideal for API secrets, database keys, and encryption passphrases.

Learn why length crushes clever symbol substitutions and why NIST retired 90-day password resets in our [Password Security Guide](/guides/password-security-guide/).
