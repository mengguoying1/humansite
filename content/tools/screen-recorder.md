---
title: "Free Online Screen Recorder (No Watermark, 100% Local)"
description: "Record your screen, application window, or browser tab with optional microphone audio directly in Chrome, Edge, or Firefox — no downloads, no time limits, no watermarks, and zero cloud uploads."
date: 2026-12-27T00:00:00Z
lastmod: 2026-12-27T00:00:00Z
category: "image"
featured: true
weight: 2
faqs:
  - q: "Does this screen recorder upload my video to a server or add a watermark?"
    a: "Never. Recording uses your browser's native `getDisplayMedia` and `MediaRecorder` APIs strictly inside local memory. When you click Stop, the video saves straight to your Downloads folder with zero watermarks and zero cloud transmission."
  - q: "Can I record both system/tab audio and my microphone voiceover at the same time?"
    a: "Yes. Check **Include Microphone Audio** before clicking Start, and in the browser's screen-picker popup check **Also share tab/system audio**. Our local `AudioContext` mixer combines both tracks cleanly into a single video."
  - q: "Why does the recording save as WebM (or MP4) depending on my browser?"
    a: "Chrome and Edge support hardware-accelerated VP9/H.264 `.webm` (and `.mp4` on newer builds), while Safari records `.mp4`. We automatically pick the highest-quality native codec supported by your browser so playback works in VLC, Chrome, CapCut, Premiere, and YouTube."
  - q: "Is there a 5-minute recording limit like other free online recorders?"
    a: "No artificial time limit. You can record as long as your device has available RAM — for 30+ minute tutorials at 1080p, 8 GB+ of free memory is recommended."
---

<div class="tool-box">
  <div class="tool-grid">
    <div class="field">
      <label for="sr-fps">Frame Rate (FPS)</label>
      <select id="sr-fps">
        <option value="30" selected>30 FPS (Balanced — Tutorials &amp; Demos)</option>
        <option value="60">60 FPS (Smooth UI &amp; Motion)</option>
        <option value="15">15 FPS (Smallest File Size)</option>
      </select>
    </div>
    <div class="field">
      <label for="sr-bitrate">Video Quality</label>
      <select id="sr-bitrate">
        <option value="2500000">Standard (2.5 Mbps — Small File)</option>
        <option value="5000000" selected>High HD (5 Mbps — Crisp Text)</option>
        <option value="8000000">Ultra (8 Mbps — 1080p60 / 4K)</option>
      </select>
    </div>
    <div class="field" style="display:flex; flex-direction:column; justify-content:center; gap:0.5rem;">
      <label style="display:flex; align-items:center; gap:0.5rem; margin:0; cursor:pointer;">
        <input type="checkbox" id="sr-mic" style="width:auto;"> Include Microphone Voiceover
      </label>
      <label style="display:flex; align-items:center; gap:0.5rem; margin:0; cursor:pointer;">
        <input type="checkbox" id="sr-sys" checked style="width:auto;"> Request Tab / System Audio
      </label>
    </div>
  </div>

  <div class="btn-row">
    <button type="button" class="btn" id="sr-start">Start Screen Recording</button>
    <button type="button" class="btn btn-secondary" id="sr-pause" disabled>Pause</button>
    <button type="button" class="btn btn-secondary" id="sr-stop" disabled>Stop &amp; Save</button>
  </div>

  <div class="result-grid" style="margin-top:0.75rem;">
    <div class="result-card highlight">
      <div class="result-label">Status</div>
      <div class="result-value" id="sr-status" style="font-size:1.1rem;">Ready</div>
    </div>
    <div class="result-card">
      <div class="result-label">Duration</div>
      <div class="result-value" id="sr-timer" style="font-size:1.1rem;">00:00</div>
    </div>
    <div class="result-card">
      <div class="result-label">Estimated Size</div>
      <div class="result-value" id="sr-size" style="font-size:1.1rem;">0 KB</div>
    </div>
    <div class="result-card">
      <div class="result-label">Active Codec</div>
      <div class="result-value" id="sr-codec" style="font-size:0.95rem;">Auto</div>
    </div>
  </div>

  <div id="sr-preview-wrap" style="display:none; margin-top:1.25rem;">
    <video id="sr-video" controls playsinline style="width:100%; max-height:440px; border-radius:12px; background:#000; border:1px solid var(--border);"></video>
    <div class="btn-row" style="margin-top:0.85rem;">
      <a class="btn" id="sr-download" download="mrm777-screen-recording.webm">Download Recording</a>
      <button type="button" class="btn btn-secondary" id="sr-discard">Discard &amp; Record Again</button>
    </div>
  </div>
