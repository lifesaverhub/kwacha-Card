/**
 * KWACHA CARD - Simple Loan Website JavaScript (app.js)
 */

const ADMIN_EMAIL = 'googomoney1@gmail.com';
const ADMIN_PASS = '@12Litimo££';
const STORAGE_KEY = 'kwacha_card_applicants_v2';

const LOAN_AMOUNTS = [
  1000, 2000, 3000, 5000, 7500, 10000, 15000, 20000, 25000,
  30000, 40000, 50000, 60000, 70000, 80000, 90000, 100000
];

const LOAN_MONTHS = Array.from({ length: 24 }, (_, i) => i + 1);
const MONTHLY_RATE = 0.05;

let selectedAmount = 5000;
let selectedMonths = 3;
let uploadedDocs = { nrcFront: '', nrcBack: '', selfie: '' };
let isAdminLoggedIn = false;

document.addEventListener('DOMContentLoaded', () => {
  initSplashLoader();
  initCardTilt();
  initCalculatorDots();
  updateCalculatorUI();
  bindFileUploads();
  bindApplicationForm();
  bindAdminModal();
  ensureSeedData();
});

function initSplashLoader() {
  const loader = document.getElementById('splashLoader');
  if (!loader) return;
  setTimeout(() => {
    loader.classList.add('fade-out');
    setTimeout(() => { loader.style.display = 'none'; }, 500);
  }, 1300);
}

