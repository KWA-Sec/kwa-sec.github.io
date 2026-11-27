// KWA 사이트 스크립트 — 별 배경 + 보안 팁 불러오기
// 팁 내용은 tips.json만 고치면 됩니다. (이 파일은 손댈 필요 없음)

document.getElementById('year').textContent = new Date().getFullYear();

// ---------- 별 배경 ----------
(function stars() {
  const c = document.getElementById('stars');
  const ctx = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let list = [];
  function resize() {
    c.width = innerWidth * devicePixelRatio;
    c.height = innerHeight * devicePixelRatio;
    const n = Math.round((innerWidth * innerHeight) / 5000);
    list = Array.from({ length: n }, () => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: (Math.random() * 1.2 + 0.2) * devicePixelRatio,
      p: Math.random() * Math.PI * 2, s: Math.random() * 0.02 + 0.005
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, c.width, c.height);
    for (const s of list) {
      s.p += s.s;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.p));
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    }
    if (!still) requestAnimationFrame(draw);
  }
  addEventListener('resize', () => { resize(); if (still) draw(); });
  resize(); draw();
})();

// ---------- 보안 팁 ----------
// 모든 텍스트는 textContent로만 넣음 (HTML 주입 방지)
(async function tips() {
  const listEl = document.getElementById('tip-list');
  if (!listEl) return; // 팁 페이지가 아니면 건너뜀
  const filterEl = document.getElementById('tip-filters');
  let tips;
  try {
    const res = await fetch('tips.json', { cache: 'no-cache' });
    tips = await res.json();
  } catch (e) {
    document.getElementById('tip-error').hidden = false;
    return;
  }
  tips = tips.filter(t => !t.draft).sort((a, b) => b.date.localeCompare(a.date));
  if (!tips.length) return;

  // 오늘의 팁 = 가장 최신 팁
  const today = document.getElementById('tip-today');
  today.querySelector('time').textContent = tips[0].date;
  today.querySelector('h3').textContent = tips[0].title;
  today.querySelector('.body').textContent = tips[0].body;
  today.hidden = false;

  const cats = ['전체', ...new Set(tips.map(t => t.category))];
  let current = '전체';

  function render() {
    listEl.replaceChildren();
    tips.slice(1)
      .filter(t => current === '전체' || t.category === current)
      .forEach(t => {
        const el = document.createElement('article');
        el.className = 'tip';
        const tag = document.createElement('p'); tag.className = 'tag';
        tag.textContent = `${t.category} · ${t.date}`;
        const h = document.createElement('h3'); h.textContent = t.title;
        const b = document.createElement('p'); b.className = 'body'; b.textContent = t.body;
        el.append(tag, h, b);
        listEl.append(el);
      });
    filterEl.querySelectorAll('button').forEach(btn =>
      btn.setAttribute('aria-selected', btn.textContent === current));
  }

  cats.forEach(cat => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.setAttribute('role', 'tab'); btn.textContent = cat;
    btn.onclick = () => { current = cat; render(); };
    filterEl.append(btn);
  });
  render();
})();
