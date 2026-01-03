/* ========= CONFIG ========= */
const DIRECTIONS = [
  ["up",270],["up-right",315],["right",0],["down-right",45],
  ["down",90],["down-left",135],["left",180],["up-left",225]
];

const START_SIZE = 26;
const STEP1 = 2;
const STEP2 = 0.5;
const MAX_ATTEMPTS = 15;

/* ========= STATE ========= */
let eye = "LEFT";
let size, attempts, wrong, current;
let reviewMode = false;
let reviewData = null;

let history = { LEFT: [], RIGHT: [] };

const app = document.getElementById("app");

/* ========= SCREENS ========= */
function instruction(){
  app.innerHTML = `
    <h2>Visual Acuity</h2>
    <div class="instructions">
      Cover your <b>${eye==="LEFT"?"right":"left"}</b> eye.<br>
      Keep device at arm's length.
    </div>
    <button class="primary" onclick="start()">Start</button>
  `;
}

function testUI(){
  app.innerHTML = `
    <h2>${eye} Eye ${reviewMode ? "Review" : "Test"}</h2>
    <div class="test-area">
      <div class="optotype">
        <div id="landolt"></div>
      </div>
      <div class="pad">
        ${DIRECTIONS.map(d=>`
          <button class="dir ${d[0]}"
                  onclick="${reviewMode ? '' : `answer('${d[0]}')`}">
            ${arrow(d[0])}
          </button>
        `).join("")}
      </div>
    </div>
    <div id="status" class="status"></div>
    ${reviewMode ? `<button class="primary" onclick="finalResult()">Back to Results</button>` : ``}
  `;

  reviewMode ? renderReview() : render();
}

/* ========= FLOW ========= */
function start(){
  size = START_SIZE;
  attempts = 0;
  wrong = 0;
  history[eye] = [];
  reviewMode = false;
  testUI();
}

function startRight(){
  eye = "RIGHT";
  start();
}

function switchEye(){
  app.innerHTML = `
    <h2>Next Step</h2>
    <div class="instructions">
      Now cover your <b>left</b> eye.
    </div>
    <button class="primary" onclick="startRight()">Start Right Eye</button>
  `;
}

/* ========= RENDER ========= */
function render(){
  current = DIRECTIONS[Math.floor(Math.random()*8)];
  drawLandolt(current[1], size);

  document.getElementById("status").textContent =
    `Attempt ${attempts+1} / ${MAX_ATTEMPTS}`;
}

function drawLandolt(angle, s){
  const c = document.getElementById("landolt");
  c.style.width = s+"px";
  c.style.height = s+"px";
  c.style.border = Math.max(1,s/5)+"px solid #000";
  c.style.transform = `rotate(${angle}deg)`;
  c.style.setProperty("--gap",Math.max(2,s/5)+"px");
}

/* ========= ANSWER ========= */
function answer(dir){
  attempts++;
  const step = attempts<=10 ? STEP1 : STEP2;
  const correct = dir === current[0];

  history[eye].push({
    round: attempts,
    size,
    expected: current[0],
    answered: dir,
    correct
  });

  if(correct) size -= step;
  else wrong++;

  if(attempts===MAX_ATTEMPTS || wrong>=5){
    eye==="LEFT" ? switchEye() : finalResult();
    return;
  }
  render();
}

/* ========= RESULT ========= */
function finalResult(){
  app.innerHTML = `
    <h2>Result</h2>

    <div class="result-columns">
      ${renderEye("LEFT")}
      ${renderEye("RIGHT")}
    </div>

    <p class="note">
      Tap any round to review the response.
    </p>

    <p class="note">
      Screening only. Not a medical diagnosis.
    </p>
  `;
}

function renderEye(which){
  return `
    <div class="eye-col">
      <h3>${which} Eye</h3>
      ${history[which].map(h => `
        <div class="round-line ${h.correct ? "correct" : "wrong"}"
             onclick="openReview('${which}', ${h.round})">
          Round ${h.round} — ${h.correct ? "Correct" : "Wrong"}
        </div>
      `).join("")}
    </div>
  `;
}

/* ========= REVIEW ========= */
function openReview(whichEye, roundNo){
  reviewMode = true;
  eye = whichEye;
  reviewData = history[whichEye].find(h=>h.round===roundNo);

  testUI();
}

function renderReview(){
  drawLandolt(
    DIRECTIONS.find(d=>d[0]===reviewData.expected)[1],
    reviewData.size
  );

  document.getElementById("status").textContent =
    `Round ${reviewData.round} review`;

  document.querySelectorAll(".dir").forEach(btn=>{
    const d = btn.classList[1];
    if(d===reviewData.expected) btn.classList.add("correct");
    if(d===reviewData.answered && !reviewData.correct)
      btn.classList.add("wrong");
  });
}

/* ========= UTIL ========= */
function arrow(d){
  return {
    up:"⬆️","up-right":"↗️","right":"➡️","down-right":"↘️",
    down:"⬇️","down-left":"↙️","left":"⬅️","up-left":"↖️"
  }[d];
}

/* ========= START ========= */
instruction();
