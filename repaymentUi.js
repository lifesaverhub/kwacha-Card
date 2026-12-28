import {
  saveRepaymentSelection,
  loadRepaymentSelection,
  clearRepaymentSelection,
} from "./repaymentStorage.js";

const planInputs = document.querySelectorAll('input[name="repaymentPlan"]');
const amountInput = document.querySelector("#principalAmount");
const termInput = document.querySelector("#repaymentTerm");
const resetBtn = document.querySelector("#resetRepayment");

function getCurrentSelection() {
  const checkedPlan = document.querySelector('input[name="repaymentPlan"]:checked');
  return {
    plan: checkedPlan ? checkedPlan.value : "weekly",
    principalZmw: amountInput.value,
    termCount: termInput.value,
  };
}

function renderSchedulePreview(state) {
  const divisor = state.plan === "monthly" ? state.termCount : state.termCount;
  const installment = divisor > 0 ? (state.principalZmw / divisor).toFixed(2) : "0.00";
  const unit = state.plan === "monthly" ? "month" : "week";
  document.querySelector("#scheduleSummary").textContent =
    `Estimated ZMW ${installment} per ${unit} (${state.termCount} ${unit}s)`;
}

function hydrateForm() {
  const saved = loadRepaymentSelection({ plan: "weekly", principalZmw: 1500, termCount: 4 });

  planInputs.forEach((input) => {
    input.checked = input.value === saved.plan;
  });
  amountInput.value = saved.principalZmw;
  termInput.value = saved.termCount;
  renderSchedulePreview(saved);
}

function handleChange() {
  const current = getCurrentSelection();
  saveRepaymentSelection(current);
  renderSchedulePreview(loadRepaymentSelection(current));
}

planInputs.forEach((input) => input.addEventListener("change", handleChange));
amountInput.addEventListener("input", handleChange);
termInput.addEventListener("input", handleChange);

resetBtn?.addEventListener("click", () => {
  clearRepaymentSelection();
  hydrateForm();
});

hydrateForm();
