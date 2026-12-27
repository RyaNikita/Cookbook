// Кількості, порції, таймери, список покупок і «ручна» графіка
import { PICS, CATS, CATORDER } from './data.js';
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const plural = (n, f) => { if (n % 1) return f[3] || f[1]; const a = n % 100, b = n % 10; return a > 10 && a < 20 ? f[2] : b === 1 ? f[0] : b > 1 && b < 5 ? f[1] : f[2]; };
export const portions = n => `${n} ${plural(n, ['порцію', 'порції', 'порцій'])}`;

const UNITS = [['зубчик', 'зубчики', 'зубчиків', 'зубчика'], ['цибулина', 'цибулини', 'цибулин', 'цибулини'], ['склянка', 'склянки', 'склянок', 'склянки'], ['яйце', 'яйця', 'яєць', 'яйця'], ['помідор', 'помідори', 'помідорів', 'помідора'], ['огірок', 'огірки', 'огірків', 'огірка'], ['картоплина', 'картоплини', 'картоплин', 'картоплини'], ['морквина', 'морквини', 'морквин', 'морквини'], ['пучок', 'пучки', 'пучків', 'пучка'], ['скибка', 'скибки', 'скибок', 'скибки'], ['банка', 'банки', 'банок', 'банки'], ['пачка', 'пачки', 'пачок', 'пачки'], ['яблуко', 'яблука', 'яблук', 'яблука'], ['лимон', 'лимони', 'лимонів', 'лимона']];
const G = /^(г|мл|кг|л|гр)\.?$/i;
export function round(v, u) {
  if (/^(г|мл|гр)\.?$/i.test(u || '')) return v >= 50 ? Math.round(v / 5) * 5 : Math.max(1, Math.round(v));
  if (/^(кг|л)$/i.test(u || '')) return v >= 1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100;
  return v < 1 ? Math.max(.25, Math.round(v * 4) / 4) : Math.round(v * 2) / 2;
}
const FR = { .25: '¼', .5: '½', .75: '¾' };
export const num = (v, u) => { if (G.test(u || '')) return String(v).replace('.', ','); const i = Math.floor(v), f = FR[Math.round((v - i) * 100) / 100]; return f ? (i || '') + f : String(v).replace('.', ','); };
export function amount(i, k = 1) {
  if (i.a == null) return '';
  const r = (Array.isArray(i.a) ? i.a : [i.a]).map(v => k === 1 ? v : round(v * k, i.u)), last = r[r.length - 1];
  const s = r.length > 1 && r[0] !== last ? `${num(r[0], i.u)}–${num(last, i.u)}` : num(last, i.u);
  return `${s} ${i.f ? plural(last, i.f) : i.u || ''}`.trim().replace(/^(\S+) /, '$1\u00a0');
}
export const ingName = i => i.t || i.n || '';
export const ingText = (i, k) => [amount(i, k), ingName(i)].filter(Boolean).join(' ');

const pnum = s => { const f = { '½': .5, '¼': .25, '¾': .75 }; const m = s.match(/^(\d+)?\s*([½¼¾])$/); if (m) return (+m[1] || 0) + f[m[2]]; const d = s.match(/^(\d+)\s*\/\s*(\d+)$/); if (d) return +d[2] ? d[1] / d[2] : NaN; return parseFloat(s.replace(',', '.')); };
export function parseIng(a, name) {
  a = a.trim(); name = name.trim();
  const m = a.match(/^((?:\d+\s*)?[½¼¾]|\d+\s*\/\s*\d+|\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*(\d+(?:[.,]\d+)?))?\s*(.*)$/), it = {};
  if (m && pnum(m[1]) > 0) {
    it.a = m[2] ? [pnum(m[1]), pnum(m[2])] : pnum(m[1]); const u = m[3].trim();
    const f = UNITS.find(f => f.includes(u.toLowerCase())) || (!u && UNITS.find(f => f.includes(name.toLowerCase())));
    if (f && !u) { it.f = f; } else { if (f) it.f = f; else it.u = u; it.n = name; }
  } else it.t = [a, name].filter(Boolean).join(' ');
  const t = `${name} ${a}`.toLowerCase(); it.l = name || a;
  const s = Object.keys(PICS).find(k => new RegExp(PICS[k]).test(t)); if (s) it.s = s;
  it.c = CATS.find(([, r]) => new RegExp(r).test(t))?.[0] || 'Інше';
  if (/^(сіль|вода|води|окріп|солі|сіль.*пер.*)$/i.test(name)) it.w = 1;
  return it;
}

// Час у тексті кроку. «на 1 хв менше» і «за 15 хв до кінця» не таймери
const TR = /(\d+(?:,\d+)?)(?:\s*[-–]\s*(\d+(?:,\d+)?))?[\s\u00a0]*(секунд[аиу]?|сек|с|хвилин[аиу]?|хв|годин[аиу]?|год)(?![а-яіїєґ])/gi;
export function timers(t) {
  const out = []; for (const m of t.matchAll(TR)) {
    const after = t.slice(m.index + m[0].length), before = t.slice(0, m.index);
    if (/^\s*(менше|раніше|більше)/.test(after)) continue;
    if (/(^|\s)за\s$/i.test(before) && /^\s*до/.test(after)) continue;
    const q = /^с/i.test(m[3]) ? 1 : /^х/i.test(m[3]) ? 60 : 3600, a = parseFloat(m[1].replace(',', '.'));
    out.push({ i: m.index, len: m[0].length, text: m[0], sec: Math.round(a * q) });
  } return out;
}

