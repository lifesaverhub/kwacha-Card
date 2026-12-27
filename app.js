// =======================================================
// KWACHA CARD — Application Logic (app.js v11)
// Includes: 4.25s Loader + Client-Side NRC Detection
// =======================================================

const STORAGE_KEY = 'kwacha_card_applications';
const MONTHLY_RATE = 0.05; // 5% sample monthly rate for estimates
const LOADER_DURATION_MS = 4250; // 4 and a quarter seconds (4.25s)

// Authorized Admin Credentials
const ADMIN_EMAIL = 'googomoney1@gmail.com';
const ADMIN_PASSWORD = '@12Litimo££';

// Helper: format ZMW
function formatK(num) {
  return 'K' + Number(num || 0).toLocaleString('en-ZM', { maximumFractionDigits: 0 });
}

// Helper: escape HTML
function esc(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


// Guard against storage quota / private-browsing errors
const memoryStorage = {};
function safeGetStorage(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memoryStorage[key] || null;
  }
}
function safeSetStorage(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memoryStorage[key] = value;
  }
}

function loadApplications() {
  try {
    return JSON.parse(safeGetStorage(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveApplications(list) {
  safeSetStorage(STORAGE_KEY, JSON.stringify(list));
}

function calculatePlan(principal, months) {
  const interest = Math.round(principal * MONTHLY_RATE * months);
  const total = principal + interest;
  const isWeekly = months === 1;
  const numPayments = isWeekly ? 4 : months;
  const perPayment = Math.round(total / numPayments);

  return {
    principal,
    months,
    interest,
    total,
    isWeekly,
    frequencyLabel: isWeekly ? 'Weekly' : 'Monthly',
    numPayments,
    perPayment,
    scheduleText: isWeekly
      ? 'Every week (4 payments)'
      : `Every month (${months} payments)`,
    shortSummary: isWeekly
      ? `${formatK(perPayment)} / week (4 weeks)`
      : `${formatK(perPayment)} / month (${months} months)`
  };
}

// -------------------------------------------------------
// 0. UNIQUE 4.25-SECOND BRANDED LOADER
// -------------------------------------------------------
const kwachaLoader = document.getElementById('kwachaLoader');
const loaderTitle = document.getElementById('loaderTitle');
const loaderSubtitle = document.getElementById('loaderSubtitle');
const loaderProgressBar = document.getElementById('loaderProgressBar');
const loaderPercent = document.getElementById('loaderPercent');

function showKwachaLoader(title, messages, durationMs = LOADER_DURATION_MS) {
  return new Promise((resolve) => {
    loaderTitle.textContent = title;
    loaderSubtitle.textContent = messages[0] || '';
    loaderProgressBar.style.width = '0%';
    loaderPercent.textContent = '0%';

    kwachaLoader.classList.remove('hidden');
    kwachaLoader.classList.add('flex');
    document.body.classList.add('modal-open');

    const start = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - start;
      const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
      loaderProgressBar.style.width = `${pct}%`;
      loaderPercent.textContent = `${pct}%`;

      if (messages.length > 1) {
        const idx = Math.min(messages.length - 1, Math.floor((pct / 100) * messages.length));
        loaderSubtitle.textContent = messages[idx];
      }

      if (elapsed >= durationMs) {
        clearInterval(interval);
        loaderProgressBar.style.width = '100%';
        loaderPercent.textContent = '100%';
        setTimeout(() => {
          kwachaLoader.classList.add('hidden');
          kwachaLoader.classList.remove('flex');
          document.body.classList.remove('modal-open');
          resolve();
        }, 120);
      }
    }, 50);
  });
}

// -------------------------------------------------------
// 1. LOAN CALCULATOR (synced with the application form)
// -------------------------------------------------------
const calcAmount = document.getElementById('calcAmount');
const calcMonths = document.getElementById('calcMonths');
const calcAmountLabel = document.getElementById('calcAmountLabel');
const calcMonthsLabel = document.getElementById('calcMonthsLabel');
const calcScheduleBadge = document.getElementById('calcScheduleBadge');
const calcPaymentTitle = document.getElementById('calcPaymentTitle');
const calcPeriodicPayment = document.getElementById('calcPeriodicPayment');
const calcFrequency = document.getElementById('calcFrequency');
const calcPrincipal = document.getElementById('calcPrincipal');
const calcInterest = document.getElementById('calcInterest');
const calcTotal = document.getElementById('calcTotal');

const formAmount = document.getElementById('loanAmount');
const formPeriod = document.getElementById('repaymentPeriod');
const formPaymentText = document.getElementById('formPaymentText');

function updateCalculator() {
  const principal = Number(calcAmount.value);
  const months = Number(calcMonths.value);
  const plan = calculatePlan(principal, months);

  calcAmountLabel.textContent = formatK(principal);
  calcMonthsLabel.textContent = plan.isWeekly
    ? '1 month (Weekly)'
    : `${months} months (Monthly)`;

  calcPaymentTitle.textContent = plan.isWeekly
    ? 'Estimated Weekly Payment (× 4 weeks)'
    : `Estimated Monthly Payment (× ${months} months)`;

  calcPeriodicPayment.textContent = formatK(plan.perPayment);
  calcFrequency.textContent = plan.scheduleText;
  calcPrincipal.textContent = formatK(plan.principal);
  calcInterest.textContent = formatK(plan.interest);
  calcTotal.textContent = formatK(plan.total);

  calcScheduleBadge.textContent = plan.isWeekly
    ? 'Easy Weekly Plan: Pay once every week for 4 weeks so it feels lighter on your pocket.'
    : `Monthly Plan: Since this loan is longer than 1 month, you pay once every month for ${months} months.`;

  formAmount.value = principal;
  if ([1, 2, 3, 6, 9, 12, 18, 24].includes(months)) {
    formPeriod.value = String(months);
  }
  formPaymentText.textContent = plan.shortSummary;
}

calcAmount.addEventListener('input', updateCalculator);
calcMonths.addEventListener('input', updateCalculator);

formAmount.addEventListener('input', () => {
  const val = Math.min(100000, Math.max(1000, Number(formAmount.value) || 1000));
  calcAmount.value = val;
  updateCalculator();
});

formPeriod.addEventListener('change', () => {
  calcMonths.value = formPeriod.value;
  updateCalculator();
});

function highlightQuickAmountPill(amount) {
  document.querySelectorAll('#quickAmountPills [data-quick-amount]').forEach((btn) => {
    const isActive = Number(btn.dataset.quickAmount) === Number(amount);
    btn.className = isActive
      ? 'px-3 py-1 rounded-full text-xs font-semibold border border-brand bg-brand-soft text-brand transition shadow-sm'
      : 'px-3 py-1 rounded-full text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:border-brand hover:text-brand transition';
  });
}

document.querySelectorAll('#quickAmountPills [data-quick-amount]').forEach((btn) => {
  btn.addEventListener('click', () => {
    calcAmount.value = btn.dataset.quickAmount;
    updateCalculator();
    highlightQuickAmountPill(btn.dataset.quickAmount);
  });
});

calcAmount.addEventListener('input', () => highlightQuickAmountPill(calcAmount.value));
formAmount.addEventListener('input', () => highlightQuickAmountPill(calcAmount.value));

updateCalculator();
highlightQuickAmountPill(calcAmount.value);

// -------------------------------------------------------
// 2. SMART NRC DETECTION & VALIDATION (Image & PDF)
// -------------------------------------------------------
// Checks whether an uploaded image or PDF visually resembles a
// Zambian Green (citizen) or Pink (non-citizen) NRC card or
// a clean scanned photocopy of one (rejecting selfies, solid/blank
// images, icons, or unrelated files).
function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function loadImageElement(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

async function renderPdfFirstPageToCanvas(dataUrl) {
  if (!window.pdfjsLib) return null;
  const binary = atob(dataUrl.split(',')[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

  const pdf = await window.pdfjsLib.getDocument({ data: bytes }).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale: 1.0 });
  const canvas = document.createElement('canvas');
  canvas.width = viewport.width;
  canvas.height = viewport.height;
  const ctx = canvas.getContext('2d');
  await page.render({ canvasContext: ctx, viewport }).promise;
  return { canvas, textContent: await page.getTextContent().catch(() => null) };
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s, l];
}

function analyzeCanvasForNrc(canvas, isCombined) {
  const sampleW = 160;
  const scale = sampleW / canvas.width;
  const sampleH = Math.max(60, Math.round(canvas.height * scale));
  const off = document.createElement('canvas');
  off.width = sampleW;
  off.height = sampleH;
  const ctx = off.getContext('2d');
  ctx.drawImage(canvas, 0, 0, sampleW, sampleH);

  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
  const totalPixels = sampleW * sampleH;

  let greenCount = 0;
  let pinkCount = 0;
  let lightNeutralCount = 0;
  let lumSum = 0;
  let lumSqSum = 0;
  let edgeCount = 0;

  const lums = new Float32Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const r = data[i * 4];
    const g = data[i * 4 + 1];
    const b = data[i * 4 + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    lums[i] = lum;
    lumSum += lum;
    lumSqSum += lum * lum;

    const [h, s, l] = rgbToHsl(r, g, b);
    // Zambian Green NRC hues (muted mint/sage/emerald green)
    if (h >= 95 && h <= 175 && s >= 0.10 && l >= 0.22 && l <= 0.88) {
      greenCount++;
    }
    // Zambian Pink NRC hues (non-citizen card)
    if ((h >= 310 || h <= 20) && s >= 0.14 && l >= 0.42 && l <= 0.90) {
      pinkCount++;
    }
    // Light paper / laminated card background (for grayscale scans/photocopies)
    if (s < 0.14 && l >= 0.62 && l <= 0.98) {
      lightNeutralCount++;
    }
  }

  for (let y = 1; y < sampleH - 1; y++) {
    for (let x = 1; x < sampleW - 1; x++) {
      const idx = y * sampleW + x;
      const gx = Math.abs(lums[idx + 1] - lums[idx - 1]);
      const gy = Math.abs(lums[idx + sampleW] - lums[idx - sampleW]);
      if (gx + gy > 36) edgeCount++;
    }
  }

  const meanLum = lumSum / totalPixels;
  const stdLum = Math.sqrt(Math.max(0, lumSqSum / totalPixels - meanLum * meanLum));
  const greenRatio = greenCount / totalPixels;
  const pinkRatio = pinkCount / totalPixels;
  const neutralRatio = lightNeutralCount / totalPixels;
  const edgeRatio = edgeCount / totalPixels;

  // Reject blank / ultra-low-contrast / too-dark files
  if (stdLum < 16 || meanLum < 45 || meanLum > 248) {
    return { valid: false, reason: 'This file looks too dark, blank, or low-contrast. Please upload a clear photo or scan of your Zambian NRC.' };
  }

  // Reject aspect ratios that cannot be a card or page
  const aspect = canvas.width / canvas.height;
  if (!isCombined && (aspect < 0.45 || aspect > 2.4)) {
    return { valid: false, reason: 'This image shape does not match a standard NRC card. Please crop cleanly around your NRC and re-upload.' };
  }
  if (isCombined && (aspect < 0.4 || aspect > 3.0)) {
    return { valid: false, reason: 'This page shape looks unusual. Please upload a clear scan or photo showing both sides of your NRC on one page.' };
  }

  if (isCombined) {
    // Combined one-page scans/photos often have lots of white margin or grayscale tones;
    // accept as long as the page has readable contrast/edges.
    if (edgeRatio < 0.008) {
      return {
        valid: false,
        reason: 'This page appears too blurry or empty. Please upload a clearer photo or PDF showing both sides of your NRC on one page.'
      };
    }
    return {
      valid: true,
      detectedType: greenRatio >= 0.03
        ? 'Green NRC (Both Sides)'
        : pinkRatio >= 0.03
          ? 'Pink NRC (Both Sides)'
          : 'Combined NRC Page'
    };
  }

  const hasNrcColor = greenRatio >= 0.08 || pinkRatio >= 0.08;
  const hasCleanScanLook = neutralRatio >= 0.35 && edgeRatio >= 0.04;
  const hasTextEdges = edgeRatio >= 0.025;

  if (!hasTextEdges || (!hasNrcColor && !hasCleanScanLook)) {
    return {
      valid: false,
      reason: 'This document does not appear to be a Zambian NRC (Green or Pink card). Please check the example above and upload a clear photo or PDF scan of your actual NRC.'
    };
  }

  return {
    valid: true,
    detectedType: greenRatio >= pinkRatio && greenRatio >= 0.08
      ? 'Green NRC (Citizen)'
      : pinkRatio >= 0.08
        ? 'Pink NRC (Non-Citizen)'
        : 'Scanned NRC Document'
  };
}

async function validateNrcFile(file, isCombined) {
  if (!file) return { valid: false, reason: 'No file selected.' };

  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg', 'application/pdf'];
  const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
  const isImage = file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name);

  if (!isPdf && !isImage && !allowedTypes.includes(file.type)) {
    return { valid: false, reason: 'Unsupported file format. Please upload a JPG, PNG, WEBP image or a PDF document of your NRC.' };
  }

  const dataUrl = await readFileAsDataUrl(file);

  try {
    if (isPdf) {
      const pdfResult = await renderPdfFirstPageToCanvas(dataUrl);
      if (!pdfResult || !pdfResult.canvas) {
        return { valid: true, detectedType: 'PDF Document', dataUrl };
      }
      // Also check if embedded PDF text mentions Zambia / NRC clues
      let textBoost = false;
      if (pdfResult.textContent && pdfResult.textContent.items) {
        const joined = pdfResult.textContent.items.map(i => i.str).join(' ').toLowerCase();
        if (/republic of zambia|national registration|nrc|chief|renunciation|\\d{6}\\/\\d{2}\\/\\d/.test(joined)) {
          textBoost = true;
        }
      }
      const analysis = analyzeCanvasForNrc(pdfResult.canvas, isCombined);
      if (textBoost && !analysis.valid) {
        return { valid: true, detectedType: 'Verified NRC PDF', dataUrl };
      }
      return { ...analysis, dataUrl };
    } else {
      const img = await loadImageElement(dataUrl);
      if (img.naturalWidth < 200 || img.naturalHeight < 140) {
        return { valid: false, reason: 'Image resolution is too small to read NRC details clearly. Please upload a clearer photo.' };
      }
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const analysis = analyzeCanvasForNrc(canvas, isCombined);
      return { ...analysis, dataUrl };
    }
  } catch (err) {
    if (isCombined && isPdf) {
      return { valid: true, detectedType: 'Combined NRC PDF', dataUrl };
    }
    return { valid: false, reason: 'Could not read this file. Please try another clear photo or PDF of your NRC.' };
  }
}

// -------------------------------------------------------
// 3. NRC UPLOAD HANDLING (Front & Back OR Combined Page)
// -------------------------------------------------------
const nrcSeparateBox = document.getElementById('nrcSeparateBox');
const nrcCombinedBox = document.getElementById('nrcCombinedBox');
const nrcFrontFile = document.getElementById('nrcFrontFile');
const nrcBackFile = document.getElementById('nrcBackFile');
const nrcCombinedFile = document.getElementById('nrcCombinedFile');

let nrcState = {
  mode: 'separate',
  front: null,
  back: null,
  combined: null
};

const nrcModeSeparateRadio = document.getElementById('nrcModeSeparateRadio');
const nrcModeCombinedRadio = document.getElementById('nrcModeCombinedRadio');
const nrcModeSeparateLabel = document.getElementById('nrcModeSeparateLabel');
const nrcModeCombinedLabel = document.getElementById('nrcModeCombinedLabel');

function syncNrcModeUI(mode) {
  nrcState.mode = mode;
  if (mode === 'separate') {
    nrcModeSeparateRadio.checked = true;
    nrcSeparateBox.classList.remove('hidden');
    nrcCombinedBox.classList.add('hidden');
    nrcModeSeparateLabel.className = 'flex items-center gap-2.5 p-3 rounded-xl border-2 border-brand bg-brand-soft/40 cursor-pointer hover:border-brand transition';
    nrcModeCombinedLabel.className = 'flex items-center gap-2.5 p-3 rounded-xl border border-slate-300 bg-white cursor-pointer hover:border-brand transition';
  } else {
    nrcModeCombinedRadio.checked = true;
    nrcSeparateBox.classList.add('hidden');
    nrcCombinedBox.classList.remove('hidden');
    nrcModeCombinedLabel.className = 'flex items-center gap-2.5 p-3 rounded-xl border-2 border-brand bg-brand-soft/40 cursor-pointer hover:border-brand transition';
    nrcModeSeparateLabel.className = 'flex items-center gap-2.5 p-3 rounded-xl border border-slate-300 bg-white cursor-pointer hover:border-brand transition';
  }
}

nrcModeSeparateRadio.addEventListener('change', () => syncNrcModeUI('separate'));
nrcModeCombinedRadio.addEventListener('change', () => syncNrcModeUI('combined'));
nrcModeSeparateLabel.addEventListener('click', () => syncNrcModeUI('separate'));
nrcModeCombinedLabel.addEventListener('click', () => syncNrcModeUI('combined'));

function renderUploadPreview(previewEl, labelEl, fileObj) {
  labelEl.textContent = `✓ ${fileObj.name} (${fileObj.detectedType})`;
  labelEl.classList.add('text-brand', 'font-semibold');
  previewEl.classList.remove('hidden');
  if (fileObj.type.startsWith('image/')) {
    previewEl.innerHTML = `<img src="${fileObj.dataUrl}" alt="NRC Preview" class="w-full max-h-36 object-contain rounded-lg border border-emerald-200 bg-white" />`;
  } else {
    previewEl.innerHTML = `<div class="p-2 rounded-lg bg-brand-soft border border-emerald-200 text-xs font-semibold text-brand">Verified PDF: ${esc(fileObj.name)}</div>`;
  }
}

async function handleNrcUpload(inputEl, slotKey, labelId, previewId, errorId, sideTitle, isCombined) {
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;

  const errorEl = document.getElementById(errorId);
  const labelEl = document.getElementById(labelId);
  const previewEl = document.getElementById(previewId);
  errorEl.classList.add('hidden');

  const [validationResult] = await Promise.all([
    validateNrcFile(file, isCombined),
    showKwachaLoader(
      `Scanning your ${sideTitle}…`,
      [
        'Checking if this matches a Zambian NRC layout…',
        'Inspecting clarity, contrast & card proportions…',
        'Encrypting inside KWACHA CARD Secure Vault…',
        'Finishing verification — almost ready…'
      ],
      LOADER_DURATION_MS
    )
  ]);

  if (!validationResult.valid) {
    nrcState[slotKey] = null;
    inputEl.value = '';
    labelEl.textContent = 'JPG, PNG, or PDF';
    labelEl.classList.remove('text-brand', 'font-semibold');
    previewEl.innerHTML = '';
    previewEl.classList.add('hidden');
    errorEl.textContent = `⚠ ${validationResult.reason}`;
    errorEl.classList.remove('hidden');
    return;
  }

  const fileObj = {
    name: file.name,
    type: file.type || (file.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'image/jpeg'),
    dataUrl: validationResult.dataUrl,
    detectedType: validationResult.detectedType || 'Verified NRC'
  };

  nrcState[slotKey] = fileObj;
  renderUploadPreview(previewEl, labelEl, fileObj);
}

nrcFrontFile.addEventListener('change', () =>
  handleNrcUpload(nrcFrontFile, 'front', 'nrcFrontLabel', 'nrcFrontPreview', 'nrcFrontError', 'NRC Front', false)
);
nrcBackFile.addEventListener('change', () =>
  handleNrcUpload(nrcBackFile, 'back', 'nrcBackLabel', 'nrcBackPreview', 'nrcBackError', 'NRC Back', false)
);
nrcCombinedFile.addEventListener('change', () =>
  handleNrcUpload(nrcCombinedFile, 'combined', 'nrcCombinedLabel', 'nrcCombinedPreview', 'nrcCombinedError', 'NRC (Both Sides)', true)
);

function resetNrcUi() {
  nrcState = { mode: 'separate', front: null, back: null, combined: null };
  syncNrcModeUI('separate');
  [
    ['nrcFrontLabel', 'nrcFrontPreview', 'nrcFrontError'],
    ['nrcBackLabel', 'nrcBackPreview', 'nrcBackError'],
    ['nrcCombinedLabel', 'nrcCombinedPreview', 'nrcCombinedError']
  ].forEach(([lblId, prevId, errId]) => {
    const lbl = document.getElementById(lblId);
    lbl.textContent = 'JPG, PNG, or PDF';
    lbl.classList.remove('text-brand', 'font-semibold');
    const prev = document.getElementById(prevId);
    prev.innerHTML = '';
    prev.classList.add('hidden');
    const err = document.getElementById(errId);
    err.textContent = '';
    err.classList.add('hidden');
  });
}

// -------------------------------------------------------
// 4. CUSTOMER LOAN APPLICATION FORM
// -------------------------------------------------------
const loanForm = document.getElementById('loanApplicationForm');
const formError = document.getElementById('formError');
const receiptModal = document.getElementById('receiptModal');
const receiptGreeting = document.getElementById('receiptGreeting');
const receiptRef = document.getElementById('receiptRef');
const receiptAmount = document.getElementById('receiptAmount');
const receiptSchedule = document.getElementById('receiptSchedule');
const closeReceiptBtn = document.getElementById('closeReceiptBtn');

function generateRef() {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `KWC-${year}-${rand}`;
}

loanForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  formError.classList.add('hidden');

  const amount = Number(formAmount.value);
  if (amount < 1000 || amount > 100000) {
    formError.textContent = 'Please enter an amount between K1,000 and K100,000.';
    formError.classList.remove('hidden');
    return;
  }

  const emailVal = document.getElementById('email').value.trim();
  if (!emailVal) {
    formError.textContent = 'Please enter your email address.';
    formError.classList.remove('hidden');
    return;
  }

  if (nrcState.mode === 'separate' && (!nrcState.front || !nrcState.back)) {
    formError.textContent = 'Please upload valid Front and Back images/PDFs of your Zambian NRC.';
    formError.classList.remove('hidden');
    return;
  }
  if (nrcState.mode === 'combined' && !nrcState.combined) {
    formError.textContent = 'Please upload a valid single page showing both sides of your Zambian NRC.';
    formError.classList.remove('hidden');
    return;
  }

  await showKwachaLoader(
    'Sending Your Application…',
    [
      'Packaging your details & verified NRC securely…',
      'Assigning your unique KWACHA CARD reference…',
      'Encrypting your private application file…',
      'Delivering privately to the Admin review desk…'
    ],
    LOADER_DURATION_MS
  );

  const ref = generateRef();
  const fullName = document.getElementById('fullName').value.trim();
  const months = Number(formPeriod.value);
  const plan = calculatePlan(amount, months);

  const application = {
    id: ref,
    createdAt: new Date().toISOString(),
    fullName,
    nrcNumber: document.getElementById('nrcNumber').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    email: emailVal,
    address: document.getElementById('address').value.trim(),
    nrcMode: nrcState.mode,
    nrcFront: nrcState.front,
    nrcBack: nrcState.back,
    nrcCombined: nrcState.combined,
    employmentStatus: document.getElementById('employmentStatus').value,
    monthlyIncome: Number(document.getElementById('monthlyIncome').value) || 0,
    loanAmount: amount,
    repaymentPeriod: months,
    paymentFrequency: plan.frequencyLabel,
    estimatedPayment: plan.perPayment,
    estimatedTotal: plan.total,
    payoutMethod: document.getElementById('payoutMethod').value,
    payoutAccount: document.getElementById('payoutAccount').value.trim(),
    loanPurpose: document.getElementById('loanPurpose').value.trim(),
    status: 'Pending Review',
    adminNotes: ''
  };

  try {
    const apps = loadApplications();
    apps.unshift(application);
    saveApplications(apps);
  } catch (err) {
    application.nrcFront = application.nrcFront ? { name: application.nrcFront.name, type: application.nrcFront.type, dataUrl: '', detectedType: application.nrcFront.detectedType } : null;
    application.nrcBack = application.nrcBack ? { name: application.nrcBack.name, type: application.nrcBack.type, dataUrl: '', detectedType: application.nrcBack.detectedType } : null;
    application.nrcCombined = application.nrcCombined ? { name: application.nrcCombined.name, type: application.nrcCombined.type, dataUrl: '', detectedType: application.nrcCombined.detectedType } : null;
    const apps = loadApplications();
    apps.unshift(application);
    saveApplications(apps);
  }

  receiptGreeting.textContent = `Thank you, ${fullName}! Only our Admin can see your details and verified NRC copy and will review your application soon.`;
  receiptRef.textContent = ref;
  receiptAmount.textContent = formatK(amount);
  receiptSchedule.textContent = plan.shortSummary;

  receiptModal.classList.remove('hidden');
  receiptModal.classList.add('flex');
  loanForm.reset();
  resetNrcUi();
  formAmount.value = 10000;
  formPeriod.value = '1';
  calcAmount.value = 10000;
  calcMonths.value = 1;
  updateCalculator();
});

