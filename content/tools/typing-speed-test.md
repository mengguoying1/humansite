---
title: "Typing Speed Test (WPM & Accuracy Benchmark)"
description: "Test your typing speed in 30 or 60 seconds with live WPM, raw accuracy percentage, character highlights, and instant percentile ranking."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-26T00:00:00Z
category: "dev"
featured: true
weight: 3
faqs:
  - q: "How is WPM (Words Per Minute) calculated?"
    a: "Following the international typing benchmark standard, 1 standard 'word' equals exactly **5 characters** (including spaces). Net WPM = `(Correct Characters ÷ 5) ÷ Minutes Elapsed`."
  - q: "What is a good typing speed for office work or software engineering?"
    a: "Average office typists sit around **40–50 WPM**. Comfortable touch typists reach **65–85 WPM**, while fast developers and writers regularly clear **95–120+ WPM** at 97%+ accuracy."
  - q: "Does accuracy matter more than raw speed?"
    a: "Yes. Every mistyped character forces at least two extra keystrokes (Backspace + retype) and breaks rhythm. Slowing down by 10% to stay above 97% accuracy almost always raises Net WPM within a week."
---

<div class="tool-box">
  <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem; margin-bottom:1rem;">
    <div class="btn-row" style="margin:0;">
      <button type="button" class="btn btn-secondary" data-dur="30" id="tt-30">30s Sprint</button>
      <button type="button" class="btn" data-dur="60" id="tt-60">60s Standard</button>
      <button type="button" class="btn btn-secondary" id="tt-restart">Restart</button>
    </div>
    <div style="font-family:var(--font-mono); font-size:1.3rem; font-weight:800; color:var(--primary);" id="tt-timer">60s</div>
  </div>

  <div id="tt-prompt" style="font-family:var(--font-mono); font-size:1.12rem; line-height:1.85; padding:1.15rem; border-radius:12px; background:var(--surface-alt); border:1px solid var(--border); margin-bottom:1rem; user-select:none;"></div>

  <div class="field">
    <label for="tt-input">Click here and start typing (timer begins on your first keystroke)</label>
    <textarea id="tt-input" rows="3" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Start typing the highlighted text above..."></textarea>
  </div>

  <div class="result-grid">
    <div class="result-card highlight"><div class="result-label">Speed (WPM)</div><div class="result-value" id="tt-wpm">0</div></div>
    <div class="result-card"><div class="result-label">Accuracy</div><div class="result-value" id="tt-acc">100%</div></div>
    <div class="result-card"><div class="result-label">Correct Chars</div><div class="result-value" id="tt-chars">0</div></div>
    <div class="result-card"><div class="result-label">Skill Tier</div><div class="result-value" id="tt-tier" style="font-size:1.05rem;">Ready</div></div>
  </div>
</div>

