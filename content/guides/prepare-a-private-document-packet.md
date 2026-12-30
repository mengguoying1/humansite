---
title: "How to merge scans and check PDF page order before sending"
description: "Practice on a three-page test file, remove an unwanted page and check the exported sequence without uploading documents."
date: 2026-12-30T00:00:00Z
category: image
---
A receipt packet can look fine in a thumbnail and still have a page missing or a private note attached. Start with a test file containing three pages marked A, B and C. Use large letters so you can check the order without zooming in.

## Run a small test first

In the [PDF merger](/tools/pdf-merge-split/), add two copies of the three-page file and export. The result should be A, B, C, A, B, C. If the file picker groups identical filenames, add the second copy in a separate selection.

To verify this workflow in Edge, we made a test PDF with pages 301, 302 and 303 points wide. We merged it with itself, reopened the downloaded file and read the six widths. The sequence was 301, 302, 303, 301, 302, 303. Using different widths made a swapped page detectable even with blank pages.

## Keep only the last and first pages

Open **Split / Extract / Rotate** and select the original three-page PDF. Enter `3,1`. The preview should list two output pages. In our test the saved widths were 303 and 301 points. Entering an out-of-range endpoint stopped the export.

Page numbers refer to the file order. If the cover is unnumbered and the next page is labeled 1, that labeled page is position 2 in the file. Check thumbnails before entering ranges.

## Review the actual download

Open the saved PDF in a separate viewer. Compare the page count, first page and last page against your intended sequence. Check receipt edges and totals. If sensitive information is visible inside a scan, removing other pages will not hide it.

For an image attachment, [cover private details with a solid block](/tools/image-privacy-redact-exif/) before merging. Inspect the new copy and add only the reviewed image. Keep signed originals separately. A rebuilt PDF may lose signature validation, bookmarks or interactive fields.
