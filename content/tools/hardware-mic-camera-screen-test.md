---
title: "Online Mic, Webcam, Monitor Hz & Keyboard Tester"
description: "Test your microphone (live waveform + playback), webcam resolution, monitor refresh rate (Hz) & dead pixels, and keyboard keys 100% locally in your browser."
date: 2026-12-10T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
featured: true
weight: 1
faqs:
  - q: "Why does my browser ask for microphone or camera permission?"
    a: "Web browsers block sites from reading hardware devices unless you click Allow. Your audio and video streams stay strictly inside your local browser tab (`MediaDevices.getUserMedia`) and are never recorded or sent over the network."
  - q: "How do I spot dead or stuck pixels during the monitor test?"
    a: "Click Fullscreen and cycle through pure Red, Green, Blue, White, and Black. A dead pixel stays permanently black on white/color screens; a stuck pixel glows a single color on black."
  - q: "Why does the Hz estimator fluctuate slightly?"
    a: "Browser `requestAnimationFrame` timestamps can jitter if background tabs or battery-saver mode throttle frame pacing. Close heavy tabs and keep the laptop plugged in for an accurate 60Hz / 120Hz / 144Hz reading."
---

<div class="tool-box">
  <div class="filter-bar" style="justify-content:flex-start; margin-bottom:1.25rem;" role="tablist">
    <button type="button" class="filter-pill active" data-hw-tab="mic">1. Mic Test</button>
    <button type="button" class="filter-pill" data-hw-tab="cam">2. Webcam Test</button>
    <button type="button" class="filter-pill" data-hw-tab="screen">3. Monitor Hz &amp; Dead Pixels</button>
    <button type="button" class="filter-pill" data-hw-tab="kbd">4. Keyboard Test</button>
  </div>

  <!-- TAB 1: MIC -->
  <div class="hw-pane" id="hw-mic">
    <div class="btn-row" style="margin-top:0;">
      <button type="button" class="btn" id="mic-start">Start Mic Test</button>
      <button type="button" class="btn btn-secondary" id="mic-rec" disabled>Record 4s Playback</button>
      <button type="button" class="btn btn-secondary" id="mic-stop" disabled>Stop Mic</button>
    </div>
    <div id="mic-status" style="font-size:0.88rem; color:var(--text-muted); margin-bottom:0.75rem;">Click "Start Mic Test" to verify live microphone input before a call or interview. Zero audio leaves your device.</div>
    <canvas id="mic-wave" width="760" height="120" style="width:100%; height:120px; background:var(--surface-alt); border:1px solid var(--border); border-radius:10px; display:block;"></canvas>
    <div class="result-grid">
      <div class="result-card highlight"><div class="result-label">Live Input Level</div><div class="result-value" id="mic-lvl">0%</div></div>
      <div class="result-card"><div class="result-label">Peak Level</div><div class="result-value" id="mic-peak">0%</div></div>
      <div class="result-card"><div class="result-label">Device</div><div class="result-value" id="mic-dev" style="font-size:0.9rem;">Not started</div></div>
    </div>
    <audio id="mic-audio" controls style="display:none; width:100%; margin-top:1rem;"></audio>
  </div>

  <!-- TAB 2: WEBCAM -->
  <div class="hw-pane" id="hw-cam" style="display:none;">
    <div class="btn-row" style="margin-top:0;">
      <button type="button" class="btn" id="cam-start">Start Webcam</button>
      <button type="button" class="btn btn-secondary" id="cam-snap" disabled>Snap Test Photo</button>
      <button type="button" class="btn btn-secondary" id="cam-stop" disabled>Stop Camera</button>
    </div>
    <div id="cam-status" style="font-size:0.88rem; color:var(--text-muted); margin-bottom:0.75rem;">Video stays strictly inside your browser tab — nothing is recorded or transmitted.</div>
    <video id="cam-video" autoplay playsinline muted style="width:100%; max-height:380px; background:#0b1120; border-radius:12px; transform:scaleX(-1); display:block;"></video>
    <div class="result-grid">
      <div class="result-card highlight"><div class="result-label">Detected Resolution</div><div class="result-value" id="cam-res">-</div></div>
      <div class="result-card"><div class="result-label">Frame Rate</div><div class="result-value" id="cam-fps">-</div></div>
      <div class="result-card"><div class="result-label">Camera Name</div><div class="result-value" id="cam-name" style="font-size:0.9rem;">-</div></div>
    </div>
  </div>

  <!-- TAB 3: SCREEN HZ & DEAD PIXEL -->
  <div class="hw-pane" id="hw-screen" style="display:none;">
    <div class="result-grid" style="margin-top:0; margin-bottom:1rem;">
      <div class="result-card highlight"><div class="result-label">Measured Refresh Rate</div><div class="result-value" id="scr-hz">Measuring...</div></div>
      <div class="result-card"><div class="result-label">Screen Resolution</div><div class="result-value" id="scr-res">-</div></div>
      <div class="result-card"><div class="result-label">Device Pixel Ratio</div><div class="result-value" id="scr-dpr">-</div></div>
    </div>
    <p style="font-size:0.9rem; color:var(--text-muted); margin-bottom:0.75rem;">Launch a fullscreen solid-color dead-pixel test. Click anywhere or press <strong>Space</strong> to cycle Red → Green → Blue → White → Black, or press <strong>Esc</strong> to exit.</p>
    <div class="btn-row" style="margin-top:0;">
      <button type="button" class="btn" id="scr-dead">Launch Fullscreen Dead-Pixel Test</button>
    </div>
    <div id="scr-overlay" style="display:none; position:fixed; inset:0; z-index:99999; cursor:pointer; background:#ff0000;"></div>
  </div>

  <!-- TAB 4: KEYBOARD -->
  <div class="hw-pane" id="hw-kbd" style="display:none;">
    <p style="font-size:0.9rem; color:var(--text-muted); margin-top:0;">Press any keys on your keyboard (or hold multiple keys simultaneously to test N-Key Rollover / anti-ghosting).</p>
    <div class="result-grid" style="margin-top:0; margin-bottom:1rem;">
      <div class="result-card highlight"><div class="result-label">Last Key Pressed</div><div class="result-value" id="kbd-last">-</div></div>
      <div class="result-card"><div class="result-label">Key Code</div><div class="result-value" id="kbd-code" style="font-size:1.05rem;">-</div></div>
      <div class="result-card"><div class="result-label">Simultaneous Keys</div><div class="result-value" id="kbd-sim">0</div></div>
      <div class="result-card"><div class="result-label">Unique Keys Tested</div><div class="result-value" id="kbd-uniq">0</div></div>
    </div>
    <div style="padding:1rem; background:var(--surface-alt); border:1px solid var(--border); border-radius:10px; min-height:70px;">
      <div style="font-size:0.78rem; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:0.45rem;">Currently Held Keys</div>
      <div id="kbd-held" style="display:flex; gap:0.45rem; flex-wrap:wrap; font-family:var(--font-mono); font-weight:700;"></div>
    </div>
    <div class="btn-row">
      <button type="button" class="btn btn-secondary" id="kbd-reset">Reset Counter</button>
    </div>
  </div>
