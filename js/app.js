import api, { S, onChange } from './store.js';
import { SEED, SECTIONS, PICS, DISHES } from './data.js';
import * as V from './wine.js';
import { esc, portions, plural, amount, ingName, ingText, parseIng, timers, shopItems, rng, wob, wc, box, circ, words, title } from './lib.js';

const $ = (q, e = document) => e.querySelector(q), app = $('#app');
const p = n => `${+(n / 16).toFixed(4)}rem`;
let W, H, pad, base, tablet;
function scale() {
  const w = innerWidth, h = innerHeight;
  pad = w > h && w >= 1000; tablet = !pad && w >= 600 && h > 600;
  base = pad ? 1376 : tablet ? 620 : w > h ? w : 440;
  document.body.className = pad ? 'pad' : '';
  const k = w / base; document.documentElement.style.fontSize = 16 * k + 'px'; W = base; H = h / k;
}
const st = o => Object.entries(o).map(([k, v]) => v == null ? '' : `${k}:${typeof v === 'number' ? p(v) : v}`).join(';');
const img = (n, o, r = 0, z = 2, dir = 'img') => `<img class="art" alt="" draggable="false" src="${dir}/${n}.webp" style="${st(o)};transform:rotate(${r}deg);z-index:${z}">`;
const wash = (c, l, t, w, r = 0) => `<img class="wash" alt="" src="img/wash-${c}.webp" style="${st({ left: l, top: t, width: w })};transform:rotate(${r}deg)">`;
const btn = (t, act, w, h, fs, f = 0, o = {}, x = '') => `<button class="btn ${f ? 'f' : ''}" data-act="${act}" ${x} style="${st({ width: w, height: h, 'font-size': fs, ...o })}">${box(w, h, f, act)}${t}</button>`;
const rnd = (t, act, label, d = 46) => `<button class="btn rnd" data-act="${act}" aria-label="${label}" style="${st({ width: d, height: d })}"><svg class="o" viewBox="0 0 46 46" aria-hidden="true"><path d="${wc(46, act)}" fill="#f6efe0cc" stroke="#b93422" stroke-width="2"/><path d="${wc(46, act + 1)}" fill="none" stroke="#b93422" opacity=".6"/></svg>${t}</button>`;
const line = (w, s) => { const R = rng(s), j = () => (R() * 3).toFixed(1); return `<svg class="ul" viewBox="0 0 200 12" preserveAspectRatio="none" style="width:${p(w)}" aria-hidden="true"><path d="M2 ${5 + +j() / 2} Q50 ${j()} 100 5T198 4M20 10Q100 7 160 9" fill="none" stroke="#c23a27" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>`; };
const go = h => { location.hash = h; };
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let tt; const toast = (t, ms = 2600) => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tt); if (ms) tt = setTimeout(() => e.classList.remove('on'), ms); };
const full = r => [r.big, r.small].filter(Boolean).join(' ');
// Назва рецепта: п'ять пензлевих шрифтів і вісім фарб. Своє рецепт пам'ятає (tf, tc), решті добираємо, щоб не повторювались
const INK = ['#5d7038', '#2f6f5e', '#a8386a', '#c9691b', '#b93422', '#7a2130', '#3d5a80', '#9a6a14'];
const LOOK = { shakshuka: [4, 3], solyanka: [2, 5], pasta: [3, 2], file: [4, 6], kurka: [5, 4], kvasolya: [1, 0], ohirky: [2, 1], mlyntsi: [5, 7], vafli: [3, 6], oladky: [2, 2], bavarskyi: [4, 3] };
const fits = (f, t) => f !== 1 || !/[трущцфж]/i.test(t || ''); // у першому шрифті ці літери зливаються
const link = t => { // посилання на відео: беремо адресу навіть з тексту «Поділитися»
  t = String(t || '').trim(); const m = t.match(/https?:\/\/\S+/i)?.[0] || (/^[\w-]+(\.[\w-]+)+\/\S+$/.test(t) ? 'https://' + t : '');
  try { const u = new URL(m); return /^https?:$/.test(u.protocol) && u.hostname.includes('.') && u.href.length < 1000 ? u.href : ''; } catch { return ''; }
};
function look(r) {
  const s = LOOK[r.id] || [], h = [...(r.id || 'new')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), ok = [1, 2, 3, 4, 5].filter(f => fits(f, r.big));
  return { f: r.tf || (fits(s[0], r.big) && s[0]) || ok[h % ok.length], c: r.tc ?? s[1] ?? (h >>> 4) % 8 };
}
function rare(big, not) { // найрідший у книзі шрифт і найрідша фарба
  const n = Array(6).fill(0), m = Array(8).fill(0); S.recipes.forEach(r => { if (r.id === not) return; const l = look(r); n[l.f]++; m[l.c]++; });
  const min = (I, a) => I.reduce((x, y) => a[y] < a[x] ? y : x);
  return { tf: min([3, 5, 2, 4, 1].filter(f => fits(f, big)), n), tc: min([2, 0, 6, 3, 1, 4, 7, 5], m) };
}
const head = (r, sm, x = '') => { const l = look(r); return `<h1 class="tt t${l.f}${/[уфцщдзр]/.test(r.big) ? ' dn' : ''}" style="color:${INK[l.c]};${x}"><span>${esc(r.big)}</span>${r.small ? `<small style="font-size:${sm}">${esc(r.small)}</small>` : ''}</h1>`; };
const sorted = () => { const s = x => { const i = SECTIONS.indexOf(x); return i < 0 ? 99 : i; }; return [...S.recipes].sort((a, b) => s(a.section) - s(b.section) || (a.order ?? 1e15) - (b.order ?? 1e15) || full(a).localeCompare(full(b), 'uk')); };
const ui = { serv: {}, q: '', marks: false, draft: null, active: {}, name: '' };

// ---------- обкладинка
function frame(x, y, w, h, s, sw, bw, bh) { // одна лінія навколо фото: петельки назовні, на кутах більші, саме фото не зачіпає
  const o = sw * 2.6, x0 = x - o, y0 = y - o, x1 = x + w + o, y1 = y + h + o, L = s * 1.05, R = rng('loops'); let d = `M${x0} ${y0}`;
  const side = (ax, ay, ux, uy, len, nx, ny) => { const n = Math.round(len / s), q = len / n; let m = 1;
    for (let i = 1; i <= n * 24; i++) { const t = i / 24; if (i % 24 === 1) m = .8 + R() * .4; const u = t * q + q * .33 * m * Math.sin(2 * Math.PI * t), v = (1 - Math.cos(2 * Math.PI * t)) * q * .2 * m + Math.sin(Math.PI * t / n) * Math.sin(t * 2.3) * .7; d += `L${(ax + ux * u + nx * v).toFixed(1)} ${(ay + uy * u + ny * v).toFixed(1)}`; } };
  const turn = (px, py, ax, ay, bx, by) => { d += `C${px + ax * L} ${py + ay * L} ${px - bx * L} ${py - by * L} ${px} ${py}`; };
  side(x0, y0, 1, 0, x1 - x0, 0, -1); turn(x1, y0, 1, 0, 0, 1); side(x1, y0, 0, 1, y1 - y0, 1, 0); turn(x1, y1, 0, 1, -1, 0);
  side(x1, y1, -1, 0, x1 - x0, 0, 1); turn(x0, y1, -1, 0, 0, -1); side(x0, y1, 0, -1, y1 - y0, -1, 0); turn(x0, y0, 0, -1, 1, 0);
  return `<svg viewBox="0 0 ${bw} ${bh}" style="position:absolute;inset:0;width:100%;height:100%;z-index:6"><path d="${d}" fill="none" stroke="#c0241c" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const PADC = [['kalyna', 60, 20, 160, -6], ['varenyky', 256, 44, 150, -4], ['borsch', 446, 24, 176, 6], ['star', 236, 30, 20, 0], ['star', 424, 34, 18, 20], ['garlic', 54, 244, 84, -8], ['chili', 60, 392, 72, 6], ['cutlery', 64, 536, 62, -5], ['basil', 550, 226, 84, 10], ['tomato', 544, 384, 98, 8], ['onion', 548, 526, 90, 10], ['beet', 66, 726, 118, -10], ['pumpkin', 482, 748, 150, -4], ['star', 88, 362, 17, 0], ['star', 584, 346, 17, 20], ['star', 224, 850, 20, 0], ['star', 432, 846, 18, 20]];
const PHC = [['kalyna', 36, 14, 118, -6], ['varenyky', 164, 52, 98, -4], ['borsch', 272, 26, 118, 6], ['star', 154, 26, 15, 0], ['star', 256, 138, 15, 20], ['beet', 38, 666, 84, -10], ['chili', 130, 690, 62, 6], ['garlic', 196, 706, 74, -6], ['pumpkin', 278, 680, 114, -4], ['star', 150, 676, 14, 20], ['star', 254, 682, 14, 0]];
// Прізвище пишеться пензлем: великі літери лишаються тільки на початку останнього слова
const sign = t => { t = t.replace(/[ʼ'`]/g, '’'); return t === t.toUpperCase() ? t.toLowerCase().replace(/\S+$/, w => w[0].toUpperCase() + w.slice(1)) : t; };
function cover() {
  const big = pad || tablet, bw = big ? 660 : 404, bh = big ? 900 : 800, F = big ? [166, 202, 338, 423, 37, 2.5] : [87, 180, 256, 320, 28, 2.1];
  // Книга вписується в екран цілком
  const k = Math.min(1, (H - (big ? 100 : 130)) / bh, (W - 36) / bw), x = (W - bw * k) / 2 - (big ? 0 : 2), y = Math.max(big ? 30 : 20, (H - bh * k) / 2 - (big ? 6 : 26));
  const b = S.book || {}, l1 = b.line1 ?? 'Кулінарна книга', l2 = sign(b.line2 || '');
  const inner = (big ? PADC : PHC).map(([n, a, t, w, r]) => `<img class="i" alt="" src="cover/${n}.webp" style="${st({ left: a, top: t, width: w })};transform:rotate(${r}deg)">`).join('');
  const fit = (t, f, w, c) => Math.min(f, w / Math.max(1, t.length) / c);
  const tilt = `transform:scale(${k});transform-origin:0 0`;
  const G = { left: x, top: y, width: bw, height: bh }, z = Math.max((pad ? W / 2 : W + 12) / (bw * k), H / (bh * k)) * 1.03; // наприкінці сторінка заповнює екран
  app.innerHTML = `<div class="desk" data-act="open"><div class="cam" style="${st(G)};${tilt};--to:translate(${p((big && pad ? W / 2 : -6) - x)},${p((H - bh * k * z) / 2 - y)}) scale(${(k * z).toFixed(3)})">
    <div class="abs" style="${st({ left: 4, top: 6, right: 0, bottom: 0 })};z-index:0;border-radius:6px;box-shadow:26px 34px 60px #6b543455,10px 14px 22px #6b543440,2px 3px 5px #6b543455"></div>
    <div class="abs" style="${st({ left: big ? 62 : 40, top: bh - 8, width: big ? 25 : 19, height: big ? 74 : 56 })};z-index:0;background:linear-gradient(90deg,#76875f,#94a37b 35%,#7f9068 80%,#6d7d57);clip-path:polygon(0 0,100% 0,100% 100%,0 84%)"></div>
    <div class="abs under" style="${st({ left: 8, top: 5, width: bw - 5, height: bh - 3 })};z-index:1"><i class="sha"></i></div>
    <div class="bx"><div class="lf sh1"><i class="pa" style="${st({ left: 0, top: 5, width: bw - 5, height: bh - 10 })}"></i><i class="pa b" style="${st({ left: 0, top: 5, width: bw - 5, height: bh - 10 })}"></i></div><div class="lf cv">
    <button class="bk abs" aria-label="Відкрити книгу" style="${st({ left: 0, top: 0, width: bw, height: bh })}">
      ${inner}${b.photo ? `<img class="photo" alt="Фото на обкладинці" src="${esc(b.photo)}" style="${st({ left: F[0], top: F[1], width: F[2], height: F[3] })}">` : `<span class="photo" style="${st({ left: F[0], top: F[1], width: F[2], height: F[3] })};background:url(img/paper.webp)"><img alt="" src="cover/borsch.webp" style="position:absolute;left:14%;top:27%;width:72%"></span>`}
      <span class="ink">${frame(...F, bw, bh)}<span class="ctt" style="left:${p(F[0] + F[2] / 2 - bw / 2)};top:${p(big ? 672 : 544)}"><span style="font-size:${p(fit(l1, big ? 28 : 22, bw * .72, .66))}">${esc(l1)}</span><b style="font-size:${p(fit(l2, big ? 80 : 62, bw * .72, .42))}">${esc(l2).replace(/’/g, '<i>’</i>')}</b></span></span>
      <span class="spine" style="width:${p(big ? 44 : 26)}"></span><span class="edge"></span></button><i class="bk inn"></i></div></div></div></div>`;
}

