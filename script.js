// PRNG VIP logic with crypto seed + mulberry32 deterministic generator
// Rounds: 60s total. Reveal early at 20s (user wanted result 40s earlier).
(() => {
  const NUMBERS = [1,2,3,4,5,6];
  const SIZES = ["SMALL","BIG"];
  const COLORS = ["GREEN","RED","BLUE","YELLOW"];

  const totalSeconds = 60;
  const revealAt = 20; // shows preview at 20s -> that's 40s earlier than lock
  let roundTimer = null;
  let startTimestamp = null;
  let seedState = null;
  let currentResult = null; // store to ensure preview == final

  // DOM
  const numCard = document.getElementById('numCard');
  const sizeCard = document.getElementById('sizeCard');
  const colorCard = document.getElementById('colorCard');
  const countdownEl = document.getElementById('countdown');
  const startBtn = document.getElementById('startBtn');
  const autoStart = document.getElementById('autoStart');
  const notice = document.getElementById('notice');

  startBtn.addEventListener('click', startRound);

  function seedFromCrypto() {
    // Use window.crypto to generate a 128-bit seed
    const arr = new Uint32Array(4);
    window.crypto.getRandomValues(arr);
    // combine into single number seed using XORs and shifts for mulberry-like seed
    let s = (arr[0] ^ (arr[1] << 13) ^ arr[2] ^ (arr[3] >>> 7)) >>> 0;
    // ensure non-zero
    if (s === 0) s = 0x9e3779b9;
    return s;
  }

  // mulberry32 PRNG
  function mulberry32(a) {
    return function() {
      let t = (a += 0x6D2B79F5) >>> 0;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pickWithRng(arr, rng) {
    const idx = Math.floor(rng() * arr.length);
    return arr[idx];
  }

  function generateResult(seedOverride=null) {
    const seed = (seedOverride !== null) ? seedOverride : seedFromCrypto();
    const rng = mulberry32(seed);
    // mix multiple draws for extra unpredictability
    const number = pickWithRng(NUMBERS, rng);
    const size = pickWithRng(SIZES, rng);
    const color = pickWithRng(COLORS, rng);
    return {seed, number, size, color};
  }

  function applyVisuals(res, preview=false) {
    // Number
    numCard.textContent = res.number;
    // size
    sizeCard.textContent = res.size;
    // color
    colorCard.textContent = res.color;
    // color classes
    colorCard.classList.remove('color-green','color-red','color-blue','color-yellow');
    const colorClass = 'color-' + res.color.toLowerCase();
    colorCard.classList.add(colorClass);
    // add glow briefly for preview
    if (preview) {
      numCard.classList.add('glow');
      sizeCard.classList.add('glow');
      colorCard.classList.add('glow');
      setTimeout(()=> {
        numCard.classList.remove('glow');
        sizeCard.classList.remove('glow');
        colorCard.classList.remove('glow');
      }, 900);
    }
  }

  function startRound() {
    if (roundTimer) { clearInterval(roundTimer); roundTimer = null; }
    startBtn.disabled = true;
    // new seed per round from crypto for strong randomness
    seedState = seedFromCrypto();
    currentResult = null;
    startTimestamp = Date.now();

    // reset display
    numCard.textContent = '-';
    sizeCard.textContent = '-';
    colorCard.textContent = '-';
    colorCard.classList.remove('color-green','color-red','color-blue','color-yellow');

    let elapsed = 0;
    let shownPreview = false;

    // compute deterministic final result now and store it
    const finalRes = generateResult(seedState);
    currentResult = finalRes; // keep locked result

    // Start countdown tick every 1s, also update ms for smoothness
    roundTimer = setInterval(()=> {
      elapsed = Math.floor((Date.now() - startTimestamp) / 1000);
      const remaining = Math.max(0, totalSeconds - elapsed);
      countdownEl.textContent = remaining + 's';

      // If reached revealAt and preview not shown, show preview (same as final)
      if (!shownPreview && elapsed >= revealAt) {
        shownPreview = true;
        // Show preview (same values) but with a shimmer to indicate preview
        applyVisuals(currentResult, true);
        notice.textContent = 'Preview shown — final will lock at 00s';
      }

      // if time up -> lock final
      if (remaining <= 0) {
        clearInterval(roundTimer);
        roundTimer = null;
        // ensure final display is same
        applyVisuals(currentResult, false);
        notice.textContent = 'Final locked — seed: ' + currentResult.seed;
        startBtn.disabled = false;
        // auto restart?
        if (autoStart.checked) {
          // small delay before next auto-start
          setTimeout(() => { startRound(); }, 1400);
        }
      }
    }, 250); // more frequent tick for snappier countdown
  }

  // auto-start first round
  startRound();

  // expose for debugging in console if user opens devtools
  window.hackii = {
    generateResult,
    seedFromCrypto
  };
})();
