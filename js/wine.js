// Винна карта: пензель кремовою фарбою по темному льону. Самі вина тут, а оцінка, рік і нотатка живуть у базі
import { esc, plural } from './lib.js';

// t: red, white, rose, spark; scale: [назва, 0…1, слово]; food: [малюнок, підпис, id рецепта]; r: перша оцінка
export const WINES = [
  { id: 'entrecote', t: 'red', name: 'Entrecôte', by: 'Gourmet Père & Fils', font: 4, kind: 'напівсухе', country: 'Франція', region: 'Лангедок', grape: 'Мерло, Каберне, Сира', temp: '16–18 °C', abv: '14 %', taste: ['ожина', 'смородина', 'ваніль'], scale: [['солодкість', .32, 'напівсухе'], ['таніни', .4, 'м’які'], ['тіло', .85, 'повне']], food: [['beef', 'антрекот'], ['d-roast', 'печеня'], ['mushrooms', 'гриби']], tip: 'Відкрити за кілька хвилин до їжі', label: 'label-entrecote', r: 4 }
];
const TYPE = { red: 'червоне', white: 'біле', rose: 'рожеве', spark: 'ігристе' }, C = '#f6e8d6';
export const TONE = { red: ['#701730', '#651428'], white: ['#7d8064', '#727560'], rose: ['#a04d62', '#914658'], spark: ['#94712f', '#86672b'] };