// ---------- вхід
function login() {
  const k = pad ? 1.15 : tablet ? 1 : .82, d = S.status === 'denied';
  const c = pad ? [['d-solyanka', { left: -190, top: -210, width: 560 }, 0], ['herbs', { right: -64, top: -60, width: 360 }, 10], ['bread', { right: -94, bottom: -130, width: 460 }, 10], ['honey', { left: -40, bottom: -50, width: 330 }, -4], ['eggs', { left: 250, bottom: -60, width: 260 }, 6]] : [['d-solyanka', { left: -120, top: -80, width: 330 }, 0], ['herbs', { right: -20, top: 40, width: 190 }, 10], ['bread', { right: -80, bottom: -90, width: 300 }, 10], ['honey', { left: -20, bottom: -10, width: 190 }, -4]];
  app.innerHTML = `<main class="pg fade">${wash('r', -160, -180, pad ? 640 : 420)}${wash('g', W - 460, pad ? -200 : 500, 600)}${c.map(([n, o, r]) => img(n, o, r)).join('')}
  <div class="abs" style="left:0;right:0;top:${p(H * .3)};text-align:center"><h1 class="tit" style="font-size:${p(104 * k)}">${title(d ? 'Ой, зачинено' : 'Хто там?')}</h1>
  <p style="font-size:${p(29 * k)};line-height:1.25;margin:${p(12)} auto ${p(26)};max-width:${p(500 * k)}">${d ? `Адреси <span style="color:#a82c1c;overflow-wrap:anywhere">${esc(S.email)}</span> немає у списку. Попроси власника книги тебе додати.` : 'Це сімейна книга. Увійди, і вона відкриється на цьому пристрої.'}</p>
  ${d ? btn('Увійти інакше', 'logout', 280 * k, 64 * k, 27 * k, 1) : btn('Увійти через Google', 'login', 320 * k, 68 * k, 28 * k, 1)}
  <p class="hint" style="font-size:${p(25 * k)};margin-top:${p(18)}">Лише для тих, кого запросили</p></div></main>`;
}

// ---------- зміст
function contents() {
  const all = sorted(), pg = new Map(all.map((r, i) => [r.id, 8 + i * 2])), q = ui.q.trim().toLowerCase();
  const hit = r => (!ui.marks || S.marks[r.id]) && (!q || (full(r) + ' ' + r.section + ' ' + r.ing.map(i => `${i.l || ''} ${ingName(i)}`).join(' ')).toLowerCase().includes(q));
  const by = {}; all.filter(hit).forEach(r => (by[r.section] ||= []).push(r));
  const fh = pad ? 54 : 44, fs = pad ? 28 : 23;
  const head = t => `<h2 style="font-size:${p(fh)}">${title(t)}</h2>${line(Math.min(280, t.length * fh * .36 + 14), t)}`;
  const row = r => `<button class="ln" data-act="recipe" data-id="${esc(r.id)}" style="font-size:${p(fs)}"><span>${words(full(r), r.id, .8)}</span><i></i><b>${pg.get(r.id)}</b></button>`;
  const sec = (t, L) => `<section class="sec" style="margin-bottom:${p(pad ? 22 : 14)}"><div>${head(t)}</div>${L.map(row).join('')}</section>`;
  const secs = Object.entries(by).map(([t, L]) => ({ t: sec(t, L) }));
  const none = secs.length ? '' : `<p class="hint" style="font-size:${p(30)};padding:${p(20)} 0">${ui.marks && !q ? 'Закладок ще немає. Потягни за стрічку на сторінці рецепта.' : S.recipes.length ? 'Нічого не знайшлося' : 'Гортаю сторінки…'}</p>`;
  const search = `<input class="srch" type="search" enterkeyhint="search" placeholder="шукати страву чи продукт…" value="${esc(ui.q)}" aria-label="Пошук" style="font-size:${p(pad ? 27 : 24)}">`;
  const mk = `<button data-act="marks" class="${ui.marks ? 'on' : ''}" aria-pressed="${ui.marks}">закладки</button>`;
  const wine = ui.marks || q ? '' : `<button class="wgo" data-go="wines"><svg viewBox="8 0 84 208" aria-hidden="true">${V.glass('red', { w: 6, seed: 'go' })}</svg><b>Винна карта</b><i>→</i></button>`;
  if (pad) {
    // Міряємо справжні висоти й розкладаємо по сторінках: ліва, права, наступний розворот
    app.innerHTML = `<main class="pg"><div style="position:absolute;visibility:hidden;left:0;top:0;width:${p(440)}">${secs.map(s => s.t).join('')}</div></main>`;
    const px = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, hs = [...app.querySelectorAll('.sec')].map(e => [...e.children].map(c => c.getBoundingClientRect().height / px));
    const cols = [[]], cap = () => cols.length % 2 ? H - 256 - 190 : H - 206 - 250; let h = 0; // запас 14 на нахил букв
    Object.entries(by).forEach(([t, L], i) => L.forEach((r, k) => {
      const c = cols[cols.length - 1], own = c[c.length - 1]?.t === t, need = hs[i][k + 1] + (own ? 0 : hs[i][0]);
      if (h && h + need > cap() - 14) { cols.push([{ t, L: [r] }]); h = hs[i][0] + hs[i][k + 1]; } else { own ? c[c.length - 1].L.push(r) : c.push({ t, L: [r] }); h += need; }
      if (k === L.length - 1) h += 22;
    }));
    const pgs = Math.ceil(cols.length / 2), n = ui.tp = Math.max(0, Math.min(ui.tp || 0, pgs - 1)), col = c => (c || []).map(x => sec(x.t, x.L)).join(''), L = col(cols[n * 2]), R = col(cols[n * 2 + 1]);
    const turn = (act, side, label) => `<button class="fold ${side}" data-act="${act}" aria-label="${label}"></button>`;
    const pager = pgs < 2 ? '' : `${n ? turn('tprev', 'l', 'Попередній розворот') : ''}${n < pgs - 1 ? turn('tnext', 'r', 'Наступний розворот') : ''}<button class="abs hint" data-act="${n < pgs - 1 ? 'tnext' : 'tfirst'}" style="${st({ right: 164, bottom: 196, 'font-size': 29 })};color:#b93422;transform:rotate(-3deg);min-height:2.75rem;z-index:41">${n < pgs - 1 ? `гортай далі, ${n + 1} з ${pgs} →` : `← на початок, ${n + 1} з ${pgs}`}</button>`;
    app.innerHTML = `<main class="pg fade">${wash('g', 330, -230, 560)}${wash('r', -190, H - 392, 640, 20)}${wash('o', 900, H - 392, 640, 40)}
    ${img('basil', { left: 440, top: -84, width: 310 }, 196, 3)}${img('onion', { left: -70, bottom: -110, width: 280 }, -12, 3)}${img('tomato', { left: 170, bottom: -80, width: 230 }, 10, 4)}${img('garlic', { left: 420, bottom: -30, width: 180 }, -6, 5)}${img('pepper', { left: 1272, top: -90, width: 150 }, 14, 3)}${img('cheese', { left: 900, bottom: -30, width: 250 }, -6, 4)}${img('lemon', { left: 1130, bottom: -40, width: 290 }, 8, 5)}
    <h1 class="tit abs" style="left:${p(84)};top:${p(66)};font-size:${p(150)};line-height:1">${title('Зміст')}</h1>
    <div class="abs scr fd" style="${st({ left: 90, top: 256, width: 510, bottom: 190 })}">${L}${none}</div>
    <div class="abs" style="${st({ left: 772, top: 60, width: 440 })}">${search}<nav class="nav hint" style="font-size:${p(26)};margin-top:${p(8)};flex-wrap:nowrap;white-space:nowrap;justify-content:space-between;gap:0">${mk}<button data-go="shop">що купити</button><button data-go="new">+ рецепт</button><button data-go="set">налаштування</button></nav></div>
    <div class="abs scr fd" style="${st({ left: 772, top: 206, width: 440, bottom: 250 })}">${R}</div><div class="abs" style="${st({ left: 772, bottom: 184, width: pgs > 1 ? 212 : 440 })};z-index:41">${pgs > 1 ? wine.replace('"wgo"', '"wgo sm"') : wine}</div><div class="gut"></div>${pager}</main>`;
  } else {
    app.innerHTML = `<main class="pg fade" style="padding:${p(66)} ${p(28)} ${p(230)}">${wash('g', W - 240, -150, 400)}${wash('r', W - 260, 640, 460)}${img('basil', { right: -28, top: -34, width: 206 }, 190, 3)}${img('leaf', { left: 210, top: 120, width: 58 }, 30, 3)}
    <h1 class="tit" style="font-size:${p(104)};line-height:1;position:relative;z-index:5">${title('Зміст')}</h1>
    <div style="position:relative;z-index:6;margin:${p(20)} 0 ${p(16)}"><div class="sr">${search}<button data-go="set" aria-label="Налаштування"><svg viewBox="0 0 48 48" class="gear"><path d="M37.6 21.3L43.7 21.2L44.1 28.1L37.9 28.0L36.4 31.4L40.7 35.7L36.2 40.8L31.8 36.4L27.9 37.1L28.0 43.2L21.1 43.6L21.2 37.4L17.2 35.5L13.0 39.9L7.8 35.3L12.3 31.0L10.6 27.6L4.5 27.6L4.1 20.8L10.3 20.8L11.8 17.3L7.4 13.0L12.0 7.9L16.3 12.4L20.1 10.5L20.1 4.4L26.9 4.0L26.8 10.2L30.7 11.5L35.0 7.1L40.1 11.7L35.7 16.0Z"/><path d="M30 24.4c-.3 3.6-3 6-6.2 5.8s-5.9-2.9-5.7-6.3 3-5.9 6.2-5.8 5.800 2.900 5.500 6"/></svg></button><button data-act="marks" aria-label="Лише закладки" aria-pressed="${ui.marks}"><svg viewBox="0 0 34 70" class="rb"><path d="M2 0 L3 66 L17 54 L31 67 L32 0Z" fill="#7f9268" stroke="#4d5a3c" stroke-width="1.8"/></svg></button></div>${ui.marks ? `<button class="hint" data-act="marks" style="font-size:${p(24)};min-height:2.75rem">лише закладки, показати все</button>` : ''}${wine}</div>
    <div style="position:relative;z-index:5">${secs.map(s => s.t).join('')}${none}</div>
    ${img('garlic', { right: 120, bottom: 60, width: 140 }, -8, 2)}${img('tomato', { right: -30, bottom: 70, width: 190 }, -10, 1)}
    <div class="bar">${btn('що купити', 'go', 190, 54, 23, 0, {}, 'data-go="shop"')}${btn('+ рецепт', 'go', 180, 54, 23, 1, {}, 'data-go="new"')}</div></main>`;
  }
}

