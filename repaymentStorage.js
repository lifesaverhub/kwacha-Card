const STORAGE_KEY = "kwacha_card_repayment_v1";

export function saveRepaymentSelection(selection) {
  const payload = {
    plan: selection.plan === "monthly" ? "monthly" : "weekly",
    principalZmw: Number(selection.principalZmw) || 0,
    termCount: Number(selection.termCount) || 1,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadRepaymentSelection(defaults = {}) {
  const fallback = {
    plan: defaults.plan === "monthly" ? "monthly" : "weekly",
    principalZmw: Number(defaults.principalZmw) || 1000,
    termCount: Number(defaults.termCount) || 4,
    updatedAt: null,
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;

    const parsed = JSON.parse(raw);
    const plan = parsed.plan === "monthly" || parsed.plan === "weekly"
      ? parsed.plan
      : fallback.plan;
    const principalZmw = Number.isFinite(Number(parsed.principalZmw)) && Number(parsed.principalZmw) > 0
      ? Number(parsed.principalZmw)
      : fallback.principalZmw;
    const termCount = Number.isFinite(Number(parsed.termCount)) && Number(parsed.termCount) > 0
      ? Number(parsed.termCount)
      : fallback.termCount;

    return {
      plan,
      principalZmw,
      termCount,
      updatedAt: parsed.updatedAt || null,
    };
  } catch {
    return fallback;
  }
}

export function clearRepaymentSelection() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors on restricted browsers
  }
}
