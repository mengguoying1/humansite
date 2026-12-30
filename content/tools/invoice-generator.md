---
title: "Free Invoice Generator (Print-Ready PDF)"
description: "Create clean, professional freelancer and small business invoices with automatic tax, discounts, and 1-click PDF export — 100% locally in your browser."
date: 2026-12-09T00:00:00Z
lastmod: 2026-12-30T00:00:00Z
category: "finance"
weight: 5
faqs:
  - q: "Does this invoice generator add a watermark or logo to my PDF?"
    a: "Never. Your exported PDF is completely clean, print-ready (`@media print` optimized), and free for unlimited commercial client billing."
  - q: "Are my client names, tax IDs, and line items stored on a server?"
    a: "No. Everything stays strictly inside your local browser tab — once you close or refresh the page, nothing is sent to any cloud database."
  - q: "How do I save the invoice as a crisp PDF file?"
    a: "Click **Print / Save as PDF**, set Destination to **Save as PDF**, enable **Background graphics** if you want subtle header shading, and turn off browser Headers/Footers in the print dialog."
---

{{< tool-ui >}}
<div class="tool-box">
  <div class="no-print">
    <div class="tool-grid">
      <div class="field"><label for="inv-from">From (Your Name / Business)</label><input type="text" id="inv-from" value="Acme Design Studio"></div>
      <div class="field"><label for="inv-to">Bill To (Client Name)</label><input type="text" id="inv-to" value="Northstar Media LLC"></div>
      <div class="field"><label for="inv-num">Invoice #</label><input type="text" id="inv-num" value="INV-2026-001"></div>
      <div class="field"><label for="inv-curr">Currency</label>
        <select id="inv-curr">
          <option value="$" selected>USD ($)</option>
          <option value="€">EUR (€)</option>
          <option value="£">GBP (£)</option>
          <option value="¥">CNY / JPY (¥)</option>
        </select>
      </div>
      <div class="field"><label for="inv-date">Invoice Date</label><input type="date" id="inv-date" value="2026-12-09"></div>
      <div class="field"><label for="inv-due">Due Date</label><input type="date" id="inv-due" value="2026-12-23"></div>
      <div class="field"><label for="inv-tax">Tax Rate (%)</label><input type="number" id="inv-tax" value="0" min="0" max="50" step="0.5"></div>
      <div class="field"><label for="inv-disc">Discount ($)</label><input type="number" id="inv-disc" value="0" min="0" step="5"></div>
    </div>

    <div style="margin:1rem 0;">
      <label style="display:block; font-size:0.84rem; font-weight:700; margin-bottom:0.45rem;">Line Items</label>
      <div id="inv-items" style="display:flex; flex-direction:column; gap:0.5rem;"></div>
      <div class="btn-row">
        <button type="button" class="btn btn-secondary" id="inv-add">+ Add Line Item</button>
        <button type="button" class="btn" id="inv-print">Print / Save as PDF</button>
      </div>
    </div>
  </div>

  <!-- Live Printable Invoice Sheet -->
  <div id="inv-sheet" style="background:#ffffff; color:#0f172a; border:1px solid #cbd5e1; border-radius:12px; padding:2rem; margin-top:1.25rem;">
    <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:1rem; border-bottom:2px solid #0f172a; padding-bottom:1rem; margin-bottom:1.25rem;">
      <div>
        <div style="font-size:1.55rem; font-weight:800; letter-spacing:-0.02em;">INVOICE</div>
        <div id="p-from" style="font-weight:600; margin-top:0.25rem;">Acme Design Studio</div>
      </div>
      <div style="text-align:right; font-size:0.9rem;">
        <div><strong>Invoice #:</strong> <span id="p-num">INV-2026-001</span></div>
        <div><strong>Date:</strong> <span id="p-date">2026-12-09</span></div>
        <div><strong>Due:</strong> <span id="p-due">2026-12-23</span></div>
      </div>
    </div>
    <div style="margin-bottom:1.25rem; font-size:0.94rem;">
      <div style="font-size:0.75rem; text-transform:uppercase; color:#64748b; font-weight:700;">Bill To</div>
      <div id="p-to" style="font-weight:700; font-size:1.05rem;">Northstar Media LLC</div>
    </div>
    <table style="width:100%; border-collapse:collapse; margin-bottom:1.25rem; font-size:0.9rem; background:#fff; color:#0f172a;">
      <thead>
        <tr style="background:#f1f5f9;">
          <th style="padding:0.6rem; text-align:left; border-bottom:1px solid #cbd5e1;">Description</th>
          <th style="padding:0.6rem; text-align:right; border-bottom:1px solid #cbd5e1;">Qty</th>
          <th style="padding:0.6rem; text-align:right; border-bottom:1px solid #cbd5e1;">Rate</th>
          <th style="padding:0.6rem; text-align:right; border-bottom:1px solid #cbd5e1;">Amount</th>
        </tr>
      </thead>
      <tbody id="p-rows"></tbody>
    </table>
    <div style="max-width:280px; margin-left:auto; font-size:0.92rem;">
      <div style="display:flex; justify-content:space-between; padding:0.3rem 0;"><span>Subtotal</span><strong id="p-sub">$0.00</strong></div>
      <div style="display:flex; justify-content:space-between; padding:0.3rem 0;"><span>Tax</span><span id="p-tax">$0.00</span></div>
      <div style="display:flex; justify-content:space-between; padding:0.3rem 0;"><span>Discount</span><span id="p-disc">-$0.00</span></div>
      <div style="display:flex; justify-content:space-between; padding:0.55rem 0; border-top:2px solid #0f172a; margin-top:0.35rem; font-size:1.15rem;"><strong>Total Due</strong><strong id="p-total">$0.00</strong></div>
    </div>
  </div>
