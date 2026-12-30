---
title: "Image Compressor (JPG, PNG, WebP + Compress to 50KB / 100KB / 200KB)"
description: "Compress JPG, PNG, and WebP images right inside your browser or auto-compress under 50KB, 100KB, 200KB, or 500KB — 100% private with zero file uploads."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "image"
weight: 5
faqs:
  - q: "How does the 'Under 100 KB / 200 KB' auto-fit work without ruining the image?"
    a: "Our local engine runs a fast binary search over encoder quality (`12%`–`94%`) and only scales down oversized dimensions if quality alone cannot meet your byte cap. Check the size and dimensions before submission."
  - q: "Why did PNG compression not shrink my photograph?"
    a: "PNG is strictly lossless and cannot drop photographic noise. Switch the Output Format dropdown to **JPEG** (for visa/exam portals) or **WebP** (for websites) before hitting an auto-fit KB button."
  - q: "Are my passport photos or documents uploaded anywhere?"
    a: "No. Decoding, canvas scaling, and binary-search encoding run 100% locally in your browser's RAM."
---

<div class="tool-box">
  <div class="dropzone" id="ic-drop">
    <strong>Choose up to 10 images</strong> or drag and drop JPG, PNG, or WebP here<br>
    <span style="font-size:0.84rem; color:var(--text-muted);">Processed 100% locally in your browser — never uploaded to any server.</span>
    <input type="file" multiple id="ic-file" accept="image/jpeg,image/png,image/webp" style="display:none;">
  </div>

  <div class="tool-grid" style="margin-top:1.1rem;">
    <div class="field">
      <label for="ic-format">Output Format</label>
      <select id="ic-format">
        <option value="image/webp" selected>WebP</option>
        <option value="image/jpeg">JPEG (Best for Forms / Visas)</option>
        <option value="image/png">PNG (Lossless)</option>
      </select>
    </div>
    <div class="field">
      <label for="ic-quality">Manual Quality: <span id="ic-qval">80</span>%</label>
      <input type="range" id="ic-quality" min="10" max="100" value="80" style="width:100%; margin-top:0.5rem;">
    </div>
    <div class="field">
      <label for="ic-maxw">Max Width (px, optional)</label>
      <input type="number" id="ic-maxw" placeholder="Keep original" min="100" max="8000">
    </div>
  </div>

  <div style="margin-top:0.85rem; padding-top:0.85rem; border-top:1px solid var(--border);">
    <div style="font-size:0.83rem; font-weight:700; margin-bottom:0.45rem;">One-Click Target File Size (Auto-Fit for Visas, Resumes &amp; Forms):</div>
    <div class="btn-row" style="margin:0;">
      <button type="button" class="btn btn-secondary" data-target-kb="50">Under 50 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="100">Under 100 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="200">Under 200 KB</button>
      <button type="button" class="btn btn-secondary" data-target-kb="500">Under 500 KB</button>
      <input type="number" id="ic-custom-kb" placeholder="Custom KB" min="10" max="5000" style="width:115px; padding:0.5rem 0.65rem; border:1.5px solid var(--border-strong); border-radius:8px; background:var(--bg); color:var(--text);">
      <button type="button" class="btn" id="ic-custom-go">Fit KB</button>
    </div>
    <div role="status" id="ic-target-msg" style="margin-top:0.5rem; font-size:0.84rem; color:var(--success); font-weight:600;"></div>
  </div>

  <div id="batch-links" style="display:grid;gap:8px;overflow-wrap:anywhere"></div>
  <div id="ic-results" style="display:none; margin-top:1rem;">
    <div class="result-grid">
      <div class="result-card">
        <div class="result-label">Original Size</div>
        <div class="result-value" id="ic-orig">-</div>
      </div>
      <div class="result-card highlight">
        <div class="result-label">Compressed Size</div>
        <div class="result-value" id="ic-new">-</div>
      </div>
      <div class="result-card">
        <div class="result-label">Space Saved</div>
        <div class="result-value" id="ic-saved">-</div>
      </div>
      <div class="result-card">
        <div class="result-label">Dimensions</div>
        <div class="result-value" id="ic-dims">-</div>
      </div>
    </div>
    <div class="btn-row" style="margin-top:1rem;">
      <a class="btn" id="ic-download" download="compressed.webp">Download Compressed Image</a>
    </div>
    <div style="margin-top:1rem; text-align:center;">
      <img id="ic-preview" alt="Compressed preview" style="max-height:320px; border-radius:8px; border:1px solid var(--border);">
    </div>
  </div>
</div>