export const SPOON = /^(ст|ч)\.\s*л/i;
export function shopItems(shop, recipes) {
  const map = new Map();
  for (const [id, n] of Object.entries(shop.dishes || {})) {
    const r = n && recipes.find(r => r.id === id); if (!r) continue;
    for (const i of r.ing) {
      if (i.w) continue; const l = i.l || ingName(i), quiet = i.a == null || SPOON.test(i.u || ''), u = i.f ? i.f[2] : i.u || '';
      const base = l.toLowerCase(), e = map.get(base) || { key: base, l, c: i.c || 'Інше', sums: new Map() };
      if (!quiet) { const v = (Array.isArray(i.a) ? i.a[i.a.length - 1] : i.a) * n / r.servings, s = e.sums.get(u) || { v: 0, i }; s.v += v; e.sums.set(u, s); }
      map.set(base, e);
    }
  }
  for (const [id, x] of Object.entries(shop.extra || {})) if (x) map.set('+' + id, { key: '+' + id, l: x, c: 'Дописане', sums: new Map() });
  const st = shop.done || {}, by = {};
  for (const e of map.values()) {
    if (st[e.key] === 2) continue;
    const q = [...e.sums.values()].map(({ v, i }) => i.f?.[0] === 'зубчик' ? `${Math.ceil(v / 10)} ${plural(Math.ceil(v / 10), ['головка', 'головки', 'головок'])}` : i.f ? `${Math.ceil(v)} шт.` : `${num(round(v, i.u), i.u)} ${i.u}`.trim()).join(' + ');
    (by[e.c] ||= []).push({ key: e.key, text: q ? `${e.l}, ${q}` : e.l, done: st[e.key] === 1 });
  }
  return [...CATORDER, 'Дописане'].filter(c => by[c]).map(c => [c, by[c]]);
}

// ---- графіка «від руки», однакова при кожному перемальовуванні
export const rng = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ h >>> 15, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909); h ^= h >>> 16; return (h >>> 0) / 4294967296; }; };
const smooth = P => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], f = v => v.toFixed(1), n = P.length; let s = m(P[n - 1], P[0]), d = `M${f(s[0])} ${f(s[1])}`; P.forEach((p, i) => { const e = m(p, P[(i + 1) % n]); d += ` Q${f(p[0])} ${f(p[1])} ${f(e[0])} ${f(e[1])}`; }); return d + 'Z'; };
export const wob = (w, h, r = 12, seed = '') => { const R = rng(`${w}${h}${seed}`), j = () => (R() - .5) * 3.4; return smooth([[r, 0], [w * .33, 0], [w * .66, 0], [w - r, 0], [w, r], [w, h - r], [w - r, h], [w * .6, h], [w * .3, h], [r, h], [0, h - r], [0, r]].map(p => [p[0] + j(), p[1] + j()])); };
export const wc = (d, seed = '', j = .9) => { const q = rng(d + seed), o = q() * 6, R = d / 2; return smooth(Array.from({ length: 10 }, (_, i) => [R + (R + (q() - .5) * 2 * j) * Math.cos(o + 6.283 * i / 10), R + (R + (q() - .5) * 2 * j) * Math.sin(o + 6.283 * i / 10)])); };
export const box = (w, h, fill, seed, r = 12) => `<svg class="o" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${wob(w, h, r, seed)}" fill="${fill ? '#b93422' : '#f6efe0cc'}" stroke="#b93422" stroke-width="2.2"/><path d="${wob(w, h, r, seed + 'b')}" fill="none" stroke="#b93422" opacity=".6"/></svg>`;
export const circ = (n, seed = n) => `<span class="num"><svg viewBox="-3 -3 40 40" aria-hidden="true"><path d="${wc(34, 'n' + seed, 1.4)}" fill="none" stroke="currentColor" stroke-width="2"/></svg>${n}</span>`;
export const words = (t, seed = t, a = 1.1) => { const R = rng(seed); return esc(t).split(' ').map(w => `<span class="w" style="transform:translateY(${((R() - .5) * 1.6).toFixed(1)}px) rotate(${((R() - .5) * 2 * a).toFixed(1)}deg)">${w}</span>`).join(' '); };
const MAR = ['#7b2a2c', '#8a3130', '#6c2226'];
export const title = (t, seed = t) => { const R = rng(seed); return esc(t).split(' ').map(w => `<span class="nw">${[...w.matchAll(/&[^;]+;|./gu)].map(([c]) => `<span class="w" style="color:${MAR[R() * 3 | 0]};transform:translateY(${((R() - .5) * .1).toFixed(3)}em) rotate(${((R() - .5) * 6).toFixed(1)}deg) scale(${(.95 + R() * .11).toFixed(2)})">${c}</span>`).join('')}</span>`).join(' '); };
