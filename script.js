/* =====================================================
   KONFIGURASI — ganti file / teks di sini saja
   ===================================================== */
const CFG = {
  name: 'River',
  blueFilter: true,   // filter biru otomatis di foto (opening, galeri, cover lagu). false = warna asli
  loopCount: 12,      // jumlah foto yang melayang loop di opening
  openingPhotos: [1, 2, 3, 4, 5, 6, 7].map(n => `assets/opening${n}.jpeg`),   // 7 foto melayang
  galleryPhotos: [1, 2, 3, 4].map(n => `assets/gallery${n}.jpeg`),            // 4 foto slide 2
  airdropPhoto: 'assets/airdrop.jpeg',
  profile: 'assets/profile-imess.jpeg',
  callVideo: 'assets/call-video.mp4',
  callAudio: 'assets/call.mp3', // ganti dengan nama/path file mp3 saat panggilan diangkat
  vnAudio: 'assets/vn.mp3',
  youtube: 'https://youtu.be/u1xZDd0fS5I?si=8c0WiKccCHEUHN10U',
  callSeconds: 50,
  holdAfterLastTrack: 3000,
  // 6 lagu slide 1 (diputar & ditampilkan ACAK). Ganti title/artist/quote/cover sesuka kamu.
  tracks: [
    { id: '0AyKFrN3VAuKzRXA2BtPgP', title: 'Valentine', artist: 'Jim Brickman and Martina McBride', quote: '1997', cover: 'assets/track1.jpg' },
    { id: '1A9BHea7H07pDnwFpM1yWG', title: '3.00 AM', artist: 'Finding Hope', quote: '2017', cover: 'assets/track2.jpg' },
    { id: '3JkDuxcnIzBUngCk6peKZi', title: 'Magnolia', artist: 'Magnolia Celebration', quote: '2022', cover: 'assets/track3.jpg' },
    { id: '7ttdCrXQdOwreyzKmX0wqh', title: 'Never Mine', artist: 'After Nourway', quote: '2021', cover: 'assets/track4.jpg' },
    { id: '1GiP26gz7ODqQ8dxweTPo7', title: 'My Friend', artist: 'Mark Lee', quote: '2026', cover: 'assets/track5.jpg' },
    { id: '3l3xTXsUXeWlkPqzMs7mPD', title: 'End of The Road', artist: 'Boyz II Men', quote: '1991', cover: 'assets/track6.jpg' }
  ]
};

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const img = u => `url("${u}")`;
const show = (id, on = true) => $('#' + id).classList.toggle('show', on);

/* Pindah scene: yang lama "past" (keluar membesar), yang baru masuk dari bawah */
function go(id) {
  $$('.scene').forEach(s => {
    if (s.id === id) { s.classList.remove('past'); s.classList.add('active'); }
    else if (s.classList.contains('active')) { s.classList.remove('active'); s.classList.add('past'); }
    else s.classList.remove('past');
  });
  document.body.dataset.s = id;
  if (id === 'music') mFlow.intro();
  if (id === 'gallery') gFlow.intro();
}

/* ---------- Gambar & avatar ---------- */
['#callAv', '#chatAv', '#inAv', '#nfAv'].forEach(s => $(s).style.backgroundImage = `${img(CFG.profile)}, linear-gradient(135deg,#3b6bff,#6b3bd6)`);
$('#airPhoto').style.setProperty('--img', img(CFG.airdropPhoto));
if ($('#cv')) $('#cv').style.display = 'none';

/* ---------- Glow kursor + parallax + foto looping ---------- */
document.body.classList.toggle('bluefx', CFG.blueFilter);
const glow = $('#glow'), orbs = $$('.orb'), openingEl = $('#opening');
const rnd = (a, b) => a + Math.random() * (b - a);
let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, mx = 0, my = 0, px = 0, py = 0, lastMove = 0, T = 0, spd = 0;
addEventListener('pointermove', e => {
  lastMove = Date.now(); tx = e.clientX; ty = e.clientY;
  mx = (tx / innerWidth - .5) * 2; my = (ty / innerHeight - .5) * 2;
});

