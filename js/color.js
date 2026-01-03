/* =================================
   COLOUR VISION – ISHIHARA SCREENING
   (PRODUCTION + REVIEW MODE)
   ================================= */

/* ---------- PLATES ---------- */
const PLATES = [
  { img: "assets/ishihara/12.jpg", answer: "12", options: ["12","17","40","nothing"] },
  { img: "assets/ishihara/18.webp", answer: "18", options: ["13","18","40","nothing"] },
  { img: "assets/ishihara/12.jpg", answer: "12", options: ["12","17","40","nothing"] },
  { img: "assets/ishihara/nul2.webp", answer: "nothing", options: ["96","70","45","nothing"] },
  { img: "assets/ishihara/7.webp", answer: "7", options: ["9","7","3","nothing"] },
  { img: "assets/ishihara/nulll.png", answer: "nothing", options: ["45","15","74","nothing"] },
  { img: "assets/ishihara/null.png",  answer: "nothing", options: ["45","10","74","nothing"] },
  { img: "assets/ishihara/8.webp",     answer: "8", options: ["3","8","5","nothing"] },
  { img: "assets/ishihara/42.webp",    answer: "42", options: ["3","42","8","nothing"] },
  { img: "assets/ishihara/74.webp",    answer: "74", options: ["21","74","45","nothing"] }
];

/* ---------- CONFIG ---------- */
const TOTAL_PLATES = Math.min(10, PLATES.length); // FIXED BUG
const PASS_RATIO = 0.7;

/* ---------- STATE ---------- */
let order = [];
let index = 0;
let correct = 0;
let history = [];

let reviewMode = false;
let reviewItem = null;

const app = document.getElementById("app");

/* ---------- UTIL ---------- */
const shuffle = arr => [...arr].sort(() => Math.random() - 0.5);

/* ---------- START SCREEN ---------- */
function showStart() {
  app.innerHTML = `
    <h2>Colour Vision Test</h2>

    <p class="instruction">
      Keep <b>both eyes open</b>.<br>
      Identify the number you see in the coloured circle.
    </p>

    <button class="option-btn primary-btn" onclick="startTest()" style="padding:10px 24px;border:none;border-radius:6px;background:#000;color:#fff;">
      Start Test
    </button>

    <p class="footer">
      Screening only – not a medical diagnosis.
    </p>
  `;
}

/* ---------- START TEST ---------- */
function startTest() {
  order = shuffle(PLATES).slice(0, TOTAL_PLATES);
  index = 0;
  correct = 0;
  history = [];
  reviewMode = false;
  reviewItem = null;
  showPlate();
}

/* ---------- SHOW PLATE ---------- */
function showPlate() {
  const p = reviewMode ? reviewItem : order[index];

  app.innerHTML = `
    <h2>Colour Vision</h2>

    <div class="plate">
      <img src="${p.img}" alt="Ishihara Plate">
    </div>

    <div class="options">
      ${(reviewMode ? p.options : shuffle(p.options)).map(opt => `
        <button class="option-btn"
                data-opt="${opt}"
                onclick="${reviewMode ? '' : `selectAnswer('${opt}')`}">
          ${opt === "nothing" ? "Nothing" : opt}
        </button>
      `).join("")}
    </div>

    <p class="footer">
      ${reviewMode
        ? `Reviewing plate ${reviewItem.round}`
        : `Plate ${index + 1} of ${TOTAL_PLATES}`}
    </p>

    ${reviewMode
      ? `<button class="primary-btn" onclick="showResult()"  style="padding:10px 24px;border:none;border-radius:6px;background:#000;color:#fff;">Back to Result</button>`
      : ``}
  `;

  if (reviewMode) highlightReview();
}

/* ---------- ANSWER ---------- */
function selectAnswer(choice) {
  const current = order[index];
  const isCorrect = choice === current.answer;
  if (isCorrect) correct++;

  history.push({
    round: index + 1,
    img: current.img,
    answer: current.answer,
    selected: choice,
    options: current.options,
    correct: isCorrect
  });

  index++;
  index < TOTAL_PLATES ? showPlate() : showResult();
}

/* ---------- RESULT ---------- */
function showResult() {
  const ratio = correct / TOTAL_PLATES;

  const title =
    ratio >= PASS_RATIO
      ? "Likely Normal Colour Vision"
      : "Possible Colour Vision Deficiency";

  app.innerHTML = `
    <h2>Result</h2>

    <p><b>Score:</b> ${correct} / ${TOTAL_PLATES}</p>
    <p><b>${title}</b></p>

    <div class="result-list">
      ${history.map(h => `
        <div class="result-line ${h.correct ? "correct" : "wrong"}"
            onclick="openReview(${h.round})">
          Plate ${h.round} — ${h.correct ? "Correct" : "Wrong"}
        </div>
      `).join("")}
    </div>

    <p class="instruction">
      Tap any plate to review your response.
    </p>

    <p class="footer">
      Screening only – not a diagnosis.
    </p>
  `;
}

/* ---------- REVIEW ---------- */
function openReview(roundNo) {
  reviewItem = history.find(h => h.round === roundNo);
  reviewMode = true;
  showPlate();
}

function highlightReview() {
  document.querySelectorAll(".option-btn").forEach(btn => {
    const opt = btn.dataset.opt;

    // GREEN → correct answer
    if (opt === reviewItem.answer) {
      btn.classList.add("correct");
    }

    // RED → what user selected (if wrong)
    if (opt === reviewItem.selected && opt !== reviewItem.answer) {
      btn.classList.add("wrong");
    }
  });
}

/* ---------- INIT ---------- */
showStart();
