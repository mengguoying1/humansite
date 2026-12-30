---
title: "Windows C: Drive Cleanup & Migration Planner"
description: "Check how much space a folder move needs and estimate free space on both drives before moving anything."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "dev"
weight: 2
---

{{< tool-ui >}}
<form class="tool-box" id="storage-plan">
  <p>Enter sizes in GB from File Explorer. This planner cannot scan drives, run commands or change files.</p>
  <div class="tool-grid">
    <label class="field">Free on C: (GB)<input type="number" required min="0" step="any" value="8"></label>
    <label class="field">Folder size (GB)<input type="number" required min="0" step="any" value="25"></label>
    <label class="field">Free on destination (GB)<input type="number" required min="0" step="any" value="40"></label>
    <label class="field">Space to keep free there (GB)<input type="number" required min="0" step="any" value="10"></label>
  </div>
  <p role="status" id="space-result"></p>
  <button type="reset" class="btn btn-secondary">Restore example</button>
</form>
{{< /tool-ui >}}

<script>
(() => {
  const form = document.querySelector('#storage-plan');
  const result = document.querySelector('#space-result');
  function calculate() {
    const [free,size,target,reserve] = Array.from(form.querySelectorAll('input'), el => el.valueAsNumber);
    if (!form.checkValidity()) {
      result.textContent = 'Fill in all four sizes using zero or positive numbers.';
      return;
    }
    const gap = size + reserve - target;
    result.textContent = gap > 0.000001
      ? 'Short by ' + gap.toFixed(2) + ' GB including your reserve. Choose a smaller folder or another drive.'
      : 'After copying, the destination would have ' + (target-size).toFixed(2) + ' GB free. C: stays at ' + free.toFixed(2) + ' GB until the original is removed. Estimated final free space on C: ' + (free+size).toFixed(2) + ' GB.';
  }
  form.oninput = calculate;
  form.onreset = () => setTimeout(calculate,0);
  form.onsubmit = e => e.preventDefault();
  calculate();
})();
</script>

## Check the estimate

With 40 GB available and a 10 GB reserve, you can plan for up to 30 GB. A 25 GB folder leaves 15 GB on the destination. A second 8 GB folder would put you 3 GB below your reserve.

Use separate drives or volumes. Moving between folders on C: does not free space. Cloud placeholders, compression and shared files can change the actual space required. Check both drives again after copying.

[Review the migration checklist](/guides/windows-c-drive-cleanup-migration-guide/) before moving application data.