// foto melayang loop: naik terus, diulang dari 7 foto, ada depth (jauh = kecil, buram, redup)
const fls = Array.from({ length: CFG.loopCount }, (_, i) => {
  const el = document.createElement('div'); el.className = 'fl';
  const ph = document.createElement('div'); ph.className = 'ph';
  ph.style.cssText = `--img:${img(CFG.openingPhotos[i % CFG.openingPhotos.length])};--ar:${i % 2 ? '4/5' : '1/1.15'};--dl:${rnd(0, 1.8).toFixed(2)}s`;
  el.appendChild(ph); $('#floaters').appendChild(el);
  const f = { el };
  resetFl(f, true);
  return f;
});
function resetFl(f, initial) {
  const W = innerWidth, H = innerHeight, sm = W < 700 ? .72 : 1;
  f.d = rnd(.35, 1.45);
  f.w = (62 + f.d * 92) * sm;
  f.x = rnd(-.04, 1.0) * W; f.y = initial ? rnd(-.1, 1.05) * H : H + f.w * 1.6;
  f.vy = .22 + f.d * .5; f.p0 = rnd(0, 6.28); f.sw = rnd(8, 34); f.rot = rnd(-9, 9);
  f.el.style.cssText = `width:${f.w}px;z-index:${Math.round(f.d * 10)};opacity:${(.4 + f.d * .38).toFixed(2)};filter:blur(${Math.max(0, (1 - f.d) * 2.6).toFixed(1)}px)`;
}
(function loop() {
  T += .016;
  if (Date.now() - lastMove > 3000) {          // idle / HP: kursor "hantu" jalan sendiri biar tetap hidup
    tx = innerWidth / 2 + Math.cos(T * .6) * innerWidth * .32; ty = innerHeight / 2 + Math.sin(T * .85) * innerHeight * .28;
    mx = (tx / innerWidth - .5) * 2; my = (ty / innerHeight - .5) * 2;
  }
  const ox = gx, oy = gy;
  gx += (tx - gx) * .09; gy += (ty - gy) * .09; px += (mx - px) * .05; py += (my - py) * .05;
  spd += (Math.hypot(gx - ox, gy - oy) - spd) * .12;
  glow.style.transform = `translate3d(${gx}px,${gy}px,0) translate(-50%,-50%)`;
  orbs[0].style.translate = `${(-px * 4).toFixed(2)}vmax ${(-py * 3).toFixed(2)}vmax`; orbs[1].style.translate = `${(px * 5).toFixed(2)}vmax ${(py * 4).toFixed(2)}vmax`; orbs[2].style.translate = `${(-px * 8).toFixed(2)}vmax ${(py * 6).toFixed(2)}vmax`;
  if (openingEl.classList.contains('active')) for (const f of fls) {
    f.y -= f.vy;
    if (f.y < -f.w * 1.7) resetFl(f, false);
    const cx = f.x + f.w / 2, cy = f.y + f.w * .6, dist = Math.hypot(cx - gx, cy - gy);
    const sc = 1 + Math.max(0, 1 - dist / 280) * .16;       // membesar dikit kalau dekat kursor
    f.el.style.transform = `translate3d(${f.x + Math.sin(T * .5 + f.p0) * f.sw - px * f.d * 60}px,${f.y - py * f.d * 60}px,0) rotate(${f.rot + Math.sin(T * .4 + f.p0) * 3}deg) scale(${sc.toFixed(3)})`;
  }
  requestAnimationFrame(loop);
})();

/* ---------- Opening: teks ketik ---------- */
(async () => { await sleep(900); for (const c of `Hallo, ${CFG.name}`) { $('#typed').textContent += c; await sleep(90); } })();

/* =====================================================
   Coverflow (dipakai slide 1 musik & slide 2 galeri)
   ===================================================== */
