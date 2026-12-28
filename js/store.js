// Сховище книги: Firestore, або localStorage, якщо база ще не під'єднана.
import { firebaseConfig } from './config.js';
import { SEED, LATER, FIXES } from './data.js';

const test = new URLSearchParams(location.search);
const dev = ['localhost', '127.0.0.1'].includes(location.hostname), emu = dev && test.has('emu');
const cfg = emu ? { apiKey: 'demo', projectId: 'demo-book', authDomain: 'localhost' } : dev && test.has('local') ? null : firebaseConfig;

export const S = { mode: cfg ? 'cloud' : 'local', status: 'loading', recipes: [], book: null, shop: {}, marks: {}, wine: {}, members: [], owner: false, email: '' };
const subs = new Set();
export const onChange = f => subs.add(f);
const ping = k => subs.forEach(f => f(k));
const seedOrder = r => ({ ...r, order: SEED.indexOf(r) });
const merge = (a, b) => { for (const k in b) a[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) ? merge(a[k] && typeof a[k] === 'object' ? a[k] : {}, b[k]) : b[k]; return a; };

const DONE = [...LATER, ...new Set(FIXES.map(f => f.key))]; // що з доповнень книга вже отримала

let api;
if (S.mode === 'local') {
  const KEY = 'cookbook';
  let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch { }
  db ||= { recipes: SEED.map(seedOrder), book: null, shop: {}, marks: {}, got: DONE };
  LATER.filter(i => !db.got?.includes(i)).forEach(i => { if (!db.recipes.some(r => r.id === i)) db.recipes.push(seedOrder(SEED.find(r => r.id === i))); }); FIXES.filter(f => !db.got?.includes(f.key)).forEach(f => { const x = db.recipes.find(r => r.id === f.id); if (x && (x[f.field] || '') === f.was) x[f.field] = f.now; }); db.got = DONE;
  db.wine ||= {}; const put = k => { localStorage.setItem(KEY, JSON.stringify(db)); Object.assign(S, structuredClone(db)); ping(k); };
  api = {
    start() { S.status = 'ready'; S.owner = true; put('all'); },
    async saveRecipe(r) { const i = db.recipes.findIndex(x => x.id === r.id); i < 0 ? db.recipes.push(r) : db.recipes[i] = r; put('recipes'); },
    async note(id, n, t) { const x = db.recipes.find(r => r.id === id); if (x) { x.notes = { ...x.notes, [n]: t }; put('recipes'); } },
    async deleteRecipe(id) { db.recipes = db.recipes.filter(r => r.id !== id); put('recipes'); },
    async saveBook(b) { db.book = { ...db.book, ...b }; put('book'); },
    async patchShop(p) { merge(db.shop, p); put('shop'); },
    async patchWine(p) { merge(db.wine, p); put('wine'); },
    async mark(id, on) { db.marks[id] = on; put('marks'); },
    async addMember() { }, async removeMember() { }, async login() { }, async logout() { }
  };
} else {
  const F = await import('./firebase.js');
  const app = F.initializeApp(cfg);
  const auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence], popupRedirectResolver: F.browserPopupRedirectResolver });
  auth.languageCode = 'uk';
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  if (emu) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); window.__login = e => F.signInWithCredential(auth, F.GoogleAuthProvider.credential(JSON.stringify({ sub: e, email: e, email_verified: true }))); }
  let off = [], seeding = false;
  const stop = () => { off.forEach(f => f()); off = []; };
  // Записи не чекаємо: без інтернету вони стають у чергу
  const w = p => { p.catch(e => { console.error(e); ping('error'); }); return Promise.resolve(); };
  const seed = async () => {
    if (seeding) return; seeding = true;
    try {
      const [b, r] = await Promise.all([F.getDoc(F.doc(db, 'book/main')), F.getDocs(F.collection(db, 'recipes'))]);
      if (b.metadata.fromCache || r.metadata.fromCache) return;
      const bt = F.writeBatch(db);
      if (b.exists() || !r.empty) {
        const has = b.data()?.got || [], add = LATER.filter(i => !has.includes(i)), fix = FIXES.filter(f => !has.includes(f.key)); if (!add.length && !fix.length) return;
        add.forEach(i => { if (!r.docs.some(d => d.id === i)) bt.set(F.doc(db, 'recipes', i), seedOrder(SEED.find(x => x.id === i))); });
        fix.forEach(f => { const d = r.docs.find(d => d.id === f.id); if (d && (d.data()[f.field] || '') === f.was) bt.update(d.ref, { [f.field]: f.now }); });
        bt.set(F.doc(db, 'book/main'), { got: [...new Set([...has, ...DONE])] }, { merge: true });
        return await bt.commit();
      }
      SEED.forEach(r => bt.set(F.doc(db, 'recipes', r.id), seedOrder(r)));
      bt.set(F.doc(db, 'book/main'), { line1: 'Кулінарна книга', line2: '', got: DONE });
      await bt.commit();
    } catch (e) { console.warn('seed', e.code); } finally { seeding = false; }
  };
  addEventListener('online', () => { if (S.owner) setTimeout(seed, 3000); });
  const listen = u => {
    stop();
    const fail = e => { if (e.code === 'permission-denied') { S.status = 'denied'; ping('auth'); } };
    off.push(F.onSnapshot(F.collection(db, 'recipes'), q => { S.recipes = q.docs.map(d => ({ ...d.data(), id: d.id })); if (!(q.empty && q.metadata.fromCache)) S.status = 'ready'; ping('recipes'); }, fail));
    off.push(F.onSnapshot(F.doc(db, 'book/main'), d => { if (d.exists()) S.book = d.data(); ping('book'); }, () => { }));
    off.push(F.onSnapshot(F.doc(db, 'shop/main'), d => { S.shop = d.data() || {}; ping('shop'); }, () => { }));
    off.push(F.onSnapshot(F.doc(db, 'shop/wine'), d => { S.wine = d.data() || {}; ping('wine'); }, () => { })); // поруч зі списком покупок, щоб не міняти правила доступу
    off.push(F.onSnapshot(F.doc(db, 'users', u.uid), d => { S.marks = d.data()?.marks || {}; ping('marks'); }, () => { }));
    // На вже знайомому пристрої перша й часто єдина відповідь приходить із копії, тому seed сам питає сервер.
    // Список людей може читати лише власник, так і дізнаємось, хто він
    off.push(F.onSnapshot(F.collection(db, 'members'), q => { S.members = q.docs.map(d => d.id); S.owner = true; ping('members'); seed(); }, () => { S.owner = false; ping('members'); }));
  };
  api = {
    start() { F.onAuthStateChanged(auth, u => { S.email = u?.email || ''; S.owner = false; if (u) { S.status = 'loading'; listen(u); } else { stop(); Object.assign(S, { recipes: [], book: null, shop: {}, marks: {}, wine: {}, members: [], status: 'out' }); } ping('auth'); }); },
    saveRecipe: r => { const { id, ...d } = r; return w(F.setDoc(F.doc(db, 'recipes', id), d)); },
    note: (id, n, t) => w(F.updateDoc(F.doc(db, 'recipes', id), { ['notes.' + n]: t })),
    deleteRecipe: id => w(F.deleteDoc(F.doc(db, 'recipes', id))),
    saveBook: b => w(F.setDoc(F.doc(db, 'book/main'), b, { merge: true })),
    patchShop: p => w(F.setDoc(F.doc(db, 'shop/main'), p, { merge: true })),
    patchWine: p => w(F.setDoc(F.doc(db, 'shop/wine'), p, { merge: true })),
    mark: (id, on) => w(F.setDoc(F.doc(db, 'users', auth.currentUser.uid), { marks: { [id]: on } }, { merge: true })),
    addMember: e => w(F.setDoc(F.doc(db, 'members', e), { added: Date.now() })),
    removeMember: e => w(F.deleteDoc(F.doc(db, 'members', e))),
    async login() { const p = new F.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); await F.signInWithPopup(auth, p); },
    async logout() { stop(); await F.signOut(auth); await F.terminate(db); await F.clearIndexedDbPersistence(db).catch(() => { }); location.hash = ''; location.reload(); }
  };
}
export default api;