<script>
(function(){
  const passages = [
    "Fast software feels effortless because every millisecond of delay has been stripped away. When tools run locally inside your browser without waiting for distant cloud servers, simple tasks like compressing an image or checking a calculation happen before you even blink.",
    "Compound interest rewards patience far more than perfection. Starting five years earlier with smaller monthly deposits almost always beats waiting for the perfect market moment and trying to catch up later with twice the monthly cash flow.",
    "Clean typography and accessible color contrast make technical writing dramatically easier to scan. Readers rarely notice great spacing consciously, yet they immediately feel the difference when a page lets their eyes move smoothly from heading to example.",
    "Building strong habits works best when you lower the friction to begin. Keep your workspace uncluttered, automate repetitive checks, and measure progress weekly rather than obsessing over a single noisy day of results."
  ];

  const promptEl = document.getElementById('tt-prompt');
  const inputEl = document.getElementById('tt-input');
  const timerEl = document.getElementById('tt-timer');
  let duration = 60, left = 60, timer = null, started = false, text = '';

  function pickText() {
    const shuffled = passages.slice().sort(() => Math.random() - 0.5);
    text = shuffled.slice(0, 2).join(' ');
    renderPrompt('');
  }

  function renderPrompt(typed) {
    let html = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i] === ' ' ? '&nbsp;' : text[i].replace(/</g,'&lt;');
      if (i < typed.length) {
        const ok = typed[i] === text[i];
        html += '<span style="color:' + (ok ? 'var(--success)' : '#ef4444') + '; background:' + (ok ? 'transparent' : 'rgba(239,68,68,0.16)') + ';">' + ch + '</span>';
      } else if (i === typed.length) {
        html += '<span style="background:var(--primary); color:#fff; border-radius:2px;">' + ch + '</span>';
      } else {
        html += '<span style="color:var(--text-muted);">' + ch + '</span>';
      }
    }
    promptEl.innerHTML = html;
  }

  function updateStats() {
    const typed = inputEl.value;
    let correct = 0;
    for (let i = 0; i < typed.length && i < text.length; i++) {
      if (typed[i] === text[i]) correct++;
    }
    const elapsed = Math.max(1, duration - left);
    const wpm = Math.round((correct / 5) / (elapsed / 60));
    const acc = typed.length > 0 ? Math.round((correct / typed.length) * 100) : 100;
    let tier = 'Beginner';
    if (wpm >= 90) tier = 'Top 5% Pro';
    else if (wpm >= 70) tier = 'Top 15% Fast';
    else if (wpm >= 50) tier = 'Above Average';
    else if (wpm >= 35) tier = 'Average';

    document.getElementById('tt-wpm').textContent = wpm;
    document.getElementById('tt-acc').textContent = acc + '%';
    document.getElementById('tt-chars').textContent = correct;
    document.getElementById('tt-tier').textContent = started ? tier : 'Ready';
  }

  function reset(newDur) {
    clearInterval(timer);
    timer = null; started = false;
    if (newDur) duration = newDur;
    left = duration;
    timerEl.textContent = left + 's';
    inputEl.value = ''; inputEl.disabled = false;
    pickText(); updateStats();
  }

  inputEl.addEventListener('input', () => {
    if (!started) {
      started = true;
      timer = setInterval(() => {
        left--;
        timerEl.textContent = left + 's';
        updateStats();
        if (left <= 0) {
          clearInterval(timer);
          inputEl.disabled = true;
          timerEl.textContent = 'Done!';
        }
      }, 1000);
    }
    renderPrompt(inputEl.value);
    updateStats();
    if (inputEl.value.length >= text.length) {
      clearInterval(timer);
      inputEl.disabled = true;
      timerEl.textContent = 'Finished!';
    }
  });

  document.getElementById('tt-30').addEventListener('click', function(){
    this.className = 'btn'; document.getElementById('tt-60').className = 'btn btn-secondary';
    reset(30); inputEl.focus();
  });
  document.getElementById('tt-60').addEventListener('click', function(){
    this.className = 'btn'; document.getElementById('tt-30').className = 'btn btn-secondary';
    reset(60); inputEl.focus();
  });
  document.getElementById('tt-restart').addEventListener('click', () => { reset(); inputEl.focus(); });
  reset(60);
})();
</script>

## What Is a Good Typing Speed (WPM)?

Standard typing speed measures **5 correct characters as 1 word (Net WPM)**:
- **35–45 WPM:** Average casual computer user.
- **55–70 WPM:** Productive office worker or software developer.
- **80–100+ WPM:** Top 10% touch typist.

**Quick Tip:** Focusing on **97%+ accuracy** always raises your speed faster than mashing keys and hitting Backspace repeatedly.

## Typing Speed Benchmarks & Accuracy Math

Because English words vary wildly in length ("go" vs. "synchronization"), standardized typing tests normalize every **5 typed characters** as one word:

- **Gross WPM** measures raw keystrokes per minute regardless of errors.
- **Net WPM** deducts uncorrected errors so speed-mashing with typos cannot game the score.

| Tier | Net WPM | Typical Profile |
| :--- | :--- | :--- |
| **Developing** | 25 – 40 WPM | Hunt-and-peck or partial touch typing |
| **Average Professional** | 45 – 65 WPM | Comfortable daily email & document work |
| **Fast Touch Typist** | 70 – 95 WPM | Full 10-finger home-row placement, high accuracy |
| **Pro / Competitive** | 100+ WPM | Low finger travel, strong burst & look-ahead reading |

## Three Habits That Raise Your WPM Fast

1. **Stop looking down at the keyboard:** Anchor your index fingers on the tactile bumps on `F` and `J` so muscle memory builds cleanly.
2. **Read 1–2 words ahead:** Let your eyes scan the next word while your fingers finish the current one — this eliminates pauses between words.
3. **Test your keyboard hardware first:** If keys double-register (chatter) or drop during fast chords, diagnose rollover and switch chatter in our [Online Mic, Webcam, Screen & Keyboard Tester](/tools/hardware-mic-camera-screen-test/).
