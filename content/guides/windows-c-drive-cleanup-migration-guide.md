---
title: "Plan a Windows C: drive cleanup without losing your files"
description: "Measure space, choose files to move and verify a copy before reclaiming storage."
date: 2026-12-26T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "dev"
---

## Start with the drive that is full

Open **Settings → System → Storage** and note the free space on C:. If temporary files dominate, inspect the categories Windows offers. Leave Downloads and the Recycle Bin unchecked until you have reviewed their contents. If installed apps dominate, sort them by size and look for a move option in the app or its launcher.

For personal files, start with a folder you recognize, such as exported videos. In File Explorer, check its properties and write down both Size and Size on disk. A cloud placeholder may take little local space but require a full download when copied. Check the free space on the destination volume too.

## Work out whether the copy fits

Say you have 8 GB free on C: and want to move 25 GB of exports to D:. With 40 GB free on D:, the copy leaves about 15 GB there. While both copies exist, C: still has only 8 GB free. If you also need 20 GB free on D: for your next project, move at most 20 GB now.

Use the [drive planner](/tools/windows-c-drive-cleaner-migrator/) to try your own sizes. Allow extra room for files that may grow during the transfer.

## Verify the copy before reclaiming space

1. Keep an independent backup of important work. Close programs that write to the folder.
2. Copy a small batch to a new, empty destination folder. Check for skipped files or permission errors.
3. Compare file counts and sizes. Open several files directly from the new location, including the largest one. For a video project, check linked media and try a short export.
4. Point the relevant app at the new location and reopen it. If files are missing, keep the original and resolve the problem first.
5. Only remove redundant originals once you have a verified copy and a backup. Recheck available space after reviewing the Recycle Bin.

## When to stop

Avoid manually moving Windows, Program Files, entire user profiles or active application databases. Use the application's own relocation or backup feature. A directory junction redirects access to a different location. It offers no backup, and deleting files through the link can affect the destination.