// ---------- рецепт
const stepHtml = (t, i, act = true) => { // *виділене* і час червоним
  const T = timers(t); let out = '', pos = 0;
  T.forEach((m, k) => { out += t.slice(pos, m.i) + `\u0001${k}\u0002`; pos = m.i + m.len; }); out += t.slice(pos);
  return out.split('*').map((s, k) => { const h = words(s.trim(), t + k); return k % 2 ? `<u>${h}</u>` : h; }).filter(Boolean).join(' ')
    .replace(/\u0001(\d+)\u0002/g, (_, k) => act ? `<button class="tm" data-act="time" data-step="${i}" data-k="${k}">${esc(T[k].text).replace(/ /g, '&nbsp;')}</button>` : `<span class="tm">${esc(T[k].text).replace(/ /g, '&nbsp;')}</span>`);
};
const NUM = /^(?:по )?[\d½¼¾⅓⅔⅛.,–-]+/;
const capt = (i, k) => { // закреслюємо лише число, якщо одиниця та сама: «~2~ 3 ст. л. олії»
  const a = amount(i, 1), b = amount(i, k), n = esc(ingName(i)); if (!a || a === b) return esc(ingText(i, k)).replace(/(\d) (г|мл|кг|л|хв)(?![а-яіїє])/g, '$1&nbsp;$2');
  const x = a.match(NUM), y = b.match(NUM);
  if (!x || !y) return `<span class="st">${esc(a)}</span> <span class="pc">${esc(b)}</span> ${n}`;
  const range = /[–-]/.test(y[0]), u = b.slice(y[0].length).replace(/^\u00a0/, range ? ' ' : '\u00a0'), same = i.f || a.slice(x[0].length) === b.slice(y[0].length);
  return `<span class="nw"><span class="st">${same ? esc(x[0]) : esc(a)}</span> <span class="pc">${esc(y[0])}</span></span>${esc(u)} ${n}`;
};
function pages(r) { // картинки з підписами, решта продуктів текстом
  const used = new Set(), pics = (r.pics || []).slice(0, 8).map(n => { const i = r.ing.find(x => x.s === n && !used.has(x)); if (i) used.add(i); return { n, i }; }).filter(({ n, i }) => i || !SEED.find(x => x.id === r.id)?.pics?.includes(n)); // у наших рецептах малюнок без продукту зайвий
  return { pics, rest: r.ing.filter(i => !used.has(i)) };
}
const notes = r => Object.entries(r.notes || {}).filter(([, t]) => t).sort(([a], [b]) => a < b ? -1 : 1);
function sheet(r, k, sv) {
  const N = notes(r);
  return `<button class="veil" data-act="sheet" aria-label="Закрити листок"></button><aside class="sheet" role="dialog" aria-label="Список продуктів і нотатки" style="${pad ? st({ left: 372, top: 52, width: 326, 'max-height': H - 104 }) : ''}"><i class="tape"></i><button class="x" data-act="sheet" aria-label="Закрити">×</button><div class="scr">
    <h2>${title('Продукти')}</h2><p class="hint">на ${portions(sv)}</p>${r.ing.map(i => `<div class="pr">${capt(i, k)}</div>`).join('')}
    <h2 style="margin-top:1.1rem">${title('Нотатки')}</h2>${N.map(([n, t]) => `<div class="nt"><span>${esc(t)}</span><button class="x" data-act="unnote" data-n="${n}" aria-label="Прибрати нотатку">${ui.sure === n ? 'точно?' : '×'}</button></div>`).join('')}
    <form data-form="note"><input class="srch" name="t" maxlength="300" autocomplete="off" enterkeyhint="done" placeholder="${N.length ? 'дописати…' : 'нова нотатка…'}" aria-label="Нова нотатка">${btn('+', 'note', 46, 44, 27, 0, {}, 'type="submit" aria-label="Додати нотатку"')}</form></div></aside>`;
}
function recipe(r, preview) {
  const sv = ui.serv[r.id] ?? r.servings, k = sv / r.servings, { pics, rest } = pages(r), on = !!S.marks[r.id];
  const serv = `<div class="sv" style="font-size:${p(pad ? 31 : 25)}">${rnd('–', 'less', 'Менше порцій', pad ? 46 : 44)}<span>на ${k === 1 ? sv : `<span class="pc" style="font-size:1.4em">${sv}</span>`} ${portions(sv).split(' ')[1]}</span>${rnd('+', 'more', 'Більше порцій', pad ? 46 : 44)}</div>`;
  const nn = preview ? 0 : notes(r).length, lst = preview ? '' : `<button class="hint lst" data-act="sheet" style="font-size:${p(pad ? 25 : 24)}">списком${nn ? `, нотатки: ${nn}` : ' і нотатки'}</button>`, vid = link(r.v) ? `<a class="hint vid" href="${esc(link(r.v))}" target="_blank" rel="noopener noreferrer" style="font-size:${p(pad ? 25 : 24)}"><svg viewBox="0 0 30 30" aria-hidden="true"><path d="${wob(26, 26, 8, 'vid')}" transform="translate(2 2)" fill="none" stroke="#b93422" stroke-width="2"/><path d="M11.500 9.300 L21 15.200 L11.700 21Z" fill="#b93422" stroke="#b93422" stroke-width="1.500" stroke-linejoin="round"/></svg>відео</a>` : '', sh = !preview && ui.sheet === r.id ? sheet(r, k, sv) : '';
  const rib = x => preview ? '' : `<button class="rib" data-act="mark" aria-label="Закладка" aria-pressed="${on}" style="${st(x)}"><svg viewBox="0 0 34 100"><path d="M2 0 L3 96 L17 82 L31 97 L32 0Z" fill="#7f9268" stroke="#4d5a3c" stroke-width="1.5"/></svg></button>`;
  const extra = rest.map(i => k === 1 || i.a == null ? esc(ingText(i, 1)) : capt(i, k)).map(t => `<div>${t}</div>`).join('');
  const steps = r.steps.map((s, i) => `<p>${circ(i + 1)} ${stepHtml(s, i, !preview)}</p>`).join('');
  const acts = preview ? [btn('← редагувати', 'back2form', 220, 58, 25, 0), btn('зберегти', 'save', 200, 58, 27, 1)] : [btn('почати готувати', 'cook', 250, 62, 27, 1), btn(S.shop.dishes?.[r.id] ? 'у списку ✓' : '+ до списку', 'toshop', 190, 54, 24)];
  const back = preview ? '' : `<button class="hint" data-act="toc" style="min-height:2.75rem">← зміст</button>`, edit = preview ? '' : `<button class="hint" data-act="edit" style="min-height:2.75rem">змінити</button>`;
  if (pad) {
    const slot = { A: [{ left: -80, top: -80, width: 350, height: 330 }, { left: 60, top: 262, width: 220 }, -10, -6], C: [{ left: 455, top: -90, width: 250, height: 280 }, { left: 462, top: 206, width: 205 }, 196, 4], E: [{ left: -30, bottom: -20, width: 210, height: 360 }, { left: 188, bottom: 318, width: 200 }, -5, -4], F: [{ left: 158, bottom: -36, width: 260, height: 250 }, { left: 206, bottom: 226, width: 165 }, 6, 3], G: [{ left: 405, bottom: -16, width: 205, height: 220 }, { left: 392, bottom: 212, width: 150 }, -8, -4], H: [{ left: 516, bottom: 156, width: 208, height: 210 }, { left: 476, bottom: 382, width: 205 }, 8, 4], D: [{ left: 1236, top: -54, width: 170, height: 270 }, { left: 1096, top: 66, width: 146 }, 14, -5], B: [{ left: 240, top: -60, width: 200, height: 190 }, { left: 262, top: 142, width: 170 }, 8, 3] };
    const ord = 'AECFGHDB', hasD = pics.length > 6; let art = '';
    pics.forEach(({ n, i }, x) => { const [o, c, ro, cr] = slot[ord[x]]; art += img(n, o, ord[x] === 'C' && !['basil', 'herbs', 'chili'].includes(n) ? 10 : ro, 3 + x % 3); if (i) art += `<div class="cap" data-h="${{ A: 70, C: 94, B: 90, D: 118, H: 110, E: 62 }[ord[x]] || 90}" style="${st({ ...c, 'font-size': 26 })};transform:rotate(${cr}deg)">${capt(i, k)}</div>`; });
    if (pics[0]?.n === 'tomato' && pics.length < 8) art += img('tomato', { left: 200, top: -88, width: 200 }, 24, 1);
    app.innerHTML = `<main class="pg ${ui.name === 'recipe' + r.id ? '' : 'fade'}">${wash('r', -190, -190, 620, 20)}${wash('g', 330, -230, 560)}${wash('o', 60, H - 412, 640, 40)}${art}
    <div id="ttl" class="abs" style="${st({ left: 80, top: 338, width: 390 })}">${head(r, '.29em', 'font-size:9.4em')}<div style="margin-top:${p(12)}">${serv}</div></div>
    <div id="ext" class="cap" style="${st({ left: 480, top: 306, width: 200 })};line-height:1.12;transform:rotate(1deg)">${extra}</div>
    <div id="steps" class="abs steps scr" style="${st({ left: 752, top: 62, width: 560 })};line-height:1.2"></div>
    <div id="dish"></div>
    <div class="abs hint" style="${st({ left: 756, top: 12, width: 480, 'font-size': 25 })};white-space:nowrap;display:flex;gap:${p(nn && vid ? 14 : 22)};z-index:30">${back}${edit}${lst}${vid}</div>
    <div class="abs" style="${st({ left: 752, bottom: 54 })};display:flex;flex-direction:column;gap:${p(16)};align-items:flex-start;z-index:30">${acts.join('')}</div>
    ${rib({ left: 686 })}<div class="gut"></div>${sh}</main>`;
    // Підганяємо розміри, щоб усе вмістилось на розвороті
    document.querySelectorAll('.cap[data-h]').forEach(c => { const m = c.dataset.h * parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; for (let f = 26; f >= 18 && (c.scrollHeight > m || c.scrollWidth > c.clientWidth + 1); f--) c.style.fontSize = p(f); });
    const t = $('#ttl'), e = $('#ext'), px = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16, room = H - 338 - (pics.length > 1 ? 384 : 150);
    for (let f = 13; f >= 5; f -= .25) { t.style.fontSize = p(f); if (t.scrollHeight <= room * px && t.querySelector('.tt span').offsetWidth <= 380 * px) break; }
    const er = H - 306 - (pics.length > 5 ? 480 : 380); for (let f = 25; f >= 15; f--) { e.style.fontSize = p(f); if (e.scrollHeight <= er * px) break; }
    const s = $('#steps'), room2 = H - 62 - 206; let done = false;
    for (const d of [640, 540, 440, 340]) {
      for (let f = d === 340 ? 24 : 27; f >= (d === 340 ? 17 : 22); f--) {
        const dh = hasD ? 156 : 0, cx = 1376 + d * .32 - d / 2 - 752, cy = H + d * .27 - d / 2 - 62 - dh;
        s.style.fontSize = p(f); s.innerHTML = (hasD ? `<div style="float:right;width:${p(225)};height:${p(dh)}"></div>` : '') + `<div style="float:right;clear:right;width:${p(560)};height:${p(Math.max(0, room2 - dh))};shape-outside:circle(${p(d / 2 + 24)} at ${p(cx)} ${p(cy)})"></div>` + steps;
        const last = s.lastElementChild; if (last.offsetTop + last.offsetHeight <= room2 * px) { done = true; break; }
      }
      $('#dish').innerHTML = r.dish ? img(r.dish, { left: 1376 + d * .32 - d, bottom: -d * .27, width: d }, 8, 3) : '';
      if (done) break;
    }
    s.style.height = p(room2);
  } else {
    const [a, c, ...o] = pics; const top = 236;
    const row = ({ n, i }) => `<div class="row"><img alt="" src="img/${n}.webp"><span>${i ? capt(i, k) : ''}</span></div>`;
    app.innerHTML = `<main class="pg ${ui.name === 'recipe' + r.id ? '' : 'fade'}" style="padding:${p(top)} ${p(24)} ${p(150)}">${wash('r', -130, -120, 400)}${wash('g', W - 240, -150, 380)}${wash('o', W - 320, 560, 420)}
    ${a ? img(a.n, { left: -50, top: -16, width: 190, height: 190 }, -10, 2) : ''}${a?.n === 'tomato' ? img('tomato', { left: 90, top: 16, width: 104 }, 24, 1) : ''}${a?.i ? `<div class="cap" style="${st({ left: 22, top: 230, width: 186, 'font-size': 20 })};transform:translateY(-100%) rotate(-3deg)">${capt(a.i, k)}</div>` : ''}
    ${c ? img(c.n, { right: -14, top: -20, width: 180, height: 190 }, ['basil', 'herbs'].includes(c.n) ? 190 : 8, 3) : ''}${c?.i ? `<div class="cap" style="${st({ right: 14, top: 230, width: 176, 'font-size': 20 })};text-align:right;transform:translateY(-100%) rotate(2deg)">${capt(c.i, k)}</div>` : ''}
    ${head(r, p(25), 'position:relative;z-index:6')}
    <div style="margin:${p(12)} 0 ${p(8)};position:relative;z-index:7">${serv}<div style="display:flex;gap:${p(26)};align-items:center">${lst}${vid}</div></div>
    <div style="position:relative;min-height:${p(r.dish ? 330 : 0)}">${r.dish ? img(r.dish, { right: -200, top: -6, width: 370 }, 8, 3) : ''}
      <div style="width:${p(W - 48 - 176)};min-height:${p(r.dish ? 366 : 0)};display:flex;flex-direction:column;justify-content:${o.length > 2 ? 'space-around' : 'flex-start'}">${o.slice(0, 3).map(row).join('')}</div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 .6rem">${o.slice(3).map(row).join('')}</div></div>
    ${extra ? `<div style="position:relative;z-index:5;font-size:${p(20)};line-height:1.3;margin:${p(10)} 0 0;padding-left:${p(12)};border-left:.15rem solid #c23a2766">${extra}</div>` : ''}
    <div class="steps" style="position:relative;z-index:5;font-size:${p(23)};line-height:1.25;margin-top:${p(22)}">${steps.replace(/<p>/g, `<p style="margin-bottom:${p(12)}">`)}</div>
    ${edit ? `<div style="font-size:${p(23)};margin-top:${p(6)};position:relative;z-index:5">${edit}</div>` : ''}
    ${rib({ left: 206 })}<div class="bar">${preview ? acts.map(x => x).join('') : btn('≡', 'toc', 52, 54, 28, 0, {}, 'aria-label="Зміст"') + btn('почати готувати', 'cook', 206, 54, 23, 1) + btn(S.shop.dishes?.[r.id] ? 'у списку ✓' : '+ до списку', 'toshop', 116, 54, 18)}</div>${sh}</main>`;
  }
  if (!pad) { // велике слово на всю ширину, але не більше 116
    const h = $('.tt'), w = h.firstChild, q = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; let f = 116; h.style.fontSize = p(f);
    f = Math.min(f, f * (W - 60) * q / w.offsetWidth); if (f < 54) { f = 54; h.classList.add('wr'); } h.style.fontSize = p(f);
  }
  ui.name = 'recipe' + r.id;
}

