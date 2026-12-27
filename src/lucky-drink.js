import cards from './cocktail-data.json';

// One lucky pour per calendar day: the draw is kept for today so re-opening the
// journal shows the same cup, while "换一杯" simply replaces today's pick.
const STORE = 'tomorrow-lucky-drink';
const pad = n => String(n).padStart(2, '0');
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const todayLabel = () => {
  const d = new Date();
  return `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
};

function readToday() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && saved.day === todayKey() && Number.isInteger(saved.index) && cards[saved.index]) return saved.index;
  } catch {}
  return null;
}
function writeToday(index) {
  try { localStorage.setItem(STORE, JSON.stringify({ day: todayKey(), index })); } catch {}
}

export function createLuckyDraw({ onOpen, onAnnounce } = {}) {
  const $ = s => document.querySelector(s);
  const panel = $('#lucky-draw'), stage = $('#lucky-stage'),
    no = $('#lucky-no'), name = $('#lucky-name'), en = $('#lucky-en'), note = $('#lucky-note'),
    date = $('#lucky-date'), openBtn = $('#lucky-open'), again = $('#lucky-again');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let current = null, pending = null, rolling = false, frame = 0, lastFlip = 0;

  const paint = i => {
    const [number, title, english, flavor] = cards[i];
    no.textContent = 'No.' + pad(number);
    name.textContent = title;
    en.textContent = english;
    note.textContent = flavor;
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    rolling = false;
    stage.classList.remove('rolling');
  };

  const land = () => {
    const i = pending, wasRolling = rolling;
    stop();
    current = i;
    pending = null;
    paint(i);
    writeToday(i);
    openBtn.disabled = false;
    stage.classList.remove('landed');
    void stage.offsetWidth; // restart the landing animation
    stage.classList.add('landed');
    if (wasRolling && onAnnounce) onAnnounce(`今日幸运酒 · ${cards[i][1]}`);
  };

  function pick() {
    let i = Math.floor(Math.random() * cards.length);
    if (cards.length > 1 && i === current) i = (i + 1 + Math.floor(Math.random() * (cards.length - 1))) % cards.length;
    return i;
  }

  function draw(animate = true) {
    stop();
    const target = pick();
    if (!animate || reduced.matches) {
      pending = target;
      land();
      return;
    }
    pending = target;
    rolling = true;
    openBtn.disabled = true;
    stage.classList.add('rolling');
    stage.classList.remove('landed');
    const start = performance.now(), span = 1250;
    lastFlip = 0;
    const tick = now => {
      const t = Math.min(1, (now - start) / span);
      if (t >= 1) { land(); return; }
      // The reel starts fast and eases out, slowing until it settles on the pick.
      const gap = 48 + 360 * t * t * t;
      if (now - lastFlip > gap) {
        lastFlip = now;
        let preview = target;
        if (t < .96) { preview = Math.floor(Math.random() * cards.length); if (preview === current) preview = target; }
        paint(preview);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  }

  // Called whenever the panel is shown.
  function reveal() {
    date.textContent = todayLabel();
    if (current !== null) { paint(current); stage.classList.remove('landed'); void stage.offsetWidth; stage.classList.add('landed'); return; }
    const saved = readToday();
    if (saved !== null) {
      current = saved; paint(saved); openBtn.disabled = false;
      stage.classList.add('landed');
    } else {
      draw(true);
    }
  }

  // Closing the panel mid-roll settles on the chosen cup instead of freezing halfway.
  function pause() {
    if (rolling && pending !== null) land();
  }

  openBtn.disabled = true;
  openBtn.onclick = () => {
    if (current === null) return;
    pause();
    if (onOpen) onOpen(current);
  };
  again.onclick = () => draw(true);

  return { reveal, pause };
}
