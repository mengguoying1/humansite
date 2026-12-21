# MRM777 Tools (`humansite`)

Privacy-first, zero-upload browser utilities and calculators built with **Hugo** and deployed via **GitHub Pages** to `mrm777.win`.

All processing happens locally in the visitor's browser—no server-side file uploads, no account required, and lightweight static delivery.

## Project Structure

```text
.
├── .github/workflows/deploy.yml   # GitHub Pages build & deploy workflow
├── archetypes/                    # Hugo content templates
├── assets/                        # Asset configuration (jsconfig.json)
├── content/
│   ├── about/                     # About page
│   ├── contact/                   # Contact page
│   ├── editorial-policy/          # Editorial policy
│   ├── guides/                    # Reference & SEO guides
│   ├── privacy/                   # Privacy policy
│   ├── terms/                     # Terms of service
│   └── tools/                     # 28 client-side browser tools
├── layouts/
│   ├── _default/                  # Base, list, and single templates
│   ├── shortcodes/                # Reusable Hugo shortcodes (related-tool, tool-faq)
│   ├── 404.html                   # Custom 404 page
│   ├── index.html                 # Homepage layout
│   └── robots.txt                 # Robots.txt template
├── static/
│   ├── css/app.css                # Main stylesheet
│   ├── js/mrm-utils.js            # Shared zero-dependency browser helper utilities
│   ├── ads.txt                    # AdSense authorized sellers file
│   ├── CNAME                      # Custom domain configuration
│   └── favicon* / apple-touch-*   # Full icon suite
└── hugo.yaml                      # Hugo site configuration
```

## Tools Overview (28 Utilities)

- **Image & Media:** Image Compressor, Image Resizer & Converter, Image Privacy Redact & EXIF Scrubber, Passport/ID Photo Maker, Screenshot Beautifier, Favicon/Icon Generator
- **Finance & Work:** Compound Interest Calculator, Mortgage/Loan Calculator, Retirement/FIRE Calculator, Salary to Hourly Calculator, Real Hourly Wage Calculator, Percentage & Margin Calculator, Invoice Generator, LLM API Cost Calculator
- **Developer & Text:** JSON Formatter, Base64/URL Encoder, Cron Expression Builder, Text Diff Checker, Unix Timestamp Converter, Password Generator, Word Counter, Typing Speed Test
- **System, Design & Daily:** Hardware Diagnostics (Mic/Webcam/Monitor Hz/Keyboard), Windows C: Drive Cleaner & Migrator, CSS Glassmorphism Generator, Color Contrast Checker, Unit Converter, BMI/Calorie Calculator

## Local Development

```bash
# Start local preview server (including drafts if needed)
hugo server -D

# Build production site into ./public
hugo --minify
```

## Shared Frontend Utilities & Shortcodes

To reduce inline duplication across tool pages and improve guide-to-tool internal linking, the repository includes:

- `static/js/mrm-utils.js` — Lightweight helper (`window.MRMUtils`) for clipboard copying with toast feedback, Blob downloads, byte formatting, debouncing, and shareable URL query links. Load it via `<script src="/js/mrm-utils.js" defer></script>` in `layouts/_default/baseof.html` when ready.
- `layouts/shortcodes/related-tool.html` — Embeds a clean callout link card pointing from a guide to a companion tool:
  ```markdown
  {{< related-tool title="Image Privacy Redact & EXIF Scrubber" url="/tools/image-privacy-redact-exif/" desc="Blur sensitive regions and strip metadata locally in your browser." >}}
  ```
- `layouts/shortcodes/tool-faq.html` — Renders accessible `<details>` FAQ items without extra JavaScript:
  ```markdown
  {{< tool-faq q="Are my files uploaded?" a="No. All processing runs locally in your browser." >}}
  ```

## Maintenance Checklist

- [ ] Review `themes/stack` and `.gitmodules` — confirm `hugo.yaml` no longer references the `stack` theme before removing the legacy submodule.
- [ ] Verify `assets/jsconfig.json` is still needed by your local editor setup.
- [ ] Set the GitHub repository **Description** and **Topics** (e.g., `hugo`, `browser-tools`, `privacy-first`, `calculators`, `github-pages`).
- [ ] Confirm `static/ads.txt` and `static/CNAME` match your active AdSense publisher ID and production domain.
- [ ] Keep pairing high-intent tools in `content/tools/` with deep, practical guides in `content/guides/` and link them bidirectionally.
