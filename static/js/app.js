/* ── Sample report data ──────────────────────────────────────────────────── */
const SAMPLES = {
  cbc: `Patient: Jane Smith    Age: 38    Sex: Female
Date: 10-Jul-2026

COMPLETE BLOOD COUNT (CBC)
---------------------------
Haemoglobin      : 10.4 g/dL     [Ref: 12.0 – 16.0]   LOW
RBC Count        : 3.8 million/µL [Ref: 4.2 – 5.4]     LOW
WBC Count        : 11,800 /µL    [Ref: 4,500 – 11,000] HIGH
Neutrophils      : 72%           [Ref: 40 – 70%]       HIGH
Lymphocytes      : 21%           [Ref: 20 – 40%]       Normal
Platelets        : 148,000 /µL   [Ref: 150,000 – 400,000] Borderline Low
MCV              : 72 fL         [Ref: 80 – 100]       LOW
MCH              : 24 pg         [Ref: 27 – 33]        LOW`,

  lipid: `Patient: Robert Jones    Age: 52    Sex: Male
Date: 10-Jul-2026

LIPID PANEL
-----------
Total Cholesterol : 238 mg/dL    [Desirable: <200]     HIGH
LDL Cholesterol   : 158 mg/dL    [Optimal: <100]       HIGH
HDL Cholesterol   : 36 mg/dL     [Desirable: >40]      LOW
Triglycerides     : 210 mg/dL    [Normal: <150]        HIGH
VLDL              : 42 mg/dL     [Normal: 2-30]        HIGH
Cholesterol/HDL Ratio: 6.6       [Desirable: <5]       HIGH`,

  thyroid: `Patient: Priya Mehta    Age: 34    Sex: Female
Date: 10-Jul-2026

THYROID FUNCTION TEST (TFT)
---------------------------
TSH (Thyroid Stimulating Hormone) : 7.82 µIU/mL  [Ref: 0.4 – 4.0]  HIGH
Free T4 (FT4)                     : 0.7 ng/dL    [Ref: 0.8 – 1.8]  LOW
Free T3 (FT3)                     : 2.4 pg/mL    [Ref: 2.3 – 4.2]  Normal (low end)
Anti-TPO Antibody                 : 320 IU/mL    [Ref: <35]        HIGH
Anti-Thyroglobulin                : 210 IU/mL    [Ref: <115]       HIGH`,

  diabetes: `Patient: Carlos Rivera    Age: 58    Sex: Male
Date: 10-Jul-2026

DIABETES PANEL
--------------
Fasting Blood Glucose  : 148 mg/dL   [Normal: 70-100, Pre-DM: 100-125, DM: ≥126]  HIGH
Post-Prandial Glucose  : 218 mg/dL   [Normal: <140, Pre-DM: 140-199, DM: ≥200]    HIGH
HbA1c (Glycated Hb)    : 8.2%        [Normal: <5.7%, Pre-DM: 5.7-6.4%, DM: ≥6.5%] HIGH
Fasting Insulin        : 22 µIU/mL   [Normal: 2-25]                               Borderline High
HOMA-IR                : 7.9         [Normal: <2.5]                                HIGH (Insulin Resistance)
Urine Microalbumin     : 42 mg/L     [Normal: <30]                                 HIGH`,
};

/* ── DOM refs ────────────────────────────────────────────────────────────── */
const reportTextEl  = document.getElementById("report-text");
const langEl        = document.getElementById("language");
const explainBtn    = document.getElementById("explain-btn");
const btnText       = explainBtn.querySelector(".btn-text");
const spinner       = document.getElementById("spinner");
const outputBody    = document.getElementById("output-body");
const copyBtn       = document.getElementById("copy-btn");
const charCountEl   = document.getElementById("char-count");

/* ── Character counter ───────────────────────────────────────────────────── */
reportTextEl.addEventListener("input", () => {
  const len = reportTextEl.value.length;
  charCountEl.textContent = `${len.toLocaleString()} / 8,000`;
  charCountEl.classList.toggle("warn", len > 7500);
});

/* ── Sample chips ─────────────────────────────────────────────────────────── */
document.querySelectorAll(".chip[data-sample]").forEach(chip => {
  chip.addEventListener("click", () => {
    const key = chip.dataset.sample;
    if (SAMPLES[key]) {
      reportTextEl.value = SAMPLES[key];
      reportTextEl.dispatchEvent(new Event("input"));
      reportTextEl.focus();
    }
  });
});

/* ── Copy button ─────────────────────────────────────────────────────────── */
copyBtn.addEventListener("click", () => {
  const text = outputBody.innerText.trim();
  if (!text) return;
  navigator.clipboard.writeText(text).then(() => {
    copyBtn.textContent = "✓ Copied";
    setTimeout(() => {
      copyBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> Copy`;
    }, 2000);
  });
});

/* ── Explain ─────────────────────────────────────────────────────────────── */
explainBtn.addEventListener("click", async () => {
  const reportText = reportTextEl.value.trim();
  if (!reportText) {
    showError("Please paste your medical report text first.");
    return;
  }
  if (reportText.length > 8000) {
    showError("Report text exceeds 8,000 characters. Please shorten it.");
    return;
  }

  setLoading(true);
  clearOutput();

  try {
    const res = await fetch("/explain", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ report_text: reportText, language: langEl.value }),
    });

    const data = await res.json();

    if (!res.ok || data.error) {
      showError(data.error || "An unexpected error occurred. Please try again.");
    } else {
      showExplanation(data.explanation);
    }
  } catch (err) {
    showError("Network error. Please check your connection and try again.");
  } finally {
    setLoading(false);
  }
});

/* ── Helpers ─────────────────────────────────────────────────────────────── */
function setLoading(on) {
  explainBtn.disabled = on;
  spinner.classList.toggle("hidden", !on);
  btnText.textContent = on ? "Analysing…" : "Explain My Report";
}

function clearOutput() {
  outputBody.innerHTML = "";
  copyBtn.disabled = true;
}

function showExplanation(text) {
  // Lightly format the text: bold numbered headings
  const formatted = text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/^(\d+\.\s.+)/gm, '<span class="section-title">$1</span>');

  const div = document.createElement("div");
  div.className = "explanation";
  div.innerHTML = formatted;
  outputBody.appendChild(div);
  copyBtn.disabled = false;
}

function showError(msg) {
  outputBody.innerHTML = `
    <div class="error-msg">
      <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
      </svg>
      <span>${escapeHtml(msg)}</span>
    </div>`;
}

function escapeHtml(str) {
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
