let main;

describe('Slot machine tests', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.resetModules();

    document.body.innerHTML = `
      <div id="creditsId"></div>
      <div id="resultId"></div>
      <button id="spinButtonId"></button>
      <img id="slotImageId" />
      <div id="track1"></div>
      <div id="track2"></div>
      <div id="track3"></div>
    `;

    global.requestAnimationFrame = (callback) => callback();

    main = require('../ui/main');

    main.GAME_STATE.gameState = main.STATES.IDLE;
    main.GAME_STATE.creditsLeft = 20;
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  // - When the game starts spinning, credits should decrease by 1 and show it in message

  test('startGame decreases credits by 1', () => {
    main.startGame();

    expect(main.GAME_STATE.creditsLeft).toBe(19);
    expect(document.getElementById('creditsId').innerHTML).toBe('19 CREDITS LEFT');
  });

  // - When the game is in SPINNING state, spin button should be disabled

  test('spin button is disabled while spinning', () => {
    main.startGame();

    expect(main.GAME_STATE.gameState).toBe(main.STATES.SPINNING);
    expect(document.getElementById('spinButtonId').disabled).toBe(true);
  });

  // - If SPIN is clicked multiple times quickly, only 1 credit should be discounted

  test('multiple fast spins only decrease 1 credit', () => {
    main.startGame();
    main.startGame();
    main.startGame();

    expect(main.GAME_STATE.creditsLeft).toBe(19);
  });

  // - If result is jackpot, it should add 5 credits and message must show JACKPOT image

  test('evaluateResult adds 5 credits and shows jackpot image', () => {
    main.startGame();
    main.evaluateResult([
      '../assets/seven.png',
      '../assets/seven.png',
      '../assets/seven.png'
    ]);

    expect(main.GAME_STATE.creditsLeft).toBe(24);
    expect(document.getElementById('creditsId').innerHTML).toBe('24 CREDITS LEFT');
    expect(document.getElementById('resultId').innerHTML).toContain(main.MESSAGES.jackpot);
  });

  // - If result is win, it should add 2 credits and show WIN

  test('evaluateResult adds 2 credits and shows win image', () => {
    main.evaluateResult([
      '../assets/seven.png',
      '../assets/seven.png',
      '../assets/bell.png'
    ]);

    expect(main.GAME_STATE.creditsLeft).toBe(22);
    expect(document.getElementById('creditsId').innerHTML).toBe('22 CREDITS LEFT');
    expect(document.getElementById('resultId').innerHTML).toContain(main.MESSAGES.win);
  });

  // - If result is lose, it should not add credits and show LOSE

  test('evaluateResult does not add credits and shows lose image', () => {
    main.startGame();
    main.evaluateResult([
      '../assets/cherry.png',
      '../assets/bell.png',
      '../assets/seven.png'
    ]);

    expect(main.GAME_STATE.creditsLeft).toBe(19);
    expect(document.getElementById('creditsId').innerHTML).toBe('19 CREDITS LEFT');
    expect(document.getElementById('resultId').innerHTML).toContain(main.MESSAGES.lose);
  });

  // - When credits are 0, it should show NO CREDITS LEFT

  test('shows NO CREDITS LEFT when credits are 0', () => {
    main.GAME_STATE.creditsLeft = 0;

    main.startGame();

    expect(document.getElementById('creditsId').innerHTML).toBe('NO CREDITS LEFT');
  });

  // - When credits are 0, the game should not start spinning

  test('does not start spinning when credits are 0', () => {
    main.GAME_STATE.creditsLeft = 0;

    main.startGame();

    expect(main.GAME_STATE.gameState).toBe(main.STATES.IDLE);
    expect(main.GAME_STATE.creditsLeft).toBe(0);
  });

  // - Credits should never become negative

  test('credits do not become negative', () => {
    main.GAME_STATE.creditsLeft = 0;

    main.startGame();

    expect(main.GAME_STATE.creditsLeft).toBe(0);
  });

  // - With 1 credit left, player should still be able to play

  test('allows playing with 1 credit left', () => {
    main.GAME_STATE.creditsLeft = 1;

    main.startGame();

    expect(main.GAME_STATE.creditsLeft).toBe(0);
    expect(main.GAME_STATE.gameState).toBe(main.STATES.SPINNING);
    expect(document.getElementById('creditsId').innerHTML).toBe('0 CREDITS LEFT');
  });

  // - At the start of a new spin, previous result message should be cleared

  test('starting a new spin clears previous result message', () => {
    const resultBox = document.getElementById('resultId');

    resultBox.innerHTML = `<img src="${main.MESSAGES.win}" class="result-img">`;
    resultBox.classList.add('show');

    main.startGame();

    expect(resultBox.innerHTML).toBe('');
    expect(resultBox.classList.contains('show')).toBe(false);
  });

  // - showResultImage should remove message automatically after 1800ms

  test('showResultImage removes message after 1800ms', () => {
    const resultBox = document.getElementById('resultId');

    main.showResultImage(main.MESSAGES.win);

    expect(resultBox.classList.contains('show')).toBe(true);
    expect(resultBox.innerHTML).toContain(main.MESSAGES.win);

    jest.advanceTimersByTime(1800);

    expect(resultBox.innerHTML).toBe('');
    expect(resultBox.classList.contains('show')).toBe(false);
  });

  // - Before the delay, reel should not be stopped

  test('stopReel does not stop before delay', () => {
    const track = document.getElementById('track1');

    main.stopReel(track, '../assets/seven.png', 1000);

    jest.advanceTimersByTime(999);

    expect(track.innerHTML).toBe('');
  });

  // - After the delay, reel should be stopped

  test('stopReel stops after delay', async () => {
    const track = document.getElementById('track1');

    const promise = main.stopReel(track, '../assets/seven.png', 1000);

    jest.advanceTimersByTime(1000);

    await expect(promise).resolves.toBe('../assets/seven.png');

    expect(track.querySelectorAll('.symbol').length).toBe(16);
    expect(track.querySelectorAll('.symbol-img').length).toBe(16);
    expect(track.style.transform).toBe('translateY(-1200px)');
  });

  // - createReelContent should create 20 symbols

  test('createReelContent creates 20 symbols', () => {
    const track = document.getElementById('track1');

    main.createReelContent(track);

    expect(track.querySelectorAll('.symbol').length).toBe(20);
    expect(track.querySelectorAll('.symbol-img').length).toBe(20);
  });

  // - fillFinalReel should create 15 random symbols + 1 final symbol

  test('fillFinalReel creates 16 symbols', () => {
    const track = document.getElementById('track1');

    main.fillFinalReel(track, '../assets/seven.png');

    expect(track.querySelectorAll('.symbol').length).toBe(16);
    expect(track.querySelectorAll('.symbol-img').length).toBe(16);
    expect(track.style.transform).toBe('translateY(-1200px)');
  });

  // - getRandomSymbol should always return a valid symbol

  test('getRandomSymbol returns a valid symbol', () => {
    const symbol = main.getRandomSymbol();

    expect(main.SYMBOLS).toContain(symbol);
  });
});