// ---------- режим готування і таймери
let T = {}; try { T = JSON.parse(localStorage.getItem('timers')) || {}; } catch { }
const saveT = () => localStorage.setItem('timers', JSON.stringify(T));
let ac; const unlock = () => { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { } };
const beep = () => { if (!ac) return; for (let i = 0; i < 12; i++) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + (i / 3 | 0) * 1.4 + i % 3 * .28; o.frequency.value = 880; o.connect(g).connect(ac.destination); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .24); o.start(t); o.stop(t + .26); } };
const left = t => Math.max(0, t.end ? Math.ceil((t.end - Date.now()) / 1000) : t.left), mmss = s => (s >= 3600 ? (s / 3600 | 0) + ':' : '') + String((s % 3600) / 60 | 0).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
setInterval(() => {
  for (const [key, t] of Object.entries(T)) if (t.end && t.end <= Date.now()) { delete T[key]; saveT(); if (Date.now() - t.end < 36e5) { beep(); toast(`Час вийшов! ${t.label}`, 0); } if (ui.name === 'cook') render(); }
  document.querySelectorAll('[data-t]').forEach(e => { const t = T[e.dataset.t]; if (t) e.textContent = mmss(left(t)); });
  document.querySelectorAll('[data-arc]').forEach(e => { const t = T[e.dataset.arc]; if (t) e.style.strokeDashoffset = 100 - 100 * left(t) / t.total; });
}, 250);
let lock; async function wake(on) { try { if (on && !lock) { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => lock = null); } else if (!on && lock) { await lock.release(); } } catch { } }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && ui.name === 'cook') wake(true); });

function cook(r, n) {
  n = Math.max(0, Math.min(r.steps.length - 1, n)); ui.name = 'cook'; wake(true);
  const s = r.steps[n], ts = timers(s), a = Math.min(ui.active[r.id + n] || 0, ts.length - 1), key = `${r.id}:${n}:${a}`, t = T[key], big = pad ? 1 : tablet ? .85 : .62, d = Math.round(pad ? 420 : tablet ? 330 : 256), fs = d * .29;
  const fz = (pad ? 62 : 39) * (s.length > 150 ? .66 : s.length > 95 ? .8 : 1);
  const path = wc(d - 20, 'ring', 1.6);
  const ring = ts.length ? `<div style="text-align:center"><button data-act="timer" data-key="${esc(key)}" data-sec="${ts[a].sec}" data-label="${esc(full(r))}, крок ${n + 1}" style="position:relative;width:${p(d)};height:${p(d)};text-align:center">
    <svg viewBox="-10 -10 ${d} ${d}" style="position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)" aria-hidden="true"><path d="M${(d - 20)} ${(d - 20) / 2}A${(d - 20) / 2} ${(d - 20) / 2} 0 1 1 ${(d - 20)} ${(d - 20) / 2 - .01}" fill="#f7f0e2e0" stroke="#332b2955" stroke-width="2"/><path ${t ? `data-arc="${esc(key)}"` : ''} pathLength="100" d="M${(d - 20)} ${(d - 20) / 2}A${(d - 20) / 2} ${(d - 21) / 2} 0 1 1 ${(d - 20)} ${(d - 20) / 2 - .01}" fill="none" stroke="#b93422" stroke-width="${pad ? 9 : 7}" stroke-linecap="round" style="stroke-dasharray:100;stroke-dashoffset:${t ? 100 - 100 * left(t) / t.total : 100}" opacity=".9"/></svg>
    <span style="position:relative;display:block;font:700 ${p(fs)}/1 amatic-sc;color:#7b2a2c" ${t ? `data-t="${esc(key)}"` : ''}>${mmss(t ? left(t) : ts[a].sec)}</span><span class="hint" style="position:relative;font-size:${p(d * .078)}">${t ? t.end ? 'пауза' : 'далі' : 'почати'}</span></button>
    <div class="hint" style="font-size:${p(pad ? 28 : 22)};display:flex;gap:${p(24)};justify-content:center;min-height:2.75rem">${t ? `<button data-act="plus" data-key="${esc(key)}">+1 хв</button><button data-act="reset" data-key="${esc(key)}">скинути</button>` : ''}${ts.length > 1 ? ts.map((x, i) => i === a ? '' : `<button data-act="pick" data-id="${esc(r.id + n)}" data-k="${i}">інший: ${esc(x.text)}</button>`).join('') : ''}</div></div>` : r.dish ? `<img alt="" src="img/${r.dish}.webp" style="width:${p(d * 1.08)};transform:rotate(8deg)">` : '';
  const other = Object.entries(T).filter(([k]) => k !== key).map(([k, x]) => `<button class="hint" data-act="jump" data-key="${esc(k)}" style="font-size:${p(pad ? 28 : 23)};color:#a82c1c;min-height:2.75rem;display:block">⏲ ${esc(x.label)}: <span data-t="${esc(k)}">${mmss(left(x))}</span></button>`).join('');
  const dots = `<div style="display:flex;gap:${p(pad ? 18 : 10)}" aria-hidden="true">${r.steps.map((_, i) => `<svg viewBox="-2 -2 20 20" style="width:${p(pad ? 20 : 17)}"><path d="${wc(16, 'd' + i, .5)}" fill="${i <= n ? '#b93422' : '#f6efe0'}" stroke="#b93422" stroke-width="1.6" opacity="${i < n ? .45 : 1}"/></svg>`).join('')}</div>`;
  const next = r.steps[n + 1] ? `Далі: ${esc(r.steps[n + 1].replace(/\*/g, '').replace(/^./, c => c.toLowerCase())).replace(/^(.{70}[^\s]*).+$/s, '$1…')}` : 'Це останній крок. Смачного!';
  const art = r.pics || [], last = n === r.steps.length - 1, x = n === 0 ? 'disabled' : '';
  const im1 = art[0] || 'tomato', im2 = art[2] || 'basil';
  app.innerHTML = pad ? `<main class="pg">${wash('r', -160, H - 392, 620)}${wash('g', 960, -200, 620)}${img(im1, { left: -70, bottom: -50, width: 300, height: 320 }, -12, 3)}${img(im2, { right: -40, top: -60, width: 280, height: 270 }, 10, 3)}
    <button class="abs hint" data-act="close" style="${st({ left: 46, top: 30, 'font-size': 32 })};min-height:2.75rem">× закрити</button><div class="abs" style="left:0;right:0;top:${p(48)};display:flex;justify-content:center">${dots}</div>
    <div class="abs" style="${st({ left: 110, top: H * .15, width: 650 })}"><h1 class="tit" style="font-size:${p(110)};line-height:1.1">${title('Крок ' + (n + 1))}</h1><p style="font-size:${p(fz)};line-height:1.24;margin-top:${p(14)}">${stepHtml(s, n, false)}</p></div>
    <div class="abs" style="${st({ left: 830, top: H * .22, width: 420 })}">${ring}</div><div class="abs" style="${st({ left: 380, bottom: 90, width: 420 })};line-height:1.2">${other}<p class="hint" style="font-size:${p(30)}">${next}</p></div>
    <div class="abs" style="${st({ left: 830, bottom: 96 })};display:flex;gap:${p(24)}">${btn('← назад', 'prev', 170, 76, 29, 0, {}, x)}${btn(last ? 'готово!' : 'далі →', 'next', 250, 76, 34, 1)}</div></main>`
    : `<main class="pg" style="padding:${p(56)} ${p(26)} ${p(150)};display:flex;flex-direction:column">${wash('r', -150, H - 316, 460)}${wash('g', W - 220, -150, 360)}${img(im2, { right: -24, top: -30, width: 160, height: 160 }, 10, 3)}${img(im1, { left: -60, bottom: 0, width: 170, height: 180 }, -12, 3)}
    <button class="hint" data-act="close" style="font-size:${p(24)};min-height:2.75rem;align-self:flex-start;position:relative;z-index:9">× закрити</button>${dots}
    <h1 class="tit" style="font-size:${p(72)};margin-top:${p(24)}">${title('Крок ' + (n + 1))}</h1><p style="font-size:${p(fz)};line-height:1.22;margin:${p(12)} 0 ${p(20)};position:relative;z-index:5">${stepHtml(s, n, false)}</p>
    <div style="margin:auto;position:relative;z-index:5;text-align:center">${ring}</div><div style="margin-left:${p(108)};position:relative;z-index:5;line-height:1.15">${other}<p class="hint" style="font-size:${p(23)}">${next}</p></div>
    <div class="bar" style="padding-left:${p(134)}">${btn('←', 'prev', 80, 64, 30, 0, {}, x + ' aria-label="Назад"')}${btn(last ? 'готово!' : 'далі →', 'next', 178, 64, 29, 1)}</div></main>`;
  ui.cook = { r, n };
}

