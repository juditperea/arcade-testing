const ASSET_PATH = 'assets/';

const cherry = ASSET_PATH + 'cherry.png';
const dice = ASSET_PATH + 'dice.png';
const orange = ASSET_PATH + 'orange.png';
const seven = ASSET_PATH + 'seven.png';
const q = ASSET_PATH + 'q.png';
const bell = ASSET_PATH + 'bell.png';
const lose = ASSET_PATH + 'lose.png';
const win = ASSET_PATH + 'win.png';
const jackpot = ASSET_PATH + 'jackpot.png';
const slotMachine = ASSET_PATH + 'slot.png';

const STATES = {
  IDLE: 'IDLE',
  SPINNING: 'SPINNING',
  RESULT: 'RESULT'
}

const SYMBOLS = [cherry, orange, dice, seven, q, bell];

const MESSAGES = {
  lose,
  win,
  jackpot
}

const creditsBox = document.getElementById('creditsId');
const resultBox = document.getElementById('resultId');
const spinButton = document.getElementById('spinButtonId');
const slotImg = document.getElementById('slotImageId');

const track1 = document.getElementById('track1');
const track2 = document.getElementById('track2');
const track3 = document.getElementById('track3');

const reelTracks = [track1, track2, track3];

const SYMBOL_HEIGHT = 80;
const RESULT_MESSAGE_DELAY = 300;

const GAME_STATE = {
  gameState: STATES.IDLE,
  creditsLeft: 20
}

let resultTimeout = null

function createReelContent(track) {
  track.innerHTML = '';

  for (let i = 0; i < 20; i++) {
    const symbol = SYMBOLS[i % SYMBOLS.length];

    const div = document.createElement('div');
    div.className = 'symbol';

    const img = document.createElement('img');
    img.src = symbol;
    img.className = 'symbol-img';

    div.appendChild(img);
    track.appendChild(div);
  }
}

function showCredits() {
  creditsBox.innerHTML = GAME_STATE.creditsLeft + ' CREDITS LEFT';
}

function getRandomSymbol() {
  return SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)];
}

function fillFinalReel(track, finalSymbol) {
  track.innerHTML = '';

  const allSymbols = [];

  for (let i = 0; i < 15; i++) {
    allSymbols.push(getRandomSymbol());
  }

  allSymbols.push(finalSymbol);

  for (let i = 0; i < allSymbols.length; i++) {
    const currentSymbol = allSymbols[i];

    const div = document.createElement('div');
    div.className = 'symbol';

    const img = document.createElement('img');
    img.src = currentSymbol;
    img.className = 'symbol-img';

    div.appendChild(img);
    track.appendChild(div);
  }

  const finalIndex = allSymbols.length - 1;
  track.style.transform = `translateY(-${finalIndex * SYMBOL_HEIGHT}px)`;
}

function showResultImage(imageSrc) {
  clearTimeout(resultTimeout);

  resultBox.innerHTML = `<img src="${imageSrc}" class="result-img">`;
  resultBox.classList.add('show');

  resultTimeout = setTimeout(() => {
    resultBox.classList.remove('show');
    resultBox.innerHTML = '';
  }, 1800);
}

function evaluateResult(centerRow) {
  const [a, b, c] = centerRow;

  if (a === b && b === c) {
    GAME_STATE.creditsLeft += 5;
    showResultImage(MESSAGES.jackpot);
  } else if (a === b || b === c || a === c) {
    GAME_STATE.creditsLeft += 2;
    showResultImage(MESSAGES.win);
  } else {
    showResultImage(MESSAGES.lose);
  }

  showCredits();
}

function stopReel(track, finalSymbol, delay) {
  return new Promise((resolve) => {
    setTimeout(() => {
      fillFinalReel(track, finalSymbol);
      resolve(finalSymbol);
    }, delay);
  });
}

async function startGame() {
  if (GAME_STATE.gameState === STATES.SPINNING) return;

  if (GAME_STATE.creditsLeft <= 0) {
    creditsBox.innerHTML = 'NO CREDITS LEFT';
    return;
  }

  GAME_STATE.gameState = STATES.SPINNING;
  GAME_STATE.creditsLeft--;
  showCredits();

  resultBox.classList.remove('show');
  resultBox.innerHTML = '';

  spinButton.disabled = true;

  reelTracks.forEach((track) => {
    createReelContent(track);
    track.style.transition = 'none';
    track.style.transform = 'translateY(0)';
  });

  requestAnimationFrame(() => {
    reelTracks.forEach((track) => {
      track.style.transition = 'transform 2s linear';
      track.style.transform = `translateY(-${18 * SYMBOL_HEIGHT}px)`;
    });
  });

  const final1 = getRandomSymbol();
  const final2 = getRandomSymbol();
  const final3 = getRandomSymbol();

  const center1Promise = stopReel(track1, final1, 1400);
  const center2Promise = stopReel(track2, final2, 1600);
  const center3Promise = stopReel(track3, final3, 1800);

  const centerRow = await Promise.all([
    center1Promise,
    center2Promise,
    center3Promise
  ]);

  setTimeout(() => {
    evaluateResult(centerRow);

    GAME_STATE.gameState = STATES.RESULT;
    spinButton.disabled = false;
  }, RESULT_MESSAGE_DELAY);
}

window.onload = () => {
  slotImg.src = slotMachine;
  showCredits();
  createReelContent(track1);
  createReelContent(track2);
  createReelContent(track3);
}

window.startGame = startGame;

if (typeof module !== 'undefined') {
  module.exports = {
    STATES,
    SYMBOLS,
    MESSAGES,
    GAME_STATE,
    createReelContent,
    showCredits,
    getRandomSymbol,
    fillFinalReel,
    showResultImage,
    evaluateResult,
    stopReel,
    startGame
  }
}