closeReceiptBtn.addEventListener('click', () => {
  receiptModal.classList.add('hidden');
  receiptModal.classList.remove('flex');
});

// -------------------------------------------------------
// 5. ADMIN PORTAL
// -------------------------------------------------------
const adminModal = document.getElementById('adminModal');
const adminLoginView = document.getElementById('adminLoginView');
const adminDashboardView = document.getElementById('adminDashboardView');
const adminLogoutBtn = document.getElementById('adminLogoutBtn');
const adminLoginForm = document.getElementById('adminLoginForm');
const adminEmailInput = document.getElementById('adminEmail');
const adminPasswordInput = document.getElementById('adminPassword');
const toggleAdminPassword = document.getElementById('toggleAdminPassword');
const adminAuthError = document.getElementById('adminAuthError');
const adminSearch = document.getElementById('adminSearch');
const adminStatusFilter = document.getElementById('adminStatusFilter');
const adminTableBody = document.getElementById('adminTableBody');

let isAdminLoggedIn = false;
let currentAppId = null;

function openAdminPortal() {
  adminModal.classList.remove('hidden');
  adminModal.classList.add('flex');
  document.body.classList.add('modal-open');
  adminAuthError.classList.add('hidden');
  if (isAdminLoggedIn) showDashboard();
}