// ---------- що купити
function shop() {
  const L = shopItems(S.shop, S.recipes), dishes = Object.entries(S.shop.dishes || {}).filter(([i, n]) => n && S.recipes.some(r => r.id === i)).map(([i, n]) => [S.recipes.find(r => r.id === i), n]);
  const fs = pad ? 29 : 24, it = x => `<button class="it ${x.done ? 'd' : ''}" role="checkbox" aria-checked="${x.done}" data-act="tick" data-key="${esc(x.key)}" style="font-size:${p(fs)}"><svg class="cb" viewBox="-3 -3 30 30"><path d="${wob(23, 23, 3, x.key)}" fill="none" stroke="#332b29" stroke-width="1.8"/>${x.done ? '<path d="M4 12Q8 16 10 20Q16 6 27-3" fill="none" stroke="#b93422" stroke-width="3.2" stroke-linecap="round"/>' : ''}</svg><span class="t">${words(x.text, x.key, .7)}${x.done ? '<svg class="sl" viewBox="0 0 100 8" preserveAspectRatio="none"><path d="M0 5Q30 1 60 4T100 2" fill="none" stroke="#6f6a68" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg>' : ''}</span></button>`;
  const G = L.map(([c, I]) => ({ h: I.length + 1.6, t: `<section class="sec" style="margin-bottom:${p(14)}"><h2 style="font-size:${p(fs * 1.7)}">${title(c)}</h2>${I.map(it).join('')}</section>` }));
  const any = L.some(([, I]) => I.some(i => i.done));
  const sub = dishes.length ? `Для страв: ${dishes.map(([r, n]) => `<button data-act="undish" data-id="${esc(r.id)}" aria-label="Прибрати ${esc(full(r))}" style="min-height:2.4rem">${esc(r.big)} (${n}) ×</button>`).join(', ')}` : L.length ? '' : 'Поки порожньо. Відкрий рецепт і натисни «+ до списку».';
  const add = `<form data-form="extra" style="display:flex;gap:${p(12)};align-items:center;margin-top:${p(6)}"><input class="srch" name="t" placeholder="дописати щось своє…" enterkeyhint="done" autocomplete="off" aria-label="Дописати" style="font-size:${p(fs)};width:${p(pad ? 290 : 250)}">${btn('+', 'extra', 54, 46, 28, 0, {}, 'type="submit" aria-label="Додати"')}</form>${any ? `<button class="hint" data-act="sweep" style="font-size:${p(pad ? 28 : 23)};min-height:2.75rem">викреслене прибрати</button>` : ''}`;
  const tot = G.reduce((a, g) => a + g.h, 0); let A = '', B = '', h = 0; G.forEach(g => { if (h + g.h / 2 <= tot / 2 || !A) { A += g.t; h += g.h; } else B += g.t; });
  const sc = $('.scr')?.scrollTop || 0;
  app.innerHTML = pad ? `<main class="pg ${ui.name === 'shop' ? '' : 'fade'}">${wash('g', 820, -200, 640)}${wash('o', -200, H - 432, 640)}${wash('r', 860, H - 392, 640)}${img('cucumber', { left: 1080, top: -50, width: 340 }, 10, 3)}${img('soy', { left: 1150, bottom: 100, width: 190 }, 8, 3)}${img('cheese', { left: 890, bottom: -40, width: 280 }, -6, 4)}${img('tomato', { left: 1120, bottom: -100, width: 320 }, 10, 5)}${img('garlic', { left: -60, bottom: -60, width: 240 }, -8, 1)}
    <button class="abs hint" data-act="toc" style="${st({ left: 94, top: 26, 'font-size': 27 })};min-height:2.75rem">← зміст</button><h1 class="tit abs" style="${st({ left: 90, top: 76, 'font-size': 124 })}">${title('Що купити')}</h1><div class="abs hint" style="${st({ left: 94, top: 200, width: 900, 'font-size': 28 })}">${sub}</div>
    <div class="abs scr" style="${st({ left: 94, top: 284, width: 960, bottom: 24 })};display:grid;grid-template-columns:1fr 1fr;gap:${p(40)};align-content:start;padding:0 .3rem ${p(60)}"><div>${A}</div><div>${B}${add}</div></div></main>`
    : `<main class="pg ${ui.name === 'shop' ? '' : 'fade'}" style="padding:${p(28)} ${p(28)} ${p(190)}">${wash('g', W - 240, -150, 400)}${wash('r', W - 260, H - 276, 460)}${img('cucumber', { right: -36, top: -6, width: 180 }, 10, 3)}${img('cheese', { right: 90, bottom: 10, width: 140 }, -6, 1)}${img('tomato', { right: -46, bottom: 0, width: 170 }, 10, 2)}
    <button class="hint" data-act="toc" style="font-size:${p(23)};min-height:2.75rem;position:relative;z-index:9">← зміст</button><h1 class="tit" style="font-size:${p(84)}">${title('Що купити')}</h1><div class="hint" style="font-size:${p(23)};margin-bottom:${p(12)};position:relative;z-index:5">${sub}</div><div style="position:relative;z-index:5">${G.map(g => g.t).join('')}${add}</div></main>`;
  ui.name = 'shop'; if (pad && $('.scr')) $('.scr').scrollTop = sc;
}

