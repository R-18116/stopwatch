const display = document.getElementById("display");
const startBtn = document.getElementById("startBtn");
const lapBtn = document.getElementById("lapBtn");
const resetBtn = document.getElementById("resetBtn");
const lapsEl = document.getElementById("laps");
const themeToggle = document.getElementById("themeToggle");

const lapCountEl = document.getElementById("lapCount");
const bestLapEl = document.getElementById("bestLap");
const avgLapEl = document.getElementById("avgLap");

const progressCircle = document.querySelector(".progress");
const CIRCUMFERENCE = 565;

let running = false;
let startTime = 0;
let elapsed = 0;
let rafId;
let laps = [];

// 🌙 Dark Mode
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

themeToggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
};

// Format Time
function format(ms) {
  const s = Math.floor(ms / 1000) % 60;
  const m = Math.floor(ms / 60000);
  const msPart = Math.floor(ms % 1000);
  return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}.${String(msPart).padStart(3,"0")}`;
}

// Update Progress Ring
function updateProgress(ms) {
  const progress = (ms % 60000) / 60000;
  progressCircle.style.strokeDashoffset =
    CIRCUMFERENCE - progress * CIRCUMFERENCE;
}

// Update Loop
function update(time) {
  if (!startTime) startTime = time;
  elapsed = time - startTime;
  display.textContent = format(elapsed);
  updateProgress(elapsed);
  rafId = requestAnimationFrame(update);
}

// Start / Pause
startBtn.onclick = () => {
  if (!running) {
    running = true;
    startBtn.textContent = "Pause";
    startTime = performance.now() - elapsed;
    rafId = requestAnimationFrame(update);
  } else {
    running = false;
    startBtn.textContent = "Start";
    cancelAnimationFrame(rafId);
  }
};

// Lap
lapBtn.onclick = () => {
  if (!running) return;
  navigator.vibrate?.(100);
  laps.push(elapsed);

  const li = document.createElement("li");
  li.textContent = `Lap ${laps.length}: ${format(elapsed)}`;
  lapsEl.prepend(li);

  updateAnalytics();
  localStorage.setItem("laps", JSON.stringify(laps));
};

// Analytics
function updateAnalytics() {
  lapCountEl.textContent = laps.length;

  const best = Math.min(...laps);
  const avg = laps.reduce((a,b)=>a+b,0) / laps.length;

  bestLapEl.textContent = format(best);
  avgLapEl.textContent = format(avg);
}

// Reset
resetBtn.onclick = () => {
  cancelAnimationFrame(rafId);
  running = false;
  elapsed = 0;
  startTime = 0;
  display.textContent = "00:00.000";
  progressCircle.style.strokeDashoffset = CIRCUMFERENCE;
  startBtn.textContent = "Start";
  laps = [];
  lapsEl.innerHTML = "";
  lapCountEl.textContent = "0";
  bestLapEl.textContent = "--";
  avgLapEl.textContent = "--";
  localStorage.removeItem("laps");
};

// Load Saved Laps
const saved = JSON.parse(localStorage.getItem("laps")) || [];
saved.forEach(time => {
  laps.push(time);
  const li = document.createElement("li");
  li.textContent = `Lap ${laps.length}: ${format(time)}`;
  lapsEl.appendChild(li);
});
if (laps.length) updateAnalytics();
