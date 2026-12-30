---
title: "How to turn one screenshot into a readable preview, square post and story"
description: "Compare three PNG export sizes and learn when to crop a long screen before framing it."
date: 2026-12-30T00:00:00Z
category: image
---
Suppose you need to show a single error message from a tall phone screenshot. At full size the text looks clear. In a link preview, scaling the whole phone screen down to fit a horizontal box can make the same message unreadable.

## Pick the crop before the background

Keep the action that caused the error and the message itself. Remove unrelated menus, empty space and notifications. Use [solid blackout](/tools/image-privacy-redact-exif/) for any visible names or account numbers. Open the exported copy and check it before pasting it into the [screenshot studio](/tools/screenshot-beautifier/).

## Compare three exports

We selected each preset using the studio demo in Edge, downloaded the PNG and read the pixel dimensions from the saved file.

| Preset | Measured PNG | Best starting crop |
| --- | --- | --- |
| Link preview | 1200 × 630 | A wide dialog or chart |
| Square | 1080 × 1080 | One panel with a short caption |
| Story | 1080 × 1920 | A portrait phone screen |

For a 390 × 844 screenshot, a horizontal canvas with 64 pixels of padding on each side and a 38-pixel title bar leaves 464 pixels of height for the image. The screen shrinks to about 214 pixels wide. On a 360-pixel-wide preview of that entire card, the phone is only about 64 pixels wide. Changing the gradient cannot recover that detail.

## Inspect at the size people will see

Open the exported card at phone width. If you cannot read the message without zooming, return to the original and crop more tightly. Try disabling the title bar when the screenshot already includes a browser frame. For a smaller web download, [compress a separate copy](/tools/image-compressor/) and compare the smallest characters against the PNG.