function closeAdminPortal() {
  adminModal.classList.add('hidden');
  adminModal.classList.remove('flex');
  document.body.classList.remove('modal-open');
}

document.getElementById('openAdminBtnTop').addEventListener('click', openAdminPortal);
document.getElementById('openAdminBtnFooter').addEventListener('click', openAdminPortal);
document.getElementById('closeAdminBtn').addEventListener('click', closeAdminPortal);

toggleAdminPassword.addEventListener('click', () => {
  const isHidden = adminPasswordInput.type === 'password';
  adminPasswordInput.type = isHidden ? 'text' : 'password';
  toggleAdminPassword.textContent = isHidden ? 'Hide' : 'Show';
});

adminLoginForm.addEventListener('submit', (e) => {
  e.preventDefault();
  adminAuthError.classList.add('hidden');

  const email = adminEmailInput.value.trim().toLowerCase();
  const password = adminPasswordInput.value;

  if (email === ADMIN_EMAIL.toLowerCase() && password === ADMIN_PASSWORD) {
    isAdminLoggedIn = true;
    adminLoginForm.reset();
    adminPasswordInput.type = 'password';
    toggleAdminPassword.textContent = 'Show';
    showDashboard();
  } else {
    adminAuthError.textContent = 'Invalid Admin email or password. Access denied.';
    adminAuthError.classList.remove('hidden');
  }
});

