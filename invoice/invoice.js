/**
 * CodeCraft Solutions — Invoice Generator & Billing Studio
 * Interactive live calculation, GST/Export modes, Indian/International amount-in-words, & clean PDF printing.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'codecraft-invoice-draft-v9';

  function getTodayIso() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  const todayIso = getTodayIso();

  const CURRENCIES = {
    INR: { symbol: '₹', locale: 'en-IN', major: 'Rupees', minor: 'Paise' },
    USD: { symbol: '$', locale: 'en-US', major: 'Dollars', minor: 'Cents' },
    GBP: { symbol: '£', locale: 'en-GB', major: 'Pounds', minor: 'Pence' },
    EUR: { symbol: '€', locale: 'en-IE', major: 'Euros', minor: 'Cents' },
  };

  const TERMS_TEMPLATES = {
    project: [
      '50% Advance payment before project initiation.',
      'Balance payment on project completion.',
      'Invoice is valid for 15 days from the date of issue.',
      'Late payments may incur additional charges.',
    ].join('\n'),
    subscription: [
      'Monthly subscription fee payable between 1st–5th of every month.',
      'Minimum subscription period is 6 months.',
      'Errors/technical issues and Updates/changes will be resolved within 24–48 hours.',
      'Software access depends on timely payment.',
    ].join('\n'),
  };

  const PRESETS = {
    krishnaniti: {
      docType: 'INVOICE',
      status: 'DUE',
      number: 'CCS/INV/2026/001',
      currency: 'INR',
      po: 'PO-2026-412',
      clientName: 'Rahul Kulkarni',
      clientCompany: 'Apex Industrial Systems Pvt. Ltd.',
      clientEmail: 'accounts@apexsystems.in',
      clientPhone: '+91 98220 11402',
      clientAddress: 'Level 6, Baner Business Park, Baner Road,\nPune, Maharashtra - 411045',
      clientTax: '',
      includeTax: false,
      taxMode: 'gst_intra',
      discount: 0,
      terms: TERMS_TEMPLATES.project,
      items: [
        {
          title: 'Krishnaniti — Political Management System',
          sub: 'All-in-One Political Management & Analytics Platform',
          qty: 1,
          rate: 15000,
        },
      ],
    },
    software: {
      docType: 'INVOICE',
      status: 'DUE',
      number: 'CCS/INV/2026/001',
      currency: 'INR',
      po: 'PO-2026-412',
      clientName: 'Rahul Kulkarni',
      clientCompany: 'Apex Industrial Systems Pvt. Ltd.',
      clientEmail: 'accounts@apexsystems.in',
      clientPhone: '+91 98220 11402',
      clientAddress: 'Level 6, Baner Business Park, Baner Road,\nPune, Maharashtra - 411045',
      clientTax: '',
      includeTax: false,
      taxMode: 'gst_intra',
      discount: 0,
      terms: TERMS_TEMPLATES.project,
      items: [
        {
          title: 'Custom Web Platform — Architecture & Full-Stack Build',
          sub: 'Milestone 1: Core API services, RBAC auth, and React web portal',
          sac: '998314',
          qty: 1,
          rate: 120000,
        },
        {
          title: 'UI/UX Design System & Cloud Staging Setup',
          sub: 'Interactive component kit, automated CI/CD pipeline & QA testing',
          sac: '998314',
          qty: 1,
          rate: 30000,
        },
      ],
    },
    ai: {
      docType: 'INVOICE',
      status: 'DUE',
      number: 'CCS/INV/2026/002',
      currency: 'INR',
      po: 'AI-AUT-09',
      clientName: 'Siddharth Deshmukh',
      clientCompany: 'Meridian Logistics Operations',
      clientEmail: 'finance@meridianops.in',
      clientPhone: '+91 98231 55410',
      clientAddress: 'Plot 42, Hinjewadi Phase II,\nPune, Maharashtra - 411057',
      clientTax: '',
      includeTax: false,
      taxMode: 'gst_intra',
      discount: 0,
      terms: TERMS_TEMPLATES.project,
      items: [
        {
          title: 'AI Workflow Automation & Document Pipeline',
          sub: 'Automated invoice extraction, classification & ERP webhook sync',
          sac: '998314',
          qty: 1,
          rate: 95000,
        },
        {
          title: 'Evaluation Harness & Cloud Monitoring Setup',
          sub: 'Accuracy benchmarks, logging dashboards & 30-day hypercare',
          sac: '998314',
          qty: 1,
          rate: 45000,
        },
      ],
    },
    ledgeros: {
      docType: 'TAX INVOICE',
      status: 'DUE',
      number: 'CCS/INV/2026/003',
      currency: 'INR',
      po: 'LOS-SUB-22',
      clientName: 'Prashant Joshi',
      clientCompany: 'Sahyadri Trading Co.',
      clientEmail: 'billing@sahyadritrading.com',
      clientPhone: '+91 97654 22819',
      clientAddress: '118 MG Road, Camp,\nPune, Maharashtra - 411001',
      clientTax: '',
      includeTax: false,
      taxMode: 'gst_intra',
      discount: 5,
      terms: TERMS_TEMPLATES.subscription,
      items: [
        {
          title: 'LedgerOS Business Management System — Monthly Subscription',
          sub: 'Sales, Purchases, Inventory, Accounting, GST Reports & Payroll modules',
          sac: '998314',
          qty: 1,
          rate: 12000,
        },
        {
          title: 'Data Migration & Team Onboarding Support',
          sub: 'Historical ledger import and multi-user role training',
          sac: '998314',
          qty: 1,
          rate: 8000,
        },
      ],
    },
    buildvision: {
      docType: 'INVOICE',
      status: 'PARTIAL',
      number: 'CCS/INV/2026/004',
      currency: 'USD',
      po: 'BV-ARCH-17',
      clientName: 'Marcus Vance',
      clientCompany: 'Vanguard Urban Developers LLC',
      clientEmail: 'ap@vanguardurban.com',
      clientPhone: '+1 (212) 555-0194',
      clientAddress: '450 Lexington Ave, Suite 1400,\nNew York, NY 10017, USA',
      clientTax: '',
      taxMode: 'zero',
      discount: 0,
      paid: 2200,
      terms: TERMS_TEMPLATES.project,
      items: [
        {
          title: 'BuildVision AI — 2D CAD to 3D / AR / VR Conversion Suite',
          sub: 'Interactive 3D architectural models for 4 residential tower floorplans',
          sac: '998314',
          qty: 2,
          rate: 1750,
        },
        {
          title: 'Cloud Walkthrough Hosting & Mobile AR Deployment',
          sub: 'WebGL streaming optimization and custom branded tablet viewer',
          sac: '998314',
          qty: 1,
          rate: 900,
        },
      ],
    },
  };

  let state = {
    docType: 'INVOICE',
    status: 'DUE',
    number: 'CCS/INV/2026/001',
    currency: 'INR',
    issueDate: todayIso,
    dueDate: todayIso,
    po: 'PO-2026-412',
    clientName: 'Rahul Kulkarni',
    clientCompany: 'Apex Industrial Systems Pvt. Ltd.',
    clientEmail: 'accounts@apexsystems.in',
    clientPhone: '+91 98220 11402',
    clientAddress: 'Level 6, Baner Business Park, Baner Road,\nPune, Maharashtra - 411045',
    clientTax: '',
    companyTax: '',
    includeTax: false,
    taxMode: 'gst_intra',
    customTax: 18,
    discount: 0,
    paid: '',
    paymentMethods: 'UPI / NEFT / RTGS / Cheque',
    bankName: 'SBI',
    bankAccName: 'Hemant Patil',
    bankAccNo: '62435811378',
    bankIfsc: 'SBIN0000455',
    bankBranch: 'Pune City',
    terms: TERMS_TEMPLATES.project,
    thankYou: 'Thank you for your business. Please remit payment on or before the due date.',
    showSignature: true,
    items: structuredClone(PRESETS.krishnaniti.items),
  };

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatMoney(amount, currencyCode) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
    const formatted = new Intl.NumberFormat(cfg.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
    return `${cfg.symbol}${formatted}`;
  }

  function formatDateDisplay(isoDate) {
    if (!isoDate) return '—';
    const [y, m, d] = isoDate.split('-').map(Number);
    if (!y || !m || !d) return isoDate;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(y, m - 1, d));
  }

  function integerToWordsIndian(num) {
    if (num === 0) return 'Zero';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function twoDigits(n) {
      if (n < 20) return ones[n];
      return tens[Math.floor(n / 10)] + (n % 10 ? `-${ones[n % 10]}` : '');
    }

    function threeDigits(n) {
      const h = Math.floor(n / 100);
      const rest = n % 100;
      return (h ? `${ones[h]} Hundred${rest ? ' ' : ''}` : '') + (rest ? twoDigits(rest) : '');
    }

    let res = '';
    const crore = Math.floor(num / 10000000);
    num %= 10000000;
    const lakh = Math.floor(num / 100000);
    num %= 100000;
    const thousand = Math.floor(num / 1000);
    num %= 1000;

    if (crore) res += `${integerToWordsIndian(crore)} Crore `;
    if (lakh) res += `${twoDigits(lakh)} Lakh `;
    if (thousand) res += `${twoDigits(thousand)} Thousand `;
    if (num) res += threeDigits(num);
    return res.trim();
  }

  function integerToWordsWestern(num) {
    if (num === 0) return 'Zero';
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
      'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function chunk(n) {
      if (n === 0) return '';
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${ones[n % 10]}` : '');
      return `${ones[Math.floor(n / 100)]} Hundred${n % 100 ? ` ${chunk(n % 100)}` : ''}`;
    }

    const scales = ['', 'Thousand', 'Million', 'Billion'];
    let words = [];
    let i = 0;
    while (num > 0 && i < scales.length) {
      const part = num % 1000;
      if (part) {
        words.unshift(`${chunk(part)}${scales[i] ? ` ${scales[i]}` : ''}`);
      }
      num = Math.floor(num / 1000);
      i += 1;
    }
    return words.join(' ').trim();
  }

  function amountInWords(amount, currencyCode) {
    const cfg = CURRENCIES[currencyCode] || CURRENCIES.INR;
    const rounded = Math.round((Number(amount) || 0) * 100);
    const whole = Math.floor(rounded / 100);
    const frac = rounded % 100;
    if (whole > 999999999) return '';
    if (currencyCode === 'INR') {
      let text = `Rupees ${integerToWordsIndian(whole)}`;
      if (frac > 0) {
        text += ` and ${integerToWordsIndian(frac)} Paise`;
      }
      return `${text} Only`;
    }
    let text = `${integerToWordsWestern(whole)} ${cfg.major}`;
    if (frac > 0) {
      text += ` and ${integerToWordsWestern(frac)} ${cfg.minor}`;
    }
    return `${text} Only`;
  }

  /* ------------------------------------------------------------------------
     DOM Elements & Rendering
     ------------------------------------------------------------------------ */
  const els = {
    docType: document.getElementById('in-doc-type'),
    status: document.getElementById('in-status'),
    number: document.getElementById('in-number'),
    currency: document.getElementById('in-currency'),
    issueDate: document.getElementById('in-issue-date'),
    dueDate: document.getElementById('in-due-date'),
    po: document.getElementById('in-po'),
    clientName: document.getElementById('in-client-name'),
    clientCompany: document.getElementById('in-client-company'),
    clientEmail: document.getElementById('in-client-email'),
    clientPhone: document.getElementById('in-client-phone'),
    clientAddress: document.getElementById('in-client-address'),
    clientTax: document.getElementById('in-client-tax'),
    companyTax: document.getElementById('in-company-tax'),
    includeTax: document.getElementById('in-include-tax'),
    taxControlsWrap: document.getElementById('tax-controls-wrap'),
    taxMode: document.getElementById('in-tax-mode'),
    customTax: document.getElementById('in-custom-tax'),
    customTaxWrap: document.getElementById('custom-tax-wrap'),
    discount: document.getElementById('in-discount'),
    paid: document.getElementById('in-paid'),
    paymentMethods: document.getElementById('in-payment-methods'),
    bankName: document.getElementById('in-bank-name'),
    bankAccName: document.getElementById('in-bank-acc-name'),
    bankAccNo: document.getElementById('in-bank-acc-no'),
    bankIfsc: document.getElementById('in-bank-ifsc'),
    bankBranch: document.getElementById('in-bank-branch'),
    terms: document.getElementById('in-terms'),
    thankYou: document.getElementById('in-thankyou'),
    showSignature: document.getElementById('in-show-signature'),
    itemsEditorList: document.getElementById('items-editor-list'),
  };

  function syncInputsFromState() {
    els.docType.value = state.docType;
    els.status.value = state.status;
    els.number.value = state.number;
    els.currency.value = state.currency;
    els.issueDate.value = state.issueDate;
    els.dueDate.value = state.dueDate;
    els.po.value = state.po;
    els.clientName.value = state.clientName;
    els.clientCompany.value = state.clientCompany;
    els.clientEmail.value = state.clientEmail;
    els.clientPhone.value = state.clientPhone;
    els.clientAddress.value = state.clientAddress;
    els.clientTax.value = state.clientTax;
    els.companyTax.value = state.companyTax;
    if (els.includeTax) els.includeTax.checked = Boolean(state.includeTax);
    if (els.taxControlsWrap) els.taxControlsWrap.hidden = !state.includeTax;
    els.taxMode.value = state.taxMode;
    els.customTax.value = state.customTax;
    els.customTaxWrap.hidden = !state.includeTax || state.taxMode !== 'custom';
    els.discount.value = state.discount;
    els.paid.value = state.paid === '' ? '' : state.paid;
    els.paymentMethods.value = state.paymentMethods;
    els.bankName.value = state.bankName;
    els.bankAccName.value = state.bankAccName;
    els.bankAccNo.value = state.bankAccNo;
    els.bankIfsc.value = state.bankIfsc;
    els.bankBranch.value = state.bankBranch;
    els.terms.value = state.terms;
    els.thankYou.value = state.thankYou;
    els.showSignature.checked = Boolean(state.showSignature);
  }

  function renderItemsEditor() {
    els.itemsEditorList.innerHTML = state.items
      .map(
        (item, idx) => `
      <div class="item-ed-card" data-idx="${idx}">
        <div class="item-ed-top">
          <span class="item-ed-idx mono">ITEM 0${idx + 1}</span>
          ${state.items.length > 1 ? `<button type="button" class="btn-del-item" data-del-idx="${idx}">Remove</button>` : ''}
        </div>
        <input type="text" data-field="title" data-idx="${idx}" value="${escapeHtml(item.title)}" placeholder="Item / Deliverable title" />
        <input type="text" data-field="sub" data-idx="${idx}" value="${escapeHtml(item.sub)}" placeholder="Description note (optional)" />
        <div class="item-ed-nums">
          <input type="number" data-field="qty" data-idx="${idx}" min="0" step="0.5" value="${item.qty}" placeholder="Qty" />
          <input type="number" data-field="rate" data-idx="${idx}" min="0" step="100" value="${item.rate}" placeholder="Unit price" />
        </div>
      </div>`
      )
      .join('');

    els.itemsEditorList.querySelectorAll('input').forEach((input) => {
      input.addEventListener('input', (e) => {
        const idx = Number(e.target.getAttribute('data-idx'));
        const field = e.target.getAttribute('data-field');
        if (!state.items[idx] || !field) return;
        state.items[idx][field] =
          field === 'qty' || field === 'rate' ? Math.max(0, Number(e.target.value) || 0) : e.target.value;
        renderSheet();
        saveDraft();
      });
    });

    els.itemsEditorList.querySelectorAll('[data-del-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-del-idx'));
        if (state.items.length <= 1) return;
        state.items.splice(idx, 1);
        renderItemsEditor();
        renderSheet();
        saveDraft();
      });
    });
  }

  function renderSheet() {
    const cur = state.currency;

    // Document header & optional status pill
    document.getElementById('out-doc-type').textContent = state.docType;
    const statusPill = document.getElementById('out-status-pill');
    if (statusPill) {
      const statusMap = {
        PAID: { text: 'PAID', cls: 'status-paid' },
        DUE: { text: 'PAYMENT DUE', cls: 'status-due' },
        PARTIAL: { text: 'PARTIALLY PAID', cls: 'status-partial' },
        DRAFT: { text: 'DRAFT', cls: 'status-draft' },
      };
      const stInfo = statusMap[state.status] || statusMap.DUE;
      statusPill.textContent = stInfo.text;
      statusPill.className = `inv-status-pill mono ${stInfo.cls}`;
    }

    // Parties & Metadata
    const compTaxEl = document.getElementById('out-company-tax');
    if (state.companyTax.trim()) {
      compTaxEl.textContent = `Tax ID / GSTIN: ${state.companyTax.trim()}`;
      compTaxEl.hidden = false;
    } else {
      compTaxEl.hidden = true;
    }

    document.getElementById('out-client-name').textContent = state.clientName || 'Client Name';
    const companyEl = document.getElementById('out-client-company');
    if (state.clientCompany.trim()) {
      companyEl.textContent = state.clientCompany.trim();
      companyEl.hidden = false;
    } else {
      companyEl.hidden = true;
    }

    document.getElementById('out-client-address').textContent = state.clientAddress || '';

    const emailEl = document.getElementById('out-client-email');
    if (state.clientEmail.trim()) {
      emailEl.textContent = state.clientEmail.trim();
      emailEl.hidden = false;
    } else {
      emailEl.hidden = true;
    }

    const phoneEl = document.getElementById('out-client-phone');
    if (state.clientPhone.trim()) {
      phoneEl.textContent = `Phone: ${state.clientPhone.trim()}`;
      phoneEl.hidden = false;
    } else {
      phoneEl.hidden = true;
    }

    const clientTaxEl = document.getElementById('out-client-tax');
    if (state.clientTax.trim()) {
      clientTaxEl.textContent = `Tax ID / GSTIN: ${state.clientTax.trim()}`;
      clientTaxEl.hidden = false;
    } else {
      clientTaxEl.hidden = true;
    }

    document.getElementById('out-number').textContent = state.number || 'CCS/INV/2026/001';
    document.getElementById('out-issue-date').textContent = formatDateDisplay(state.issueDate);
    document.getElementById('out-due-date').textContent = formatDateDisplay(state.dueDate);

    const poRow = document.getElementById('out-po-row');
    if (state.po.trim()) {
      document.getElementById('out-po').textContent = state.po.trim();
      poRow.hidden = false;
    } else {
      poRow.hidden = true;
    }

    // Items table & subtotal
    let subtotal = 0;
    const rowsHtml = state.items
      .map((item) => {
        const lineAmt = (Number(item.qty) || 0) * (Number(item.rate) || 0);
        subtotal += lineAmt;
        return `
        <tr>
          <td>
            <span class="item-title">${escapeHtml(item.title || 'Service / Deliverable')}</span>
            ${item.sub ? `<span class="item-sub">${escapeHtml(item.sub)}</span>` : ''}
          </td>
          <td class="td-num">${Number(item.qty) || 0}</td>
          <td class="td-num">${formatMoney(item.rate, cur)}</td>
          <td class="td-num">${formatMoney(lineAmt, cur)}</td>
        </tr>`;
      })
      .join('');
    document.getElementById('out-items-body').innerHTML = rowsHtml;

    // Discount & Tax calculation
    const discPct = Math.min(100, Math.max(0, Number(state.discount) || 0));
    const discountAmt = subtotal * (discPct / 100);
    const taxable = Math.max(0, subtotal - discountAmt);

    const discRow = document.getElementById('out-discount-row');
    if (discountAmt > 0) {
      document.getElementById('out-discount-label').textContent = `Discount (${discPct}%)`;
      document.getElementById('out-discount').textContent = `-${formatMoney(discountAmt, cur)}`;
      discRow.hidden = false;
    } else {
      discRow.hidden = true;
    }

    const taxRow1 = document.getElementById('out-tax-row-1');
    const taxRow2 = document.getElementById('out-tax-row-2');
    let taxTotal = 0;

    if (!state.includeTax || state.taxMode === 'zero') {
      taxTotal = 0;
      taxRow1.hidden = true;
      taxRow2.hidden = true;
    } else if (state.taxMode === 'gst_intra') {
      const halfTax = taxable * 0.09;
      taxTotal = halfTax * 2;
      document.getElementById('out-tax-label-1').textContent = 'CGST (9%)';
      document.getElementById('out-tax-val-1').textContent = formatMoney(halfTax, cur);
      document.getElementById('out-tax-label-2').textContent = 'SGST (9%)';
      document.getElementById('out-tax-val-2').textContent = formatMoney(halfTax, cur);
      taxRow1.hidden = false;
      taxRow2.hidden = false;
    } else if (state.taxMode === 'gst_inter') {
      taxTotal = taxable * 0.18;
      document.getElementById('out-tax-label-1').textContent = 'IGST (18%)';
      document.getElementById('out-tax-val-1').textContent = formatMoney(taxTotal, cur);
      taxRow1.hidden = false;
      taxRow2.hidden = true;
    } else {
      const pct = Math.max(0, Number(state.customTax) || 0);
      taxTotal = taxable * (pct / 100);
      document.getElementById('out-tax-label-1').textContent = `Tax (${pct}%)`;
      document.getElementById('out-tax-val-1').textContent = formatMoney(taxTotal, cur);
      taxRow1.hidden = false;
      taxRow2.hidden = true;
    }

    const total = taxable + taxTotal;
    let paidAmt = 0;
    if (state.paid !== '' && !Number.isNaN(Number(state.paid))) {
      paidAmt = Math.max(0, Number(state.paid));
    } else if (state.status === 'PAID') {
      paidAmt = total;
    }
    const dueAmt = Math.max(0, total - paidAmt);

    document.getElementById('out-subtotal').textContent = formatMoney(subtotal, cur);
    document.getElementById('out-total').textContent = formatMoney(total, cur);
    document.getElementById('out-paid').textContent = formatMoney(paidAmt, cur);
    document.getElementById('out-due').textContent = formatMoney(dueAmt, cur);

    const paidRow = document.getElementById('out-paid-row');
    paidRow.hidden = paidAmt === 0 && state.status === 'DUE';

    // Signature OpenAI / Google Headline Summary
    const summaryEl = document.getElementById('out-summary-callout');
    if (state.status === 'PAID' || dueAmt === 0) {
      summaryEl.textContent = `${formatMoney(total, cur)} paid on ${formatDateDisplay(state.issueDate)}`;
    } else {
      summaryEl.textContent = `${formatMoney(dueAmt, cur)} due ${formatDateDisplay(state.dueDate)}`;
    }

    document.getElementById('out-words').textContent = amountInWords(total, cur);

    // Structured Bank Details + Payment Methods
    const bankFields = [
      ['Bank Name', state.bankName],
      ['Account Name', state.bankAccName],
      ['Account No.', state.bankAccNo],
      ['IFSC Code', state.bankIfsc],
      ['Branch', state.bankBranch],
    ].filter(([, val]) => String(val || '').trim().length > 0);

    const bankRowsEl = document.getElementById('out-bank-rows');
    if (bankFields.length > 0) {
      bankRowsEl.innerHTML = bankFields
        .map(
          ([label, val]) => `
        <div class="bank-row">
          <dt>${escapeHtml(label)}</dt>
          <dd class="mono">${escapeHtml(val.trim())}</dd>
        </div>`
        )
        .join('');
    } else {
      bankRowsEl.innerHTML = `<p class="bank-empty">Add bank details in the left panel or settle via accepted methods below.</p>`;
    }

    document.getElementById('out-payment-methods').textContent =
      state.paymentMethods.trim() || 'UPI / NEFT / RTGS / Cheque';

    // Bulleted Terms & Conditions + Thank You + Signature Image
    const termsLines = String(state.terms || '')
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const termsBlock = document.getElementById('out-terms-block');
    if (termsBlock) {
      termsBlock.hidden = termsLines.length === 0;
    }
    document.getElementById('out-terms').innerHTML = termsLines
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join('');

    const thankYouBlock = document.getElementById('out-thankyou-block');
    if (state.thankYou.trim()) {
      document.getElementById('out-thankyou').textContent = state.thankYou.trim();
      thankYouBlock.hidden = false;
    } else {
      thankYouBlock.hidden = true;
    }

    document.getElementById('out-signature-img').hidden = !state.showSignature;
  }

  /* ------------------------------------------------------------------------
     Persistence & Controls
     ------------------------------------------------------------------------ */
  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  function loadDraft() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.items) && parsed.items.length) {
        state = { ...state, ...parsed };
      }
    } catch {
      // Ignore corrupt draft
    }
  }

  function bindField(el, key, transform) {
    if (!el) return;
    const handler = () => {
      const prevIssue = state.issueDate;
      state[key] = transform ? transform(el.value) : el.value;
      if (key === 'issueDate' && state.dueDate === prevIssue) {
        state.dueDate = state.issueDate;
        if (els.dueDate) els.dueDate.value = state.dueDate;
      }
      if (key === 'taxMode') {
        if (state.taxMode === 'zero') {
          state.taxMode = 'gst_intra';
        }
        els.customTaxWrap.hidden = !state.includeTax || state.taxMode !== 'custom';
      }
      renderSheet();
      saveDraft();
    };
    el.addEventListener('input', handler);
    el.addEventListener('change', handler);
  }

  bindField(els.docType, 'docType');
  bindField(els.status, 'status');
  bindField(els.number, 'number');
  bindField(els.currency, 'currency');
  bindField(els.issueDate, 'issueDate');
  bindField(els.dueDate, 'dueDate');
  bindField(els.po, 'po');
  bindField(els.clientName, 'clientName');
  bindField(els.clientCompany, 'clientCompany');
  bindField(els.clientEmail, 'clientEmail');
  bindField(els.clientPhone, 'clientPhone');
  bindField(els.clientAddress, 'clientAddress');
  bindField(els.clientTax, 'clientTax');
  bindField(els.companyTax, 'companyTax');
  bindField(els.taxMode, 'taxMode');
  bindField(els.customTax, 'customTax', (v) => Number(v) || 0);
  bindField(els.discount, 'discount', (v) => Number(v) || 0);
  bindField(els.paid, 'paid', (v) => (v === '' ? '' : Number(v)));
  bindField(els.paymentMethods, 'paymentMethods');
  bindField(els.bankName, 'bankName');
  bindField(els.bankAccName, 'bankAccName');
  bindField(els.bankAccNo, 'bankAccNo');
  bindField(els.bankIfsc, 'bankIfsc');
  bindField(els.bankBranch, 'bankBranch');
  bindField(els.terms, 'terms');
  bindField(els.thankYou, 'thankYou');

  els.includeTax?.addEventListener('change', () => {
    state.includeTax = Boolean(els.includeTax.checked);
    if (state.includeTax && state.taxMode === 'zero') {
      state.taxMode = 'gst_intra';
      if (els.taxMode) els.taxMode.value = state.taxMode;
    }
    if (els.taxControlsWrap) els.taxControlsWrap.hidden = !state.includeTax;
    if (els.customTaxWrap) els.customTaxWrap.hidden = !state.includeTax || state.taxMode !== 'custom';
    renderSheet();
    saveDraft();
  });

  els.showSignature?.addEventListener('change', () => {
    state.showSignature = els.showSignature.checked;
    renderSheet();
    saveDraft();
  });

  document.querySelectorAll('[data-terms-template]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tpl = btn.getAttribute('data-terms-template');
      if (!TERMS_TEMPLATES[tpl]) return;
      state.terms = TERMS_TEMPLATES[tpl];
      els.terms.value = state.terms;
      renderSheet();
      saveDraft();
    });
  });

  document.getElementById('add-item-btn')?.addEventListener('click', () => {
    state.items.push({
      title: 'Engineering & Consulting Milestone',
      sub: 'Additional sprint scope & cloud deployment',
      sac: '998314',
      qty: 1,
      rate: 25000,
    });
    renderItemsEditor();
    renderSheet();
    saveDraft();
  });

  document.querySelectorAll('.preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      const preset = PRESETS[key];
      if (!preset) return;

      document.querySelectorAll('.preset-btn').forEach((b) => b.classList.toggle('active', b === btn));
      state = {
        ...state,
        ...preset,
        paid: preset.paid !== undefined ? preset.paid : '',
        items: structuredClone(preset.items),
      };
      syncInputsFromState();
      renderItemsEditor();
      renderSheet();
      saveDraft();
    });
  });

  const toggleEditorBtn = document.getElementById('toggle-editor-btn');
  const workspaceEl = document.getElementById('workspace');
  if (toggleEditorBtn && workspaceEl) {
    toggleEditorBtn.addEventListener('click', () => {
      const hidden = workspaceEl.classList.toggle('editor-hidden');
      toggleEditorBtn.textContent = hidden ? 'Show Editor' : 'Hide Editor';
      toggleEditorBtn.setAttribute('aria-expanded', String(!hidden));
    });
  }

  document.getElementById('reset-btn')?.addEventListener('click', () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch { }
    state = {
      ...state,
      ...PRESETS.krishnaniti,
      issueDate: getTodayIso(),
      dueDate: getTodayIso(),
      paid: '',
      companyTax: '',
      includeTax: false,
      taxMode: 'gst_intra',
      bankName: 'SBI',
      bankAccName: 'Hemant Patil',
      bankAccNo: '62435811378',
      bankIfsc: 'SBIN0000455',
      bankBranch: 'Pune City',
      paymentMethods: 'UPI / NEFT / RTGS / Cheque',
      thankYou: 'Thank you for your business. Please remit payment on or before the due date.',
      showSignature: true,
      items: structuredClone(PRESETS.krishnaniti.items),
    };
    document.querySelectorAll('.preset-btn').forEach((b) =>
      b.classList.toggle('active', b.getAttribute('data-preset') === 'krishnaniti')
    );
    syncInputsFromState();
    renderItemsEditor();
    renderSheet();
  });

  document.getElementById('print-btn')?.addEventListener('click', () => {
    const prevTitle = document.title;
    const safeNum = (state.number || 'CodeCraft-Invoice').replace(/[^a-zA-Z0-9_-]/g, '-');
    document.title = `CodeCraft-Invoice-${safeNum}`;
    window.print();
    setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  });

  function buildHiResLogoDataUrl() {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    ctx.scale(8, 8);
    ctx.fillStyle = '#111110';
    ctx.beginPath();
    ctx.roundRect(0, 0, 64, 64, 12);
    ctx.fill();

    ctx.fillStyle = '#F4F1EA';
    ctx.beginPath();
    ctx.moveTo(42, 14);
    ctx.lineTo(18, 14);
    ctx.lineTo(13, 19);
    ctx.lineTo(13, 45);
    ctx.lineTo(18, 50);
    ctx.lineTo(42, 50);
    ctx.lineTo(42, 43);
    ctx.lineTo(20, 43);
    ctx.lineTo(20, 21);
    ctx.lineTo(42, 21);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#E0411E';
    ctx.beginPath();
    ctx.moveTo(51, 24);
    ctx.lineTo(31.5, 24);
    ctx.lineTo(27, 28.5);
    ctx.lineTo(27, 35.5);
    ctx.lineTo(31.5, 40);
    ctx.lineTo(51, 40);
    ctx.lineTo(51, 35);
    ctx.lineTo(32.5, 35);
    ctx.lineTo(32.5, 29);
    ctx.lineTo(51, 29);
    ctx.closePath();
    ctx.fill();
    return c.toDataURL('image/png');
  }

  document.getElementById('download-pdf-btn')?.addEventListener('click', async () => {
    const downloadBtn = document.getElementById('download-pdf-btn');
    const sheetEl = document.getElementById('invoice-sheet');
    if (!sheetEl || typeof window.html2pdf !== 'function') {
      window.print();
      return;
    }

    const labelEl = downloadBtn?.querySelector('span');
    const origText = labelEl ? labelEl.textContent : '';
    const safeNum = (state.number || '001').replace(/[^a-zA-Z0-9_-]/g, '-');
    const safeClient = (state.clientName || 'Client').trim().replace(/[^a-zA-Z0-9_-]+/g, '-');
    const filename = `CodeCraft-Invoice-${safeNum}-${safeClient}.pdf`;

    const logoBox = sheetEl.querySelector('.inv-logo');
    const origLogoHtml = logoBox ? logoBox.innerHTML : '';
    const prevScrollX = window.scrollX || 0;
    const prevScrollY = window.scrollY || 0;

    try {
      if (downloadBtn) downloadBtn.disabled = true;
      if (labelEl) labelEl.textContent = 'Generating 4K PDF...';

      if (window.scrollTo) window.scrollTo(0, 0);

      // Swap inline SVG with 512px PNG raster so html2canvas never clips logo corners
      const hiResLogoUrl = buildHiResLogoDataUrl();
      if (logoBox && hiResLogoUrl) {
        logoBox.innerHTML = `<img src="${hiResLogoUrl}" width="44" height="44" alt="CodeCraft Logo" style="display:block;width:44px;height:44px;" />`;
      }

      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

      await window
        .html2pdf()
        .set({
          margin: 0,
          filename,
          image: { type: 'png' },
          html2canvas: {
            scale: 4,
            useCORS: true,
            backgroundColor: '#FFFFFF',
            letterRendering: true,
            scrollX: 0,
            scrollY: 0,
          },
          jsPDF: {
            unit: 'mm',
            format: 'a4',
            orientation: 'portrait',
            compress: true,
          },
          pagebreak: { mode: ['avoid-all'] },
        })
        .from(sheetEl)
        .save();
    } finally {
      if (logoBox && origLogoHtml) {
        logoBox.innerHTML = origLogoHtml;
      }
      if (window.scrollTo) window.scrollTo(prevScrollX, prevScrollY);
      if (downloadBtn) downloadBtn.disabled = false;
      if (labelEl) labelEl.textContent = origText || 'Download PDF';
    }
  });

  loadDraft();
  syncInputsFromState();
  renderItemsEditor();
  renderSheet();
})();
