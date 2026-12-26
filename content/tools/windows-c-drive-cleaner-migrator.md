---
title: "Windows C: Drive Cleanup & Folder Migration Script Generator"
description: "Safely free 20-80 GB on your Windows 10/11 C: drive: generate audited PowerShell scripts to clear junk caches and seamlessly move heavy folders (Downloads, AI models, WSL2, App caches) to D: or E: using NTFS junctions."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
featured: true
weight: 2
faqs:
  - q: "Why generate a PowerShell script instead of offering a downloadable .exe cleaner?"
    a: "Compiled `.exe` cleaners are black boxes that often bundle adware or delete files silently. A plain-text `.ps1` script lets you inspect every single line, run in **Dry-Run preview mode** first, and audit exactly what moves."
  - q: "Will moving folders with mklink /J break WeChat, Steam, or CapCut?"
    a: "No. An NTFS Directory Junction is transparent to Windows and applications — the app still reads `C:\\Users\\...` while the actual gigabytes live on `D:` or `F:`. See our [Windows C: Drive Cleanup & Migration Guide](/guides/windows-c-drive-cleanup-migration-guide/) for full steps."
  - q: "What if PowerShell blocks running a local .ps1 script?"
    a: "Windows defaults to Restricted execution policy. Run the script safely for a single session with `powershell -ExecutionPolicy Bypass -File .\\mrm777-c-drive-tool.ps1` from an Administrator terminal."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="cd-target">Target Drive Letter (Move To)</label>
      <select id="cd-target">
        <option value="D:" selected>D: Drive (Recommended)</option>
        <option value="E:">E: Drive</option>
        <option value="F:">F: Drive</option>
      </select>
    </div>
    <div class="field">
      <label for="cd-folder">Target Base Folder</label>
      <input type="text" id="cd-folder" value="MovedFromC">
    </div>
    <div class="field">
      <label for="cd-mode">Execution Safety Mode</label>
      <select id="cd-mode">
        <option value="live" selected>Standard Execute (Safe Commands)</option>
        <option value="dry">Preview / Dry-Run Only (No Deletes)</option>
      </select>
    </div>
  </div>

  <div class="tool-grid" style="margin-top:0.5rem;">
    <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:12px; padding:1rem;">
      <div style="font-size:0.84rem; font-weight:800; margin-bottom:0.65rem; color:var(--primary);">1. Safe C: Drive Junk Cleanup</div>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="3" id="opt-temp" checked>
        <span><strong>Windows &amp; User Temp Files</strong> (~1–5 GB)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="4" id="opt-wu" checked>
        <span><strong>Windows Update Download Cache</strong> (~2–8 GB)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="2" id="opt-recycle" checked>
        <span><strong>Empty Recycle Bin &amp; Delivery Optimization</strong> (~1–4 GB)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="12" id="opt-hiber">
        <span><strong>Disable Hibernation (hiberfil.sys)</strong> (~6–16 GB, Desktop PCs)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="5" id="opt-devcache">
        <span><strong>Developer Caches (npm / pip / uv / pnpm)</strong> (~2–10 GB)</span>
      </label>
    </div>

    <div style="background:var(--surface-alt); border:1px solid var(--border); border-radius:12px; padding:1rem;">
      <div style="font-size:0.84rem; font-weight:800; margin-bottom:0.65rem; color:var(--success);">2. Move Heavy Folders C: → Other Drive (Lossless)</div>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="10" id="opt-downloads" checked>
        <span><strong>Move Downloads Folder</strong> (robocopy + NTFS Junction)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="15" id="opt-aimodels">
        <span><strong>Move AI Models (Ollama / HuggingFace)</strong> via Env Vars</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="20" id="opt-wechat">
        <span><strong>Move WeChat / Chat Data Folder</strong> (NTFS Junction)</span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; margin-bottom:0.5rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="8" id="opt-envtemp">
        <span><strong>Redirect System TEMP/TMP to Target Drive</strong></span>
      </label>
      <label style="display:flex; gap:0.5rem; align-items:flex-start; font-size:0.88rem; cursor:pointer;">
        <input type="checkbox" class="cd-opt" data-gb="15" id="opt-wsl">
        <span><strong>Include WSL2 Ubuntu Disk Migration Commands</strong></span>
      </label>
    </div>
  </div>

  <div class="result-grid" style="margin-bottom:1.1rem;">
    <div class="result-card highlight">
      <div class="result-label">Estimated Space Freed</div>
      <div class="result-value" id="cd-est">~19 GB</div>
    </div>
    <div class="result-card">
      <div class="result-label">Selected Tasks</div>
      <div class="result-value" id="cd-count">4 tasks</div>
    </div>
    <div class="result-card">
      <div class="result-label">Migration Method</div>
      <div class="result-value" style="font-size:1.05rem;">Robocopy + Junction</div>
    </div>
  </div>

  <div class="btn-row">
    <button type="button" class="btn" id="cd-copy">Copy PowerShell Script</button>
    <button type="button" class="btn btn-secondary" id="cd-dl">Download .ps1 Script</button>
  </div>

  <div class="field">
    <label for="cd-out">Generated Transparent PowerShell Script (Run as Administrator)</label>
    <textarea id="cd-out" rows="15" readonly style="font-size:0.82rem; line-height:1.55;"></textarea>
  </div>