// ---------- новий рецепт
const allPics = () => Object.keys(PICS);
const blank = () => ({ id: '', name: '', section: 'Другі страви', servings: 2, ing: [['', ''], ['', ''], ['', '']], steps: ['', ''], pics: [], auto: true, dish: '' });
const am = i => amount(i, 1).replace(/\u00a0/g, ' ');
const toDraft = r => ({ id: r.id, order: r.order, big: r.big, small: r.small, name: full(r), section: r.section, servings: r.servings, src: r.ing, ing: r.ing.map(i => i.a == null ? ['', ingName(i)] : i.f && !i.n ? [am(i).split(' ')[0], am(i).split(' ').slice(1).join(' ')] : [am(i), i.n || '']), steps: [...r.steps], pics: [...(r.pics || [])], auto: false, tf: look(r).f, tc: look(r).c, base: { pics: [...(r.pics || [])], had: r.ing.map(i => i.s).filter(Boolean) }, dish: r.dish || '', v: r.v || '' });
function fromDraft(d) {
  const words = d.name.trim().split(/\s+/); let big = d.big, small = d.small;
  if (d.name.trim() !== [d.big, d.small].filter(Boolean).join(' ')) { let n = 1; if (words.length > 1 && (words[0].length < 4 || words.length === 2 && d.name.length < 13)) n = 2; big = words.slice(0, n).join(' '); small = words.slice(n).join(' '); }
  const old = d.src ? toDraft({ ...d, ing: d.src, steps: [], big: '', small: '' }).ing : [];
  const ing = d.ing.filter(([a, n]) => a.trim() || n.trim()).map(([a, n]) => { const k = old.findIndex(o => o[0] === a && o[1] === n); return k >= 0 ? d.src[k] : parseIng(a, n); });
  return { id: d.id || 'r' + id(), order: d.order ?? Date.now(), big: big || 'Без назви', small: small || '', section: d.section, servings: d.servings, ing, steps: d.steps.map(s => s.trim()).filter(Boolean), pics: d.pics.slice(0, 8), dish: d.dish, ...lk(d, big || ''), ...(link(d.v) && { v: link(d.v) }) };
}
const lk = (d, big) => { const a = rare(big, d.id); return { tf: d.tf || a.tf, tc: d.tc ?? a.tc }; };
// Малюнки йдуть за продуктами: прибрали продукт, зник і його малюнок; додали, з'явився. Вибране вручну лишається
const sprites = d => [...new Set(fromDraft(d).ing.map(i => i.s).filter(Boolean))];
function autoPics() {
  const d = ui.draft, now = sprites(d), b = d.base;
  if (d.auto) d.pics = now.slice(0, 8);
  else if (b) d.pics = [...new Set([...b.pics.filter(n => !b.had.includes(n) || now.includes(n)), ...now.filter(n => !b.had.includes(n))])].slice(0, 8);
  drawPics();
}
const pick = (n, on, act) => `<button data-act="${act}" data-n="${n}" aria-pressed="${on}" aria-label="${n}"><svg viewBox="0 0 122 122" aria-hidden="true"><path d="${wob(122, 122, 14, n)}" fill="#fbf5e8aa" stroke="${on ? '#b93422' : '#332b2940'}" stroke-width="${on ? 3.4 : 1.4}"/></svg><img alt="" loading="lazy" src="img/${n}.webp"></button>`;
function drawPics() { const d = ui.draft, a = $('#pics'), b = $('#dishes'); if (a) { const all = [...d.pics, ...allPics().filter(n => !d.pics.includes(n))], few = pad ? 15 : 12; a.innerHTML = all.slice(0, ui.allpics ? all.length : few).map(n => pick(n, d.pics.includes(n), 'pic')).join('') + `<button class="link" data-act="allpics" style="grid-column:1/-1;justify-self:start;aspect-ratio:auto;height:auto;min-height:2.75rem;font-size:${p(pad ? 27 : 21)}">${ui.allpics ? 'згорнути малюнки' : `+ усі малюнки, ще ${all.length - few}`}</button>`; } if (b) b.innerHTML = DISHES.map(n => pick(n, d.dish === n, 'dish')).join(''); }
const grow = e => { e.style.height = 'auto'; e.style.height = e.scrollHeight + 2 + 'px'; };
function drawLook() {
  const e = $('#look'), d = ui.draft; if (!e) return; const r = fromDraft(d), t = d.name.trim() ? r.big : 'Назва';
  e.innerHTML = `<div class="lk">${[1, 2, 3, 4, 5].map(f => `<button data-act="tf" data-n="${f}" aria-pressed="${f === r.tf}" aria-label="Шрифт ${f}"><svg viewBox="0 0 150 80" preserveAspectRatio="none" aria-hidden="true"><path d="${wob(150, 80, 14, 'tf' + f)}" fill="#fbf5e8aa" stroke="${f === r.tf ? '#b93422' : '#332b2940'}" stroke-width="${f === r.tf ? 3 : 1.4}" vector-effect="non-scaling-stroke"/></svg><span class="t${f}" style="color:${INK[r.tc]}">${esc(t)}</span></button>`).join('')}</div>
    <div class="dots">${INK.map((c, i) => `<button data-act="tc" data-n="${i}" aria-pressed="${i === r.tc}" aria-label="Колір ${i + 1}"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="${wob(30, 30, 9, 'tc' + i)}" transform="translate(7 7)" fill="${c}"/>${i === r.tc ? `<path d="${wob(42, 42, 13, 'tr' + i)}" transform="translate(1 1)" fill="none" stroke="#332b29" stroke-width="2"/>` : ''}</svg></button>`).join('')}</div>`;
  const w = e.querySelector('.lk button').clientWidth * .84; e.querySelectorAll('.lk span').forEach(s => { s.style.fontSize = '3.4rem'; s.style.fontSize = 3.4 * Math.min(1, w / s.offsetWidth) + 'rem'; });
}
function form() {
  const d = ui.draft, fs = pad ? 29 : 23, lab = t => `<div class="hint" style="font-size:${p(fs * .92)};margin-top:${p(pad ? 20 : 18)}">${t}</div>`, add = (t, a) => `<button class="link" data-act="${a}" style="font-size:${p(fs * .93)};min-height:2.75rem">+ ${t}</button>`;
  const secs = [...new Set([...SECTIONS, ...S.recipes.map(r => r.section)])];
  const A = `<h1 class="tit" style="font-size:${p(pad ? 104 : 74)}">${title(d.id ? 'Змінити рецепт' : 'Новий рецепт')}</h1>
    ${lab('Назва')}<input class="in" data-f="name" value="${esc(d.name)}" placeholder="Стручкова квасоля в соусі" autocomplete="off" aria-label="Назва">
    ${lab('Як написати назву')}<div id="look"></div>
    <div style="display:flex;gap:${p(24)}"><div style="flex:1">${lab('Розділ')}<select class="in" data-f="section" aria-label="Розділ">${secs.map(s => `<option ${s === d.section ? 'selected' : ''}>${esc(s)}</option>`).join('')}</select></div><div>${lab('Порції')}<div class="sv">${rnd('–', 'dless', 'Менше', 44)}<span id="dsv" style="min-width:1.4em;text-align:center">${d.servings}</span>${rnd('+', 'dmore', 'Більше', 44)}</div></div></div>
    ${lab('Продукти')}<div id="ing">${d.ing.map(([a, n], i) => `<div class="ir"><input class="in" data-ia="${i}" value="${esc(a)}" placeholder="${['400 г', '2 зубчики', '1 ст. л.'][i] || ''}" autocomplete="off" aria-label="Кількість"><input class="in" data-in="${i}" value="${esc(n)}" placeholder="${['квасолі', 'часнику', 'меду'][i] || ''}" autocomplete="off" aria-label="Продукт"><button class="x" data-act="deling" data-k="${i}" aria-label="Прибрати">×</button></div>`).join('')}</div>${add('ще продукт', 'adding')}`;
  const P = `${lab('Малюнки на сторінку, до 8')}<div id="pics" class="pk" style="grid-template-columns:repeat(${pad ? 5 : 4},1fr);margin-top:${p(8)}"></div>`;
  const B = `${lab('Кроки')}<div>${d.steps.map((s, i) => `<div style="display:flex;gap:${p(8)};align-items:flex-start;margin-top:${p(8)}"><span style="padding-top:${p(4)}">${circ(i + 1)}</span><textarea class="in" rows="1" data-s="${i}" placeholder="${['Змішай соус…', 'Смаж 7–10 хв…'][i] || ''}" aria-label="Крок ${i + 1}">${esc(s)}</textarea><button class="x" data-act="delstep" data-k="${i}" aria-label="Прибрати крок">×</button></div>`).join('')}</div>${add('ще крок', 'addstep')}<p class="hint" style="font-size:${p(fs * .8)};line-height:1.15">Час на кшталт «10 хв» сам стане таймером. Важливе візьми в *зірочки*.</p>`;
  const D = `${lab('Відео, якщо є')}<input class="in" data-f="v" value="${esc(d.v || '')}" placeholder="https://youtu.be/…" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" aria-label="Посилання на відео">${lab('Готова страва')}<div id="dishes" class="pk" style="grid-template-columns:repeat(4,1fr);margin-top:${p(8)}"></div>`;
  const X = d.id ? `<button class="hint" data-act="del" style="font-size:${p(fs * .9)};min-height:2.75rem">${ui.sure ? 'Точно видалити? Натисни ще раз' : 'видалити рецепт'}</button>` : '';
  const btns = btn('подивитись', 'preview', pad ? 250 : 170, pad ? 66 : 56, pad ? 27 : 23) + btn('зберегти', 'save', pad ? 220 : 202, pad ? 66 : 56, pad ? 30 : 26, 1);
  const sc = [...document.querySelectorAll('.scr')].map(e => e.scrollTop), wy = scrollY;
  app.innerHTML = pad ? `<main class="pg ${ui.name === 'form' ? '' : 'fade'}" style="font-size:${p(fs)}">${wash('o', -220, -200, 600)}${wash('g', 980, H - 352, 620)}<button class="abs hint" data-act="cancel" style="${st({ left: 74, top: 20, 'font-size': 26 })};min-height:2.75rem;z-index:30">← не зберігати</button>
    <div class="abs scr" style="${st({ left: 70, top: 70, width: 556, bottom: 0 })};padding:0 .3rem ${p(40)}">${A}${P}</div><div class="abs scr" style="${st({ left: 752, top: 36, width: 560, bottom: 130 })};padding:0 .3rem">${B}${D}${X}</div><div class="abs" style="${st({ left: 756, bottom: 40 })};display:flex;gap:${p(30)}">${btns}</div><div class="gut"></div></main>`
    : `<main class="pg ${ui.name === 'form' ? '' : 'fade'}" style="font-size:${p(fs)};padding:${p(20)} ${p(26)} ${p(150)}">${wash('o', -150, -150, 400)}${wash('g', W - 240, 640, 420)}<div style="position:relative;z-index:5"><button class="hint" data-act="cancel" style="font-size:${p(22)};min-height:2.75rem">← не зберігати</button>${A}${B}${P}${D}${X}</div><div class="bar">${btns}</div></main>`;
  drawPics(); drawLook(); document.querySelectorAll('textarea').forEach(grow); if (ui.name === 'form') { document.querySelectorAll('.scr').forEach((e, i) => e.scrollTop = sc[i] || 0); scrollTo(0, wy); } ui.name = 'form';
}
async function save() {
  const d = ui.draft; let e = '';
  if (!d.name.trim()) e = 'Назви рецепт'; else if (!d.ing.some(([a, n]) => (a + n).trim())) e = 'Додай хоча б один продукт'; else if (!d.steps.some(s => s.trim())) e = 'Опиши хоча б один крок'; else if ((d.v || '').trim() && !link(d.v)) e = 'Перевір посилання на відео';
  if (e) { if (ui.preview) { ui.preview = false; render(); } return toast(e); }
  clearTimeout(sT); autoPics(); const r = fromDraft(d), was = S.recipes.find(x => x.id === r.id); if (was?.notes) r.notes = was.notes; await api.saveRecipe(r); delete ui.serv[r.id]; ui.draft = null; ui.preview = false; localStorage.removeItem('draft'); toast('Записано в книгу'); location.replace('#r/' + r.id);
}

// ---------- налаштування
function settings() {
  const b = S.book || {}, fs = pad ? 29 : 23, lab = t => `<div class="hint" style="font-size:${p(fs)};margin-top:${p(20)}">${t}</div>`, h2 = t => `<h2 class="tit" style="font-size:${p(pad ? 64 : 50)};margin-top:${p(26)}">${title(t)}</h2>`;
  const own = S.owner ? `${h2('Обкладинка')}${lab('Верхній рядок')}<input class="in" data-b="line1" value="${esc(b.line1 ?? 'Кулінарна книга')}" maxlength="40" aria-label="Верхній рядок">${lab('Нижній рядок')}<input class="in" data-b="line2" value="${esc(b.line2 || '')}" maxlength="40" placeholder="сім’ї …" aria-label="Нижній рядок">
    ${lab('Фото')}<label for="pf" class="link" style="display:inline-flex;align-items:center;min-height:2.75rem;cursor:pointer">${b.photo ? 'замінити фото' : '+ вибрати фото'}</label>` : '';
  const ppl = S.owner && S.mode === 'cloud' ? `${h2('Хто може відкрити')}<div>${S.members.map(m => `<div class="ir" style="align-items:center"><span style="flex:1;overflow-wrap:anywhere;padding:.4rem .2rem">${esc(m)}</span><button class="x" data-act="unmember" data-e="${esc(m)}" aria-label="Прибрати ${esc(m)}">×</button></div>`).join('') || `<p class="hint">Поки лише ти</p>`}</div><form data-form="member" style="display:flex;gap:${p(12)};margin-top:${p(10)}"><input class="srch" name="e" type="email" inputmode="email" autocapitalize="off" autocomplete="off" placeholder="пошта Google…" aria-label="Пошта">${btn('+', 'member', 54, 46, 28, 0, {}, 'type="submit" aria-label="Додати"')}</form><p class="hint" style="font-size:.85em;margin-top:.5rem">Ці люди бачать книгу і можуть додавати та змінювати рецепти.</p>` : '';
  const me = S.mode === 'cloud' ? `<p style="margin-top:${p(34)};overflow-wrap:anywhere">Ти увійшов як ${esc(S.email)}</p><button class="link" data-act="logout" style="min-height:2.75rem">вийти на цьому пристрої</button>`.replace('Ти увійшов як', 'Вхід:') : `<p class="hint" style="margin-top:${p(34)}">Книга поки живе лише на цьому пристрої.</p>`;
  const im = ui.restore, copy = `${h2('Запасна копія')}<p class="hint" style="font-size:.88em">Уся книга одним файлом: рецепти, нотатки, закладки, оцінки вин і обкладинка.</p>${im ? `<p style="margin:.6rem 0">У файлі ${im.recipes.length} ${plural(im.recipes.length, ['рецепт', 'рецепти', 'рецептів'])}${im.date ? ` від ${im.date}` : ''}. ${im.same ? `${im.same} з них уже ${im.same === 1 ? 'є в книзі, його' : 'є в книзі, їх'} буде замінено.` : ''} Решта книги лишиться як є.</p><div style="display:flex;gap:${p(16)};flex-wrap:wrap">${btn('відновити', 'restore', 180, 54, 25, 1)}${btn('не треба', 'norestore', 150, 54, 25)}</div>` : `<div style="display:flex;gap:0 ${p(34)};flex-wrap:wrap"><button class="link" data-act="backup" style="min-height:2.75rem">зберегти у файл</button><label for="bf" class="link" style="display:inline-flex;align-items:center;min-height:2.75rem;cursor:pointer">відновити з файлу</label></div>${S.mode === 'cloud' && localStorage.getItem('cookbook') ? '<button class="link" data-act="move" style="min-height:2.75rem;text-align:left">перенести те, що було записано лише на цьому пристрої</button>' : ''}`}`;
  app.innerHTML = `<main class="pg ${ui.name === 'set' ? '' : 'fade'}" style="font-size:${p(fs)};${pad ? 'overflow-y:auto' : ''}">${wash('g', W - 420, -160, 560)}${wash('o', -180, H - 340, 560)}${img('honey', { right: pad ? 90 : -30, bottom: pad ? 40 : 10, width: pad ? 330 : 150 }, 5, 1)}${img('leaf', { right: 60, top: 60, width: pad ? 150 : 70 }, 20, 1)}<div style="position:relative;z-index:5;padding:${p(28)} ${p(28)} ${p(160)};max-width:${p(620)};margin:0 ${pad ? p(110) : 'auto'}"><button class="hint" data-act="toc" style="min-height:2.75rem">← зміст</button><h1 class="tit" style="font-size:${p(pad ? 110 : 80)}">${title('Налаштування')}</h1>${own}${ppl}${copy}${me}</div></main>`;
  ui.name = 'set';
}
async function photo(f) {
  try {
    const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode();
    for (let w = 900, q = .86; ; w *= .88, q -= .03) { const k = Math.min(1, w / i.naturalWidth), c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < 780000) { await api.saveBook({ photo: d }); break; } }
    URL.revokeObjectURL(u); toast('Фото на обкладинці');
  } catch { toast('Не вдалося відкрити фото'); }
}