</div>
{{< /tool-ui >}}

<script>
(function(){
  let items = [
    { desc: 'Website UI Redesign & Responsive Layout', qty: 1, rate: 1200 },
    { desc: 'Technical SEO Audit & Speed Optimization', qty: 4, rate: 95 }
  ];
  const wrap = document.getElementById('inv-items');

  function renderInputs() {
    wrap.innerHTML = '';
    items.forEach((it, idx) => {
      const row = document.createElement('div');
      row.style.cssText = 'display:grid; grid-template-columns:2fr 80px 110px 42px; gap:0.5rem; align-items:center;';
      row.innerHTML =
        '<input type="text" value="' + it.desc.replace(/"/g,'&quot;') + '" aria-label="Item description" data-k="desc" data-i="' + idx + '" placeholder="Item description">' +
        '<input type="number" value="' + it.qty + '" min="0" step="0.5" aria-label="Quantity" data-k="qty" data-i="' + idx + '">' +
        '<input type="number" value="' + it.rate + '" min="0" step="1" aria-label="Unit price" data-k="rate" data-i="' + idx + '">' +
        '<button type="button" class="btn btn-secondary" style="padding:0.55rem;" data-del="' + idx + '" aria-label="Remove">×</button>';
      wrap.appendChild(row);
    });
    wrap.querySelectorAll('input').forEach(el => {
      el.addEventListener('input', () => {
        const i = parseInt(el.dataset.i), k = el.dataset.k;
        items[i][k] = k === 'desc' ? el.value : (parseFloat(el.value) || 0);
        updateSheet();
      });
    });
    wrap.querySelectorAll('[data-del]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (items.length > 1) { items.splice(parseInt(btn.dataset.del), 1); renderInputs(); updateSheet(); }
      });
    });
  }

  function updateSheet() {
    const c = document.getElementById('inv-curr').value;
    const fmt = n => c + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    document.getElementById('p-from').textContent = document.getElementById('inv-from').value || 'Your Business';
    document.getElementById('p-to').textContent = document.getElementById('inv-to').value || 'Client Name';
    document.getElementById('p-num').textContent = document.getElementById('inv-num').value;
    document.getElementById('p-date').textContent = document.getElementById('inv-date').value;
    document.getElementById('p-due').textContent = document.getElementById('inv-due').value;

    let sub = 0, html = '';
    items.forEach(it => {
      const amt = it.qty * it.rate;
      sub += amt;
      html += '<tr><td style="padding:0.55rem; border-bottom:1px solid #e2e8f0;">' + it.desc.replace(/</g,'&lt;') + '</td>' +
        '<td style="padding:0.55rem; text-align:right; border-bottom:1px solid #e2e8f0;">' + it.qty + '</td>' +
        '<td style="padding:0.55rem; text-align:right; border-bottom:1px solid #e2e8f0;">' + fmt(it.rate) + '</td>' +
        '<td style="padding:0.55rem; text-align:right; border-bottom:1px solid #e2e8f0;">' + fmt(amt) + '</td></tr>';
    });
    const taxRate = Math.max(0, parseFloat(document.getElementById('inv-tax').value) || 0) / 100;
    const disc = Math.max(0, parseFloat(document.getElementById('inv-disc').value) || 0);
    const taxAmt = sub * taxRate;
    const total = Math.max(0, sub + taxAmt - disc);

    document.getElementById('p-rows').innerHTML = html;
    document.getElementById('p-sub').textContent = fmt(sub);
    document.getElementById('p-tax').textContent = fmt(taxAmt);
    document.getElementById('p-disc').textContent = '-' + fmt(disc);
    document.getElementById('p-total').textContent = fmt(total);
  }

  ['inv-from','inv-to','inv-num','inv-curr','inv-date','inv-due','inv-tax','inv-disc'].forEach(id => {
    document.getElementById(id).addEventListener('input', updateSheet);
  });
  document.getElementById('inv-add').addEventListener('click', () => {
    items.push({ desc: 'Consulting Service', qty: 1, rate: 100 });
    renderInputs(); updateSheet();
  });
  document.getElementById('inv-print').addEventListener('click', () => window.print());
  renderInputs(); updateSheet();
})();
</script>

## How to Save a Clean PDF Invoice

Click **Print / Save as PDF**, choose **Save as PDF** as your destination printer, and turn off "Headers and Footers" in your browser's print dialog. Our print stylesheet automatically hides the website header, navigation, and form inputs so only the crisp white invoice sheet appears on your PDF.

## Essential Elements of a Legal Business Invoice

To get paid on time and keep clean bookkeeping records, every invoice should include:
- A **unique sequential invoice number** (e.g., `INV-2026-001`) so neither you nor your client loses track of payments.
- Clear **issue date and payment due date** (Net 14 or Net 30 are standard for B2B clients).
- Itemized **descriptions, quantities, and unit rates** rather than a single vague lump sum.

Read our full [Freelancer Invoicing & Payment Terms Guide](/guides/how-to-create-professional-invoice/) to avoid late payments.

## Clean PDF Export Checklist

1. **Verify the exact Due Date:** Spell out the calendar due date right next to your payment terms (e.g., `Net 15 — Due Jan 10, 2027`) so accounts payable puts you in the right check run.
2. **Disable browser print headers/footers:** In Chrome or Edge's Print dialog, uncheck **Headers and footers** so the page URL and timestamp don't appear in the margins.
3. **Name the file clearly:** Save as `INV-2027-001-YourName-Client.pdf` so finance teams can archive it without renaming.

Read our full checklist on getting freelance and agency bills paid faster in [How to Create a Professional Invoice](/guides/how-to-create-professional-invoice/).
