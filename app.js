"use strict";

/* Kwacha Card front-end demonstration.
   No credentials, applicant records, identity images or reviews are stored here.
   A secure backend is required before accepting real customer information. */

const SEED_REVIEWS = [
  { name: "Mutale Phiri", city: "Lusaka", rating: 5, comment: "Example review for layout demonstration only.", photo: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=300&q=80" },
  { name: "Kelvin Tembo", city: "Kitwe", rating: 5, comment: "Example review for layout demonstration only.", photo: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=300&q=80" },
  { name: "Charity Zulu", city: "Ndola", rating: 5, comment: "Example review for layout demonstration only.", photo: "https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=300&q=80" },
  { name: "Mwape Sichone", city: "Livingstone", rating: 5, comment: "Example review for layout demonstration only.", photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80" }
];
const FAQS = [
  { q: "Is collateral needed for a Kwacha Card loan?", a: "The proposed service is described as not requiring collateral. Actual lending terms must be confirmed in approved loan documents before launch." },
  { q: "How does the 1-month repayment work?", a: "The demonstration calculator divides the estimated total into four weekly payments for a one-month term." },
  { q: "Can I receive money by Bank Transfer?", a: "Bank transfer and mobile money are shown as proposed payout methods. No payout is currently available through this demonstration website." }
];
const TOUR_STEPS = [
  { target: "hero", title: "Welcome to Kwacha Card", body: "Explore the proposed loan service. This website is currently a demonstration only." },
  { target: "calculator", title: "Loan Calculator", body: "Try the amount and repayment period controls to view an estimate." },
  { target: "procedure", title: "Application Procedure", body: "The steps are shown for demonstration. Do not submit real personal or identity information." },
  { target: "reviews", title: "Example Reviews", body: "The displayed reviews are sample content and are not verified customer testimonials." },
  { target: "faq", title: "Frequently Asked Questions", body: "Read the information and remember that the website is not yet connected to a lending system." }
];
const $ = (id) => document.getElementById(id);
const fmtZmw = (n) => "K" + Math.round(n).toLocaleString("en-US");
function calcLoan(amount, months) {
  const interest = amount * 0.15;
  const total = amount + interest;
  return months === 1
    ? { interest, total, installment: total / 4, label: "Weekly Payment (4x)", isWeekly: true }
    : { interest, total, installment: total / months, label: "Monthly Payment", isWeekly: false };
}

// Splash loader: never leave the page covered if an element is missing.
(function initSplash() {
  const splash = $("splash");
  if (!splash) return;
  const bar = $("splashBar"), pct = $("splashPct"), step = $("splashStep");
  const start = Date.now(), duration = 1800;
  const timer = setInterval(() => {
    const progress = Math.min(100, ((Date.now() - start) / duration) * 100);
    if (bar) bar.style.width = `${progress}%`;
    if (pct) pct.textContent = `${Math.round(progress)}%`;
    if (step) step.textContent = progress < 50 ? "Loading demonstration..." : "Almost ready...";
    if (progress >= 100) {
      clearInterval(timer);
      splash.classList.add("fade-out");
      setTimeout(() => { splash.remove(); openTour(0); }, 450);
    }
  }, 40);
})();

// Calculator and quick-select dots.
const amountRange = $("amountRange"), monthsRange = $("monthsRange"), payoutExample = $("payoutExample");
function updateCalc() {
  if (!amountRange || !monthsRange || !payoutExample) return;
  const amount = Number(amountRange.value), months = Number(monthsRange.value);
  const result = calcLoan(amount, months);
  $("amountDisplay").textContent = fmtZmw(amount);
  $("monthsDisplay").textContent = months === 1 ? "1 Month (Weekly)" : `${months} Months`;
  $("installmentLabel").textContent = result.label;
  $("installmentDisplay").textContent = fmtZmw(result.installment);
  $("interestDisplay").textContent = fmtZmw(result.interest);
  $("totalDisplay").textContent = fmtZmw(result.total);
  $("cardPayoutPreview").textContent = payoutExample.value.split(" ")[0].toUpperCase();
  $("repaymentNote").textContent = result.isWeekly
    ? `Illustrative estimate only: ${fmtZmw(result.installment)} x 4 weekly payments via ${payoutExample.value}.`
    : `Illustrative estimate only: ${fmtZmw(result.installment)} per month via ${payoutExample.value}.`;
  document.querySelectorAll("#monthsDots .dot-btn").forEach(dot => dot.classList.toggle("active", Number(dot.dataset.m) === months));
  document.querySelectorAll("#amountDots .dot-btn").forEach(dot => dot.classList.toggle("active", Number(dot.dataset.amt) === amount));
}
function buildDots() {
  const amountDots = $("amountDots"), monthsDots = $("monthsDots");
  if (!amountDots || !monthsDots) return;
  [1000,5000,10000,15000,25000,40000,60000,80000,100000].forEach(amount => {
    const button = document.createElement("button"); button.type = "button"; button.className = "dot-btn";
    button.dataset.amt = String(amount); button.title = fmtZmw(amount); button.setAttribute("aria-label", `Select ${fmtZmw(amount)}`);
    button.addEventListener("click", () => { amountRange.value = String(amount); updateCalc(); }); amountDots.append(button);
  });
  for (let month=1; month<=24; month++) {
    const button = document.createElement("button"); button.type = "button"; button.className = "dot-btn";
    button.dataset.m = String(month); button.title = `${month} month(s)`; button.setAttribute("aria-label", `Select ${month} months`);
    button.addEventListener("click", () => { monthsRange.value = String(month); updateCalc(); }); monthsDots.append(button);
  }
}
if (amountRange && monthsRange && payoutExample) {
  amountRange.addEventListener("input", updateCalc); monthsRange.addEventListener("input", updateCalc);
  payoutExample.addEventListener("change", updateCalc); buildDots(); updateCalc();
}

// Decorative card interaction, disabled on touch-only devices.
const vCard = $("virtualCard");
if (vCard && window.matchMedia("(hover: hover)").matches) {
  vCard.addEventListener("mousemove", event => {
    const rect = vCard.getBoundingClientRect();
    const rx = ((event.clientY - rect.top) / rect.height - 0.5) * -12;
    const ry = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
    vCard.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  vCard.addEventListener("mouseleave", () => { vCard.style.transform = "rotateX(0) rotateY(0)"; });
}

// Sample reviews use textContent so untrusted text cannot become executable HTML.
function renderReviews() {
  const grid = $("reviewsGrid"); if (!grid) return;
  grid.replaceChildren();
  SEED_REVIEWS.forEach(review => {
    const card = document.createElement("article"); card.className = "review-card";
    const top = document.createElement("div"); top.className = "review-top";
    const img = document.createElement("img"); img.className = "avatar"; img.src = review.photo; img.alt = "Sample profile image";
    img.onerror = () => { img.removeAttribute("src"); img.alt = "Sample profile image unavailable"; };
    const details = document.createElement("div");
    const name = document.createElement("strong"); name.textContent = review.name;
    const city = document.createElement("div"); city.className = "muted"; city.style.fontSize = "0.85rem"; city.textContent = `${review.city} · ${"★".repeat(review.rating)} · SAMPLE`;
    details.append(name, city); top.append(img, details);
    const comment = document.createElement("p"); comment.style.margin = "0"; comment.textContent = review.comment;
    card.append(top, comment); grid.append(card);
  });
}
const reviewForm = $("reviewForm");
if (reviewForm) reviewForm.addEventListener("submit", event => {
  event.preventDefault(); const msg = $("reviewMsg");
  msg.className = "error-msg";
  msg.textContent = "Review submission is not available yet because a secure server has not been connected. Nothing has been sent or saved.";
  reviewForm.reset();
});

// FAQ accordion.
const faqList = $("faqList");
if (faqList) {
  FAQS.forEach((faq, index) => {
    const item = document.createElement("div"); item.className = "faq-item";
    const question = document.createElement("button"); question.type = "button"; question.className = "faq-q";
    question.setAttribute("aria-expanded", "false");
    const label = document.createElement("span"); label.textContent = faq.q;
    const icon = document.createElement("span"); icon.textContent = "+"; question.append(label, icon);
    const answer = document.createElement("div"); answer.className = "faq-a hidden"; answer.textContent = faq.a;
    question.addEventListener("click", () => {
      const open = answer.classList.toggle("hidden") === false;
      question.setAttribute("aria-expanded", String(open)); icon.textContent = open ? "−" : "+";
    });
    item.append(question, answer); faqList.append(item);
  });
}

// Orientation tour.
let tourIndex = 0, tourPaused = false, tourTimer = null;
function openTour(index=0) {
  const modal = $("orientationModal"); if (!modal) return;
  tourIndex = index; tourPaused = false; modal.classList.remove("hidden"); renderTourStep(); startTourTimer();
}
function startTourTimer() {
  clearInterval(tourTimer); if (tourPaused) return;
  tourTimer = setInterval(() => { tourIndex = (tourIndex + 1) % TOUR_STEPS.length; renderTourStep(); }, 7000);
}
function renderTourStep() {
  const item = TOUR_STEPS[tourIndex];
  $("tourCounter").textContent = `${tourIndex+1} / ${TOUR_STEPS.length}`;
  $("tourTitle").textContent = item.title; $("tourBody").textContent = item.body;
  $("tourPauseBtn").textContent = tourPaused ? "Resume" : "Pause";
  const section = document.querySelector(`[data-tour="${item.target}"]`);
  if (section) section.scrollIntoView({ behavior: "smooth", block: "center" });
}
function closeTour() { clearInterval(tourTimer); if ($("orientationModal")) $("orientationModal").classList.add("hidden"); }
$("orientationLink")?.addEventListener("click", event => { event.preventDefault(); openTour(0); });
$("footerOrientationLink")?.addEventListener("click", event => { event.preventDefault(); openTour(0); });
$("tourCloseBtn")?.addEventListener("click", closeTour);
$("tourPrevBtn")?.addEventListener("click", () => { tourIndex=(tourIndex-1+TOUR_STEPS.length)%TOUR_STEPS.length; renderTourStep(); startTourTimer(); });
$("tourNextBtn")?.addEventListener("click", () => { tourIndex=(tourIndex+1)%TOUR_STEPS.length; renderTourStep(); startTourTimer(); });
$("tourPauseBtn")?.addEventListener("click", () => { tourPaused=!tourPaused; renderTourStep(); startTourTimer(); });

// Application form is a non-submitting demonstration. It never reads or stores applicant fields/files.
const applyModal = $("applyModal"); let currentStep = 1;
function setStep(step) {
  currentStep = step;
  document.querySelectorAll(".form-step").forEach(section => section.classList.toggle("hidden", Number(section.dataset.step) !== step));
  document.querySelectorAll(".stepper .step-pill").forEach(pill => pill.classList.toggle("active", Number(pill.dataset.step) === step));
  if (step === 3) {
    const result = calcLoan(Number(amountRange.value), Number(monthsRange.value));
    const box = $("appSummaryBox"); box.textContent = `Illustrative plan: ${fmtZmw(Number(amountRange.value))}; ${result.label}: ${fmtZmw(result.installment)}; total: ${fmtZmw(result.total)}. This is not an offer or approval.`;
  }
}
function openApply() { if (!applyModal) return; applyModal.classList.remove("hidden"); $("applyForm").classList.remove("hidden"); $("applySuccess").classList.add("hidden"); $("applyForm").reset(); setStep(1); }
["openApplyBtn","heroApplyBtn","calcApplyBtn"].forEach(id => $(id)?.addEventListener("click", openApply));
$("applyCloseBtn")?.addEventListener("click", () => applyModal.classList.add("hidden"));
$("appName")?.addEventListener("input", event => { $("cardHolderPreview").textContent = (event.target.value || "YOUR FULL NAME").toUpperCase(); });
$("toStep2Btn")?.addEventListener("click", () => {
  const form = $("applyForm");
  const required = ["appName","appPhone","appEmail","appCity","appIncome","appKin","appPurpose"];
  for (const id of required) { if (!$(id).reportValidity()) return; }
  setStep(2);
});
$("backToStep1Btn")?.addEventListener("click", () => setStep(1));
$("toStep3Btn")?.addEventListener("click", () => {
  for (const id of ["appNrc","nrcFront","nrcBack","appSelfie"]) { if (!$(id).reportValidity()) return; }
  setStep(3);
});
$("backToStep2Btn")?.addEventListener("click", () => setStep(2));
const payoutSelect = $("payoutMethod");
function updatePayoutFields() {
  if (!payoutSelect) return;
  const bank = payoutSelect.value === "Bank Transfer";
  $("bankNameWrap").style.display = bank ? "flex" : "none";
  $("bankAccountWrap").style.display = bank ? "flex" : "none";
  $("bankName").required = bank; $("bankAccount").required = bank;
}
payoutSelect?.addEventListener("change", updatePayoutFields); updatePayoutFields();
$("applyForm")?.addEventListener("submit", event => {
  event.preventDefault();
  const box = $("applySuccess"); box.classList.remove("hidden");
  box.textContent = "DEMONSTRATION ONLY: Your information has NOT been submitted, transmitted, or saved. The website needs a secure backend before applications can be accepted. Please close this form and do not enter real personal details.";
  box.setAttribute("role", "alert");
});

// No browser-side administrator credentials or simulated authentication.
const adminModal = $("adminModal");
$("openAdminBtn")?.addEventListener("click", () => adminModal?.classList.remove("hidden"));
$("adminCloseBtn")?.addEventListener("click", () => adminModal?.classList.add("hidden"));
const loginForm = $("adminLoginForm");
if (loginForm) loginForm.addEventListener("submit", event => {
  event.preventDefault(); const error = $("adminLoginError");
  error.textContent = "Admin sign-in is disabled. Server-side authentication is required.";
});
$("adminLogoutBtn")?.addEventListener("click", () => {
  $("adminDashboardView")?.classList.add("hidden"); $("adminLoginView")?.classList.remove("hidden");
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeTour(); applyModal?.classList.add("hidden"); adminModal?.classList.add("hidden");
    $("editReviewModal")?.classList.add("hidden");
  }
});
renderReviews();
