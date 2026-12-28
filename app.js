function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function validateStep(stepNum) {
  const stepEl = document.querySelector(`.form-step[data-step="${stepNum}"]`);
  if (!stepEl) return true;
  const inputs = stepEl.querySelectorAll("input, select, textarea");
  for (const el of inputs) {
    if (!el.checkValidity()) {
      el.reportValidity();
      return false;
    }
  }
  return true;
}

const STORAGE_APPS = "kwacha_card_apps_v1";
const STORAGE_REVS = "kwacha_card_reviews_v1";
const ADMIN_EMAIL = "googomoney1@gmail.com";
const ADMIN_PASS = "@12Litimo££";

const SEED_REVIEWS = [
  {
    id: "rev-1",
    name: "Mutale Phiri",
    city: "Lusaka",
    rating: 5,
    comment: "No collateral was needed at all. My loan went straight to my Bank Transfer account in Zanaco smoothly.",
    photo: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=300&q=80",
    approved: true
  },
  {
    id: "rev-2",
    name: "Kelvin Tembo",
    city: "Kitwe",
    rating: 5,
    comment: "Very simple English and clear dots on the calculator. Kwacha Card helped restock my shop fast.",
    photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80",
    approved: true
  },
  {
    id: "rev-3",
    name: "Charity Zulu",
    city: "Ndola",
    rating: 5,
    comment: "I picked 1 month and paid weekly with zero stress. Great support from Kwacha Card.",
    photo: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=300&q=80",
    approved: true
  },
  {
    id: "rev-4",
    name: "Mwape Sichone",
    city: "Livingstone",
    rating: 5,
    comment: "Stanbic Bank Transfer arrived as promised and NRC upload took two minutes.",
    photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80",
    approved: true
  }
];

const FAQS = [
  { q: "Is collateral needed for a Kwacha Card loan?", a: "No collateral is needed. You only complete your details, NRC upload, and payout method." },
  { q: "How does the 1-month repayment work?", a: "A 1-month loan is paid weekly (4 weekly payments). Terms from 2 to 24 months are paid monthly." },
  { q: "Can I receive money by Bank Transfer?", a: "Yes. Bank Transfer (for example Zanaco, Stanbic, or FNB Zambia) is supported alongside MTN MoMo, Airtel Money, and Zamtel Kwacha." }
];

const TOUR_STEPS = [
  { target: "hero", title: "Welcome to Kwacha Card", body: "Borrow K1,000 to K100,000 with no collateral needed. Funds can be sent via Bank Transfer or Mobile Money." },
  { target: "calculator", title: "Dot-Marked Loan Calculator", body: "Slide or click the dots for K1,000–K100,000 and 1–24 months. 1 month calculates weekly payments." },
  { target: "procedure", title: "Full Application Procedure", body: "Start with your full name, upload your NRC & selfie, then choose Bank Transfer or Mobile Money." },
  { target: "reviews", title: "Borrower Reviews & Selfie Upload", body: "Read encouraging Zambian reviews or submit your own with a selfie." },
  { target: "faq", title: "Simple Answers & Admin Portal", body: "Check FAQs anytime, or open Admin Portal to manage applications and reviews." }
];

const BLOCKED_WORDS = ["scam", "fraud", "trash", "terrible", "worst", "hate", "idiot", "stupid", "fake", "rubbish", "useless", "bad"];