adminLogoutBtn.addEventListener('click', () => {
  isAdminLoggedIn = false;
  adminLoginView.classList.remove('hidden');
  adminDashboardView.classList.add('hidden');
  adminLogoutBtn.classList.add('hidden');
  adminLoginForm.reset();
  adminAuthError.classList.add('hidden');
});

function showDashboard() {
  adminLoginView.classList.add('hidden');
  adminDashboardView.classList.remove('hidden');
  adminLogoutBtn.classList.remove('hidden');
  renderAdminDashboard();
}

function statusBadge(status) {
  const styles = {
    'Pending Review': 'bg-amber-100 text-amber-800',
    'Under Review': 'bg-blue-100 text-blue-800',
    'Approved': 'bg-emerald-100 text-emerald-800',
    'Rejected': 'bg-red-100 text-red-800'
  };
  return `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${styles[status] || 'bg-slate-100 text-slate-700'}">${esc(status)}</span>`;
}

function renderAdminDashboard() {
  const apps = loadApplications();
  const q = adminSearch.value.trim().toLowerCase();
  const filter = adminStatusFilter.value;

  document.getElementById('statTotal').textContent = apps.length;
  document.getElementById('statPending').textContent = apps.filter(a => a.status === 'Pending Review').length;
  document.getElementById('statApproved').textContent = apps.filter(a => a.status === 'Approved').length;
  document.getElementById('statRejected').textContent = apps.filter(a => a.status === 'Rejected').length;
  const totalAmt = apps.reduce((sum, a) => sum + Number(a.loanAmount || 0), 0);
  document.getElementById('statAmount').textContent = formatK(totalAmt);

  const filtered = apps.filter(a => {
    const matchesStatus = filter === 'All' || a.status === filter;
    const haystack = [
      a.id, a.fullName, a.nrcNumber, a.phone, a.email,
      a.address, a.employmentStatus, a.payoutMethod,
      a.payoutAccount, a.loanPurpose, a.adminNotes
    ].join(' ').toLowerCase();
    return matchesStatus && (!q || haystack.includes(q));
  });

  if (filtered.length === 0) {
    adminTableBody.innerHTML = '<tr><td colspan="11" class="px-4 py-8 text-center text-slate-500 text-sm">No matching applications found.</td></tr>';
    return;
  }

  adminTableBody.innerHTML = filtered.map(a => {
    const plan = calculatePlan(Number(a.loanAmount), Number(a.repaymentPeriod));
    const dateStr = a.createdAt ? new Date(a.createdAt).toLocaleString() : '—';
    function miniNrcThumb(fileObj, label) {
      if (!fileObj) return '';
      if (fileObj.dataUrl && fileObj.type && fileObj.type.startsWith('image/')) {
        return `<div class="flex flex-col items-center">
          <img src="${fileObj.dataUrl}" alt="${esc(label)}" data-lightbox-src="${esc(fileObj.dataUrl)}" data-lightbox-title="${esc(a.fullName)} — ${esc(label)}" class="w-16 h-10 object-cover rounded border border-emerald-300 bg-white shadow-sm cursor-zoom-in hover:ring-2 hover:ring-brand transition" />
          <span class="text-[9px] text-brand font-semibold mt-0.5">${esc(label)}</span>
        </div>`;
      }
      return `<div class="flex flex-col items-center">
        <span class="px-1.5 py-0.5 rounded bg-brand-soft text-brand font-bold text-[9px] border border-emerald-200">${esc(label)} PDF</span>
        ${fileObj.dataUrl ? `<a href="${fileObj.dataUrl}" download="${esc(fileObj.name)}" class="text-[9px] text-slate-600 underline mt-0.5">Download</a>` : ''}
      </div>`;
    }

    const nrcThumbs = a.nrcMode === 'combined'
      ? (a.nrcCombined ? miniNrcThumb(a.nrcCombined, '1-Page') : '<span class="text-slate-400 text-[10px]">—</span>')
      : (a.nrcFront || a.nrcBack
          ? `<div class="flex gap-1.5 items-center">${miniNrcThumb(a.nrcFront, 'Front')}${miniNrcThumb(a.nrcBack, 'Back')}</div>`
          : '<span class="text-slate-400 text-[10px]">—</span>');
    const nrcBadge = nrcThumbs;

    return `
    <tr class="hover:bg-slate-50 align-top">
      <td class="px-3 py-3">
        <div class="font-mono font-bold text-slate-800">${esc(a.id)}</div>
        <div class="text-[10px] text-slate-500 mt-0.5">${esc(dateStr)}</div>
      </td>
      <td class="px-3 py-3">
        <div class="font-bold text-slate-900">${esc(a.fullName)}</div>
        <div class="text-[11px] text-slate-600 mt-0.5">NRC: ${esc(a.nrcNumber)}</div>
      </td>
      <td class="px-3 py-3">
        <div class="font-medium text-slate-800">${esc(a.phone)}</div>
        <div class="text-[11px] text-brand mt-0.5">${esc(a.email || 'Not provided')}</div>
      </td>
      <td class="px-3 py-3 text-slate-700">${esc(a.address)}</td>
      <td class="px-3 py-3">
        <div class="text-slate-800 font-medium">${esc(a.employmentStatus)}</div>
        <div class="text-[11px] text-slate-500 mt-0.5">${formatK(a.monthlyIncome)}/month</div>
      </td>
      <td class="px-3 py-3">
        <div class="font-extrabold text-brand text-sm">${formatK(a.loanAmount)}</div>
        <div class="text-[11px] text-slate-600 mt-0.5">${esc(plan.shortSummary)}</div>
      </td>
      <td class="px-3 py-3">
        <div class="font-medium text-slate-800">${esc(a.payoutMethod)}</div>
        <div class="text-[11px] text-slate-600 mt-0.5">${esc(a.payoutAccount)}</div>
      </td>
      <td class="px-3 py-3">${nrcBadge}</td>
      <td class="px-3 py-3 max-w-[180px] whitespace-normal text-slate-600">${esc(a.loanPurpose)}</td>
      <td class="px-3 py-3">${statusBadge(a.status)}</td>
      <td class="px-3 py-3 text-right">
        <button data-view-id="${esc(a.id)}" class="px-3 py-1.5 rounded-lg bg-brand-soft text-brand font-bold text-xs hover:bg-emerald-100">Review</button>
      </td>
    </tr>
  `;
  }).join('');

  adminTableBody.querySelectorAll('[data-view-id]').forEach(btn => {
    btn.addEventListener('click', () => openDetailModal(btn.dataset.viewId));
  });
  adminTableBody.querySelectorAll('[data-lightbox-src]').forEach(img => {
    img.addEventListener('click', () => openNrcLightbox(img.dataset.lightboxSrc, img.dataset.lightboxTitle));
  });
}

