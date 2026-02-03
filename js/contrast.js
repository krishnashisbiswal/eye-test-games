/* ==========================================
   CONTRAST SENSITIVITY – FINAL TUNED VERSION
   (WITH LANDOLT-C STYLE REVIEW)
   ========================================== */

const DIRECTIONS = [
  { name: "up", angle: 270, label: "⬆️" },
  { name: "up-right", angle: 315, label: "↗️" },
  { name: "right", angle: 0, label: "➡️" },
  { name: "down-right", angle: 45, label: "↘️" },
  { name: "down", angle: 90, label: "⬇️" },
  { name: "down-left", angle: 135, label: "↙️" },
  { name: "left", angle: 180, label: "⬅️" },
  { name: "up-left", angle: 225, label: "↖️" }
];

/* ===============================
   OPACITY LEVELS (10 ROUNDS)
   =============================== */
const OPACITY_LEVELS = [
  1.00, 0.72, 0.64, 0.56, 0.48,
  0.30, 0.20, 0.10, 0.05, 0.02
];

/* Stroke width reduction */
function strokeForRound(r) {
  if (r <= 7) return 12;
  if (r === 8) return 10;
  return 8;
}

/* ========= STATE ========= */
let eye = "LEFT";
let round = 0;
let opacity = OPACITY_LEVELS[0];
let lastCorrectOpacity = OPACITY_LEVELS[0];
let currentDir = null;

let history = { LEFT: [], RIGHT: [] };

let reviewMode = false;
let reviewItem = null;

const app = document.getElementById("app");

/* ---------- START ---------- */
function showStart() {
  app.innerHTML = `
    <h2>Contrast Sensitivity</h2>
    <p class="instruction">
      ${eye === "LEFT"
        ? "Close your <b>left eye</b> and use your <b>right eye</b>."
        : "Close your <b>right eye</b> and use your <b>left eye</b>."}
    </p>
    <button class="primary" onclick="startTest()"style="padding:10px 24px;border:none;border-radius:6px;background:#000;color:#fff;">Start Test</button>
    <p class="footer">Screening only – not a diagnosis.</p>
  `;
}

/* ---------- START TEST ---------- */
function startTest() {
  round = 0;
  opacity = OPACITY_LEVELS[0];
  lastCorrectOpacity = OPACITY_LEVELS[0];
  history[eye] = [];
  reviewMode = false;
  nextStimulus();
}

/* ---------- SHOW ---------- */
function nextStimulus() {
  currentDir = DIRECTIONS[Math.floor(Math.random() * DIRECTIONS.length)];
  renderStimulus();
}

function renderStimulus() {
  const stroke = strokeForRound(round);

  app.innerHTML = `
    <h2>Contrast Sensitivity</h2>
    <p class="instruction">
      ${reviewMode ? `Review – Round ${reviewItem.round}` : `Round ${round + 1} of 10`}
    </p>

    <div class="landolt-area">
      <div class="landolt"
        style="
          --angle:${currentDir.angle}deg;
          --opacity:${opacity};
          border-width:${stroke}px;">
      </div>

      ${DIRECTIONS.map(d => `
        <button class="arrow ${d.name}"
          onclick="${reviewMode ? '' : `answer('${d.name}')`}">
          ${d.label}
        </button>
      `).join("")}
    </div>

    ${reviewMode
      ? `<button class="primary" onclick="showResult()" style="padding:10px 24px;border:none;border-radius:6px;background:#000;color:#fff;">Back to Results</button>`
      : `<p class="footer">Select the opening direction</p>`}
  `;

  if (reviewMode) highlightReview();
}

/* ---------- ANSWER ---------- */
function answer(choice) {
  const correct = choice === currentDir.name;

  history[eye].push({
    round: round + 1,
    expected: currentDir.name,
    selected: choice,
    opacity,
    stroke: strokeForRound(round),
    angle: currentDir.angle,
    correct
  });

  if (correct) lastCorrectOpacity = opacity;

  round++;

  if (round >= OPACITY_LEVELS.length) {
    finishEye();
    return;
  }

  opacity = OPACITY_LEVELS[round];
  nextStimulus();
}

/* ---------- FINISH EYE ---------- */
function finishEye() {
  if (eye === "LEFT") {
    eye = "RIGHT";
    showStart();
  } else {
    showResult();
  }
}

/* ---------- RESULT ---------- */
function showResult() {
  app.innerHTML = `
    <h2>Contrast Sensitivity Result</h2>

    <div class="result-columns">
      ${renderEye("LEFT")}
      ${renderEye("RIGHT")}
    </div>

    <p class="instruction">
      Tap any round to review the response.
    </p>

    <p class="footer">
      Screening only – not a diagnosis.
    </p>
  `;
}

function renderEye(which) {
  return `
    <div class="eye-col">
      <h3>${which} Eye</h3>
      ${history[which].map(h => `
        <div class="round-line ${h.correct ? "correct" : "wrong"}"
             onclick="openReview('${which}',${h.round})">
          Round ${h.round} — ${h.correct ? "Correct" : "Wrong"}
        </div>
      `).join("")}
    </div>
  `;
}

/* ---------- REVIEW ---------- */
function openReview(whichEye, roundNo) {
  reviewMode = true;
  eye = whichEye;
  reviewItem = history[whichEye].find(h => h.round === roundNo);

  currentDir = {
    name: reviewItem.expected,
    angle: reviewItem.angle
  };
  opacity = reviewItem.opacity;

  renderStimulus();
}

function highlightReview() {
  document.querySelectorAll(".arrow").forEach(btn => {
    const dir = btn.classList[1];

    if (dir === reviewItem.expected) {
      btn.classList.add("correct");
    }

    if (dir === reviewItem.selected && !reviewItem.correct) {
      btn.classList.add("wrong");
    }

    btn.disabled = true;
  });
}

/* ---------- INIT ---------- */
showStart();