function loadApps() {
  try { return JSON.parse(localStorage.getItem(STORAGE_APPS) || "[]"); } catch { return []; }
}
function saveApps(apps) {
  localStorage.setItem(STORAGE_APPS, JSON.stringify(apps));
}
function loadReviews() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_REVS) || "null");
    if (!Array.isArray(raw) || raw.length === 0) {
      localStorage.setItem(STORAGE_REVS, JSON.stringify(SEED_REVIEWS));
      return [...SEED_REVIEWS];
    }
    return raw;
  } catch {
    return [...SEED_REVIEWS];
  }
}
function saveReviews(revs) {
  localStorage.setItem(STORAGE_REVS, JSON.stringify(revs));
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function fmtZmw(n) {
  return "K" + Math.round(n).toLocaleString("en-US");
}

function calcLoan(amount, months) {
  const interest = amount * 0.15;
  const total = amount + interest;
  if (months === 1) {
    return { interest, total, installment: total / 4, label: "Weekly Payment (4x)", isWeekly: true };
  }
  return { interest, total, installment: total / months, label: "Monthly Payment", isWeekly: false };
}

/* 5-Second Splash */
(function initSplash() {
  const splash = document.getElementById("splash");
  const bar = document.getElementById("splashBar");
  const pct = document.getElementById("splashPct");
  const step = document.getElementById("splashStep");
  const start = Date.now();
  const duration = 5000;

  const skipBtn = document.getElementById("skipSplashBtn");
  const finishSplash = () => {
    clearInterval(timer);
    if (!splash.parentNode) return;
    splash.classList.add("fade-out");
    setTimeout(() => { splash.remove(); openTour(0); }, 350);
  };
  if (skipBtn) skipBtn.addEventListener("click", finishSplash);
  const timer = setInterval(() => {
    const elapsed = Date.now() - start;
    const progress = Math.min(100, (elapsed / duration) * 100);
    bar.style.width = progress + "%";
    pct.textContent = Math.round(progress) + "%";
    if (progress < 35) step.textContent = "Loading Kwacha Card shield...";
    else if (progress < 75) step.textContent = "Preparing Bank Transfer & NRC tools...";
    else step.textContent = "Almost ready...";

    if (elapsed >= duration) { finishSplash(); }
  }, 50);
})();

/* Calculator & Dots */
const amountRange = document.getElementById("amountRange");
const monthsRange = document.getElementById("monthsRange");
const payoutExample = document.getElementById("payoutExample");

function buildDots() {
  const amountDots = document.getElementById("amountDots");
  const monthsDots = document.getElementById("monthsDots");
  const sampleAmounts = [1000, 5000, 10000, 15000, 25000, 40000, 60000, 80000, 100000];
  amountDots.innerHTML = sampleAmounts.map(a => `<button type="button" class="dot-btn" data-amt="${a}" title="K${a.toLocaleString()}"></button>`).join("");
  amountDots.querySelectorAll(".dot-btn").forEach(btn => {
    btn.addEventListener("click", () => { amountRange.value = btn.dataset.amt; updateCalc(); });
  });

  monthsDots.innerHTML = Array.from({ length: 24 }, (_, i) => i + 1)
    .map(m => `<button type="button" class="dot-btn" data-m="${m}" title="${m} month(s)"></button>`).join("");
  monthsDots.querySelectorAll(".dot-btn").forEach(btn => {
    btn.addEventListener("click", () => { monthsRange.value = btn.dataset.m; updateCalc(); });
  });
}

function updateCalc() {
  const amount = Number(amountRange.value);
  const months = Number(monthsRange.value);
  const res = calcLoan(amount, months);

  document.getElementById("amountDisplay").textContent = fmtZmw(amount);
  document.getElementById("monthsDisplay").textContent = months === 1 ? "1 Month (Weekly)" : `${months} Months`;
  document.getElementById("installmentLabel").textContent = res.label;
  document.getElementById("installmentDisplay").textContent = fmtZmw(res.installment);
  document.getElementById("interestDisplay").textContent = fmtZmw(res.interest);
  document.getElementById("totalDisplay").textContent = fmtZmw(res.total);
  document.getElementById("cardPayoutPreview").textContent = payoutExample.value.split(" ")[0].toUpperCase();

  document.getElementById("repaymentNote").textContent = res.isWeekly
    ? `No collateral needed. 1-month loan is paid weekly (${fmtZmw(res.installment)} x 4) via ${payoutExample.value}.`
    : `No collateral needed. Paid monthly via ${payoutExample.value}.`;

  document.querySelectorAll("#monthsDots .dot-btn").forEach(d => {
    d.classList.toggle("active", Number(d.dataset.m) === months);
  });
  document.querySelectorAll("#amountDots .dot-btn").forEach(d => {
    d.classList.toggle("active", Number(d.dataset.amt) <= amount);
  });
}

amountRange.addEventListener("input", updateCalc);
monthsRange.addEventListener("input", updateCalc);
payoutExample.addEventListener("change", updateCalc);
buildDots();
updateCalc();

/* 3D Virtual Card Tilt */
const vCard = document.getElementById("virtualCard");
vCard.addEventListener("mousemove", (e) => {
  const r = vCard.getBoundingClientRect();
  const rx = ((e.clientY - r.top) / r.height - 0.5) * -18;
  const ry = ((e.clientX - r.left) / r.width - 0.5) * 18;
  vCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
});
vCard.addEventListener("mouseleave", () => { vCard.style.transform = "rotateX(0) rotateY(0)"; });

/* Reviews & Silent Moderation */
function isPositiveReview(text) {
  const low = text.toLowerCase();
  if (BLOCKED_WORDS.some(w => low.includes(w))) return false;
  return true;
}

function renderReviews() {
  const revs = loadReviews().filter(r => r.approved);
  const grid = document.getElementById("reviewsGrid");
  grid.innerHTML = revs.map(r => `
    <article class="review-card">
      <div class="review-top">
        <img class="avatar" src="${r.photo}" alt="${r.name}" onerror="this.src='https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=300&q=80'" />
        <div>
          <strong>${r.name}</strong>
          <div class="muted" style="font-size:0.85rem;">${r.city} · ${"★".repeat(r.rating)}</div>
        </div>
      </div>
      <p style="margin:0;">"${r.comment}"</p>
    </article>
  `).join("");
}

document.getElementById("reviewForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("reviewMsg");
  const comment = document.getElementById("revComment").value.trim();
  const file = document.getElementById("revSelfie").files[0];

  if (!isPositiveReview(comment)) {
    msg.className = "error-msg";
    msg.textContent = "Review could not be published. Please keep feedback respectful and encouraging.";
    return;
  }

  const photo = file ? await fileToDataUrl(file) : SEED_REVIEWS[0].photo;
  const revs = loadReviews();
  revs.unshift({
    id: "rev-" + Date.now(),
    name: document.getElementById("revName").value.trim(),
    city: document.getElementById("revCity").value.trim(),
    rating: Number(document.getElementById("revRating").value),
    comment,
    photo,
    approved: false
  });
  saveReviews(revs);
  e.target.reset();
  msg.className = "status-msg";
  msg.textContent = "Thank you! Your review has been sent for Admin approval.";
});

