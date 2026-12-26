---
title: "Base64 & URL Encoder / Decoder"
description: "Encode or decode UTF-8 text to Base64 or URL-safe percent encoding instantly inside your browser."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
weight: 11
faqs:
  - q: "Is Base64 a form of encryption?"
    a: "No — Base64 is strictly a reversible binary-to-text **encoding**, not encryption. Anyone can decode a Base64 string in one millisecond. Never treat Base64 as a way to hide passwords or API secrets."
  - q: "Why does Base64 increase data size by about 33%?"
    a: "Base64 maps every 3 raw bytes (24 bits) into 4 printable ASCII characters (6 bits each), adding a fixed 33% byte overhead plus optional `=` padding characters."
  - q: "What is the difference between standard Base64 and Base64URL?"
    a: "Standard Base64 uses `+` and `/` (which break URL paths and query strings). Base64URL swaps them for `-` and `_` and usually omits trailing `=` padding — this is what JWT tokens use."
---

<div class="tool-box">
  <div class="field">
    <label for="b64-in">Input Text</label>
    <textarea id="b64-in" rows="5" placeholder="Enter text, Base64 string, or URL...">Hello MRM777 Tools!</textarea>
  </div>
  <div class="btn-row">
    <button class="btn" id="b64-enc">Base64 Encode</button>
    <button class="btn btn-secondary" id="b64-dec">Base64 Decode</button>
    <button class="btn btn-secondary" id="url-enc">URL Encode</button>
    <button class="btn btn-secondary" id="url-dec">URL Decode</button>
    <button class="btn btn-secondary" id="b64-copy">Copy Output</button>
  </div>
  <div id="b64-err" style="color:var(--danger); font-size:0.88rem; margin-bottom:0.5rem;"></div>
  <div class="field">
    <label for="b64-out">Output</label>
    <textarea id="b64-out" rows="5" readonly></textarea>
  </div>
</div>

<script>
(function(){
  const inp = document.getElementById('b64-in');
  const out = document.getElementById('b64-out');
  const err = document.getElementById('b64-err');
  function utf8ToB64(str) {
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    bytes.forEach(b => bin += String.fromCharCode(b));
    return btoa(bin);
  }
  function b64ToUtf8(b64) {
    const bin = atob(b64.trim());
    const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  document.getElementById('b64-enc').addEventListener('click', () => { err.textContent = ''; try { out.value = utf8ToB64(inp.value); } catch(e) { err.textContent = e.message; } });
  document.getElementById('b64-dec').addEventListener('click', () => { err.textContent = ''; try { out.value = b64ToUtf8(inp.value); } catch(e) { err.textContent = 'Invalid Base64 input.'; } });
  document.getElementById('url-enc').addEventListener('click', () => { err.textContent = ''; out.value = encodeURIComponent(inp.value); });
  document.getElementById('url-dec').addEventListener('click', () => { err.textContent = ''; try { out.value = decodeURIComponent(inp.value); } catch(e) { err.textContent = 'Invalid URL encoding.'; } });
  document.getElementById('b64-copy').addEventListener('click', () => { if (out.value) navigator.clipboard.writeText(out.value); });
  out.value = utf8ToB64(inp.value);
})();
</script>

## Base64 vs. URL Encoding: When to Use Each

- **Base64 Encoding** represents arbitrary binary or UTF-8 bytes using 64 ASCII characters (`A-Z`, `a-z`, `0-9`, `+`, `/`). It is commonly used in `Authorization: Basic` HTTP headers, inline Data URIs (`data:image/png;base64,...`), email attachments, and JWT token segments.
- **URL Percent-Encoding** replaces reserved URI characters (like spaces `%20`, `&` `%26`, `?` `%3F`) so query parameters pass safely through HTTP requests without breaking URL parsing.

Note that **neither Base64 nor URL encoding is encryption** — anyone can decode them instantly. Never rely on Base64 to hide passwords or API secrets.

## When to Use Base64 vs. URL Percent-Encoding

- **Use Base64** when embedding binary data inside text-only formats — such as inline SVG/PNG `data:` URIs in CSS, HTTP Basic Auth headers (`Authorization: Basic ...`), email MIME attachments, or JWT payloads.
- **Use URL Encoding (`encodeURIComponent`)** when passing reserved characters (`?`, `&`, `=`, `/`, `#`, spaces, or non-ASCII UTF-8 text) inside query parameters so browsers and servers don't misparse the URL structure.

### UTF-8 Safe Handling

JavaScript's legacy `btoa()` throws an `InvalidCharacterError` on emoji or non-Latin text (Chinese, Japanese, accented European letters). This tool encodes strings through `TextEncoder` UTF-8 bytes first so international text round-trips cleanly without corruption. Inspect decoded JSON payloads directly in our [JSON Formatter & Validator](/tools/json-formatter/).