function makeFlow(stage, items, o = {}) {
  const f = { cur: 0, cards: [] };
  items.forEach((it, i) => {
    const c = document.createElement('div');
    c.className = 'card';
    c.style.setProperty('--img', img(it.cover));
    c.innerHTML = '<span class="expand">Expand</span>' + (it.title ? `<div class="info"><small>Track ${i + 1} / ${items.length}</small><h4>${it.title}</h4><p>${it.quote || ''}</p><em>${it.artist || ''}</em></div>` : '');
    c.onclick = () => { if (o.locked) return; if (i === f.cur) c.classList.toggle('zoom'); else f.set(i, true); };
    stage.appendChild(c); f.cards.push(c);
    if (o.dots) o.dots.appendChild(document.createElement('i'));
  });
  const put = (c, d) => { c.style.setProperty('--d', d); c.style.setProperty('--a', Math.abs(d)); };
  f.render = () => {
    f.cards.forEach((c, i) => { const d = i - f.cur, a = Math.abs(d); put(c, d); c.style.zIndex = 20 - a; c.classList.toggle('c', d === 0); c.classList.toggle('far', a > 2); });
    if (o.dots) [...o.dots.children].forEach((d, i) => d.classList.toggle('on', i === f.cur));
  };
  f.set = (n, user) => { f.cards.forEach(c => c.classList.remove('zoom')); f.cur = Math.max(0, Math.min(items.length - 1, n)); f.render(); o.onChange && o.onChange(f.cur, user); };
  // masuk: kartu meluncur halus dari kanan
  f.intro = () => {
    f.cards.forEach((c, i) => { c.style.transition = 'none'; c.classList.add('far'); put(c, i - f.cur + 4); });
    void stage.offsetWidth;
    f.cards.forEach(c => c.style.transition = '');
    requestAnimationFrame(() => setTimeout(f.render, 350));
  };
  f.render();
  return f;
}

/* =====================================================
   SLIDE 1 — Musik (6 lagu, acak). Tidak ada tombol skip.
   Opening → klik Next → geser lagu 1..6 → sampai kartu terakhir, hold 3 detik → AirDrop
   ===================================================== */
const tracks = [...CFG.tracks].sort(() => Math.random() - .5);   // urutan kartu diacak
let ctrl = null, finishTimer = null;
const last = tracks.length - 1;
const mFlow = makeFlow($('#mStage'), tracks, {
  onChange: n => {
    mUpdate();
    if (ctrl) ctrl.loadUri('spotify:track:' + tracks[n].id);   // ganti lagu di pemutar, TIDAK diputar otomatis
    // sampai kartu terakhir -> hold 3 detik -> AirDrop
    clearTimeout(finishTimer);
    if (n === last) finishTimer = setTimeout(() => show('airdrop'), CFG.holdAfterLastTrack);
  }
});
function mUpdate() {
  const n = mFlow.cur, t = tracks[n];
  $('#mAv').style.backgroundImage = `${img(t.cover)}, linear-gradient(135deg,#3b6bff,#6b3bd6)`;
  $('#mName').textContent = `${t.title} · ${t.artist}`;
  $('#mSub').textContent = `Track ${n + 1} / ${tracks.length}`;
  $('#pbar').style.width = ((n + 1) / tracks.length * 100) + '%';
}
$('#pbar').style.transition = 'width 1s cubic-bezier(.22,1,.36,1)';
window.onSpotifyIframeApiReady = api => {
  api.createController($('#spEmbed'), { width: '100%', height: 80, uri: 'spotify:track:' + tracks[mFlow.cur].id }, c => { ctrl = c; });
};
const sp = document.createElement('script');
sp.src = 'https://open.spotify.com/embed/iframe-api/v1'; sp.async = true;
document.body.appendChild(sp);
function beginMusic() { go('music'); mUpdate(); }
$('#nextBtn').onclick = beginMusic;

/* ---------- AirDrop ---------- */
$('#airNo').onclick = () => { show('airdrop', false); setTimeout(() => show('alert'), 350); };
$('#alertOk').onclick = () => { show('alert', false); setTimeout(() => show('airdrop'), 300); };
$('#airYes').onclick = () => { show('airdrop', false); try { ctrl && ctrl.pause(); } catch (e) {} setTimeout(startGallery, 250); };

/* =====================================================
   SLIDE 2 — Galeri 4 foto (panah kiri/kanan)
   ===================================================== */
