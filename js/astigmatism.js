/* =====================================
   ASTIGMATISM TEST – FIXED & FINAL FLOW
   ===================================== */

let currentEye = "LEFT"; // LEFT → RIGHT
let results = {
  LEFT: null,
  RIGHT: null
};

// Save original test HTML once
const originalTestHTML = document.querySelector(".container").innerHTML;

/* ---------- INITIAL SCREEN ---------- */
window.onload = function () {
  showInstruction();
};

/* ---------- INSTRUCTION SCREEN ---------- */
function showInstruction() {
  const eyeText =
    currentEye === "LEFT"
      ? "Please close your <b>left eye</b> and focus using your <b>right eye</b>."
      : "Please close your <b>right eye</b> and focus using your <b>left eye</b>.";

  document.querySelector(".container").innerHTML = `
    <h2>Astigmatism Test</h2>

    <p class="instruction">
      ${eyeText}<br>
      Focus on the center dot and observe the lines carefully.
    </p>

    <button class="btn primary" onclick="startTest()">
      Start Test
    </button>

    <p class="disclaimer">
      This is a screening test only, not a medical diagnosis.
    </p>
  `;
}

/* ---------- START TEST (NO RELOAD) ---------- */
function startTest() {
  document.querySelector(".container").innerHTML = originalTestHTML;
}

/* ---------- USER RESPONSE ---------- */
function userResponse(linesUnequal) {
  // Store result for current eye
  results[currentEye] = linesUnequal;

  if (currentEye === "LEFT") {
    currentEye = "RIGHT";
    showInstruction();
  } else {
    showFinalResult();
  }
}

/* ---------- FINAL RESULT ---------- */
function showFinalResult() {
  const leftResult = results.LEFT
    ? "Astigmatism suspected"
    : "No astigmatism detected";

  const rightResult = results.RIGHT
    ? "Astigmatism suspected"
    : "No astigmatism detected";

  const advice =
    results.LEFT || results.RIGHT
      ? "One or both eyes showed uneven line clarity. A professional eye examination is recommended."
      : "Both eyes showed uniform line clarity in this screening.";

  document.querySelector(".container").innerHTML = `
    <h2>Screening Result</h2>

    <p><b>Left Eye:</b> ${leftResult}</p>
    <p><b>Right Eye:</b> ${rightResult}</p>

    <p style="margin-top:16px;font-size:14px;color:#444;">
      ${advice}
    </p>

    <p class="disclaimer">
      This result is based on a vision screening and cannot replace a professional eye examination.
    </p>

    <a href="index.html"
       class="btn secondary"
       style="display:inline-block;margin-top:20px;text-decoration:none;">
      Back to tests
    </a>
  `;
}