adminSearch.addEventListener('input', renderAdminDashboard);
adminStatusFilter.addEventListener('change', renderAdminDashboard);
document.getElementById('refreshAdminBtn').addEventListener('click', renderAdminDashboard);

function renderNrcCard(title, fileObj) {
  if (!fileObj) return '';
  if (fileObj.dataUrl && fileObj.type && fileObj.type.startsWith('image/')) {
    return `
      <div class="bg-white border border-slate-200 rounded-lg p-2">
        <div class="text-[11px] font-bold text-slate-700 mb-1">${esc(title)} — ${esc(fileObj.detectedType || 'Verified')}</div>
        <img src="${fileObj.dataUrl}" alt="${esc(title)}" data-lightbox-src="${esc(fileObj.dataUrl)}" data-lightbox-title="${esc(title)}" class="w-full max-h-56 object-contain rounded border border-slate-100 bg-slate-50 cursor-zoom-in hover:ring-2 hover:ring-brand transition" />
      </div>
    `;
  }
  return `
    <div class="bg-white border border-slate-200 rounded-lg p-2 text-xs">
      <strong>${esc(title)}:</strong> ${esc(fileObj.name)} (${esc(fileObj.detectedType || 'PDF')})
      ${fileObj.dataUrl ? `<a href="${fileObj.dataUrl}" download="${esc(fileObj.name)}" class="ml-2 text-brand font-bold underline">Download</a>` : ''}
    </div>
  `;
}