</div>

<script>
(function(){
  const startBtn = document.getElementById('sr-start');
  const pauseBtn = document.getElementById('sr-pause');
  const stopBtn = document.getElementById('sr-stop');
  const statusEl = document.getElementById('sr-status');
  const timerEl = document.getElementById('sr-timer');
  const sizeEl = document.getElementById('sr-size');
  const codecEl = document.getElementById('sr-codec');
  const previewWrap = document.getElementById('sr-preview-wrap');
  const videoEl = document.getElementById('sr-video');
  const dlBtn = document.getElementById('sr-download');
  const discardBtn = document.getElementById('sr-discard');

  let recorder = null, chunks = [], totalBytes = 0, sec = 0, timerId = null;
  let activeStreams = [], audioCtx = null, lastUrl = null;

  const fmtTime = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const fmtBytes = b => b >= 1048576 ? (b / 1048576).toFixed(2) + ' MB' : (b / 1024).toFixed(1) + ' KB';

  function pickMime() {
    const prefs = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/mp4;codecs=avc1,mp4a.40.2',
      'video/webm',
      'video/mp4'
    ];
    for (const m of prefs) {
      if (window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m;
    }
    return '';
  }

  function cleanupStreams() {
    activeStreams.forEach(s => s.getTracks().forEach(t => t.stop()));
    activeStreams = [];
    if (audioCtx) { try { audioCtx.close(); } catch(e) {} audioCtx = null; }
    if (timerId) { clearInterval(timerId); timerId = null; }
  }

  startBtn.addEventListener('click', async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      statusEl.textContent = 'Unsupported Browser';
      alert('Screen recording requires a desktop browser supporting getDisplayMedia (Chrome, Edge, or Firefox).');
      return;
    }
    try {
      const fps = parseInt(document.getElementById('sr-fps').value, 10) || 30;
      const bitrate = parseInt(document.getElementById('sr-bitrate').value, 10) || 5000000;
      const wantMic = document.getElementById('sr-mic').checked;
      const wantSys = document.getElementById('sr-sys').checked;

      const displayStream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: { ideal: fps, max: fps } },
        audio: wantSys
      });
      activeStreams.push(displayStream);

      const tracks = [...displayStream.getVideoTracks()];
      let micStream = null;
      if (wantMic) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
          activeStreams.push(micStream);
        } catch (err) {
          statusEl.textContent = 'Mic Denied (Video Only)';
        }
      }

      const sysAudio = displayStream.getAudioTracks();
      const micAudio = micStream ? micStream.getAudioTracks() : [];
      if (sysAudio.length && micAudio.length) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const dest = audioCtx.createMediaStreamDestination();
        audioCtx.createMediaStreamSource(new MediaStream(sysAudio)).connect(dest);
        audioCtx.createMediaStreamSource(new MediaStream(micAudio)).connect(dest);
        dest.stream.getAudioTracks().forEach(t => tracks.push(t));
      } else if (sysAudio.length) {
        sysAudio.forEach(t => tracks.push(t));
      } else if (micAudio.length) {
        micAudio.forEach(t => tracks.push(t));
      }

      const combined = new MediaStream(tracks);
      const mime = pickMime();
      const opts = { videoBitsPerSecond: bitrate };
      if (mime) opts.mimeType = mime;

      chunks = []; totalBytes = 0; sec = 0;
      sizeEl.textContent = '0 KB';
      timerEl.textContent = '00:00';
      codecEl.textContent = mime ? mime.split(';')[0].replace('video/', '').toUpperCase() : 'Default';
      previewWrap.style.display = 'none';

      recorder = new MediaRecorder(combined, opts);
      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) {
          chunks.push(e.data);
          totalBytes += e.data.size;
          sizeEl.textContent = fmtBytes(totalBytes);
        }
      };
      recorder.onstop = () => {
        cleanupStreams();
        const isMp4 = mime.includes('mp4');
        const blob = new Blob(chunks, { type: isMp4 ? 'video/mp4' : 'video/webm' });
        if (lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl = URL.createObjectURL(blob);
        videoEl.src = lastUrl;
        const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        dlBtn.href = lastUrl;
        dlBtn.download = 'screen-recording-' + ts + (isMp4 ? '.mp4' : '.webm');
        previewWrap.style.display = 'block';
        statusEl.textContent = 'Saved Ready (' + fmtBytes(blob.size) + ')';
        startBtn.disabled = false;
        pauseBtn.disabled = true;
        pauseBtn.textContent = 'Pause';
        stopBtn.disabled = true;
      };

      displayStream.getVideoTracks()[0].addEventListener('ended', () => {
        if (recorder && recorder.state !== 'inactive') recorder.stop();
      });

      recorder.start(1000);
      statusEl.textContent = 'Recording ●';
      startBtn.disabled = true;
      pauseBtn.disabled = false;
      stopBtn.disabled = false;
      timerId = setInterval(() => {
        if (recorder && recorder.state === 'recording') {
          sec++;
          timerEl.textContent = fmtTime(sec);
        }
      }, 1000);
    } catch (err) {
      cleanupStreams();
      statusEl.textContent = 'Cancelled';
    }
  });

  pauseBtn.addEventListener('click', () => {
    if (!recorder) return;
    if (recorder.state === 'recording') {
      recorder.pause();
      pauseBtn.textContent = 'Resume';
      statusEl.textContent = 'Paused';
    } else if (recorder.state === 'paused') {
      recorder.resume();
      pauseBtn.textContent = 'Pause';
      statusEl.textContent = 'Recording ●';
    }
  });

  stopBtn.addEventListener('click', () => {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
  });

  discardBtn.addEventListener('click', () => {
    if (lastUrl) { URL.revokeObjectURL(lastUrl); lastUrl = null; }
    videoEl.src = '';
    previewWrap.style.display = 'none';
    statusEl.textContent = 'Ready';
    timerEl.textContent = '00:00';
    sizeEl.textContent = '0 KB';
  });
})();
</script>