</div>

<script>
(function(){
  const out = document.getElementById('cd-out');
  const targetEl = document.getElementById('cd-target');
  const folderEl = document.getElementById('cd-folder');
  const modeEl = document.getElementById('cd-mode');

  function build() {
    const drv = targetEl.value;
    const base = (folderEl.value.trim() || 'MovedFromC').replace(/[\\/:*?"<>|]/g, '');
    const destRoot = drv + '\\' + base;
    const isDry = modeEl.value === 'dry';

    let estGB = 0, count = 0;
    document.querySelectorAll('.cd-opt').forEach(cb => {
      if (cb.checked) { count++; estGB += parseInt(cb.dataset.gb || '0'); }
    });
    document.getElementById('cd-est').textContent = estGB > 0 ? '~' + estGB + ' GB' : '0 GB';
    document.getElementById('cd-count').textContent = count + (count === 1 ? ' task' : ' tasks');

    let lines = [
      '# ============================================================',
      '# MRM777 Windows C: Drive Safe Cleanup & Migration Script',
      '# Target Drive: ' + destRoot + (isDry ? '  [DRY-RUN PREVIEW MODE]' : ''),
      '# Run in PowerShell as Administrator (Right-click -> Run as Admin)',
      '# ============================================================',
      '$ErrorActionPreference = "SilentlyContinue"',
      'Write-Host "Checking free space on C: before cleanup..." -ForegroundColor Cyan',
      '$before = (Get-PSDrive C).Free / 1GB',
      'Write-Host ("C: Free Before: {0:N2} GB" -f $before) -ForegroundColor Yellow',
      'New-Item -ItemType Directory -Force -Path "' + destRoot + '" | Out-Null',
      ''
    ];

    const rmCmd = p => isDry
      ? 'Write-Host "[DRY-RUN] Would clean: ' + p + '"'
      : 'Remove-Item -Path "' + p + '" -Recurse -Force -ErrorAction SilentlyContinue';

    if (document.getElementById('opt-temp').checked) {
      lines.push('# 1. Clean Windows & User Temp Folders');
      lines.push(rmCmd('$env:TEMP\\*'));
      lines.push(rmCmd('C:\\Windows\\Temp\\*'));
      lines.push('');
    }
    if (document.getElementById('opt-wu').checked) {
      lines.push('# 2. Clear Windows Update Download Cache');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would stop wuauserv and clear C:\\Windows\\SoftwareDistribution\\Download"');
      } else {
        lines.push('Stop-Service -Name wuauserv -Force');
        lines.push('Remove-Item -Path "C:\\Windows\\SoftwareDistribution\\Download\\*" -Recurse -Force');
        lines.push('Start-Service -Name wuauserv');
      }
      lines.push('');
    }
    if (document.getElementById('opt-recycle').checked) {
      lines.push('# 3. Empty Recycle Bin & Clear Delivery Optimization Cache');
      lines.push(isDry ? 'Write-Host "[DRY-RUN] Would empty Recycle Bin & Delivery Optimization cache"' : 'Clear-RecycleBin -Force -ErrorAction SilentlyContinue; Delete-DeliveryOptimizationCache -Force');
      lines.push('');
    }
    if (document.getElementById('opt-hiber').checked) {
      lines.push('# 4. Disable Hibernation (Removes C:\\hiberfil.sys, frees 6-16 GB)');
      lines.push(isDry ? 'Write-Host "[DRY-RUN] Would run: powercfg /h off"' : 'powercfg /h off');
      lines.push('');
    }
    if (document.getElementById('opt-devcache').checked) {
      lines.push('# 5. Clean Developer Package Caches (npm / pip / pnpm)');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would clear npm, pip, and pnpm caches"');
      } else {
        lines.push('if (Get-Command npm -ErrorAction SilentlyContinue) { npm cache clean --force }');
        lines.push('if (Get-Command pip -ErrorAction SilentlyContinue) { pip cache purge }');
        lines.push('if (Get-Command pnpm -ErrorAction SilentlyContinue) { pnpm store prune }');
      }
      lines.push('');
    }
    if (document.getElementById('opt-downloads').checked) {
      lines.push('# 6. Losslessly Move Downloads to ' + destRoot + '\\Downloads (Robocopy + NTFS Junction)');
      lines.push('$srcDL = "$env:USERPROFILE\\Downloads"');
      lines.push('$dstDL = "' + destRoot + '\\Downloads"');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would move $srcDL -> $dstDL and create NTFS Junction"');
      } else {
        lines.push('if (-not ((Get-Item $srcDL).Attributes -band [IO.FileAttributes]::ReparsePoint)) {');
        lines.push('  robocopy $srcDL $dstDL /E /COPYALL /MOVE /R:2 /W:2');
        lines.push('  Remove-Item $srcDL -Recurse -Force');
        lines.push('  cmd /c mklink /J "$srcDL" "$dstDL"');
        lines.push('}');
      }
      lines.push('');
    }
    if (document.getElementById('opt-aimodels').checked) {
      lines.push('# 7. Redirect Ollama & HuggingFace AI Model Caches to ' + destRoot + '\\AI_Models');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would set OLLAMA_MODELS and HF_HOME to ' + destRoot + '\\AI_Models"');
      } else {
        lines.push('New-Item -ItemType Directory -Force -Path "' + destRoot + '\\AI_Models\\ollama", "' + destRoot + '\\AI_Models\\huggingface" | Out-Null');
        lines.push('[Environment]::SetEnvironmentVariable("OLLAMA_MODELS", "' + destRoot + '\\AI_Models\\ollama", "User")');
        lines.push('[Environment]::SetEnvironmentVariable("HF_HOME", "' + destRoot + '\\AI_Models\\huggingface", "User")');
      }
      lines.push('');
    }
    if (document.getElementById('opt-wechat').checked) {
      lines.push('# 8. Losslessly Move WeChat Files (Close WeChat completely before running!)');
      lines.push('$srcWC = "$env:USERPROFILE\\Documents\\WeChat Files"');
      lines.push('$dstWC = "' + destRoot + '\\WeChat Files"');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would move $srcWC -> $dstWC and link via mklink /J"');
      } else {
        lines.push('if ((Test-Path $srcWC) -and -not ((Get-Item $srcWC).Attributes -band [IO.FileAttributes]::ReparsePoint)) {');
        lines.push('  robocopy $srcWC $dstWC /E /MOVE /R:2 /W:2');
        lines.push('  Remove-Item $srcWC -Recurse -Force');
        lines.push('  cmd /c mklink /J "$srcWC" "$dstWC"');
        lines.push('}');
      }
      lines.push('');
    }
    if (document.getElementById('opt-envtemp').checked) {
      lines.push('# 9. Redirect User TEMP & TMP Environment Variables to ' + destRoot + '\\Temp');
      if (isDry) {
        lines.push('Write-Host "[DRY-RUN] Would set User TEMP/TMP to ' + destRoot + '\\Temp"');
      } else {
        lines.push('New-Item -ItemType Directory -Force -Path "' + destRoot + '\\Temp" | Out-Null');
        lines.push('[Environment]::SetEnvironmentVariable("TEMP", "' + destRoot + '\\Temp", "User")');
        lines.push('[Environment]::SetEnvironmentVariable("TMP", "' + destRoot + '\\Temp", "User")');
      }
      lines.push('');
    }
    if (document.getElementById('opt-wsl').checked) {
      lines.push('# 10. Move WSL2 Ubuntu Virtual Disk (ext4.vhdx) to ' + destRoot + '\\WSL');
      lines.push('# Review your distro name with: wsl --list --verbose');
      lines.push('# wsl --shutdown');
      lines.push('# wsl --export Ubuntu "' + destRoot + '\\WSL\\ubuntu.tar"');
      lines.push('# wsl --unregister Ubuntu');
      lines.push('# wsl --import Ubuntu "' + destRoot + '\\WSL\\Ubuntu" "' + destRoot + '\\WSL\\ubuntu.tar" --version 2');
      lines.push('');
    }

    lines.push('$after = (Get-PSDrive C).Free / 1GB');
    lines.push('Write-Host ("C: Free After:  {0:N2} GB  (Freed: {1:N2} GB)" -f $after, ($after - $before)) -ForegroundColor Green');
    out.value = lines.join('\n');
  }

  [targetEl, folderEl, modeEl].forEach(el => el.addEventListener('input', build));
  document.querySelectorAll('.cd-opt').forEach(cb => cb.addEventListener('change', build));

  document.getElementById('cd-copy').addEventListener('click', function() {
    navigator.clipboard.writeText(out.value);
    this.textContent = 'Script Copied!';
    setTimeout(() => { this.textContent = 'Copy PowerShell Script'; }, 1800);
  });
  document.getElementById('cd-dl').addEventListener('click', () => {
    const blob = new Blob([out.value], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'mrm777-c-drive-cleanup.ps1';
    a.click();
  });
  build();
})();
</script>

## How NTFS Junctions Move Folders Without Breaking Apps

When your Windows `C:` drive turns red, simply cutting and pasting app folders (like `WeChat Files`, game caches, or `Downloads`) often breaks shortcuts or forces programs to re-download gigabytes of data back onto `C:`.

An **NTFS Directory Junction (`mklink /J`)** solves this cleanly at the Windows filesystem level:
1. `robocopy /E /MOVE` safely transfers all files to `D:\MovedFromC\...`.
2. `mklink /J` leaves a transparent pointer at the original `C:\` path.
3. Every Windows app still reads and writes to the original `C:\` path as usual — while 100% of the actual disk space lives on `D:` or `E:`.

## Safety Checklist Before Running Any Cleanup Script

- **Close active apps first** (especially WeChat, browsers, and Docker/WSL) before moving their data folders so no files are locked.
- **Test with Dry-Run Mode first** if you want to preview every path before executing.
- **Never manually delete `C:\Windows\WinSxS` or `ProgramData`** — stick to official caches (`Temp`, `SoftwareDistribution\Download`, `hiberfil.sys`) and user data folders.
- **How to undo hibernation off:** Simply run `powercfg /h on` in an Administrator terminal at any time.