let viewed = new Set([0]), callQueued = false, touched = false, auto = null;
const gFlow = makeFlow($('#stage'), CFG.galleryPhotos.map(c => ({ cover: c })), {
  dots: $('#dots'),
  onChange: (n, user) => {
    if (user) touched = true;
    viewed.add(n);
    if (viewed.size === CFG.galleryPhotos.length && !callQueued) { callQueued = true; setTimeout(ring, 2400); }
  }
});
$('#prev').onclick = () => gFlow.set(gFlow.cur - 1, true);
$('#next').onclick = () => gFlow.set(gFlow.cur + 1, true);
function bindSwipe(stage, flow, scene) {
  let x0 = null;
  stage.addEventListener('pointerdown', e => x0 = e.clientX);
  addEventListener('pointerup', e => {
    if (x0 === null) return;
    const dx = e.clientX - x0; x0 = null;
    if (Math.abs(dx) > 45) flow.set(flow.cur + (dx < 0 ? 1 : -1), true);
  });
  addEventListener('keydown', e => {
    if (!$('#' + scene).classList.contains('active')) return;
    if (e.key === 'ArrowRight') flow.set(flow.cur + 1, true);
    if (e.key === 'ArrowLeft') flow.set(flow.cur - 1, true);
  });
}
bindSwipe($('#stage'), gFlow, 'gallery');
bindSwipe($('#mStage'), mFlow, 'music');
$('#mPrev').onclick = $('#rcPrev').onclick = () => mFlow.set(mFlow.cur - 1, true);
$('#mNext').onclick = $('#rcNext').onclick = () => mFlow.set(mFlow.cur + 1, true);
function startGallery() {
  go('gallery');
  auto = setInterval(() => { if (touched || gFlow.cur >= gFlow.cards.length - 1) return clearInterval(auto); gFlow.set(gFlow.cur + 1); }, 3400);
  setTimeout(() => { if (!callQueued) { callQueued = true; ring(); } }, 20000);
}

/* ---------- Call masuk (pop-up dari atas, MP3 bunyi setelah diangkat) ---------- */
let callAudioEl = null;
function playCallAudio() {
  if (!CFG.callAudio) return;
  if (!callAudioEl) {
    callAudioEl = new Audio(CFG.callAudio);
    callAudioEl.loop = true;
  } else if (callAudioEl.src !== new URL(CFG.callAudio, location.href).href) {
    callAudioEl.src = CFG.callAudio;
  }
  callAudioEl.currentTime = 0;
  callAudioEl.play().catch(err => console.warn('Audio call gagal diputar:', err));
}
function stopCallAudio() {
  if (!callAudioEl) return;
  callAudioEl.pause();
  callAudioEl.currentTime = 0;
}

function ring() {
  show('incall');
}
$('#decline').onclick = async () => {
  stopCallAudio();
  show('incall', false); await sleep(800);
  show('notif'); await sleep(2800);
  show('notif', false); await sleep(900);
  ring();
};
$('#accept').onclick = () => {
  show('incall', false);
  go('call');
  startCall();
};

let callTimer = null, callDone = false;
function startCall() {
  callDone = false;
  clearInterval(callTimer);
  if ($('#callAv')) $('#callAv').style.opacity = '1';
  playCallAudio();

  let s = 0;
  $('#ctime').textContent = '00:00';
  callTimer = setInterval(() => {
    s++;
    $('#ctime').textContent = String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    if (s >= CFG.callSeconds) endCall();
  }, 1000);
}
function endCall() {
  if (callDone) return; callDone = true;
  clearInterval(callTimer);
  stopCallAudio();
  go('chat'); setTimeout(startChat, 1100);
}
$('#endCall').onclick = endCall;
$$('[data-t]').forEach(b => b.onclick = () => b.classList.toggle('off'));

/* =====================================================
   SLIDE 3 — iMessage
   ===================================================== */