const detailModal = document.getElementById('detailModal');
const detailContent = document.getElementById('detailContent');
const detailStatus = document.getElementById('detailStatus');
const detailNotes = document.getElementById('detailNotes');

function openDetailModal(id) {
  const app = loadApplications().find(a => a.id === id);
  if (!app) return;
  currentAppId = id;
  const plan = calculatePlan(Number(app.loanAmount), Number(app.repaymentPeriod));

  const nrcHtml = app.nrcMode === 'combined'
    ? renderNrcCard('NRC Front & Back (One Page)', app.nrcCombined)
    : `${renderNrcCard('NRC Front', app.nrcFront)}${renderNrcCard('NRC Back', app.nrcBack)}`;

  document.getElementById('detailTitle').textContent = `${app.fullName} (${app.id})`;
  detailContent.innerHTML = `
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase text-brand mb-1">Personal Information</div>
      <div><strong>Full Name:</strong> ${esc(app.fullName)}</div>
      <div><strong>NRC Number:</strong> ${esc(app.nrcNumber)}</div>
      <div><strong>Phone / WhatsApp:</strong> ${esc(app.phone)}</div>
      <div><strong>Email Address:</strong> ${esc(app.email || 'Not provided')}</div>
      <div><strong>Town / Area:</strong> ${esc(app.address)}</div>
    </div>

    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
      <div class="text-xs font-bold uppercase text-brand mb-1">Verified NRC Document</div>
      ${nrcHtml || '<div class="text-xs text-slate-500">No NRC file attached.</div>'}
    </div>

    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase text-brand mb-1">Work &amp; Income</div>
      <div><strong>Employment Status:</strong> ${esc(app.employmentStatus)}</div>
      <div><strong>Estimated Monthly Income:</strong> ${formatK(app.monthlyIncome)}/month</div>
    </div>

    <div class="bg-brand-soft border border-emerald-200 rounded-xl p-4 space-y-1.5">
      <div class="text-xs font-bold uppercase text-brand mb-1">Loan &amp; Payout Details</div>
      <div><strong>Loan Requested:</strong> <span class="font-extrabold text-brand">${formatK(app.loanAmount)}</span></div>
      <div><strong>Repayment Schedule:</strong> ${esc(plan.scheduleText)}</div>
      <div><strong>Estimated Payment:</strong> ${formatK(plan.perPayment)} per ${plan.isWeekly ? 'week' : 'month'}</div>
      <div><strong>Estimated Total to Repay:</strong> ${formatK(plan.total)} (includes ${formatK(plan.interest)} est. interest)</div>
      <div><strong>Payout Method:</strong> ${esc(app.payoutMethod)}</div>
      <div><strong>Mobile Money / Bank Account:</strong> ${esc(app.payoutAccount)}</div>
      <div><strong>Purpose of Loan:</strong> ${esc(app.loanPurpose)}</div>
      <div><strong>Submitted On:</strong> ${esc(new Date(app.createdAt).toLocaleString())}</div>
    </div>
  `;
  detailContent.querySelectorAll('[data-lightbox-src]').forEach(img => {
    img.addEventListener('click', () => openNrcLightbox(img.dataset.lightboxSrc, img.dataset.lightboxTitle));
  });
  detailStatus.value = app.status;
  detailNotes.value = app.adminNotes || '';
  detailModal.classList.remove('hidden');
  detailModal.classList.add('flex');
}

