/**
 * PassCraft AI — app.js
 * Generates meaningful, human-readable passwords from a user's word.
 * Every password visibly contains the original input word.
 */

/* ══ DOM ══ */
const wordInput    = document.getElementById('wordInput');
const generateBtn  = document.getElementById('generateBtn');
const regenBtn     = document.getElementById('regenBtn');
const clearBtn     = document.getElementById('clearBtn');
const copyAllBtn   = document.getElementById('copyAllBtn');
const lengthSlider = document.getElementById('lengthSlider');
const lenVal       = document.getElementById('lenVal');
const togSymbols   = document.getElementById('togSymbols');
const togNumbers   = document.getElementById('togNumbers');
const togCaps      = document.getElementById('togCaps');
const loaderZone   = document.getElementById('loaderZone');
const resultsZone  = document.getElementById('resultsZone');
const catContainer = document.getElementById('catContainer');
const resCount     = document.getElementById('resCount');
const toast        = document.getElementById('toast');
const toastText    = document.getElementById('toastText');

/* ══ TOGGLE STATE ══ */
const opts = { symbols: true, numbers: true, caps: true };
[togSymbols, togNumbers, togCaps].forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.id.replace('tog', '').toLowerCase();
    // Map 'caps' -> 'caps', 'symbols' -> 'symbols', 'numbers' -> 'numbers'
    const keyMap = { togsymbols: 'symbols', tognumbers: 'numbers', togcaps: 'caps' };
    const k = keyMap[btn.id.toLowerCase()];
    opts[k] = !opts[k];
    btn.classList.toggle('active', opts[k]);
    // Prevent all off
    if (!opts.symbols && !opts.numbers && !opts.caps) {
      opts[k] = true;
      btn.classList.add('active');
      showToast('At least one option must stay on.');
    }
  });
});

/* ══ SECURE RANDOM ══ */
function rand(max) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] % max;
}
function pick(arr) { return arr[rand(arr.length)]; }
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ══ WORD PROCESSING ══ */
function processWord(raw) {
  const clean    = raw.trim() || 'pass';
  const lower    = clean.toLowerCase();
  const upper    = clean.toUpperCase();
  const title    = clean[0].toUpperCase() + clean.slice(1).toLowerCase();
  const cap1     = clean[0].toUpperCase() + clean.slice(1);
  return { raw: clean, lower, upper, title, cap1 };
}

/* ══ VOCABULARY POOLS ══ */
const YEARS    = ['2024','2025','2026','2027'];
const NUMS     = ['123','321','99','007','786','101','69','777','404','911','42'];
const SYMBOLS  = ['@','#','$','!','&','*','%','^'];
const PREFIXES = ['My','The','Pro','Official','Secure','Super','Ultra','New','Best','Top'];
const SUFFIXES = [
  'Gaming','Developer','Admin','User','Premium','Elite','Secure',
  'Official','Pro','Master','Expert','Ninja','Wizard','Chief',
  'Hub','Plus','Zone','HQ','Labs'
];
const GAMING_W = ['Gamer','Roblox','Fortnite','Esports','Gaming','Player','Squad','Clan','Team','Pro'];
const DOMAINS  = ['Web','Tech','Dev','Code','App','Cloud','Digital','Cyber','Net','Data'];
const ADJ      = ['Strong','Fast','Smart','Bold','Swift','Sharp','Bright','Solid'];

function sym()  { return opts.symbols  ? pick(SYMBOLS)  : ''; }
function num()  { return opts.numbers  ? pick(NUMS)     : ''; }
function year() { return opts.numbers  ? pick(YEARS)    : ''; }
function cap(s) { return opts.caps     ? (s[0].toUpperCase() + s.slice(1)) : s.toLowerCase(); }

/* ══ TEMPLATE ENGINE ══
   Each template is a function(w) → password string.
   w = processWord(input)
   RULE: Every password MUST visibly contain w.cap1 or w.upper or w.lower
*/