/* FAQ */
document.getElementById("faqList").innerHTML = FAQS.map((f, i) => `
  <div class="faq-item">
    <button type="button" class="faq-q" aria-expanded="false" data-faq="${i}">
      <span>${f.q}</span><span>+</span>
    </button>
    <div class="faq-a hidden">${f.a}</div>
  </div>
`).join("");
document.querySelectorAll(".faq-q").forEach(btn => {
  btn.addEventListener("click", () => {
    const ans = btn.nextElementSibling;
    const open = !ans.classList.contains("hidden");
    ans.classList.toggle("hidden", open);
    btn.lastElementChild.textContent = open ? "+" : "−";
  });
});

/* Orientation Tour (Pausable) */
let tourIndex = 0;
let tourPaused = false;
let tourTimer = null;

function openTour(idx = 0) {
  tourIndex = idx;
  tourPaused = false;
  document.getElementById("orientationModal").classList.remove("hidden");
  renderTourStep();
  startTourTimer();
}
function startTourTimer() {
  clearInterval(tourTimer);
  if (tourPaused) return;
  tourTimer = setInterval(() => {
    tourIndex = (tourIndex + 1) % TOUR_STEPS.length;
    renderTourStep();
  }, 5000);
}
function renderTourStep() {
  const s = TOUR_STEPS[tourIndex];
  document.getElementById("tourCounter").textContent = `${tourIndex + 1} / ${TOUR_STEPS.length}`;
  document.getElementById("tourTitle").textContent = s.title;
  document.getElementById("tourBody").textContent = s.body;
  document.getElementById("tourPauseBtn").textContent = tourPaused ? "Resume" : "Pause";
  const el = document.querySelector(`[data-tour="${s.target}"]`);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
}
function closeTour() {
  clearInterval(tourTimer);
  document.getElementById("orientationModal").classList.add("hidden");
}
document.getElementById("orientationLink").addEventListener("click", (e) => { e.preventDefault(); openTour(0); });
document.getElementById("footerOrientationLink").addEventListener("click", (e) => { e.preventDefault(); openTour(0); });
document.getElementById("tourCloseBtn").addEventListener("click", closeTour);
document.getElementById("tourPrevBtn").addEventListener("click", () => { tourIndex = (tourIndex - 1 + TOUR_STEPS.length) % TOUR_STEPS.length; renderTourStep(); startTourTimer(); });
document.getElementById("tourNextBtn").addEventListener("click", () => { tourIndex = (tourIndex + 1) % TOUR_STEPS.length; renderTourStep(); startTourTimer(); });
document.getElementById("tourPauseBtn").addEventListener("click", () => { tourPaused = !tourPaused; renderTourStep(); startTourTimer(); });