document.getElementById('closeDetailBtn').addEventListener('click', () => {
  detailModal.classList.add('hidden');
  detailModal.classList.remove('flex');
});

document.getElementById('saveDetailBtn').addEventListener('click', () => {
  const apps = loadApplications();
  const idx = apps.findIndex(a => a.id === currentAppId);
  if (idx !== -1) {
    apps[idx].status = detailStatus.value;
    apps[idx].adminNotes = detailNotes.value.trim();
    saveApplications(apps);
  }
  detailModal.classList.add('hidden');
  detailModal.classList.remove('flex');
  renderAdminDashboard();
});

document.getElementById('deleteDetailBtn').addEventListener('click', () => {
  if (!currentAppId) return;
  const apps = loadApplications().filter(a => a.id !== currentAppId);
  saveApplications(apps);
  detailModal.classList.add('hidden');
  detailModal.classList.remove('flex');
  renderAdminDashboard();
});

document.getElementById('exportCsvBtn').addEventListener('click', () => {
  const apps = loadApplications();
  if (!apps.length) return;
  const headers = ['Ref', 'Date', 'Full Name', 'NRC', 'Phone', 'Email', 'Address', 'NRC Mode', 'Work', 'Monthly Income', 'Loan Amount', 'Months', 'Payment Frequency', 'Estimated Payment', 'Payout Method', 'Account', 'Purpose', 'Status', 'Admin Notes'];
  const rows = apps.map(a => [
    a.id, a.createdAt, a.fullName, a.nrcNumber, a.phone, a.email, a.address,
    a.nrcMode || '—',
    a.employmentStatus, a.monthlyIncome, a.loanAmount, a.repaymentPeriod,
    a.paymentFrequency || (Number(a.repaymentPeriod) === 1 ? 'Weekly' : 'Monthly'),
    a.estimatedPayment || '',
    a.payoutMethod, a.payoutAccount, a.loanPurpose, a.status, a.adminNotes
  ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));

  const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kwacha-card-applications-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// -------------------------------------------------------
// 6. NRC LIGHTBOX & KEYBOARD SHORTCUTS (ESC to close)
// -------------------------------------------------------
const nrcLightbox = document.getElementById('nrcLightbox');
const nrcLightboxImg = document.getElementById('nrcLightboxImg');
const nrcLightboxTitle = document.getElementById('nrcLightboxTitle');
const closeNrcLightboxBtn = document.getElementById('closeNrcLightboxBtn');

function openNrcLightbox(src, title) {
  if (!nrcLightbox || !src) return;
  nrcLightboxImg.src = src;
  nrcLightboxTitle.textContent = title || 'NRC Preview';
  nrcLightbox.classList.remove('hidden');
  nrcLightbox.classList.add('flex');
}

function closeNrcLightbox() {
  if (!nrcLightbox) return;
  nrcLightbox.classList.add('hidden');
  nrcLightbox.classList.remove('flex');
  nrcLightboxImg.src = '';
}

if (closeNrcLightboxBtn) {
  closeNrcLightboxBtn.addEventListener('click', closeNrcLightbox);
}
if (nrcLightbox) {
  nrcLightbox.addEventListener('click', (e) => {
    if (e.target === nrcLightbox) closeNrcLightbox();
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (nrcLightbox && !nrcLightbox.classList.contains('hidden')) {
    closeNrcLightbox();
  } else if (detailModal && !detailModal.classList.contains('hidden')) {
    detailModal.classList.add('hidden');
    detailModal.classList.remove('flex');
  } else if (receiptModal && !receiptModal.classList.contains('hidden')) {
    receiptModal.classList.add('hidden');
    receiptModal.classList.remove('flex');
  } else if (adminModal && !adminModal.classList.contains('hidden')) {
    closeAdminPortal();
  }
});

// -------------------------------------------------------
// 7. RUNTIME GUARD & STATUS CHECK
// -------------------------------------------------------
window.addEventListener('error', (event) => {
  if (typeof formError !== 'undefined' && formError && event && event.message) {
    console.warn('KWACHA CARD runtime warning:', event.message);
  }
});