const TEMPLATES = {

  /* ─── SIMPLE (human, everyday-looking) ─── */
  simple: [
    w => w.cap1 + num(),
    w => w.cap1 + year(),
    w => w.lower + sym() + num(),
    w => w.upper + num(),
    w => w.cap1 + sym() + num(),
    w => cap(pick(ADJ)) + w.cap1,
    w => w.cap1 + '123',
    w => w.cap1 + '2025',
    w => w.cap1 + '_' + num(),
    w => w.lower + num() + num(),
  ],

  /* ─── PROFESSIONAL ─── */
  professional: [
    w => w.cap1 + sym() + 'Official' + year(),
    w => 'My' + w.cap1 + sym() + year(),
    w => w.cap1 + sym() + 'Secure' + num(),
    w => w.cap1 + sym() + pick(DOMAINS) + num(),
    w => pick(PREFIXES) + w.cap1 + sym() + num(),
    w => w.cap1 + sym() + pick(ADJ) + num(),
    w => w.upper + sym() + 'Pro' + year(),
    w => 'The' + w.cap1 + sym() + year(),
    w => w.cap1 + sym() + 'Expert' + num(),
    w => w.cap1 + sym() + 'Premium' + year(),
  ],

  /* ─── GAMING ─── */
  gaming: [
    w => w.cap1 + '_' + pick(GAMING_W),
    w => w.cap1 + sym() + 'Roblox' + year(),
    w => w.cap1 + '_' + 'GamingPro',
    w => 'Pro' + w.cap1 + '_' + num(),
    w => w.cap1 + sym() + pick(GAMING_W) + year(),
    w => w.upper + '_' + 'Gamer' + num(),
    w => w.cap1 + '_' + 'Squad' + sym() + num(),
    w => 'Clan' + w.cap1 + sym() + year(),
    w => w.cap1 + 'GG' + num(),
    w => w.cap1 + sym() + 'Player' + num(),
  ],

  /* ─── ULTRA STRONG ─── */
  ultra: [
    w => w.cap1 + sym() + 'Secure' + sym() + year(),
    w => 'My' + w.cap1 + sym() + 'Elite' + sym() + num(),
    w => w.upper + sym() + pick(ADJ) + sym() + year(),
    w => w.cap1 + sym() + pick(SUFFIXES) + sym() + num(),
    w => pick(PREFIXES) + w.cap1 + sym() + pick(SUFFIXES) + year(),
    w => w.cap1 + year() + sym() + pick(ADJ),
    w => sym() + w.cap1 + sym() + pick(DOMAINS) + year(),
    w => w.upper + sym() + 'Admin' + sym() + num(),
    w => 'Secure' + w.cap1 + sym() + year() + sym(),
    w => w.cap1 + sym() + pick(ADJ) + sym() + pick(NUMS),
  ],

  /* ─── ELITE (creative compound) ─── */
  elite: [
    w => pick(ADJ) + w.cap1 + sym() + year(),
    w => w.cap1 + pick(SUFFIXES) + sym() + year(),
    w => 'I' + pick(['Am','Use','Love']) + w.cap1 + sym() + num(),
    w => w.cap1 + pick(['HQ','Labs','Zone','Hub']) + sym() + year(),
    w => pick(DOMAINS) + w.cap1 + sym() + num(),
    w => w.cap1 + pick(['X','Z','V']) + num() + sym(),
    w => pick(['Dark','Neo','Mega','Hyper']) + w.cap1 + num(),
    w => w.cap1 + 'By' + pick(DOMAINS) + year(),
    w => pick(['Alpha','Beta','Sigma']) + w.cap1 + sym() + num(),
    w => w.cap1 + pick(['First','Last','Best','Top']) + sym() + year(),
  ],
};

/* ══ CATEGORY METADATA ══ */
const CATEGORIES = [
  {
    key: 'simple',
    label: 'Simple',
    icon: '◉',
    desc: 'Easy to remember',
    strength: 'SIMPLE',
    strClass: 'str-simple',
    cssClass: 'cat-simple',
    count: 5,
  },
  {
    key: 'professional',
    label: 'Professional',
    icon: '⬡',
    desc: 'Work & accounts',
    strength: 'MEDIUM',
    strClass: 'str-medium',
    cssClass: 'cat-professional',
    count: 5,
  },
  {
    key: 'gaming',
    label: 'Gaming',
    icon: '◈',
    desc: 'Games & platforms',
    strength: 'STRONG',
    strClass: 'str-strong',
    cssClass: 'cat-gaming',
    count: 5,
  },
  {
    key: 'ultra',
    label: 'Ultra Strong',
    icon: '⬟',
    desc: 'Banking & critical',
    strength: 'ULTRA',
    strClass: 'str-ultra',
    cssClass: 'cat-ultra',
    count: 3,
  },
  {
    key: 'elite',
    label: 'Elite',
    icon: '✦',
    desc: 'Creative & unique',
    strength: 'ULTRA',
    strClass: 'str-ultra',
    cssClass: 'cat-elite',
    count: 3,
  },
];

/* ══ GENERATION ══ */
function generateCategory(cat, w, targetLen) {
  const templates = shuffle(TEMPLATES[cat.key]);
  const seen = new Set();
  const results = [];
  let ti = 0;

  while (results.length < cat.count && ti < templates.length * 4) {
    const fn = templates[ti % templates.length];
    ti++;
    let pw = fn(w);

    // Enforce length: trim from right or pad
    if (pw.length > targetLen) {
      // Trim suffix (keeping the base word intact at start)
      pw = pw.slice(0, targetLen);
    }

    // Skip duplicates & passwords that don't contain the word
    const wLow = w.lower;
    const pwLow = pw.toLowerCase();
    if (seen.has(pw) || !pwLow.includes(wLow)) continue;

    seen.add(pw);
    results.push(pw);
  }

  return results;
}

function generateAll(rawInput) {
  const w = processWord(rawInput);
  const targetLen = parseInt(lengthSlider.value, 10);
  const allPasswords = [];

  const cats = CATEGORIES.map(cat => ({
    ...cat,
    passwords: generateCategory(cat, w, targetLen),
  }));

  cats.forEach(cat => allPasswords.push(...cat.passwords));
  return { cats, allPasswords, word: w };
}