const msgs = $('#msgs');
const now = new Date();
$('#stamp').textContent = `Hari ini ${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
const toBottom = () => msgs.scrollTo({ top: msgs.scrollHeight, behavior: 'smooth' });
function add(side, html, cls = '') {
  const m = document.createElement('div');
  m.className = `msg ${side} ${cls}`; m.innerHTML = html;
  msgs.appendChild(m);
  requestAnimationFrame(() => requestAnimationFrame(() => { m.classList.add('in'); toBottom(); }));
  return m;
}
async function say(text) {
  const t = add('them', '<i></i><i></i><i></i>', 'typing');
  await sleep(1300); t.remove(); add('them', text); await sleep(700);
}

/* ---------- Keyboard iOS (POV ngetik) ---------- */
const kb = $('#kb');
if (kb) {
  kb.innerHTML = '<div class="kbi"></div>';
}
const KBL = {
  abc: [[...'qwertyuiop'], [...'asdfghjkl'], ['⇧', ...'zxcvbnm', '⌫']],
  num: [[...'1234567890'], [...'-/:;()$&@"'], ['#+=', '_', '.', ',', '?', '!', "'", '=', '⌫']]
};
let kbMode = 'abc', keyMap = {};
function renderKb(mode) {
  if (!kb || !kb.firstChild) return;
  kbMode = mode; keyMap = {};
  const box = kb.firstChild; box.innerHTML = '';
  [...KBL[mode], [mode === 'abc' ? '123' : 'ABC', 'space', 'return']].forEach((row, ri) => {
    const r = document.createElement('div'); r.className = 'kr' + (mode === 'abc' && ri === 1 ? ' p' : '');
    row.forEach(k => {
      const e = document.createElement('div');
      const fn = ['⇧', '⌫', '#+=', '123', 'ABC', 'space', 'return'].includes(k);
      e.className = 'key' + (fn ? ' fn' : ' ch') + (k === 'space' ? ' sp' : '') + (k === 'return' ? ' ret' : '');
      e.dataset.k = k; e.textContent = k === 'space' ? '' : k;
      r.appendChild(e); keyMap[k] = e;
    });
    box.appendChild(r);
  });
}
renderKb('abc');
const hit = e => { if (!e) return; e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 130); };
async function press(ch) {
  if (!Object.keys(keyMap).length) return;
  const letter = /[a-z]/i.test(ch), need = letter ? 'abc' : (ch === ' ' ? kbMode : 'num');
  if (need !== kbMode) { hit(keyMap[kbMode === 'abc' ? '123' : 'ABC']); await sleep(140); renderKb(need); }
  if (letter && ch !== ch.toLowerCase()) hit(keyMap['⇧']);
  hit(ch === ' ' ? keyMap.space : keyMap[ch.toLowerCase()]);
}
async function typeLink() {
  const field = $('.field'), box = $('#typedMsg'), sb = $('#sendb');
  if (kb) kb.classList.add('show'); setTimeout(toBottom, 350);
  await sleep(1000);
  field.classList.add('act'); box.classList.add('has'); box.textContent = '';
  for (const ch of CFG.youtube) { await press(ch); box.textContent += ch; sb.classList.add('on'); await sleep(rnd(40, 90)); }
  await sleep(600);
  sb.classList.add('hit'); await sleep(200); sb.classList.remove('hit', 'on');
  box.textContent = 'iMessage'; box.classList.remove('has'); field.classList.remove('act');
  if (kb) kb.classList.remove('show'); await sleep(250); renderKb('abc');
}
async function startChat() {
  await say('Gokil ngga skill piano gua?');
  await say('Nanti kapan kapan gua piano in lagi (kalo mood');
  await typeLink();
  add('me', `<a class="lk" href="${CFG.youtube}" target="_blank" rel="noopener"><div class="thumb"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></div><b>YouTube</b><small>${CFG.youtube}</small></a>`, 'lk');
  await sleep(1000);
  await say('Dih request, bayar ya River');
  voiceNote();
}
function voiceNote() {
  const t = add('them', '<i></i><i></i><i></i>', 'typing');
  setTimeout(() => {
    t.remove();
    const bars = '<i></i>'.repeat(30);
    const m = add('them', `<button aria-label="Putar"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></button><div class="bars">${bars}</div><small>0:30</small>`, 'vn');
    const btn = m.querySelector('button'), bs = [...m.querySelectorAll('.bars i')], lbl = m.querySelector('small');
    bs.forEach(b => b.style.height = (6 + Math.random() * 22) + 'px');
    const au = new Audio(CFG.vnAudio);
    let sim = null, simT = 0, ended = false;
    const prog = (p, left) => { bs.forEach((b, i) => b.classList.toggle('on', i / bs.length < p)); lbl.textContent = '0:' + String(Math.max(0, Math.ceil(left))).padStart(2, '0'); };
    const done = async () => { if (ended) return; ended = true; clearInterval(sim); m.classList.remove('play'); prog(1, 0); await sleep(900); show('battery'); };
    const icon = p => btn.querySelector('svg').innerHTML = p ? '<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>' : '<path d="M8 5v14l11-7z"/>';
    au.addEventListener('timeupdate', () => au.duration && prog(au.currentTime / au.duration, au.duration - au.currentTime));
    au.addEventListener('ended', done);
    au.addEventListener('pause', () => { m.classList.remove('play'); icon(false); });
    au.addEventListener('play', () => { m.classList.add('play'); icon(true); });
    const simulate = () => {
      if (sim) { clearInterval(sim); sim = null; icon(false); return; }
      icon(true);
      sim = setInterval(() => { simT += .25; prog(simT / 30, 30 - simT); if (simT >= 30) done(); }, 250);
    };
    btn.onclick = () => { if (sim !== null || au.error) return simulate(); if (au.paused) au.play().catch(simulate); else au.pause(); };
  }, 1300);
}

/* ---------- Tutup aplikasi & baterai ---------- */
$('#closeApp').onclick = () => show('battery');
$('#batOk').onclick = () => location.reload();

/* ---------- Testing: index.html#music / #airdrop / #gallery / #call / #chat ---------- */
const jump = location.hash.slice(1);
if (jump === 'music') beginMusic();
if (jump === 'airdrop') setTimeout(() => show('airdrop'), 200);
if (jump === 'gallery') startGallery();
if (jump === 'call') { go('call'); startCall(); }
if (jump === 'chat') { go('chat'); setTimeout(startChat, 900); }

/* =====================================================
   Efek latar RINGAN: partikel kecil (sprite) + garis tipis
   ===================================================== */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = $('#fx'), g = cv.getContext('2d');
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 32;
  const sg = sprite.getContext('2d'), gr = sg.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(150,215,255,1)'); gr.addColorStop(.35, 'rgba(60,140,255,.45)'); gr.addColorStop(1, 'rgba(40,110,255,0)');
  sg.fillStyle = gr; sg.fillRect(0, 0, 32, 32);
  let W, H, P = [];
  function size() {
    W = cv.width = innerWidth; H = cv.height = innerHeight;
    P = Array.from({ length: Math.round(Math.min(40, W * H / 28000)) }, () => ({ x: rnd(0, W), y: rnd(0, H), vx: rnd(-.15, .15), vy: rnd(-.25, -.05), r: rnd(4, 11), t: rnd(0, 6.28) }));
  }
  addEventListener('resize', size); size();
  (function draw() {
    if (document.hidden) return requestAnimationFrame(draw);
    g.clearRect(0, 0, W, H);
    for (const p of P) {
      p.t += .02; p.x += p.vx; p.y += p.vy;
      const dx = tx - p.x, dy = ty - p.y, d2 = dx * dx + dy * dy;
      if (d2 < 40000) { const d = Math.sqrt(d2) || 1; p.x += dx / d * .5; p.y += dy / d * .5; }
      if (p.y < -12) { p.y = H + 12; p.x = rnd(0, W); } if (p.x < -12) p.x = W + 12; if (p.x > W + 12) p.x = -12;
      g.globalAlpha = .4 + Math.sin(p.t) * .3;
      g.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    g.globalAlpha = 1; g.strokeStyle = 'rgba(79,160,255,.13)'; g.lineWidth = .7; g.beginPath();
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y;
      if (dx * dx + dy * dy < 9000) { g.moveTo(P[i].x, P[i].y); g.lineTo(P[j].x, P[j].y); }
    }
    g.stroke();
    requestAnimationFrame(draw);
  })();
})();