// ---------- запасна копія
async function backup() {
  const now = new Date(), day = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const f = new File([JSON.stringify({ app: 'cookbook', v: 1, date: day, recipes: S.recipes, book: S.book, marks: S.marks, wine: S.wine }, null, 1)], `kulinarna-knyha-${day}.json`, { type: 'application/json' });
  if (navigator.maxTouchPoints && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); toast('Файл збережено');
}
const tx = (v, n = 400) => typeof v === 'string' ? v.slice(0, n) : '', nr = v => typeof v === 'number' && isFinite(v) && v > 0;
const cleanIng = i => { if (!i || typeof i !== 'object') return null; const o = {}; for (const k of ['n', 't', 'u', 'l', 'c', 's']) if (typeof i[k] === 'string') o[k] = tx(i[k]); if (nr(i.a) || Array.isArray(i.a) && i.a.length && i.a.every(nr)) o.a = i.a; if (Array.isArray(i.f) && i.f.every(x => typeof x === 'string')) o.f = i.f; if (i.w) o.w = i.w === true ? true : 1; if (o.s && !PICS[o.s]) delete o.s; return ingName(o) || o.a != null ? o : null; };
function clean(r) { // з файлу беремо лише те, що знаємо
  if (!r || typeof r !== 'object' || !tx(r.big) || !Array.isArray(r.ing) || !Array.isArray(r.steps)) return null;
  const o = { id: /^[\w-]{1,60}$/.test(r.id) ? r.id : id(), big: tx(r.big), small: tx(r.small), section: SECTIONS.includes(r.section) ? r.section : 'Другі страви', servings: Math.min(50, Math.max(1, Math.round(+r.servings) || 2)), order: +r.order || 0, ing: r.ing.map(cleanIng).filter(Boolean), steps: r.steps.map(x => tx(x, 3000)).filter(Boolean), pics: (Array.isArray(r.pics) ? r.pics : []).filter(n => PICS[n]).slice(0, 8), dish: DISHES.includes(r.dish) ? r.dish : '' };
  const N = Object.entries(r.notes || {}).filter(([k, v]) => /^\w{1,40}$/.test(k) && tx(v)); if (typeof r.time === 'string' || nr(r.time)) o.time = r.time; if (link(r.v)) o.v = link(r.v); if ([1, 2, 3, 4, 5].includes(r.tf)) o.tf = r.tf; if (Number.isInteger(r.tc) && r.tc >= 0 && r.tc < 8) o.tc = r.tc; if (N.length) o.notes = Object.fromEntries(N.map(([k, v]) => [k, tx(v, 300)]));
  return o;
}
async function readCopy(f) {
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'cookbook') throw 0;
    const recipes = d.recipes.map(clean).filter(Boolean); if (!recipes.length) throw 0;
    const b = d.book || {}, book = {}; for (const k of ['line1', 'line2']) if (typeof b[k] === 'string') book[k] = tx(b[k], 40); if (/^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(b.photo || '') && b.photo.length < 780000) book.photo = b.photo;
    const marks = Object.keys(d.marks || {}).filter(k => d.marks[k] === true && recipes.some(r => r.id === k));
    const wine = {}; for (const { id } of V.WINES) { const o = d.wine?.[id]; if (!o || typeof o !== 'object') continue; const q = wine[id] = {}; if ([0, 1, 2, 3, 4, 5].includes(o.r)) q.r = o.r; if (/^(\d{4})?$/.test(o.y)) q.y = String(o.y); if (typeof o.n === 'string') q.n = tx(o.n, 300); if (typeof o.x === 'boolean') q.x = o.x; }
    ui.restore = { recipes, book, marks, wine, date: /^\d{4}-\d\d-\d\d$/.test(d.date) ? d.date.split('-').reverse().join('.') : '', same: recipes.filter(r => S.recipes.some(x => x.id === r.id)).length }; render();
  } catch { toast('Це не файл книги або він пошкоджений', 4000); }
}
function move() { const d = JSON.parse(localStorage.getItem('cookbook')); readCopy(new Blob([JSON.stringify({ ...d, app: 'cookbook' })])).then(() => { if (ui.restore) ui.restore.moved = true; }); }
async function restore() {
  const c = ui.restore; ui.restore = null; if (c.moved) { localStorage.setItem('cookbook-old', localStorage.getItem('cookbook')); localStorage.removeItem('cookbook'); }
  for (const r of c.recipes) await api.saveRecipe(r);
  if (S.owner && Object.keys(c.book).length) await api.saveBook(c.book);
  for (const k of c.marks) await api.mark(k, true);
  if (Object.keys(c.wine).length) await api.patchWine(c.wine);
  render(); toast('Книгу відновлено');
}

// ---------- винна карта
function wine(id) { // розміри в макеті задано в px для телефона 440, на планшеті більшає вся сторінка
  const all = V.wines(S.wine), w = all.find(x => x.id === id && !x.x); if (id && !w) return location.replace('#wines');
  if (tablet) { const k = innerWidth / 440; document.documentElement.style.fontSize = 16 * k + 'px'; W = 440; H = innerHeight / k; }
  const key = 'wine' + (id || 's'), sc = $('.scr')?.scrollTop || 0, wy = scrollY, o = { H, pad, has: i => S.recipes.some(r => r.id === i) };
  const px = h => h.replace(/(-?[\d.]+)px/g, (_, n) => p(+n));
  app.innerHTML = px(id ? V.page(w, o) : V.list(all, o)) + (id && ui.wd ? V.sheet(w, ui.wd, ui.sure) : '');
  if (ui.name !== key) $('.pg').classList.add('fade'); else { if ($('.scr')) $('.scr').scrollTop = sc; scrollTo(0, wy); }
  const d = $('.wd'); if (d) { // назва займає місце ліворуч від ніжки
    const n = $('.wn', d), q = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16; let z = +d.dataset.f; n.style.fontSize = p(z);
    const wide = Math.max(...[...n.children].map(e => e.offsetWidth)) / q; if (wide > d.dataset.w) z *= d.dataset.w / wide; n.style.fontSize = p(z); while (z > 20 && d.scrollHeight > d.clientHeight + 2) n.style.fontSize = p(z -= 2);
  }
  ui.name = key;
}
const tint = c => { document.documentElement.style.background = c || ''; $('meta[name=theme-color]').content = c || '#f3ebdd'; };
const curWine = () => V.wines(S.wine).find(w => w.id === location.hash.split('/')[1]);