/* ══ HIGHLIGHT ══
   Color-codes: base word = cyan, numbers = gold, symbols = pink
*/
function highlightPassword(pw, baseWord) {
  const wordRegex = new RegExp(baseWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  let html = '';
  let last = 0;
  let match;

  // First find the base word positions
  const wordPositions = [];
  while ((match = wordRegex.exec(pw)) !== null) {
    wordPositions.push({ start: match.index, end: match.index + match[0].length });
  }

  // Rebuild character by character
  for (let i = 0; i < pw.length; i++) {
    const inWord = wordPositions.some(p => i >= p.start && i < p.end);
    const c = pw[i];

    if (inWord) {
      html += `<span class="hw">${c}</span>`;
    } else if (/[0-9]/.test(c)) {
      html += `<span class="hn">${c}</span>`;
    } else if (/[^a-zA-Z0-9]/.test(c)) {
      html += `<span class="hs">${c}</span>`;
    } else {
      html += `<span class="hp">${c}</span>`;
    }
  }
  return html;
}

/* ══ RENDER ══ */
function renderResults(data) {
  const { cats, allPasswords, word } = data;
  catContainer.innerHTML = '';
  resCount.textContent = allPasswords.length;

  let globalIdx = 1;

  cats.forEach(cat => {
    if (!cat.passwords.length) return;

    const section = document.createElement('div');
    section.className = `cat-section ${cat.cssClass}`;

    section.innerHTML = `
      <div class="cat-header">
        <div class="cat-icon">${cat.icon}</div>
        <span class="cat-title">${cat.label}</span>
        <span class="cat-desc">${cat.desc}</span>
      </div>
      <div class="pw-grid" id="grid-${cat.key}"></div>
    `;

    catContainer.appendChild(section);

    const grid = section.querySelector(`#grid-${cat.key}`);

    cat.passwords.forEach(pw => {
      const card = document.createElement('div');
      card.className = 'pw-card';
      card.dataset.password = pw;

      card.innerHTML = `
        <span class="pw-num">${String(globalIdx++).padStart(2,'0')}</span>
        <span class="pw-text">${highlightPassword(pw, word.lower)}</span>
        <span class="str-badge ${cat.strClass}">${cat.strength}</span>
        <button class="copy-btn">copy</button>
      `;

      // Copy on card click or button click
      const copyBtn = card.querySelector('.copy-btn');
      const doCopy = (e) => {
        e && e.stopPropagation();
        copyToClipboard(pw, copyBtn);
      };
      copyBtn.addEventListener('click', doCopy);
      card.addEventListener('click', doCopy);

      grid.appendChild(card);
    });
  });
}

/* ══ CLIPBOARD ══ */
async function copyToClipboard(text, btn) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    Object.assign(ta.style, { position:'fixed', top:'-9999px', opacity:'0' });
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  if (btn) {
    btn.textContent = '✓ done';
    btn.classList.add('done');
    setTimeout(() => { btn.textContent = 'copy'; btn.classList.remove('done'); }, 1800);
  }
  showToast('Password copied!');
}

async function copyAll() {
  const cards = catContainer.querySelectorAll('.pw-card');
  if (!cards.length) return;
  const all = [...cards].map(c => c.dataset.password).join('\n');
  await copyToClipboard(all, null);
  showToast(`${cards.length} passwords copied!`);
}

/* ══ TOAST ══ */
let toastTimer;
function showToast(msg) {
  toastText.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2000);
}

/* ══ MAIN FLOW ══ */
let lastRaw = '';

async function run(raw) {
  if (!raw.trim()) {
    wordInput.focus();
    wordInput.style.borderColor = 'rgba(255,79,106,0.6)';
    setTimeout(() => wordInput.style.borderColor = '', 900);
    showToast('Please enter a word first!');
    return;
  }
  lastRaw = raw;

  // Show loader, hide results
  resultsZone.style.display = 'none';
  loaderZone.style.display  = 'flex';

  // Brief artificial delay for UX feel
  await new Promise(r => setTimeout(r, 480));

  const data = generateAll(raw);
  loaderZone.style.display  = 'none';
  renderResults(data);
  resultsZone.style.display = 'block';

  // Smooth scroll to results
  setTimeout(() => {
    resultsZone.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);
}

/* ══ EVENT LISTENERS ══ */
generateBtn.addEventListener('click', () => run(wordInput.value));
wordInput.addEventListener('keydown', e => { if (e.key === 'Enter') run(wordInput.value); });
regenBtn.addEventListener('click', () => run(lastRaw || wordInput.value));
clearBtn.addEventListener('click', () => {
  wordInput.value = '';
  resultsZone.style.display = 'none';
  loaderZone.style.display  = 'none';
  wordInput.focus();
});
copyAllBtn.addEventListener('click', copyAll);
lengthSlider.addEventListener('input', () => { lenVal.textContent = lengthSlider.value; });

/* ══ INIT ══ */
wordInput.focus();