## When a Browser Screen Recorder Beats Heavy Desktop Software

Installing OBS Studio or Loom just to capture a 45-second bug reproduction, product demo, or quick software walkthrough is overkill — and cloud recorders force you to create an account, wait for an upload, and live with watermarks or 5-minute paywalls.

Because modern browsers expose the W3C **Screen Capture API (`getDisplayMedia`)** and **MediaStream Recording API (`MediaRecorder`)**, your browser can encode 1080p 30–60 FPS video directly on your machine using hardware acceleration, then hand you a local file the instant you press Stop.

## Recommended Settings by Use Case

| Scenario | FPS | Bitrate | Audio Tip |
| :--- | :--- | :--- | :--- |
| **Bug reports & GitHub issues** | 15–30 FPS | 2.5 Mbps | Keeps 60s clips under 15–20 MB for easy attachment |
| **SaaS demos & tutorials** | 30 FPS | 5 Mbps | Enable **Include Microphone Voiceover** for clear narration |
| **UI animations & smooth scrolling** | 60 FPS | 8 Mbps | Close heavy background tabs to prevent dropped frames |

Need to verify your microphone volume before recording? Test your mic waveform and loopback playback first in our [Online Mic, Webcam, Screen & Keyboard Tester](/tools/hardware-mic-camera-screen-test/), or polish static product captures with our [Screenshot Beautifier](/tools/screenshot-beautifier/).