// ---------- навігація
let shown = '';
function render() {
  scale(); const [, v = '', a, b] = location.hash.match(/^#(\w+)(?:\/([^/]+))?(?:\/(\d+))?/) || [];
  if (v !== 'cook') wake(false);
  tint(v === 'wines' ? V.TONE.red[1] : v === 'wine' ? V.TONE[V.WINES.find(w => w.id === a)?.t || 'red'][1] : '');
  if (S.mode === 'cloud' && (S.status === 'out' || S.status === 'denied')) { tint(); ui.name = 'login'; shown = ''; return login(); }
  if (location.hash !== shown) { ui.sure = false; ui.sheet = null; ui.wd = null; ui.tp ||= 0; scrollTo(0, 0); shown = location.hash; }
  if (S.mode === 'cloud' && S.status === 'loading' && v) { ui.name = 'load'; app.innerHTML = '<main class="pg"></main>'; return; }
  const r = a && S.recipes.find(x => x.id === decodeURIComponent(a));
  if (ui.preview && ui.draft) return recipe({ ...fromDraft(ui.draft), id: 'preview' }, true);
  if (v === 'toc') { ui.name = 'toc'; return contents(); }
  if (v === 'r' && r) return recipe(r);
  if (v === 'cook' && r) return cook(r, (+b || 1) - 1);
  if (v === 'shop') return shop();
  if (v === 'new') { if (!ui.draft || ui.draft.id) { try { ui.draft = JSON.parse(localStorage.getItem('draft')); } catch { } ui.draft ||= blank(); } return form(); }
  if (v === 'edit' && r) { if (ui.draft?.id !== r.id) ui.draft = toDraft(r); return form(); }
  if (v === 'wines') return wine();
  if (v === 'wine') return wine(a);
  if (v === 'set') return settings();
  if (v) return location.replace('#toc');
  ui.name = 'cover'; cover();
}
const cur = () => S.recipes.find(r => r.id === decodeURIComponent(location.hash.split('/')[1] || ''));
const keep = () => { if (ui.draft && !ui.draft.id) localStorage.setItem('draft', JSON.stringify(ui.draft)); };
const A = {
  backup, restore, move, norestore() { ui.restore = null; render(); },
  open() { // обкладинка перегортається, книга під'їжджає ближче, і зміст проступає на її ж папері
    const d = $('.desk'); if (d.classList.contains('opening')) return; d.classList.add('opening');
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return go('toc');
    setTimeout(() => { if (ui.name !== 'cover' || !d.isConnected) return; document.body.append(d); d.classList.add('gone'); go('toc'); setTimeout(() => d.remove(), 680); }, 1850);
  },
  async login() { try { await api.login(); } catch (e) { console.error(e); if (!/popup-closed|cancelled/.test(e.code || '')) toast(e.code === 'auth/network-request-failed' ? 'Немає інтернету' : 'Не вдалося увійти: ' + (e.code || 'помилка'), 6000); } },
  logout: () => api.logout(), toc: () => go('toc'), go: e => go(e.dataset.go), recipe: e => go('r/' + e.dataset.id),
  marks() { ui.marks = !ui.marks; ui.tp = 0; render(); },
  tnext() { ui.tp++; ui.name = ''; render(); }, tprev() { ui.tp--; ui.name = ''; render(); }, tfirst() { ui.tp = 0; ui.name = ''; render(); },
  less() { serv(-1); }, more() { serv(1); },
  mark() { const r = cur(), on = !S.marks[r.id]; api.mark(r.id, on); toast(on ? 'Закладку покладено' : 'Закладку знято', 1400); },
  cook: () => go(`cook/${cur().id}/1`), edit: () => go('edit/' + cur().id),
  sheet() { ui.sheet = ui.sheet ? null : cur().id; ui.sure = false; render(); }, unnote(e) { const n = e.dataset.n; if (ui.sure !== n) { ui.sure = n; return render(); } ui.sure = false; api.note(cur().id, n, ''); render(); },
  toshop() { const r = cur(), on = !S.shop.dishes?.[r.id]; if (!on) return go('shop'); const done = {}; r.ing.forEach(i => done[(i.l || ingName(i)).toLowerCase()] = 0); api.patchShop({ dishes: { [r.id]: ui.serv[r.id] ?? r.servings }, done }); toast('Додано до списку'); },
  time(e) { const r = cur(), n = +e.dataset.step, k = +e.dataset.k; ui.active[r.id + n] = k; const t = timers(r.steps[n])[k], key = `${r.id}:${n}:${k}`; unlock(); if (!T[key]) { T[key] = { end: Date.now() + t.sec * 1000, total: t.sec, label: `${full(r)}, крок ${n + 1}` }; saveT(); } go(`cook/${r.id}/${n + 1}`); },
  close: () => go('r/' + ui.cook.r.id), prev() { const { r, n } = ui.cook; if (n) location.replace(`#cook/${r.id}/${n}`); }, next() { const { r, n } = ui.cook; n < r.steps.length - 1 ? location.replace(`#cook/${r.id}/${n + 2}`) : go('r/' + r.id); },
  timer(e) { unlock(); const { key, sec, label } = e.dataset, t = T[key]; if (!t) T[key] = { end: Date.now() + sec * 1000, total: +sec, label }; else if (t.end) { t.left = left(t); delete t.end; } else { t.end = Date.now() + t.left * 1000; delete t.left; } saveT(); render(); },
  plus(e) { const t = T[e.dataset.key]; if (t) { t.end ? t.end += 6e4 : t.left += 60; t.total = Math.max(t.total, left(t)); saveT(); render(); } }, reset(e) { delete T[e.dataset.key]; saveT(); render(); },
  pick(e) { ui.active[e.dataset.id] = +e.dataset.k; render(); }, jump(e) { const [r, n, k] = e.dataset.key.split(':'); ui.active[r + n] = +k; location.replace(`#cook/${r}/${+n + 1}`); },
  tick(e) { const k = e.dataset.key; api.patchShop({ done: { [k]: S.shop.done?.[k] === 1 ? 0 : 1 } }); },
  sweep() { const done = {}, extra = {}; for (const [k, v] of Object.entries(S.shop.done || {})) if (v === 1) { done[k] = 2; if (k[0] === '+') extra[k.slice(1)] = ''; } api.patchShop({ done, extra }); },
  undish(e) { api.patchShop({ dishes: { [e.dataset.id]: 0 } }); },
  dless() { const d = ui.draft; d.servings = Math.max(1, d.servings - 1); $('#dsv').textContent = d.servings; keep(); }, dmore() { const d = ui.draft; d.servings = Math.min(50, d.servings + 1); $('#dsv').textContent = d.servings; keep(); },
  adding() { ui.draft.ing.push(['', '']); form(); $(`[data-ia="${ui.draft.ing.length - 1}"]`).focus(); }, deling(e) { ui.draft.ing.splice(+e.dataset.k, 1); autoPics(); keep(); form(); },
  addstep() { ui.draft.steps.push(''); form(); $(`[data-s="${ui.draft.steps.length - 1}"]`).focus(); }, delstep(e) { ui.draft.steps.splice(+e.dataset.k, 1); keep(); form(); },
  tf(e) { ui.draft.tf = +e.dataset.n; keep(); drawLook(); }, tc(e) { ui.draft.tc = +e.dataset.n; keep(); drawLook(); },
  allpics() { ui.allpics = !ui.allpics; drawPics(); if (!ui.allpics) $('#pics').scrollIntoView({ block: 'nearest' }); },
  pic(e) { const d = ui.draft, n = e.dataset.n, i = d.pics.indexOf(n); d.auto = false; if (i >= 0) d.pics.splice(i, 1); else if (d.pics.length < 8) d.pics.push(n); else return toast('Вміститься лише 8'); d.base = { pics: [...d.pics], had: sprites(d) }; keep(); drawPics(); },
  dish(e) { const d = ui.draft; d.dish = d.dish === e.dataset.n ? '' : e.dataset.n; keep(); drawPics(); },
  preview() { autoPics(); ui.preview = true; ui.serv.preview = ui.draft.servings; render(); scrollTo(0, 0); }, back2form() { ui.preview = false; render(); }, save,
  cancel() { const i = ui.draft?.id; ui.draft = null; localStorage.removeItem('draft'); go(i ? 'r/' + i : 'toc'); },
  async del() { if (!ui.sure) { ui.sure = true; return form(); } const i = ui.draft.id; ui.draft = null; await api.deleteRecipe(i); if (S.shop.dishes?.[i]) api.patchShop({ dishes: { [i]: 0 } }); toast('Рецепт видалено'); location.replace('#toc'); },
  wines: () => go('wines'), wine: e => go('wine/' + e.dataset.id),
  wsheet() { const w = curWine(); ui.wd = ui.wd ? null : { r: w.r, y: String(w.y), n: w.n }; ui.sure = false; render(); },
  wgone() { if (!ui.sure) { ui.sure = true; return render(); } api.patchWine({ [curWine().id]: { x: true } }); toast('Прибрано з карти'); location.replace('#wines'); },
  wback() { const o = {}; V.wines(S.wine).filter(w => w.x).forEach(w => o[w.id] = { x: false }); api.patchWine(o); },
  unmember: e => api.removeMember(e.dataset.e)
};
function serv(d) { const r = ui.preview ? { id: 'preview', servings: ui.draft.servings } : cur(); ui.serv[r.id] = Math.max(1, Math.min(50, (ui.serv[r.id] ?? r.servings) + d)); if (!ui.preview && S.shop.dishes?.[r.id]) api.patchShop({ dishes: { [r.id]: ui.serv[r.id] } }); render(); }
document.addEventListener('click', e => { $('#toast').classList.contains('on') && !tt && 0; if (/^Час вийшов/.test($('#toast').textContent)) $('#toast').classList.remove('on'); const g = e.target.closest('[data-act],[data-go]'); if (e.target.closest('[data-rate]')) { ui.wd.r = +e.target.closest('[data-rate]').dataset.rate; return render(); } if (!g || g.disabled || g.closest('form') && g.dataset.act !== 'wgone') return; if (g.dataset.act) A[g.dataset.act]?.(g); else go(g.dataset.go); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  if (f.dataset.form === 'extra') { const t = f.t.value.trim(); if (t) { f.t.value = ''; api.patchShop({ extra: { [id()]: t } }); setTimeout(() => $('[data-form=extra] input')?.focus(), 30); } }
  if (f.dataset.form === 'wine') { const d = ui.wd, y = d.y.trim(); if (y && !/^(19|20)\d\d$/.test(y)) return toast('Рік чотирма цифрами, наприклад 2023'); const i = curWine().id; ui.wd = null; document.activeElement?.blur(); api.patchWine({ [i]: { r: d.r, y, n: d.n.trim() } }); render(); toast('Записано', 1400); }
  if (f.dataset.form === 'note') { const t = f.t.value.trim(); if (t) { f.t.value = ''; f.t.blur(); api.note(cur().id, id(), t); } }
  if (f.dataset.form === 'member') { const m = f.e.value.trim().toLowerCase(); if (/^[^\s@/]+@[^\s@/]+\.[^\s@/]+$/.test(m)) { f.e.value = ''; api.addMember(m); } else toast('Перевір адресу'); }
});
let sT, lT; document.addEventListener('input', e => {
  const t = e.target, d = ui.draft, s = t.dataset;
  if (t.type === 'search' && t.classList.contains('srch')) { ui.q = t.value; ui.tp = 0; const c = t.selectionStart; contents(); const n = $('.srch'); n.focus(); try { n.setSelectionRange(c, c); } catch { } $('.pg').classList.remove('fade'); return; }
  if (s.wd) { ui.wd[s.wd] = t.value; return; }
  if (s.f) { d[s.f] = t.value; if (s.f === 'name') { clearTimeout(lT); lT = setTimeout(() => ui.draft && drawLook(), 250); } } else if (s.ia) d.ing[s.ia][0] = t.value; else if (s.in) d.ing[s.in][1] = t.value; else if (s.s) { d.steps[s.s] = t.value; grow(t); } else return;
  keep(); if (s.ia || s.in) { clearTimeout(sT); sT = setTimeout(() => ui.draft && autoPics(), 400); }
});
document.addEventListener('change', e => { const t = e.target; if (t.dataset.b) { const v = { [t.dataset.b]: t.value.trim() }; setTimeout(() => api.saveBook(v), 350); } if (t.id === 'pf' && t.files[0]) { photo(t.files[0]); t.value = ''; } if (t.id === 'bf' && t.files[0]) { readCopy(t.files[0]); t.value = ''; } });
document.addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; if (e.key === 'Escape' && ui.sheet) return A.sheet(); if (e.key === 'Escape' && ui.wd) return A.wsheet(); if (ui.name === 'toc' && pad) { if (e.key === 'ArrowRight') $('.fold.r')?.click(); if (e.key === 'ArrowLeft') $('.fold.l')?.click(); } if (ui.name === 'cook') { if (e.key === 'ArrowRight') A.next(); if (e.key === 'ArrowLeft') A.prev(); } });
let sx, sy; document.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
document.addEventListener('touchend', e => { if (ui.name !== 'cook' && !(ui.name === 'toc' && pad)) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy) && sx > 30) ui.name === 'toc' ? $(dx < 0 ? '.fold.r' : '.fold.l')?.click() : dx < 0 ? A.next() : A.prev(); }, { passive: true });
addEventListener('hashchange', () => { ui.preview = false; render(); });
let rw = innerWidth, rh = innerHeight, rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { const kb = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName); if (innerWidth === rw && (kb || innerHeight === rh)) return; rw = innerWidth; rh = innerHeight; render(); }, 120); });
// Не перемальовуємо форму, поки в ній пишуть
onChange(k => { if (k === 'error') return toast('Не збереглося. Перевір доступ до книги.', 5000); if (ui.name === 'form' || ui.preview || ui.wd) return; if (ui.name === 'cook' && k !== 'recipes' && k !== 'auth' && k !== 'all') return; if (ui.name === 'cover' && k !== 'book' && k !== 'auth' && k !== 'all') return; if ((['set', 'shop'].includes(ui.name) || ui.sheet) && document.activeElement?.matches?.('input') && document.activeElement.value && k !== 'shop') return; if ($('.opening')) return; render(); });
await Promise.race([document.fonts.load('700 40px amatic-sc', 'Зміст').then(() => document.fonts.load('20px pangolin', 'Зміст')), new Promise(r => setTimeout(r, 1500))]).catch(() => { });
Promise.all(['t0', 't1', 't2', 't3', 't4', 't5'].map(f => document.fonts.load(`20px ${f}`, 'Аа'))).then(() => { if (/^recipe/.test(ui.name) && !ui.sheet) render(); else if (ui.name === 'form') drawLook(); else if (/^wine/.test(ui.name) && !ui.wd) render(); }).catch(() => { }); // розмір назви міряємо справжнім шрифтом
scale(); api.start(); if (S.mode === 'cloud') render();
// Нова версія: завантажилась у фоні, показуємо одразу, якщо нічого не перериваємо
if ('serviceWorker' in navigator && !/[?&]emu/.test(location.search)) {
  const sw = navigator.serviceWorker, had = !!sw.controller; let fresh = false;
  const swap = () => { if (fresh && (['cover', 'toc', 'login', 'set'].includes(ui.name) || /^wine/.test(ui.name) && !ui.wd) && !ui.restore && !$('.opening') && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) { fresh = false; location.reload(); } };
  sw.addEventListener('controllerchange', () => { if (had) { fresh = true; swap(); } });
  addEventListener('hashchange', swap);
  sw.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { });
}