/* Application Modal */
const applyModal = document.getElementById("applyModal");
let currentStep = 1;

function setStep(step) {
  currentStep = step;
  document.querySelectorAll(".form-step").forEach(el => el.classList.toggle("hidden", Number(el.dataset.step) !== step));
  document.querySelectorAll(".stepper .step-pill").forEach(el => el.classList.toggle("active", Number(el.dataset.step) === step));
  if (step === 3) {
    const amt = Number(amountRange.value);
    const mos = Number(monthsRange.value);
    const res = calcLoan(amt, mos);
    document.getElementById("appSummaryBox").innerHTML = `
      <strong>Plan Summary:</strong> ${fmtZmw(amt)} for ${mos === 1 ? "1 Month (Weekly)" : mos + " Months"} ·
      ${res.label}: <strong>${fmtZmw(res.installment)}</strong> · Total: <strong>${fmtZmw(res.total)}</strong> · No Collateral Needed.
    `;
  }
}

function openApply() {
  document.getElementById("applyForm").classList.remove("hidden");
  document.getElementById("applySuccess").classList.add("hidden");
  setStep(1);
  applyModal.classList.remove("hidden");
}
document.getElementById("openApplyBtn").addEventListener("click", openApply);
document.getElementById("heroApplyBtn").addEventListener("click", openApply);
document.getElementById("calcApplyBtn").addEventListener("click", openApply);
document.getElementById("applyCloseBtn").addEventListener("click", () => applyModal.classList.add("hidden"));

document.getElementById("appName").addEventListener("input", (e) => {
  document.getElementById("cardHolderPreview").textContent = (e.target.value || "YOUR FULL NAME").toUpperCase();
});

document.getElementById("toStep2Btn").addEventListener("click", () => { if (validateStep(1)) setStep(2); });
document.getElementById("backToStep1Btn").addEventListener("click", () => setStep(1));
document.getElementById("toStep3Btn").addEventListener("click", () => { if (validateStep(2)) setStep(3); });
document.getElementById("backToStep2Btn").addEventListener("click", () => setStep(2));

const payoutSelect = document.getElementById("payoutMethod");
function syncPayoutFields() {
  const isBank = payoutSelect.value === "Bank Transfer";
  document.getElementById("bankNameWrap").style.display = isBank ? "flex" : "none";
  document.getElementById("bankAccountWrap").style.display = isBank ? "flex" : "none";
  document.getElementById("bankName").required = isBank;
  document.getElementById("bankAccount").required = isBank;
}
payoutSelect.addEventListener("change", syncPayoutFields);
syncPayoutFields();