function initCardTilt() {
  const card = document.getElementById('tiltCard');
  if (!card) return;
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`;
  });
  card.addEventListener('mouseleave', () => { card.style.transform = 'rotateY(0) rotateX(0)'; });

  const nameInput = document.getElementById('fullName');
  const preview = document.getElementById('cardHolderPreview');
  if (nameInput && preview) {
    nameInput.addEventListener('input', () => {
      preview.textContent = nameInput.value.trim().toUpperCase() || 'YOUR NAME HERE';
    });
  }
}

function initCalculatorDots() {
  const amountDotsWrap = document.getElementById('amountDots');
  const monthDotsWrap = document.getElementById('monthDots');

  if (amountDotsWrap) {
    amountDotsWrap.innerHTML = '';
    LOAN_AMOUNTS.forEach((amt) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'calc-dot' + (amt === selectedAmount ? ' active' : '');
      dot.title = `K${amt.toLocaleString()}`;
      dot.addEventListener('click', () => {
        selectedAmount = amt;
        const slider = document.getElementById('loanAmountSlider');
        if (slider) slider.value = LOAN_AMOUNTS.indexOf(amt);
        updateCalculatorUI();
      });
      amountDotsWrap.appendChild(dot);
    });
  }

  if (monthDotsWrap) {
    monthDotsWrap.innerHTML = '';
    LOAN_MONTHS.forEach((m) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'calc-dot' + (m === selectedMonths ? ' active' : '');
      dot.title = m === 1 ? '1 Month (Weekly)' : `${m} Months`;
      dot.addEventListener('click', () => {
        selectedMonths = m;
        const slider = document.getElementById('loanMonthsSlider');
        if (slider) slider.value = m;
        updateCalculatorUI();
      });
      monthDotsWrap.appendChild(dot);
    });
  }

  const amountSlider = document.getElementById('loanAmountSlider');
  if (amountSlider) {
    amountSlider.min = 0;
    amountSlider.max = LOAN_AMOUNTS.length - 1;
    amountSlider.value = LOAN_AMOUNTS.indexOf(selectedAmount);
    amountSlider.addEventListener('input', (e) => {
      selectedAmount = LOAN_AMOUNTS[Number(e.target.value)] || 1000;
      updateCalculatorUI();
    });
  }

  const monthsSlider = document.getElementById('loanMonthsSlider');
  if (monthsSlider) {
    monthsSlider.min = 1;
    monthsSlider.max = 24;
    monthsSlider.value = selectedMonths;
    monthsSlider.addEventListener('input', (e) => {
      selectedMonths = Number(e.target.value) || 1;
      updateCalculatorUI();
    });
  }
}

function updateCalculatorUI() {
  const interest = selectedAmount * MONTHLY_RATE * selectedMonths;
  const totalRepay = selectedAmount + interest;

  const amountDisplay = document.getElementById('displayAmount');
  const monthsDisplay = document.getElementById('displayMonths');
  const paymentLabel = document.getElementById('paymentLabel');
  const paymentValue = document.getElementById('displayPayment');
  const totalDisplay = document.getElementById('displayTotal');
  const weeklyNote = document.getElementById('weeklyNote');

  if (amountDisplay) amountDisplay.textContent = `K${selectedAmount.toLocaleString()}`;
  if (monthsDisplay) {
    monthsDisplay.textContent = selectedMonths === 1 ? '1 Month (Paid Weekly)' : `${selectedMonths} Months`;
  }
  if (totalDisplay) totalDisplay.textContent = `K${Math.round(totalRepay).toLocaleString()}`;

  if (selectedMonths === 1) {
    if (paymentLabel) paymentLabel.textContent = 'You Pay Every Week (4 Weeks)';
    if (paymentValue) paymentValue.textContent = `K${Math.round(totalRepay / 4).toLocaleString()} / week`;
    if (weeklyNote) weeklyNote.style.display = 'block';
  } else {
    if (paymentLabel) paymentLabel.textContent = 'You Pay Every Month';
    if (paymentValue) paymentValue.textContent = `K${Math.round(totalRepay / selectedMonths).toLocaleString()} / month`;
    if (weeklyNote) weeklyNote.style.display = 'none';
  }

  document.querySelectorAll('#amountDots .calc-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', LOAN_AMOUNTS[idx] === selectedAmount);
  });
  document.querySelectorAll('#monthDots .calc-dot').forEach((dot, idx) => {
    dot.classList.toggle('active', LOAN_MONTHS[idx] === selectedMonths);
  });
}

function getApplicants() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
}

function saveApplicants(list) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

function ensureSeedData() {
  if (getApplicants().length > 0) return;
  saveApplicants([
    {
      id: 'KC-1001',
      fullName: 'Chanda Mwale',
      phone: '0977123456',
      nrc: '234567/10/1',
      network: 'Airtel Money',
      amount: 5000,
      months: 3,
      status: 'Pending',
      date: new Date().toLocaleDateString(),
      nrcFront: '',
      nrcBack: '',
      selfie: ''
    }
  ]);
}

function bindFileUploads() {
  const map = [
    { inputId: 'nrcFrontInput', key: 'nrcFront', previewId: 'nrcFrontPreview' },
    { inputId: 'nrcBackInput', key: 'nrcBack', previewId: 'nrcBackPreview' },
    { inputId: 'selfieInput', key: 'selfie', previewId: 'selfiePreview' }
  ];
  map.forEach(({ inputId, key, previewId }) => {
    const input = document.getElementById(inputId);
    if (!input) return;
    input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        uploadedDocs[key] = reader.result;
        const preview = document.getElementById(previewId);
        if (preview) { preview.src = reader.result; preview.style.display = 'block'; }
      };
      reader.readAsDataURL(file);
    });
  });
}

function bindApplicationForm() {
  const form = document.getElementById('loanApplicationForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = document.getElementById('fullName')?.value.trim();
    const phone = document.getElementById('phone')?.value.trim();
    const nrc = document.getElementById('nrc')?.value.trim();
    const network = document.getElementById('network')?.value || 'MTN MoMo';

    if (!fullName || !phone || !nrc) {
      alert('Please fill in your full name, phone number, and NRC number.');
      return;
    }

    const list = getApplicants();
    const newApplicant = {
      id: `KC-${1000 + list.length + 1}`,
      fullName,
      phone,
      nrc,
      network,
      amount: selectedAmount,
      months: selectedMonths,
      status: 'Pending',
      date: new Date().toLocaleDateString(),
      nrcFront: uploadedDocs.nrcFront,
      nrcBack: uploadedDocs.nrcBack,
      selfie: uploadedDocs.selfie
    };
    list.unshift(newApplicant);
    saveApplicants(list);

    form.reset();
    uploadedDocs = { nrcFront: '', nrcBack: '', selfie: '' };
    ['nrcFrontPreview', 'nrcBackPreview', 'selfiePreview'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });
    const preview = document.getElementById('cardHolderPreview');
    if (preview) preview.textContent = 'YOUR NAME HERE';

    alert(`Thank you ${fullName}! Your loan application (${newApplicant.id}) has been received.`);
    if (isAdminLoggedIn) renderAdminTable();
  });
}

function bindAdminModal() {
  const modal = document.getElementById('adminModal');
  const openBtn = document.getElementById('openAdminBtn');
  const closeBtn = document.getElementById('closeAdminBtn');
  const backdrop = document.getElementById('closeAdminBackdrop');
  const loginForm = document.getElementById('adminLoginForm');
  const logoutBtn = document.getElementById('adminLogoutBtn');
  const search = document.getElementById('adminSearch');
  const filter = document.getElementById('adminStatusFilter');

  openBtn?.addEventListener('click', () => { modal.style.display = 'grid'; });
  closeBtn?.addEventListener('click', () => { modal.style.display = 'none'; });
  backdrop?.addEventListener('click', () => { modal.style.display = 'none'; });

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail')?.value.trim();
    const pass = document.getElementById('adminPassword')?.value;
    const errEl = document.getElementById('adminLoginError');

    if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
      isAdminLoggedIn = true;
      errEl.textContent = '';
      document.getElementById('adminLoginSection').style.display = 'none';
      document.getElementById('adminDashboardSection').style.display = 'block';
      renderAdminTable();
    } else {
      errEl.textContent = 'Wrong email or password. Access denied.';
    }
  });

  logoutBtn?.addEventListener('click', () => {
    isAdminLoggedIn = false;
    document.getElementById('adminDashboardSection').style.display = 'none';
    document.getElementById('adminLoginSection').style.display = 'block';
    loginForm.reset();
  });

  search?.addEventListener('input', renderAdminTable);
  filter?.addEventListener('change', renderAdminTable);
}

function renderAdminTable() {
  const tbody = document.getElementById('adminTableBody');
  if (!tbody) return;

  const all = getApplicants();
  const q = (document.getElementById('adminSearch')?.value || '').toLowerCase();
  const st = document.getElementById('adminStatusFilter')?.value || 'All';

  document.getElementById('kpiTotal').textContent = all.length;
  document.getElementById('kpiPending').textContent = all.filter((i) => i.status === 'Pending').length;
  document.getElementById('kpiApproved').textContent = all.filter((i) => i.status === 'Approved').length;
  document.getElementById('kpiVolume').textContent = 'K' + all.reduce((s, i) => s + Number(i.amount || 0), 0).toLocaleString();

  const filtered = all.filter((i) => {
    const matchText = `${i.id} ${i.fullName} ${i.phone} ${i.nrc}`.toLowerCase().includes(q);
    const matchStatus = st === 'All' || i.status === st;
    return matchText && matchStatus;
  });

  tbody.innerHTML = '';
  filtered.forEach((item) => {
    const docsHtml = [
      item.nrcFront ? `<button class="doc-btn" onclick="openLightbox('${item.id}', 'nrcFront')">Front</button>` : '',
      item.nrcBack ? `<button class="doc-btn" onclick="openLightbox('${item.id}', 'nrcBack')">Back</button>` : '',
      item.selfie ? `<button class="doc-btn" onclick="openLightbox('${item.id}', 'selfie')">Selfie</button>` : ''
    ].join('') || '<span class="muted">None</span>';

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${item.id}</td>
      <td>${item.fullName}</td>
      <td>${item.phone}</td>
      <td>${item.nrc}</td>
      <td>K${Number(item.amount).toLocaleString()}</td>
      <td>${item.months === 1 ? '1 Mo (Weekly)' : item.months + ' Mos'}</td>
      <td>${item.network}</td>
      <td>${docsHtml}</td>
      <td><strong>${item.status}</strong></td>
      <td>
        <button class="action-btn action-approve" onclick="updateStatus('${item.id}', 'Approved')">Approve</button>
        <button class="action-btn action-reject" onclick="updateStatus('${item.id}', 'Rejected')">Reject</button>
        <button class="action-btn action-del" onclick="deleteApplicant('${item.id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function openLightbox(id, field) {
  const item = getApplicants().find((x) => x.id === id);
  if (!item || !item[field]) return;
  const img = document.getElementById('lightboxImg');
  img.src = item[field];
  document.getElementById('lightboxModal').style.display = 'grid';
}

function updateStatus(id, status) {
  saveApplicants(getApplicants().map((item) => (item.id === id ? { ...item, status } : item)));
  renderAdminTable();
}

function deleteApplicant(id) {
  saveApplicants(getApplicants().filter((item) => item.id !== id));
  renderAdminTable();
}

function exportCSV() {
  const list = getApplicants();
  const headers = ['ID', 'Name', 'Phone', 'NRC', 'Amount (ZMW)', 'Months', 'Network', 'Status', 'Date'];
  const rows = list.map((i) => [i.id, i.fullName, i.phone, i.nrc, i.amount, i.months, i.network, i.status, i.date]);
  const csv = [headers, ...rows].map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kwacha_card_applicants.csv';
  a.click();
  URL.revokeObjectURL(url);
}