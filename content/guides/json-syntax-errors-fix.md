---
title: "10 Most Common JSON Syntax Errors and How to Fix Them Fast"
description: "Troubleshoot trailing commas, unescaped quotes, single quotes, and Unexpected token errors in JSON APIs and configuration files."
date: 2026-12-08T00:00:00Z
lastmod: 2026-12-09T00:00:00Z
---

Because JavaScript object literals are far more forgiving than strict RFC 8259 JSON, developers constantly trip over tiny punctuation rules when editing config files or debugging API payloads.

## The Top 6 Errors That Break `JSON.parse()`

1. **Trailing commas:** `{"host": "localhost", "port": 3000,}` fails because JSON forbids a comma before `}` or `]`. Remove the final comma.
2. **Single quotes instead of double quotes:** `{'name': 'Alex'}` is valid JavaScript, **invalid JSON**. Every property key and string value must use double quotes (`"`).
3. **Unquoted property keys:** `{name: "Alex"}` must be `{"name": "Alex"}`.
4. **Raw newlines inside strings:** Multi-line text inside a JSON string must escape line breaks as `\n`.
5. **Comments (`//` or `/* */`):** Standard JSON has no comment syntax. (Only JSONC/JSON5 tools like VS Code's `settings.json` allow comments.)
6. **`undefined`, `NaN`, or `Infinity`:** Valid JSON values are strictly strings, finite numbers, objects, arrays, `true`, `false`, and `null`.

Whenever an API returns an `Unexpected token` error, paste the payload into our local [JSON Formatter & Validator](/tools/json-formatter/) — it validates strictly in your browser without sending private payloads to a remote server.
