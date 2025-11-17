// =====================
// متغيرات اللعبة
// =====================
const cardIcons = ["🎮", "🎨", "🎭", "🎪", "🎯", "🎸", "🎺", "🎹"];

let cards = [];
let flipped = [];
let matched = [];
let moves = 0;
let time = 0;
let timerId = null;
let canFlip = true;
let gameState = "start";

// عناصر DOM
const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const winScreen = document.getElementById("win-screen");

const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const playAgainBtn = document.getElementById("play-again-btn");

const gridEl = document.getElementById("grid");
const timeDisplay = document.getElementById("time-display");
const movesDisplay = document.getElementById("moves-display");

const finalTime = document.getElementById("final-time");
const finalMoves = document.getElementById("final-moves");

// =====================
// وظائف مساعدة
// =====================

function showScreen(name) {
  startScreen.classList.remove("active");
  gameScreen.classList.remove("active");
  winScreen.classList.remove("active");

  if (name === "start") startScreen.classList.add("active");
  if (name === "playing") gameScreen.classList.add("active");
  if (name === "won") winScreen.classList.add("active");

  gameState = name;
}

function shuffle(array) {
  const arr = array.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

// =====================
// الأصوات (Web Audio)
// =====================
function playSound(type) {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;

  const audioContext = new AudioContext();

  if (type === "flip") {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.frequency.value = 400;
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.1
    );
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.1);
  } else if (type === "match") {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.frequency.value = 600;
    gain.gain.setValueAtTime(0.3, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.01,
      audioContext.currentTime + 0.2
    );
    osc.start(audioContext.currentTime);
    osc.stop(audioContext.currentTime + 0.2);
  } else if (type === "win") {
    const freqs = [523, 659, 784];
    freqs.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(audioContext.destination);
      osc.frequency.value = freq;
      const start = audioContext.currentTime + i * 0.15;
      gain.gain.setValueAtTime(0.3, start);
      gain.gain.exponentialRampToValueAtTime(0.01, start + 0.3);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }
}

// =====================
// إدارة التوقيت
// =====================
function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    time++;
    timeDisplay.textContent = formatTime(time);
  }, 1000);
}

function stopTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

// =====================
// تهيئة اللعبة
// =====================
function initGame() {
  const duplicated = [...cardIcons, ...cardIcons];
  const shuffled = shuffle(duplicated).map((icon, index) => ({
    id: index,
    icon,
  }));

  cards = shuffled;
  flipped = [];
  matched = [];
  moves = 0;
  time = 0;
  canFlip = true;

  timeDisplay.textContent = "0:00";
  movesDisplay.textContent = "0";

  renderGrid();
  showScreen("playing");
  startTimer();
}

// =====================
// عرض الشبكة
// =====================
function renderGrid() {
  gridEl.innerHTML = "";

  cards.forEach((card, index) => {
    const container = document.createElement("div");
    container.className = "card-container";
    container.dataset.index = index;

    const inner = document.createElement("div");
    inner.className = "card-inner";

    const back = document.createElement("div");
    back.className = "card-face card-back";
    back.textContent = "❓";

    const front = document.createElement("div");
    front.className = "card-face card-front";
    front.textContent = card.icon;

    inner.appendChild(back);
    inner.appendChild(front);
    container.appendChild(inner);

    container.addEventListener("click", () => handleCardClick(index));

    gridEl.appendChild(container);
  });
}

// =====================
// منطق قلب الكروت
// =====================
function handleCardClick(index) {
  if (!canFlip) return;
  if (flipped.includes(index)) return;
  if (matched.includes(index)) return;
  if (flipped.length === 2) return;

  playSound("flip");

  flipped.push(index);
  updateFlips();

  if (flipped.length === 2) {
    canFlip = false;
    moves++;
    movesDisplay.textContent = moves;

    const [first, second] = flipped;
    const firstIcon = cards[first].icon;
    const secondIcon = cards[second].icon;

    if (firstIcon === secondIcon) {
      // match
      playSound("match");
      matched.push(first, second);
      flipped = [];
      canFlip = true;
      updateFlips();
      checkWin();
    } else {
      // no match
      setTimeout(() => {
        flipped = [];
        updateFlips();
        canFlip = true;
      }, 900);
    }
  }
}

// تحديث حالة flip في الـ DOM
function updateFlips() {
  const cardContainers = document.querySelectorAll(".card-container");
  cardContainers.forEach((container, index) => {
    const inner = container.querySelector(".card-inner");
    const front = container.querySelector(".card-front");

    const isFlipped = flipped.includes(index) || matched.includes(index);
    if (isFlipped) {
      inner.classList.add("flipped");
    } else {
      inner.classList.remove("flipped");
    }

    if (matched.includes(index)) {
      front.classList.add("matched");
    } else {
      front.classList.remove("matched");
    }
  });
}

// =====================
// التحقق من الفوز
// =====================
function checkWin() {
  if (matched.length === cards.length && cards.length > 0) {
    stopTimer();
    playSound("win");

    finalTime.textContent = formatTime(time);
    finalMoves.textContent = moves;

    showScreen("won");
  }
}

// =====================
// الأحداث
// =====================
startBtn.addEventListener("click", () => {
  initGame();
});

restartBtn.addEventListener("click", () => {
  initGame();
});

playAgainBtn.addEventListener("click", () => {
  initGame();
});

// بدء من شاشة البداية
showScreen("start");
