---
title: "How to Fix Common JSON Syntax Errors (With Real Before/After Examples)"
description: "Quickly diagnose and fix the 7 most frequent JSON parsing errors — trailing commas, single quotes, unescaped newlines, BOM bytes, and NaN/undefined values from JavaScript."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
faqs:
  - q: "Why does JSON reject comments like // or /* */ when JavaScript allows them?"
    a: "RFC 8259 intentionally excluded comments from the JSON grammar so parsers stay minimal and unambiguous, and to prevent people from stuffing parsing directives inside comments. If you need comments in config files, use JSONC (VS Code), JSON5, YAML, or TOML instead."
  - q: "Why did my API return 'Unexpected token < in JSON at position 0'?"
    a: "That error almost always means the server returned an **HTML error page** (like `<!DOCTYPE html>` from a 404, 502 Bad Gateway, or login redirect) instead of a JSON payload. Inspect the raw HTTP status code and `Content-Type` header before calling `response.json()`."
  - q: "Can JSON store NaN, Infinity, or undefined?"
    a: "No. Standard JSON only allows finite numbers, strings, booleans (`true`/`false`), `null`, arrays, and objects. JavaScript's `JSON.stringify()` converts `NaN` and `Infinity` to `null` and silently drops object properties whose value is `undefined`."
---

JSON (RFC 8259) looks nearly identical to JavaScript object literals, which is exactly why developers trip over it daily. A single stray comma after the last item in a config file, or a copy-pasted curly quote from Slack or Notion, will crash `JSON.parse()` with a cryptic `Unexpected token at position 418` error.

Paste any broken payload into our [JSON Formatter & Validator](/tools/json-formatter/) to pinpoint the exact line and column locally — without pasting private API keys or customer records into an external server.

## The 7 Most Common JSON Syntax Errors (and Exact Fixes)

### 1. Trailing Commas After the Last Property or Array Element
JavaScript, Python, and Rust all allow trailing commas. Strict JSON does not.

```json
// ❌ Invalid JSON (comma after 8080)
{
  "host": "localhost",
  "port": 8080,
}

// ✅ Valid JSON
{
  "host": "localhost",
  "port": 8080
}
```

### 2. Single Quotes or Unquoted Keys
Every object key and every string value must use **straight double quotes (`"`)** — never single quotes (`'`) or typographic smart quotes (`“ ”`).

```json
// ❌ Invalid (JavaScript / Python dict style)
{ name: 'mrm777', 'active': true }

// ✅ Valid JSON
{ "name": "mrm777", "active": true }
```

### 3. Raw Line Breaks or Unescaped Backslashes Inside Strings
Windows file paths (`C:\Users\name\file.txt`) and multi-line strings copied from logs break JSON parsers unless escaped (`\\` and `\n`).

```json
// ❌ Invalid
{ "path": "C:\Users\new\report.pdf" }

// ✅ Valid JSON
{ "path": "C:\\Users\\new\\report.pdf" }
```

### 4. Unexpected Token `<` at Position 0 (HTML Instead of JSON)
When a `fetch()` call fails with `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`, your JSON isn't broken — the endpoint returned an HTML 404/500/Cloudflare page. Always check `if (!res.ok)` and `res.headers.get('content-type')` before parsing.

### 5. Leading Zeros or Non-Finite Numbers
JSON forbids leading zeros (`007` or `012`), hexadecimal (`0xFF`), `+42`, `NaN`, and `Infinity`. Store ZIP codes, phone numbers, and padded IDs as **strings** (`"007"`).

### 6. Invisible UTF-8 BOM (`\uFEFF`) at Byte 0
Files exported by Windows Notepad or PowerShell 5.1 sometimes prepend a 3-byte UTF-8 Byte Order Mark (`EF BB BF`). Many strict parsers choke on position 0 even though the file looks completely valid in an editor. Save as **UTF-8 without BOM** or strip `\uFEFF` before parsing.

### 7. Double-Encoded JSON Strings
Sometimes an API returns a JSON string containing escaped JSON inside it: `"{\"id\":42}"`. Parsing it once yields a string instead of an object; inspect the outer quotes and call `JSON.parse()` on the inner string (or unescape it cleanly).

## Faster Debugging Workflow

- **Compare two API responses side-by-side:** Format both payloads with our [JSON Formatter](/tools/json-formatter/), then paste them into our [Text Diff Checker](/tools/text-diff-checker/) to spot missing fields or type changes (`"42"` vs `42`) in seconds.
- **Decode Base64 / JWT payloads:** If a field inside your JSON holds an encoded token or URL-escaped blob, inspect it locally with our [Base64 & URL Encoder/Decoder](/tools/base64-url-encoder/) or convert epoch fields using the [Unix Timestamp Converter](/tools/unix-timestamp-converter/).