document.getElementById("applyForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const frontFile = document.getElementById("nrcFront").files[0];
  const backFile = document.getElementById("nrcBack").files[0];
  const selfieFile = document.getElementById("appSelfie").files[0];

  const app = {
    ref: "KC-" + Math.floor(100000 + Math.random() * 900000),
    name: document.getElementById("appName").value.trim(),
    phone: document.getElementById("appPhone").value.trim(),
    email: document.getElementById("appEmail").value.trim(),
    city: document.getElementById("appCity").value.trim(),
    province: document.getElementById("appProvince").value,
    income: document.getElementById("appIncome").value,
    kin: document.getElementById("appKin").value.trim(),
    purpose: document.getElementById("appPurpose").value.trim(),
    nrc: document.getElementById("appNrc").value.trim(),
    payoutMethod: payoutSelect.value,
    bankName: document.getElementById("bankName").value.trim(),
    bankAccount: document.getElementById("bankAccount").value.trim(),
    payoutNumber: document.getElementById("payoutNumber").value.trim(),
    amount: Number(amountRange.value),
    months: Number(monthsRange.value),
    status: "Pending",
    nrcFrontUrl: frontFile ? await fileToDataUrl(frontFile) : "",
    nrcBackUrl: backFile ? await fileToDataUrl(backFile) : "",
    selfieUrl: selfieFile ? await fileToDataUrl(selfieFile) : "",
    createdAt: new Date().toLocaleString()
  };

  const apps = loadApps();
  apps.unshift(app);
  saveApps(apps);

  document.getElementById("applyForm").classList.add("hidden");
  const box = document.getElementById("applySuccess");
  box.classList.remove("hidden");
  box.innerHTML = `<h4>Application Submitted!</h4><p>Reference: <strong>${app.ref}</strong> · Applicant: <strong>${app.name}</strong> · Payout: <strong>${app.payoutMethod}</strong>. Saved to Admin Portal.</p>`;
});

/* Admin Portal */
const adminModal = document.getElementById("adminModal");
document.getElementById("openAdminBtn").addEventListener("click", () => adminModal.classList.remove("hidden"));
document.getElementById("adminCloseBtn").addEventListener("click", () => adminModal.classList.add("hidden"));

document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("adminEmail").value.trim();
  const pass = document.getElementById("adminPass").value;
  const err = document.getElementById("adminLoginError");
  if (email === ADMIN_EMAIL && pass === ADMIN_PASS) {
    err.textContent = "";
    document.getElementById("adminLoginView").classList.add("hidden");
    document.getElementById("adminDashboardView").classList.remove("hidden");
    renderAdmin();
  } else {
    err.textContent = "Invalid administrator credentials.";
  }
});

document.getElementById("adminLogoutBtn").addEventListener("click", () => {
  document.getElementById("adminDashboardView").classList.add("hidden");
  document.getElementById("adminLoginView").classList.remove("hidden");
});

document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const isApps = btn.dataset.tab === "applicants";
    document.getElementById("adminApplicantsTab").classList.toggle("hidden", !isApps);
    document.getElementById("adminReviewsTab").classList.toggle("hidden", isApps);
  });
});

function renderAdmin() {
  const apps = loadApps();
  const revs = loadReviews();
  document.getElementById("appCount").textContent = apps.length;
  document.getElementById("revCount").textContent = revs.length;

  const tbody = document.getElementById("applicantsTbody");
  tbody.innerHTML = apps.length ? apps.map((a, idx) => `
    <tr>
      <td>${a.ref}</td>
      <td>${a.name}</td>
      <td>${a.nrc}</td>
      <td>${fmtZmw(a.amount)}</td>
      <td>${a.months}m</td>
      <td>${a.payoutMethod}${a.bankName ? " (" + a.bankName + ")" : ""}</td>
      <td>${a.status}</td>
      <td>
        <button type="button" class="btn btn-ghost" onclick="viewApp(${idx})">View</button>
        <button type="button" class="btn btn-primary" onclick="setAppStatus(${idx},'Approved')">Approve</button>
        <button type="button" class="btn btn-danger" onclick="deleteApp(${idx})">Delete</button>
      </td>
    </tr>
  `).join("") : `<tr><td colspan="8" class="muted">No applications yet.</td></tr>`;

  const revList = document.getElementById("adminReviewsList");
  revList.innerHTML = revs.map(r => `
    <div class="admin-rev-row">
      <div>
        <strong>${r.name}</strong> (${r.city}) · ${r.rating}★ · <em>${r.approved ? "Approved" : "Pending"}</em>
        <div>${r.comment}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button type="button" class="btn btn-primary" onclick="approveRev('${r.id}')">Approve</button>
        <button type="button" class="btn btn-secondary" onclick="openEditRev('${r.id}')">Edit</button>
        <button type="button" class="btn btn-danger" onclick="deleteRev('${r.id}')">Delete</button>
      </div>
    </div>
  `).join("");
}