// ---------- пензель: мазок змінної товщини з рваним краєм
function R(s){let a=[...String(s)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);return()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function curve(P,n=14){const o=[],g=i=>P[Math.max(0,Math.min(P.length-1,i))];for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const t=k/n,a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}o.push(P.at(-1));return o}
function brush(P,w,seed,tp=.35){const r=R(seed),C=curve(P),A=[],B=[],f1=r()*6,f2=r()*6,n=C.length;C.forEach((p,i)=>{const a=C[Math.max(0,i-1)],b=C[Math.min(n-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,t=i/(n-1),e=Math.min(1,tp+Math.min(t,1-t)*7),h=w/2*e*(.78+.3*Math.sin(t*5+f1)+.14*Math.sin(t*17+f2)),j=()=>(r()-.5)*w*.16;A.push([p[0]+nx*(h+j()),p[1]+ny*(h+j())]);B.push([p[0]-nx*(h+j()),p[1]-ny*(h+j())])});return'M'+[...A,...B.reverse()].map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+'Z'}
const blob=(P,seed,j=.5)=>{const r=R(seed);return'M'+curve([...P,P[0]]).map(p=>p.map(v=>(v+(r()-.5)*j).toFixed(1)).join(' ')).join('L')+'Z'};
const ell=(cx,cy,rx,ry,a0=0,a1=6.5,n=12)=>Array.from({length:n+1},(_,i)=>{const a=a0+(a1-a0)*i/n;return[cx+Math.cos(a)*rx,cy+Math.sin(a)*ry]});
// профілі: [y, півширина] чаші; рівень вина; довжина ніжки; ширина підставки
// профілі: [y, півширина] чаші; рівень вина; довжина ніжки; ширина підставки
const G={red:{b:[[6,27],[34,37],[62,38],[86,26],[100,6]],v:56,f:196,k:30},white:{b:[[6,23],[34,31],[60,31],[84,20],[98,5]],v:50,f:200,k:26},rose:{b:[[6,29],[24,28],[52,33],[80,26],[98,6]],v:50,f:192,k:28},spark:{b:[[4,13],[40,17],[80,16],[108,10],[122,4]],v:30,f:204,k:23}};
export function glass(type,{full=1,w=3.4,seed=type,ink=C,wine=ink,f}={}){const g=f?{...G[type],f}:G[type],c=50,X=(y)=>{for(let i=0;i<g.b.length-1;i++){const[a,p]=g.b[i],[b,q]=g.b[i+1];if(y<=b)return p+(q-p)*(y-a)/(b-a)}return 4},s=(P,k,q=w)=>`<path d="${brush(P,q,seed+k)}" fill="${ink}"/>`,L=g.b.map(([y,x])=>[c-x,y]),Q=g.b.map(([y,x])=>[c+x+1,y+1.5]),bot=g.b.at(-1)[0],top=g.b[0];let o='';
 if(full){const ys=[g.v];for(const[y]of g.b)if(y>g.v+6&&y<bot)ys.push(y);ys.push(bot-5);const l=ys.map(y=>[c-X(y)+3.6,y+2]),r=ys.map(y=>[c+X(y)-3.6,y-3]).reverse(),m=X(g.v);o+=`<path fill-rule="evenodd" d="${blob([...l,...r,[c+m*.35,g.v+1.5],[c-m*.3,g.v-3]],seed+'v',.7)}${blob([[c-m*.68,g.v+11],[c-m*.5,g.v+10],[c-m*.44,g.v+26],[c-m*.3,g.v+36],[c-m*.5,g.v+30]],seed+'h',.4)}" fill="${wine}"/>`}
 o+=s(ell(c,top[0],top[1],top[1]*.17,-.4,5.95),'r',w*.72)+s(L,'l')+s(Q,'q',w*1.12);
 o+=s([[c-3,bot-1],[c-2,bot+30],[c-3,g.f-16],[c-9,g.f-6]],'a',w*.8)+s([[c+4,bot],[c+2.6,bot+34],[c+3.4,g.f-16],[c+10,g.f-7]],'b',w*.95);
 o+=s(ell(c,g.f,g.k,g.k*.21,.3,6.4),'k',w*.9);if(full)o+=s([[c+g.k*.3,g.f+1.5],[c+g.k*.62,g.f-.5]],'z',w*.8);return o}

const memo = {}, once = (k, f) => memo[k] ||= f();
const svg = (b, w, vb) => `<svg viewBox="${vb}" style="width:${w}px;display:block;overflow:visible" aria-hidden="true">${b}</svg>`;
const ln = (x1, y1, x2, y2, w, s) => `<path d="${brush([[x1, y1], [x1 + (x2 - x1) * .35, y1 + (y2 - y1) * .35 + 1], [x1 + (x2 - x1) * .7, y1 + (y2 - y1) * .7 - 1], [x2, y2]], w, s, .6)}" fill="${C}"/>`;
const cup = (t, h, o = {}) => once(`cup${t}${h}${JSON.stringify(o)}`, () => `<svg viewBox="8 0 84 208" style="height:${h}px;width:${(h * 84 / 208).toFixed(1)}px;overflow:visible;flex:none" aria-hidden="true">${glass(t, o)}</svg>`);
export const cups = (n, h, ink = C) => `<span class="cups" role="img" aria-label="${n ? `Оцінка ${n} з 5` : 'Без оцінки'}">${[1, 2, 3, 4, 5].map(i => cup('red', h, { full: i <= n ? 1 : 0, w: i <= n ? 8 : 6, seed: 'r' + i, ink })).join('')}</span>`;
// У пензлевих шрифтах немає літер з дахом і наголосом, домальовуємо знак самі
const ACC = { '\u0302': 'M1 11L11 1L20 10L18 12L11 5.500L3 12.500Z', '\u0301': 'M7 11L15 0L19 3L10 12Z', '\u0300': 'M15 11L6 0L3 3L12 12Z', '\u0308': 'M3 5L8 4L8 10L4 10ZM14 5L19 4L19 10L15 10Z' };
const pen = t => esc(t).replace(/[À-ÿ]/g, c => { const [b, a] = c.normalize('NFD'); return ACC[a] ? `<i class="ac">${b}<svg viewBox="0 0 22 13" class="${b < 'a' ? 'up' : ''}"><path d="${ACC[a]}" fill="currentColor"/></svg></i>` : c; });
const nameOf = (w, x = '') => `<h1 class="wn t${w.font || 4}" aria-label="${esc(w.name)}" ${x}>${w.name.split(' ').map(s => `<span>${pen(s)}</span>`).join(' ')}</h1>`;
const back = (act, t) => `<button class="wb" data-act="${act}">← ${t}</button>`;
const circled = t => `<span class="wy">${esc(t)}<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="${brush(ell(50, 30, 46, 25, -2, 4.9, 14), 1.8, 'y')}" fill="${C}"/><path d="${brush(ell(51, 31, 47, 27, 3.6, 8, 9), 1.3, 'y1')}" fill="${C}"/></svg></span>`;
function table(w, W, h, fs) {
  const rows = [[['Країна', w.country], ['Регіон', w.region]], [[/,/.test(w.grape) ? 'Купаж' : 'Сорт', w.grape]], [['Подавати', w.temp], ['Міцність', w.abv]]].map(r => r.filter(c => c[1])).filter(r => r.length), H = h * rows.length;
  let L = ln(0, 0, W, 0, 2, 't0') + ln(0, 0, 0, H, 2, 'tl') + ln(W, 0, W, H, 2, 'tr');
  rows.forEach((r, i) => { L += ln(0, h * (i + 1), W, h * (i + 1), 1.9, 'r' + i); if (r[1]) L += ln(W / 2, h * i, W / 2, h * (i + 1), 1.8, 'm' + i); });
  return `<div class="wt" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${L}</svg>${rows.map((r, i) => r.map(([l, v], k) => `<div style="left:${12 + k * W / 2}px;top:${h * i + h * .12}px;font-size:${fs}px"><small>${l}</small>${esc(v)}</div>`).join('')).join('')}</div>`;
}
const box = (W, H, inn) => `<button class="wr" data-act="wsheet" aria-label="Оцінка, рік і нотатка" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${ln(0, 0, W, 0, 1.9, 'o1') + ln(0, H, W, H, 1.9, 'o2') + ln(0, 0, 0, H, 1.9, 'o3') + ln(W, 0, W, H, 1.9, 'o4')}<path d="${blob(ell(W, 0, 6.5, 6.5, 0, 5.5, 7), 'o', 1.2)}" fill="#d9a441"/></svg>${inn}</button>`;
const scales = (w, L, fs) => w.scale.map(([a, v, b]) => `<div class="ws" style="font-size:${fs}px"><span>${esc(a)}</span>${`<svg viewBox="0 0 ${L} 16" style="width:${L}px;height:16px" aria-hidden="true">${ln(2, 8, L - 2, 8, 2, 's' + a) + ln(2, 2, 2, 14, 2, 'e' + a) + ln(L / 2, 3, L / 2, 13, 1.8, 'm' + a) + ln(L - 2, 2, L - 2, 14, 2, 'f' + a)}<path d="${blob(ell(2 + (L - 4) * v, 8, 6, 6, 0, 5.5, 7), 'd' + a, 1.2)}" fill="${C}"/></svg>`}<span>${esc(b)}</span></div>`).join('');
const foods = (w, has, cw, h, fs) => `<div class="wf">${w.food.map(([n, t, r]) => { const on = r && has(r), T = on ? 'button' : 'div'; return `<${T} ${on ? `data-act="recipe" data-id="${esc(r)}"` : ''} style="width:${cw}px;font-size:${fs}px"><img alt="" src="img/${n}.webp" style="height:${h}px;width:${cw - 10}px">${on ? `<u>${esc(t)}</u>` : esc(t)}</${T}>`; }).join('')}</div>`;
const label = (w, W, r) => w.label ? `<img class="wl" alt="Етикетка ${esc(w.name)}" src="img/${w.label}.webp" style="width:${W}px;transform:rotate(${r}deg)">` : '';

// Вино разом із тим, що записала родина
export const wines = over => WINES.map(w => { const o = over?.[w.id] || {}; return { ...w, r: o.r ?? w.r ?? 0, y: o.y ?? w.y ?? '', n: o.n || '', x: !!o.x }; });
const paper = (t, inner, cls, x = '') => `<main class="pg wine ${cls}" style="--tone:${TONE[t][0]};--cell:${TONE[t][1]};${x}">${inner}</main>`;

export function list(all, { H, pad }) {
  const L = all.filter(w => !w.x), gone = all.length - L.length;
  const row = w => `<button class="wi" data-act="wine" data-id="${w.id}">${cup(w.t, pad ? 118 : 94, { w: 4.4 })}<span class="wm">${nameOf(w).replace(/h1/g, 'b')}<span class="wg"><em>${esc([w.grape, w.y].filter(Boolean).join(', '))}</em>${cups(w.r, pad ? 34 : 27)}</span></span></button>${svg(ln(0, 3, 386, 3, 1.9, 'l' + w.id), 0, '0 0 386 6').replace('width:0px', 'width:100%')}`;
  const body = L.map(w => `<section>${row(w)}</section>`).join('') || '<p class="wh">Поки порожньо</p>', un = gone ? `<button class="wb" data-act="wback">повернути ${gone} ${plural(gone, ['прибране вино', 'прибрані вина', 'прибраних вин'])}</button>` : '';
  const head = `${back('toc', 'зміст')}<h1 class="wn t4 big">Винна карта</h1>`;
  return paper('red', pad ? `<div class="abs" style="left:-10px;top:${H * .25}px">${svg(glass('red', { w: 3.2, seed: 'ttl', f: 227 }), 420, '0 0 100 232')}</div><div class="abs" style="left:74px;top:30px">${head.replace('big"', 'big" style="font-size:112px;margin-top:34px"')}</div><div class="abs scr" style="left:752px;top:60px;width:540px;bottom:20px">${body}${un}</div><div class="gut"></div>`
    : `<div class="wc" style="padding:24px 28px 60px">${head}${body}${un}</div>`, 'li');
}

export function page(w, { H, pad, has }) {
  const kind = `${TYPE[w.t]}<br>${esc(w.kind)}`, year = w.y ? circled(w.y) : '', taste = `<h2>на смак</h2>${w.taste.map(esc).join(',<br>')}`, by = `<p class="by">${esc(w.by)}</p>`;
  const rate = box(pad ? 150 : 108, pad ? 78 : 58, `<span>${cups(w.r, pad ? 44 : 32)}<small>${w.r ? 'наша оцінка' : 'оцінити'}</small></span>`);
  const tail = `<p class="tip">${esc(w.tip || '')}</p><button class="note" data-act="wsheet">${w.n ? esc(w.n) : '+ нотатка'}</button>`;
  if (pad) {
    const k = Math.min(1, (H - 70) / 930), gx = 236;
    return paper(w.t, `<div class="abs" style="left:${gx}px;top:${40 * k}px">${svg(glass(w.t, { w: 3.3, seed: 'pg', f: 227 }), 396 * k, '0 0 100 232')}</div><div class="abs" style="left:60px;top:24px">${back('wines', 'винна карта')}</div>
    <div class="abs wd" data-w="${198 * k + gx - 90}" data-f="88" style="left:64px;top:${470 * k}px;height:${330 * k}px">${year}${nameOf(w)}${by}</div><div class="abs wz" style="left:${gx + 236 * k}px;top:${560 * k}px;font-size:27px">${taste}</div>
    <div class="abs scr" style="left:752px;top:0;width:580px;bottom:0;padding:58px 0 30px"><div style="position:absolute;right:26px;top:52px">${label(w, 178, 4)}</div><p class="wk">${kind.replace('<br>', ' ')}</p>${table(w, 324, 64, 27)}<div style="margin:26px 0 22px">${rate}</div>${scales(w, 136, 20)}<h2 class="wh">До чого пити</h2>${foods(w, has, 160, 122, 27)}${tail}</div><div class="gut"></div>`, 'one');
  }
  return paper(w.t, `<div class="wc" style="height:1000px"><div class="abs" style="left:58px;top:112px">${svg(glass(w.t, { w: 3.5, seed: 'pg', f: 227 }), 366, '0 0 100 232')}</div><div class="abs" style="left:28px;top:18px">${back('wines', 'винна карта')}</div><p class="abs" style="right:28px;top:30px;text-align:right;font-size:16px;line-height:1.3">${kind}</p>
    <div class="abs wd" data-w="196" data-f="72" style="left:24px;top:490px;height:222px">${year}${nameOf(w)}${by}</div><div class="abs wz" style="left:306px;top:562px;width:122px;font-size:21px">${taste}</div>
    <div class="abs" style="left:24px;top:732px">${table(w, 300, 54, 23)}</div><div class="abs" style="right:26px;top:872px">${rate}</div><div class="abs" style="right:22px;top:958px">${label(w, 92, 4)}</div></div>
    <div class="wc" style="padding:0 28px 50px">${scales(w, w.label ? 96 : 164, 16)}<h2 class="wh">До чого пити</h2>${foods(w, has, 128, 92, 21)}${tail}</div>`, 'one');
}

// Листок: оцінка, рік, нотатка. Поки не записали, живе в чернетці d
export const sheet = (w, d, sure) => `<button class="veil" data-act="wsheet" aria-label="Закрити листок"></button><aside class="sheet wsh" role="dialog" aria-label="Оцінка, рік і нотатка"><i class="tape"></i><button class="x" data-act="wsheet" aria-label="Закрити">×</button><form class="scr" data-form="wine">
  <h2>Як воно?</h2><div class="wq">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-rate="${i}" aria-label="${i} з 5" aria-pressed="${i === d.r}">${cup('red', 104, { full: i <= d.r ? 1 : 0, w: i <= d.r ? 5 : 4, seed: 'q' + i, ink: '#701730' })}</button>`).join('')}</div>
  <label class="fl"><span>Рік урожаю</span><input class="in" name="y" data-wd="y" value="${esc(d.y)}" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="2023"></label>
  <label class="fl"><span>Нотатка</span><textarea class="in" name="n" data-wd="n" rows="3" maxlength="300" placeholder="Взяти ще до стейків…">${esc(d.n)}</textarea></label>
  <div class="wx"><button type="submit" class="ok">записати</button><button type="button" class="hint" data-act="wgone">${sure ? 'точно прибрати?' : 'прибрати з карти'}</button></div></form></aside>`;
