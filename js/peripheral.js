/* ==========================================
   PERIPHERAL VISION SCREENING – PRODUCTION
   WITH CLINICAL REVIEW MODE
   ========================================== */

const TOTAL_DURATION = 30000;
const TOTAL_DOTS = 10;
const DOT_VISIBLE_TIME = 3000;

let hits = 0;
let shown = 0;

let history = [];
let reviewMode = false;
let reviewItem = null;

const app = document.getElementById("app");

/* ---------- START SCREEN ---------- */
function showStart() {
  hits = 0;
  shown = 0;
  history = [];
  reviewMode = false;

  app.innerHTML = `
    <div class="panel">
      <b>Peripheral Vision Test</b><br>
      Keep your eyes on the <span style="color:red;">red dot</span>.<br>
      Click black dots when you notice them.
    </div>

    <div class="fixation"></div>
  `;

  setTimeout(startTest, 2000);
}

/* ---------- START TEST ---------- */
function startTest() {
  const interval = TOTAL_DURATION / TOTAL_DOTS;

  const timer = setInterval(() => {
    if (shown >= TOTAL_DOTS) {
      clearInterval(timer);
      setTimeout(showResult, DOT_VISIBLE_TIME);
      return;
    }
    createDot();
  }, interval);
}

/* ---------- CREATE DOT ---------- */
function createDot() {
  shown++;

  const dot = document.createElement("div");
  dot.className = "dot";

  const w = window.innerWidth;
  const h = window.innerHeight;

  let x, y;
  do {
    x = Math.random() * w;
    y = Math.random() * h;
  } while (
    Math.abs(x - w / 2) < w * 0.15 &&
    Math.abs(y - h / 2) < h * 0.15
  );

  dot.style.left = x + "px";
  dot.style.top = y + "px";

  let clicked = false;

  dot.onclick = () => {
    if (!clicked) {
      clicked = true;
      hits++;
      dot.remove();
    }
  };

  app.appendChild(dot);

  setTimeout(() => {
    if (!clicked) {
      history.push({
        index: shown,
        x, y,
        hit: false
      });
    }
    dot.remove();
  }, DOT_VISIBLE_TIME);

  history.push({
    index: shown,
    x, y,
    hit: true
  });
}

/* ---------- RESULT ---------- */
function showResult() {
  app.innerHTML = `
    <div class="panel">
      <b>Screening Result</b><br><br>
      Dots detected: ${hits} / ${TOTAL_DOTS}<br>
      ${interpret(hits)}<br><br>

      <div class="result-list">
        ${history.map(h => `
          <div class="round-line ${h.hit ? "correct" : "wrong"}"
              onclick="openReview(${h.index})">
            Dot ${h.index} — ${h.hit ? "Detected" : "Missed"}
          </div>
        `).join("")}
      </div>

      <small>
        Tap any dot to review.
      </small>
    </div>
  `;
}

function interpret(score) {
  if (score >= 8) return "Peripheral vision appears normal";
  if (score >= 5) return "Borderline peripheral sensitivity";
  return "Reduced peripheral sensitivity suspected";
}

/* ---------- REVIEW ---------- */
function openReview(index) {
  reviewMode = true;
  reviewItem = history.find(h => h.index === index);

  app.innerHTML = `
    <div class="panel">
      <b>Review – Dot ${reviewItem.index}</b>
    </div>

    <div class="fixation"></div>

    <div class="dot review-dot ${reviewItem.hit ? "correct" : "wrong"}"
         style="left:${reviewItem.x}px; top:${reviewItem.y}px;"></div>

    <button class="primary"
            style="position:fixed;bottom:20px;left:50%;transform:translateX(-50%)"
            onclick="showResult()" style="padding:10px 24px;border:none;border-radius:6px;background:#000;color:#fff;">
      Back to Results
    </button>
  `;
}

/* ---------- INIT ---------- */
showStart();