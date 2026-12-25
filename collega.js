// Collegamento tra pannelli e tabelloni.
// Firebase si attiva quando compili databaseURL.
const FIREBASE = {
  apiKey: "AIzaSyAFQVTK3105Pjw89cHp1Sd34vftFZNn3qk",
  authDomain: "skyolimpiadi.firebaseapp.com",
  projectId: "skyolimpiadi",
  storageBucket: "skyolimpiadi.firebasestorage.app",
  messagingSenderId: "272412268816",
  appId: "1:272412268816:web:8bc1eac90d7dddeb792d95",
  databaseURL: "https://skyolimpiadi-default-rtdb.europe-west1.firebasedatabase.app/"
};

const last = {}, chans = {};
let db = null;
const ready = new Promise(done => {
  if (!FIREBASE.databaseURL) return done();
  const files = ['app', 'database', 'auth'];
  (function load(i) {
    if (i === files.length) {
      firebase.initializeApp(FIREBASE);
      db = firebase.database();
      if (document.querySelector('main')) login();
      return done();
    }
    const s = document.createElement('script');
    s.src = `https://www.gstatic.com/firebasejs/10.12.2/firebase-${files[i]}-compat.js`;
    s.onload = () => load(i + 1);
    document.head.append(s);
  })(0);
});
function login() {
  const box = document.createElement('div');
  box.innerHTML = '<input type="email" placeholder="Email regia"><input type="password" placeholder="Password"><button>Accedi</button>';
  const [mail, pass, btn] = box.children;
  btn.onclick = () => firebase.auth().signInWithEmailAndPassword(mail.value, pass.value).catch(() => alertBox.textContent = 'Email o password errate');
  const alertBox = document.createElement('div');
  box.append(alertBox);
  firebase.auth().onAuthStateChanged(u => box.style.display = u ? 'none' : 'block');
  document.body.prepend(box);
}
const chan = k => chans[k] || (chans[k] = new BroadcastChannel(k));
function listen(k, fn) {
  const get = s => { if (s && s !== last[k]) { last[k] = s; fn(JSON.parse(s)); } };
  chan(k).onmessage = e => get(JSON.stringify(e.data));
  if (location.search.includes('anteprima')) setTimeout(() => get(localStorage.getItem(k)));
  addEventListener('storage', e => { if (e.key === k) get(e.newValue); });
  ready.then(() => db && db.ref('sky/' + k).on('value', v => get(v.val())));
}
function push(k, d) {
  const s = JSON.stringify(d);
  last[k] = s;
  try { localStorage.setItem(k, s); } catch (e) {}
  chan(k).postMessage(d);
  ready.then(() => db && db.ref('sky/' + k).set(s).catch(() => console.warn('Firebase: accesso mancante')));
}
// Ora comune a tutti i dispositivi (per il cronometro)
let offset = 0;
ready.then(() => db && db.ref('.info/serverTimeOffset').on('value', v => offset = v.val() || 0));
window.now = () => Date.now() + offset;
// Anteprima della grafica dentro il pannello di regia
const panel = document.querySelector('main');
if (panel) {
  const file = location.pathname.split('/').pop();
  const f = document.createElement('iframe');
  f.src = (file === 'regia.html' ? 'tabellone.html' : file.replace('regia-', '')) + '?anteprima=1';
  f.title = 'Anteprima';
  f.style.cssText = 'grid-column:1/-1;width:100%;aspect-ratio:16/9;border:2px solid #1c9bd8;border-radius:12px;background:#16202e';
  panel.querySelector('header').after(f);
}
