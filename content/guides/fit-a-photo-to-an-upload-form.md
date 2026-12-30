---
title: "Why a 100 KB photo still fails an upload form"
description: "Check exact bytes, pixel dimensions and format with a worked example for a 600 × 600 JPEG."
date: 2026-12-30T00:00:00Z
category: "image"
---

A form can reject a photo even if the file manager shows 99 KB. Check the exact bytes first, then the dimensions, then the file type. Keep the original open so you can start again without repeatedly compressing the same file.

## One photo, three separate tests

Suppose the form says **JPEG, exactly 600 × 600 pixels, under 100 KB**. These are illustrative examples. Use the limits on your particular form.

| File | Exact bytes | Pixels | What to change |
| --- | ---: | --- | --- |
| portrait.jpg | 101,000 | 600 × 600 | Reduce JPEG quality |
| portrait-small.jpg | 78,400 | 432 × 432 | Start again at 600 × 600 |
| portrait.webp | 62,200 | 600 × 600 | Export as JPEG |
| portrait-ready.jpg | 94,700 | 600 × 600 | Meets these three checks |

The first file is about 98.6 KiB because a KiB contains 1,024 bytes. A strict decimal cap of 100 KB leaves room for at most 99,999 bytes when the rule says *under*. A rounded label alone cannot settle the question.

## Keep dimensions fixed

1. [Make a square crop](/tools/passport-id-photo-maker/) and download the single portrait. A print sheet contains several portraits and has different dimensions.
2. Open the [batch compressor](/tools/image-compressor/), select JPEG, leave maximum width blank and choose **Under 100 KB**.
3. Read the size and dimensions beside the output. Automatic fitting can shrink a difficult image. If the width changed, switch to manual quality and adjust the slider while checking the exact byte count. Leave maximum width blank.
4. Open the saved copy. Look at small details at normal size and zoom in to check for obvious compression artifacts. If the only way to meet the limit produces a visibly poor image, start from a clearer original.

## When the numbers look right

Check whether the form asks for a single photo, a scan of a physical document or a print sheet. Renaming a WebP file to JPG does not convert it. Export again using the requested format. Keep each version in a separate folder so that the file picker does not accidentally select your original.

The checks above concern the file. Background, appearance, capture date and other requirements depend on the receiving organization.