window.viewApp = (idx) => {
  const a = loadApps()[idx];
  const box = document.getElementById("applicantDetailBox");
  box.classList.remove("hidden");
  box.innerHTML = `
    <h4>${a.name} (${a.ref})</h4>
    <p>Phone: ${a.phone} | Email: ${a.email} | Location: ${a.city}, ${a.province} | Income: K${a.income} | Kin: ${a.kin}</p>
    <p>Payout: ${a.payoutMethod} | Bank: ${a.bankName || "-"} | Account: ${a.bankAccount || "-"} | Mobile: ${a.payoutNumber}</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:10px;">
      ${a.nrcFrontUrl ? `<img src="${a.nrcFrontUrl}" alt="NRC Front" style="width:150px;border-radius:8px;" />` : ""}
      ${a.nrcBackUrl ? `<img src="${a.nrcBackUrl}" alt="NRC Back" style="width:150px;border-radius:8px;" />` : ""}
      ${a.selfieUrl ? `<img src="${a.selfieUrl}" alt="Selfie" style="width:150px;border-radius:8px;" />` : ""}
    </div>
  `;
};
window.setAppStatus = (idx, status) => { const apps = loadApps(); apps[idx].status = status; saveApps(apps); renderAdmin(); };
window.deleteApp = (idx) => { const apps = loadApps(); apps.splice(idx, 1); saveApps(apps); renderAdmin(); };

window.approveRev = (id) => {
  const revs = loadReviews().map(r => r.id === id ? { ...r, approved: true } : r);
  saveReviews(revs); renderReviews(); renderAdmin();
};
window.deleteRev = (id) => {
  const revs = loadReviews().filter(r => r.id !== id);
  saveReviews(revs); renderReviews(); renderAdmin();
};
window.openEditRev = (id) => {
  const r = loadReviews().find(x => x.id === id);
  if (!r) return;
  document.getElementById("editRevId").value = r.id;
  document.getElementById("editRevName").value = r.name;
  document.getElementById("editRevCity").value = r.city;
  document.getElementById("editRevRating").value = r.rating;
  document.getElementById("editRevComment").value = r.comment;
  document.getElementById("editReviewModal").classList.remove("hidden");
};
document.getElementById("editRevCloseBtn").addEventListener("click", () => document.getElementById("editReviewModal").classList.add("hidden"));
document.getElementById("editReviewForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("editRevId").value;
  const revs = loadReviews().map(r => r.id === id ? {
    ...r,
    name: document.getElementById("editRevName").value.trim(),
    city: document.getElementById("editRevCity").value.trim(),
    rating: Number(document.getElementById("editRevRating").value),
    comment: document.getElementById("editRevComment").value.trim()
  } : r);
  saveReviews(revs);
  document.getElementById("editReviewModal").classList.add("hidden");
  renderReviews(); renderAdmin();
});

document.getElementById("exportCsvBtn").addEventListener("click", () => {
  const apps = loadApps();
  const headers = ["Ref", "Name", "Phone", "Email", "City", "Province", "NRC", "Amount", "Months", "Payout", "Bank", "Account", "Status"];
  const rows = apps.map(a => [a.ref, a.name, a.phone, a.email, a.city, a.province, a.nrc, a.amount, a.months, a.payoutMethod, a.bankName, a.bankAccount, a.status]);
  const csv = [headers, ...rows].map(r => r.map(v => `"${String(v || "").replace(/"/g, '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url; link.download = "kwacha_card_applicants.csv"; link.click();
  URL.revokeObjectURL(url);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeTour();
    applyModal.classList.add("hidden");
    adminModal.classList.add("hidden");
    document.getElementById("editReviewModal").classList.add("hidden");
  }
});

renderReviews();