</div>

<script>
(function(){
  // Tab switching
  const tabs = document.querySelectorAll('[data-hw-tab]');
  const panes = document.querySelectorAll('.hw-pane');
  let activeTab = 'mic';
  tabs.forEach(t => {
    t.addEventListener('click', () => {
      tabs.forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      activeTab = t.dataset.hwTab;
      panes.forEach(p => p.style.display = p.id === 'hw-' + activeTab ? 'block' : 'none');
    });
  });

  // 1. MIC TEST
  let micStream = null, audioCtx = null, analyser = null, rafMic = null, peak = 0;
  const waveC = document.getElementById('mic-wave'), wCtx = waveC.getContext('2d');
  document.getElementById('mic-start').addEventListener('click', async () => {
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const track = micStream.getAudioTracks()[0];
      document.getElementById('mic-dev').textContent = (track.label || 'Default Mic').slice(0, 26);
      document.getElementById('mic-status').textContent = 'Microphone active! Speak normally to check your waveform and volume.';
      document.getElementById('mic-rec').disabled = false;
      document.getElementById('mic-stop').disabled = false;

      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(micStream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      peak = 0;

      function drawWave() {
        rafMic = requestAnimationFrame(drawWave);
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        wCtx.clearRect(0, 0, waveC.width, waveC.height);
        wCtx.lineWidth = 2.5;
        wCtx.strokeStyle = '#4f46e5';
        wCtx.beginPath();
        const slice = waveC.width / data.length;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
          const y = (0.5 + v * 0.45) * waveC.height;
          if (i === 0) wCtx.moveTo(0, y); else wCtx.lineTo(i * slice, y);
        }
        wCtx.stroke();
        const rms = Math.min(100, Math.round(Math.sqrt(sum / data.length) * 260));
        if (rms > peak) peak = rms;
        document.getElementById('mic-lvl').textContent = rms + '%';
        document.getElementById('mic-peak').textContent = peak + '%';
      }
      drawWave();
    } catch (e) {
      document.getElementById('mic-status').textContent = 'Permission denied or no microphone detected: ' + e.message;
    }
  });

  document.getElementById('mic-rec').addEventListener('click', function() {
    if (!micStream || typeof MediaRecorder === 'undefined') return;
    const btn = this, chunks = [];
    const mr = new MediaRecorder(micStream);
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      const blob = new Blob(chunks, { type: 'audio/webm' });
      const aud = document.getElementById('mic-audio');
      aud.src = URL.createObjectURL(blob);
      aud.style.display = 'block';
      aud.play();
      btn.disabled = false;
      btn.textContent = 'Record 4s Playback';
    };
    btn.disabled = true; btn.textContent = 'Recording (4s)...';
    mr.start();
    setTimeout(() => { if (mr.state === 'recording') mr.stop(); }, 4000);
  });

  document.getElementById('mic-stop').addEventListener('click', () => {
    cancelAnimationFrame(rafMic);
    if (micStream) micStream.getTracks().forEach(t => t.stop());
    if (audioCtx) audioCtx.close();
    document.getElementById('mic-rec').disabled = true;
    document.getElementById('mic-stop').disabled = true;
    document.getElementById('mic-status').textContent = 'Microphone stopped.';
  });

  // 2. WEBCAM TEST
  let camStream = null;
  const vid = document.getElementById('cam-video');
  document.getElementById('cam-start').addEventListener('click', async () => {
    try {
      camStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } } });
      vid.srcObject = camStream;
      const track = camStream.getVideoTracks()[0];
      const s = track.getSettings();
      document.getElementById('cam-res').textContent = (s.width || '?') + ' × ' + (s.height || '?');
      document.getElementById('cam-fps').textContent = s.frameRate ? Math.round(s.frameRate) + ' fps' : 'Auto';
      document.getElementById('cam-name').textContent = (track.label || 'Default Camera').slice(0, 26);
      document.getElementById('cam-snap').disabled = false;
      document.getElementById('cam-stop').disabled = false;
    } catch (e) {
      document.getElementById('cam-status').textContent = 'Camera permission denied or not found: ' + e.message;
    }
  });
  document.getElementById('cam-snap').addEventListener('click', () => {
    if (!vid.videoWidth) return;
    const c = document.createElement('canvas');
    c.width = vid.videoWidth; c.height = vid.videoHeight;
    c.getContext('2d').drawImage(vid, 0, 0);
    const a = document.createElement('a');
    a.download = 'webcam-test.png'; a.href = c.toDataURL('image/png'); a.click();
  });
  document.getElementById('cam-stop').addEventListener('click', () => {
    if (camStream) camStream.getTracks().forEach(t => t.stop());
    vid.srcObject = null;
    document.getElementById('cam-snap').disabled = true;
    document.getElementById('cam-stop').disabled = true;
  });

  // 3. SCREEN HZ & DEAD PIXELS
  document.getElementById('scr-res').textContent = screen.width + ' × ' + screen.height;
  document.getElementById('scr-dpr').textContent = (window.devicePixelRatio || 1).toFixed(2) + '×';
  let frames = 0, lastT = performance.now();
  function measureHz(now) {
    frames++;
    if (now - lastT >= 1000) {
      const hz = Math.round((frames * 1000) / (now - lastT));
      document.getElementById('scr-hz').textContent = hz + ' Hz';
      frames = 0; lastT = now;
    }
    requestAnimationFrame(measureHz);
  }
  requestAnimationFrame(measureHz);

  const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000'];
  let cIdx = 0;
  const ov = document.getElementById('scr-overlay');
  document.getElementById('scr-dead').addEventListener('click', () => {
    cIdx = 0; ov.style.background = colors[0]; ov.style.display = 'block';
    if (ov.requestFullscreen) ov.requestFullscreen().catch(() => {});
  });
  function nextColor() {
    cIdx++;
    if (cIdx >= colors.length) {
      ov.style.display = 'none';
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else {
      ov.style.background = colors[cIdx];
    }
  }
  ov.addEventListener('click', nextColor);
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) ov.style.display = 'none'; });

  // 4. KEYBOARD TEST
  const held = new Set(), tested = new Set();
  function renderKeys() {
    document.getElementById('kbd-sim').textContent = held.size;
    document.getElementById('kbd-uniq').textContent = tested.size;
    document.getElementById('kbd-held').innerHTML = Array.from(held).map(k =>
      '<span style="padding:0.25rem 0.6rem; border-radius:6px; background:var(--primary); color:#fff;">' + k + '</span>'
    ).join('') || '<span style="color:var(--text-muted); font-weight:400;">None</span>';
  }
  window.addEventListener('keydown', e => {
    if (ov.style.display === 'block') {
      if (e.code === 'Space') { e.preventDefault(); nextColor(); }
      if (e.code === 'Escape') { ov.style.display = 'none'; }
      return;
    }
    if (activeTab !== 'kbd') return;
    e.preventDefault();
    const label = e.key === ' ' ? 'Space' : e.key;
    held.add(e.code); tested.add(e.code);
    document.getElementById('kbd-last').textContent = label;
    document.getElementById('kbd-code').textContent = e.code;
    renderKeys();
  });
  window.addEventListener('keyup', e => {
    if (activeTab !== 'kbd') return;
    held.delete(e.code);
    renderKeys();
  });
  document.getElementById('kbd-reset').addEventListener('click', () => {
    held.clear(); tested.clear();
    document.getElementById('kbd-last').textContent = '-';
    document.getElementById('kbd-code').textContent = '-';
    renderKeys();
  });
  renderKeys();
})();
</script>

## Why Hardware Diagnostics Require a Local Browser Tool

Unlike text questions that an AI chatbot can answer, checking whether your **microphone is picking up static**, whether your **monitor is truly running at 144Hz instead of 60Hz**, or whether a **laptop keyboard has dead switches** requires direct access to your device's hardware APIs (`WebRTC MediaDevices`, `Web Audio AnalyserNode`, `requestAnimationFrame`, and `KeyboardEvent`).

## Quick Pre-Interview & New-Monitor Checklist

- **Microphone:** Aim for peak levels between **45% and 80%** during normal speech. Use the **Record 4s Playback** button to catch background fan noise or muffled headset mics before joining a meeting.
- **Monitor Refresh Rate:** If you bought a 144Hz or 240Hz monitor and this tool reads **60 Hz**, open **Windows Settings → System → Display → Advanced Display** and switch the refresh rate manually.
- **Dead Pixels:** Stuck pixels show up immediately against pure Red, Green, or Blue backgrounds; dead pixels appear as dark black dots on the pure White screen.