<script>
(function(){
  const drop = document.getElementById('ic-drop');
  const fileInput = document.getElementById('ic-file');
  const formatEl = document.getElementById('ic-format');
  const qualityEl = document.getElementById('ic-quality');
  const qvalEl = document.getElementById('ic-qval');
  const maxwEl = document.getElementById('ic-maxw');
  const msgEl = document.getElementById('ic-target-msg');
  let files=[], revision=0, urls=[];
  const links=document.getElementById('batch-links');
  const results=document.getElementById('ic-results');
  const fmtKB=b=>b.toLocaleString()+' bytes';
  drop.onclick=()=>fileInput.click();
  drop.ondragover=e=>e.preventDefault();
  drop.ondrop=e=>{e.preventDefault();select(e.dataTransfer.files)};
  fileInput.onchange=()=>{select(fileInput.files);fileInput.value=''};
  function select(list){
    files=Array.from(list);
    if(files.length>10){files=[];run();msgEl.textContent='Choose up to 10 files per batch.';return}
    run();
  }
  function encodeBlob(img, fmt, q, w, h) {
    return new Promise(resolve => {
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (fmt === 'image/jpeg') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(img, 0, 0, w, h);
      canvas.toBlob(blob => resolve(blob), fmt, q);
    });
  }

  async function run(kb=0){
    const token=++revision;
    urls.forEach(u=>URL.revokeObjectURL(u));urls=[];
    links.replaceChildren();results.style.display='none';
    qvalEl.textContent=qualityEl.value;
    msgEl.textContent='';
    if(!files.length){if(kb)msgEl.textContent='Select images first.';return}
    if(!maxwEl.checkValidity()){msgEl.textContent='Use a width from 100 to 8000 px or leave it blank.';return}
    const fmt=formatEl.value;
    if(kb && fmt==='image/png'){msgEl.textContent='Choose JPEG or WebP for a byte limit.';return}
    let count=0;
    for(const file of files){
      if(token!==revision)return;
      msgEl.textContent='Processing '+file.name;
      let img;
      try{
        if(!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size>25000000)throw Error('Choose a JPG, PNG or WebP under 25 MB.');
        img=await createImageBitmap(file);
        if(img.width*img.height>32000000)throw Error('Use an image up to 32 MP.');
        let scale=Math.min(1,(+maxwEl.value||img.width)/img.width);
        let blob,w,h;
        for(let pass=0;pass<(kb?9:1) && !blob;pass++){
          w=Math.max(1,Math.round(img.width*scale));h=Math.max(1,Math.round(img.height*scale));
          let lo=.12,hi=.94;
          for(let n=0;n<(kb?7:1);n++){
            if(token!==revision)return;
            const q=kb?(lo+hi)/2:+qualityEl.value/100;
            const attempt=await encodeBlob(img,fmt,q,w,h);
            if(token!==revision)return;
            if(!attempt || attempt.type!==fmt)throw Error('Format unavailable. Try JPEG.');
            if(!kb || attempt.size<kb*1000){blob=attempt;lo=q}else hi=q;
          }
          scale*=.72;
        }
        if(!blob)throw Error('Could not meet the limit. Try a smaller width.');
        const url=URL.createObjectURL(blob);urls.push(url);
        const name=file.name.replace(/\.[^.]+$/,'')+'-compressed.'+(fmt==='image/jpeg'?'jpg':fmt.slice(6));
        const a=document.createElement('a');
        a.href=url;a.download=name;a.textContent='↓ '+name+' · '+w+' × '+h+' · '+fmtKB(blob.size);
        if(files.length>1)links.append(a);
        if(!count++){
          const el=id=>document.getElementById('ic-'+id);
          el('orig').textContent=fmtKB(file.size);el('new').textContent=fmtKB(blob.size);
          el('saved').textContent=((1-blob.size/file.size)*100).toFixed(1)+'%';
          el('dims').textContent=w+' × '+h;
          el('download').href=url;el('download').download=name;
          el('preview').src=url;results.style.display='block';
        }
      }catch(e){
        if(token!==revision)return;
        const warning=document.createElement('span');warning.textContent=file.name+' — '+e.message;links.append(warning);
      }finally{if(img)img.close()}
    }
    if(token===revision)msgEl.textContent=count+' of '+files.length+' ready'+(kb?' under '+kb+' KB each':'')+(files.length>1 && count?'. Preview shows the first successful file.':'');
  }
  document.querySelectorAll('[data-target-kb]').forEach(btn=>btn.onclick=()=>run(+btn.dataset.targetKb));
  document.getElementById('ic-custom-go').onclick=()=>{
    const input=document.getElementById('ic-custom-kb');
    if(input.value && input.reportValidity())run(+input.value);
    else msgEl.textContent='Enter a whole number from 10 to 5000 KB.';
  };
  [formatEl,qualityEl,maxwEl].forEach(el=>el.oninput=()=>run());
})();
</script>

## Fit a batch under a strict upload limit

Select up to ten still images. For a form that accepts JPEG under 100 KB, select JPEG and click **Under 100 KB**. Each successful download is smaller than 100,000 bytes. A file of 101,000 bytes can appear smaller than 100 KiB in a file manager and still fail this check.

The tool tries several quality settings before reducing dimensions. Check each output against the minimum width and height on the form. If your image must remain exactly 600 × 600, check the dimensions after compression. Manual quality or width changes reset the target. Click the size button again to reapply it.

[Troubleshoot a rejected 100 KB photo with a worked example](/guides/fit-a-photo-to-an-upload-form/).

## Recommended Settings for Websites & Forms

- **Visa / Passport / Exam portals:** Select **JPEG** and click **Under 100 KB** or **Under 200 KB**.
- **Websites & blogs:** Select **WebP** at **78%–82%** quality and set Max Width to `1200`–`1600` px.

Read our full [WebP vs. PNG vs. JPG Guide](/guides/webp-vs-png-vs-jpg/) for detailed format benchmarks.
