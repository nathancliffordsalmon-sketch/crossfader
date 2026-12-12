/* Holiday Experience: a retro pixel-art living room on Christmas Eve, alive to whatever music you bring.
   The tree is the equalizer. Trains, elves, nutcrackers, carolers, stockings with kittens, three cats,
   a fish lamp, Santa in his rocking chair with a gramophone, and a sleigh across the sky.
   An original scene for likethefish.ca. Carol lines are public-domain songs only. */
(function () {
'use strict';
const root = document.getElementById('hol-root'); if (!root || root.dataset.ready) return; root.dataset.ready = '1';
const SRC = (document.currentScript && document.currentScript.src) || '';
const GM_SRC = SRC.replace(/holiday\/holiday\.js.*$/, 'rko/gm.js');
if (/gm\.js/.test(GM_SRC) && !window.LTFGM) { const gs = document.createElement('script'); gs.src = GM_SRC; document.head.appendChild(gs); }
if (/gm\.js/.test(GM_SRC) && !window.LTFSP) { const ss = document.createElement('script'); ss.src = GM_SRC.replace('gm.js', 'ltf-spotify.js'); document.head.appendChild(ss); }
const PLAYLISTS = (window.PQ_PLAYLISTS && window.PQ_PLAYLISTS.length) ? window.PQ_PLAYLISTS : [['Little Toy Trains Xmas', '1q7EovJ41z7lqw42TWNFSk']];
const XMAS = PLAYLISTS.filter(([n]) => /xmas|christmas|holiday|santa|noel|winter/i.test(n));

/* ---------------- page + UI ---------------- */
const css = `
#hol{-webkit-text-size-adjust:100%;text-size-adjust:100%;--hol-bg:#1a0c12;--hol-panel:#24121a;--hol-gold:#ffd27a;--hol-ink:#eef1ff;font-family:Georgia,'Times New Roman',serif;color:var(--hol-ink);max-width:980px;margin:0 auto}
#hol *{box-sizing:border-box}
#hol .hol-qp{display:flex;gap:8px;align-items:center;background:var(--hol-bg);border:1px solid #ffffff22;border-radius:14px;padding:9px 10px;margin:0 0 10px}
#hol .hol-qp .lbl{font-size:14px;color:var(--hol-gold);white-space:nowrap}
#hol select,#hol input[type=text]{font:15px Georgia,serif;color:var(--hol-ink);background:#12060a;border:1px solid #ffffff3a;border-radius:999px;padding:8px 12px;min-width:0}
#hol .hol-qp select{flex:1}
#hol button{font:600 14px Georgia,serif;border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:#d8323a;color:#fff6e6;white-space:nowrap}
#hol button.alt{background:#1e4a2e;color:var(--hol-ink);border:1px solid #ffffff2a}
#hol button[aria-pressed=true]{background:var(--hol-gold);color:#1b130d}
#hol .hol-stage{position:relative;background:#000;border-radius:14px 14px 0 0;overflow:hidden;line-height:0}
#hol canvas{display:block;width:100%;height:auto;image-rendering:pixelated;image-rendering:crisp-edges;cursor:pointer}
#hol .hol-fs{position:absolute;right:10px;top:10px;line-height:1;font-size:13px;padding:7px 11px;background:#000a;color:#fff;border:1px solid #ffffff44}
#hol .hol-hud{display:flex;gap:10px;align-items:center;justify-content:space-between;background:var(--hol-bg);padding:9px 14px;font-size:14px;border-radius:0 0 14px 14px}
#hol .hol-now{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--hol-gold)}
#hol .hol-clock{opacity:.8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#hol .hol-enc{flex:0 0 auto;font:600 12px Georgia,serif;padding:6px 11px;border-radius:999px;background:#000a;color:#fff;border:1px solid #ffffff44;cursor:pointer;white-space:nowrap}
#hol .hol-enc:hover{background:#ffffff22}
#hol .hol-cap{display:none}
#hol.hol-full .hol-cap{display:block;position:absolute;left:50%;top:12px;transform:translateX(-50%);max-width:78vw;background:#000000b8;color:#fff;font:600 15px/1.3 Georgia,serif;padding:7px 16px;border-radius:999px;z-index:3;opacity:0;transition:opacity .4s;pointer-events:none;text-align:center}
#hol.hol-full .hol-cap.on{opacity:1}
@media (max-width:700px){#hol.hol-full .hol-enc span{display:none}#hol.hol-full .hol-cap{font-size:12px;top:8px}}
#hol .hol-box{background:var(--hol-panel);border:1px solid #ffffff18;border-radius:14px;padding:12px;margin-top:10px}
#hol .hol-tabs{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}
#hol .hol-pane{display:none}#hol .hol-pane.on{display:block}
#hol .hol-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}
#hol .hol-row > select,#hol .hol-row > input[type=text]{flex:1 1 200px}
#hol .hol-note{font-size:13px;line-height:1.5;opacity:.85;margin:8px 2px 0}
#hol .hol-note a{color:var(--hol-gold)}
#hol .hol-embed{margin-top:8px;border-radius:12px;overflow:hidden;line-height:0}
#hol audio{width:100%;margin-top:6px}
#hol .hol-songs{font-size:13px;line-height:1.6;margin-top:8px;opacity:.9}
#hol.hol-full{position:fixed;top:0;left:0;width:100vw;height:100vh;height:100dvh;touch-action:none;overscroll-behavior:none;-webkit-user-select:none;user-select:none;z-index:2147483000;max-width:none;margin:0;background:#000;display:flex;flex-direction:column}
#hol.hol-full .hol-qp,#hol.hol-full .hol-box{display:none}
#hol.hol-full .hol-stage{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;border-radius:0}
#hol.hol-full canvas{max-width:100vw;max-height:100dvh}
#hol.hol-full .hol-hud{position:absolute;left:0;right:0;bottom:0;border-radius:0;background:#000000a0;padding:6px 12px;font-size:12px;z-index:2}
#hol .hol-ov{display:none;position:absolute;left:10px;top:10px;gap:6px;align-items:center;line-height:1;z-index:2}
#hol.hol-full .hol-ov{display:flex}
#hol.hol-full .hol-hud .hol-ov{position:static;flex:0 0 auto;flex-wrap:nowrap}
#hol.hol-full .hol-hud .hol-now{flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hol.hol-full .hol-hud .hol-clock{display:none}
#hol.hol-full .hol-hud .hol-ov select{max-width:30vw}
#hol .hol-ov select,#hol .hol-ov button{font:600 13px Georgia,serif;padding:7px 10px;background:#000a;color:#fff;border:1px solid #ffffff44;border-radius:999px}
@media (max-height:500px){#hol.hol-full .hol-hud{padding:4px 10px;font-size:11px}#hol .hol-ov select,#hol .hol-ov button,#hol.hol-full .hol-fs{font-size:11px;padding:6px 8px}}
html.hol-noscroll,html.hol-noscroll body{overflow:hidden!important}
#hol.hol-full .ltf-cast-btn{display:none!important}
#hol.hol-full .hol-hud,#hol.hol-full .hol-fs{transition:opacity .6s,transform .6s}
#hol.hol-full.hol-idle .hol-hud{opacity:0;transform:translateY(100%);pointer-events:none}#hol.hol-full.hol-idle .hol-fs{opacity:0;pointer-events:none}#hol.hol-full.hol-idle{cursor:none}
@media (max-width:600px){#hol .hol-qp .lbl{display:none}#hol .hol-qp{gap:6px;padding:7px}#hol button{padding:9px 12px}#hol .hol-hud{font-size:13px}}
#hol .hol-qp{background:linear-gradient(90deg,#3a0d14,#12301e)}
#hol .hol-box{background:linear-gradient(180deg,#24121a,#16221a)}
`;
const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
const QP = [['xmas', '\u{1F384} Random Christmas playlist (Spotify)'], ['spotify', '\u{1F3B2} Random Like The Fish playlist (Spotify)'], ['c64', '\u{1F579} C64 remixes'], ['relaxing', '\u{1F30A} Relaxing · Kevin MacLeod'], ['encapsulating', '\u{1F52E} Encapsulating · Kevin MacLeod'], ['insanity', '⚡ Insanity · Kevin MacLeod'], ['mobygratis-glow', '\u{1F3A7} MOBYGRATIS: Glow'], ['mobygratis-drive', '\u{1F3A7} MOBYGRATIS: Drive']];
const SCHEME_NAMES = ['Classic', 'Frosty Blue', 'Candy Cane', '8-Bit', 'Gold & Plum', 'Evergreen'];
const schemeOpts = '<option value="auto">\u{1F3A8} Colours: change by themselves</option>' + SCHEME_NAMES.map((n, i) => `<option value="${i}">\u{1F3A8} ${n}</option>`).join('');
root.innerHTML = `
<div id="hol">
  <div class="hol-qp"><span class="lbl">Quick play</span><select id="hol-qsel" aria-label="Choose what to play">${QP.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select><button id="hol-qgo">▶ Play</button><button id="hol-qstop" class="alt" hidden>⏸</button></div>
  <div class="hol-stage"><div class="hol-cap" id="hol-cap"></div><canvas id="hol-cv" width="384" height="216" aria-label="A pixel-art living room on Christmas Eve: the tree sparkles to the music while elves, trains, cats and Santa go about the night"></canvas><div class="hol-ov"><button id="hol-fscheme" aria-label="Next colours">\u{1F3A8}</button><button id="hol-fplay" aria-label="Play or pause">▶</button></div><button class="hol-fs" id="hol-fs">⤢ Full screen</button></div>
  <div class="hol-hud"><span class="hol-now" id="hol-now">Play some music and the room comes alive…</span><span class="hol-clock" id="hol-clock"></span><button id="hol-enc" class="hol-enc" title="Something festive happens">\u{1F381}<span> Surprise</span></button></div>
  <div class="hol-box">
    <div class="hol-tabs" role="tablist">
      <button data-tab="sp" aria-pressed="true" class="alt">Spotify player</button><button data-tab="gm" aria-pressed="false" class="alt">\u{1F3AE} Game music</button><button data-tab="acct" aria-pressed="false" class="alt">\u{1F3A7} My Spotify app</button><button data-tab="mic" aria-pressed="false" class="alt">\u{1F3A4} Mic</button><button data-tab="am" aria-pressed="false" class="alt">\u{1F34E} Apple Music</button><button data-tab="type" aria-pressed="false" class="alt">Type my songs</button>
    </div>
    <div class="hol-pane on" data-pane="sp">
      <div class="hol-row"><select id="hol-pl" aria-label="Pick a Like The Fish playlist"><option value="">Pick a Like The Fish playlist…</option>${PLAYLISTS.map(([n, id]) => `<option value="${id}">${n.replace(/[<>&"]/g, '')}</option>`).join('')}</select><button id="hol-rand" class="alt">\u{1F3B2} Random</button><button id="hol-xrand" class="alt">\u{1F384} Christmas</button></div>
      <div class="hol-row"><input type="text" id="hol-url" placeholder="…or paste any Spotify link"><button id="hol-load" class="alt">Load player</button></div>
      <div class="hol-embed" id="hol-embed"></div>
      <p class="hol-note">Press play in the Spotify player. Every new song, an elf brings a present to the tree.</p>
      <p class="hol-note">Only hearing 30-second clips? <a href="https://accounts.spotify.com/login" target="_blank" rel="noopener">Log in to Spotify</a> in this browser for full songs, then come back and press play.</p>
    </div>
    <div class="hol-pane" data-pane="gm">
      <div class="hol-row"><select id="hol-gmcoll" aria-label="Game music collection"></select><select id="hol-gmsub" aria-label="C64 remixes"></select></div>
      <audio id="hol-gmau" controls preload="none"></audio>
      <div class="hol-row"><button id="hol-gmnext" class="alt">⏭ Next song</button></div>
      <p class="hol-note" id="hol-gmcredit"></p>
      <p class="hol-note">C64 remixes stream from <a href="https://remix.kwed.org/" target="_blank" rel="noopener">Remix.Kwed.Org</a>; each song names its remixer and original composer above. Relaxing, Encapsulating and Insanity are music by Kevin MacLeod (<a href="https://incompetech.com/" target="_blank" rel="noopener">incompetech.com</a>), licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">Creative Commons: By Attribution 4.0</a>. MOBYGRATIS moods are free music from <a href="https://mobygratis.com/" target="_blank" rel="noopener">mobygratis.com</a>. Thank you, MOBYGRATIS!</p>
    </div>
    <div class="hol-pane" data-pane="acct">
      <div class="hol-row" id="hol-acct-btn"></div>
      <p class="hol-note" id="hol-acct-status">Connect once and every Like the Fish game can follow your Spotify.</p>
      <p class="hol-note">Play anything in the Spotify app (phone, computer, speaker) and the living room follows along, song by song.</p>
    </div>
    <div class="hol-pane" data-pane="mic">
      <div class="hol-row"><button id="hol-mic">\u{1F3A4} Start listening</button></div>
      <p class="hol-note">Play Christmas music out loud from anywhere (a speaker, the radio, a record) and dance to the room: the tree, fire and candles follow what the mic hears.</p>
    </div>
    <div class="hol-pane" data-pane="am">
      <div class="hol-row"><input type="text" id="hol-amurl" placeholder="Paste an Apple Music playlist, album or song link"><button id="hol-amload" class="alt">Load player</button></div>
      <div class="hol-embed" id="hol-amembed"></div>
      <div class="hol-row"><button id="hol-amnext" class="alt">⏭ Next song</button><button id="hol-ampause" class="alt">⏸ Pause</button></div>
      <p class="hol-note">Apple doesn’t tell web pages when songs change, so tap ⏭ when a new one starts (a new song is also counted every 3½ minutes).</p>
    </div>
    <div class="hol-pane" data-pane="type">
      <div class="hol-row"><input type="text" id="hol-typed" placeholder="What's playing? (song – artist)"><button id="hol-tstart">▶ Start song</button><button id="hol-tend" class="alt">■ Song over</button></div>
      <p class="hol-note">For records, the radio, the car stereo…</p>
    </div>
    <div class="hol-row" style="margin-top:12px">
      <select id="hol-scheme" style="flex:0 1 auto" aria-label="Colours">${schemeOpts}</select>
      <select id="hol-evsel" style="flex:1 1 220px" aria-label="Make something happen"><option value="random">\u{1F381} Something random</option></select><button id="hol-evgo" class="alt">\u{2728} Make it happen</button>
    </div>
    <p class="hol-note">Tip: tap the door, the chimney, the window, the stockings, the nutcrackers or the tree.</p>
    <div class="hol-songs" id="hol-songs"></div>
  </div>
</div>`;
const $ = (s) => root.querySelector(s);
const cv = $('#hol-cv'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
const W = 384, H = 216;

/* ---------------- helpers ---------------- */
let seed = (Date.now() ^ 0x5bd1e995) >>> 0;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (a) => a[Math.floor(rnd() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
function hex(c) { if (c[0] !== '#') return c.match(/\d+/g).slice(0, 3).map(Number); return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
function mix(a, b, t) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',') + ')'; }
function R(x, y, w, h, c) { if (c) g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
function P(x, y, c) { if (c) g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
function circle(x, y, r, c) { g.fillStyle = c; for (let dy = -r; dy <= r; dy++) { const w = Math.floor(Math.sqrt(r * r - dy * dy)); g.fillRect(Math.round(x - w), Math.round(y + dy), w * 2 + 1, 1); } }

/* ---------------- state ---------------- */
const S = {
  t: 0, playing: false, energy: 0, bpm: 112, beat: 0, beatN: 0, songs: [], cur: -1, toast: null,
  scheme: 0, schemePrev: 0, schemeK: 1, schemeNext: 40, schemeAuto: true,
  presentsIn: 0, nutsTotal: 0, cookies: 3, milk: 1, toysMade: 0, door: 0, hole: 0, fireDim: 1,
  sleigh: null, deer: null, car: null, evNext: 14, elfNext: 2, kitNext: 6, santaNext: 50, rock: 0
};
function toast(t) { S.toast = { t, until: S.t + 6 }; }

/* ---------------- beat ---------------- */
let micA = null, onBeatFns = [];
function beatTick(dt) {
  if (!S.playing) { S.energy *= 0.96; return; }
  const spb = 60 / S.bpm; S.beat += dt / spb;
  if (Math.floor(S.beat) !== S.beatN) { S.beatN = Math.floor(S.beat); onBeatFns.forEach((f) => f(S.beatN)); }
  const ph = S.beat % 1;
  let e = 0.45 + 0.4 * Math.exp(-ph * 5) + 0.15 * Math.sin(S.t * 0.7);
  if (micA) { micA.an.getFloatTimeDomainData(micA.buf); let s = 0; for (const v of micA.buf) s += v * v; const rms = Math.sqrt(s / micA.buf.length); micA.avg = micA.avg * 0.995 + rms * 0.005; e = clamp(rms / Math.max(0.02, micA.avg * 2), 0, 1.2); }
  S.energy = S.energy * 0.8 + e * 0.2;
}
function bands(n) { const out = []; const ph = S.beat % 1; for (let i = 0; i < n; i++) { const f = i / n; out.push(clamp(S.energy * (0.55 + 0.45 * Math.sin(S.t * (2 + i * 0.7) + i)) * (f < 0.25 ? 1 + Math.exp(-ph * 6) * 0.6 : 1) * (1 - f * 0.35), 0, 1.4)); } return out; }

/* ---------------- music sources ---------------- */
function setPlaying(p) { S.playing = p; syncQuick(); }
function songStart(title, meta) {
  S.songs.push({ title: title || `Song ${S.songs.length + 1}`, at: Date.now() });
  S.cur = S.songs.length - 1;
  S.bpm = meta && meta.bpm > 50 ? Math.min(180, meta.bpm) : 88 + Math.floor(rnd() * 56);
  $('#hol-now').textContent = '♫ ' + (title || `Song ${S.songs.length}`) + (meta && meta.credit ? ' · ' + meta.credit : '');
  renderSongs();
  // every new song pushes a raft toward shore
  holidayNewSong();
  setPlaying(true);
}
function songEnd() { setPlaying(false); }
function renderSongs() { $('#hol-songs').innerHTML = S.songs.length ? '<b>Played by the fire tonight:</b> ' + S.songs.map((s, i) => `${i + 1}. ${esc(s.title)}`).join(' · ') : ''; }
let MODE = 'sp';
root.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => {
  root.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  root.querySelectorAll('[data-pane]').forEach((p) => p.classList.toggle('on', p.dataset.pane === b.dataset.tab));
  if (b.dataset.tab !== 'gm' && !gmau.paused) gmau.pause();
  MODE = b.dataset.tab; if (typeof acctSync === 'function') acctSync();
}));
function tab(name) { const b = root.querySelector(`[data-tab="${name}"]`); if (b && MODE !== name) b.click(); }

/* Spotify embed */
let api = null, apiWaiting = null, apiLoading = false, ctrl = null; const SP = { uri: null, dur: 0, pos: 0, hasUri: false, pendingPlay: false, at: 0, untitled: false };
function toUri(t) { t = (t || '').trim(); if (/^spotify:/.test(t)) return t; const m = t.match(/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/); return m ? `spotify:${m[1]}:${m[2]}` : null; }
function fetchTitle(uri, cb) { const m = uri && uri.match(/spotify:track:(\w+)/); if (!m) return cb(null); fetch('https://open.spotify.com/oembed?url=' + encodeURIComponent('https://open.spotify.com/track/' + m[1])).then((r) => r.json()).then((j) => cb(j && j.title)).catch(() => cb(null)); }
function songTitle(t) { if (!t || S.cur < 0) return; S.songs[S.cur].title = t; $('#hol-now').textContent = '♫ ' + t; if (typeof renderSongs === 'function') renderSongs(); }
function spTrack(u) {
  if (u === SP.uri) return; SP.uri = u; SP.hasUri = true; if (MODE !== 'sp') tab('sp');
  const recent = Date.now() - SP.at < 3000 && SP.untitled; SP.at = Date.now(); SP.untitled = false;
  if (!recent) songStart(null);
  $('#hol-now').textContent = '♫ Loading the song title…';
  fetchTitle(u, (t) => { if (SP.uri === u) songTitle(t || 'A song from Spotify'); });
}
function spUnknown() {
  SP.at = Date.now(); SP.untitled = true; songStart(null);
  const pl = PLAYLISTS.find((x) => x[1] === sel.value), from = pl ? 'a song from ' + pl[0] : 'a song from Spotify';
  songTitle(from.charAt(0).toUpperCase() + from.slice(1));
  if (window.LTFSP && window.LTFSP.connected()) window.LTFSP.now().then((n) => { if (n && n.state === 'ok' && SP.untitled) songTitle(n.title); }).catch(() => {});
}
function loadEmbed(uri, autoplay) {
  SP.uri = null; SP.dur = 0; SP.pos = 0; SP.at = 0; SP.untitled = false;
  SP.pendingPlay = !!autoplay;
  const make = () => {
    const host = $('#hol-embed'); host.innerHTML = ''; const el = document.createElement('div'); host.appendChild(el);
    api.createController(el, { uri, width: '100%', height: uri.includes(':track:') ? 152 : 352 }, (c) => {
      ctrl = c;
      c.addListener('ready', () => { if (SP.pendingPlay) { SP.pendingPlay = false; try { c.play(); } catch (e) {} } });
      c.addListener('playback_started', (e) => { const u = e && e.data && e.data.playingURI; if (u) spTrack(u); setPlaying(true); });
      c.addListener('playback_update', (e) => {
        const t = (e && e.data) || {}; const on = !t.isPaused && !t.isBuffering;
        if (t.playingURI) spTrack(t.playingURI);
        else if (on) { const changed = (t.duration && SP.dur && Math.abs(t.duration - SP.dur) > 1500) || (SP.pos > 4000 && t.position < 1500); if ((S.cur < 0 || changed) && Date.now() - SP.at > 3000) spUnknown(); }
        if (t.duration) SP.dur = t.duration; if (t.position != null) SP.pos = t.position;
        if (MODE === 'sp' || on) setPlaying(on);
      });
    });
  };
  if (api) make(); else { apiWaiting = make; if (!apiLoading) { apiLoading = true; const prev = window.onSpotifyIframeApiReady; window.onSpotifyIframeApiReady = (a) => { api = a; if (prev) try { prev(a); } catch (e) {} apiWaiting && apiWaiting(); }; const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true; document.head.appendChild(s); } }
}
const sel = $('#hol-pl');
sel.addEventListener('change', () => { if (sel.value) loadEmbed('spotify:playlist:' + sel.value); });
$('#hol-rand').addEventListener('click', () => { const p = pick(PLAYLISTS); sel.value = p[1]; loadEmbed('spotify:playlist:' + p[1], true); });
$('#hol-load').addEventListener('click', () => { const u = toUri($('#hol-url').value); if (u) loadEmbed(u, true); else $('#hol-now').textContent = 'That doesn’t look like a Spotify link. Try Share → Copy link.'; });

/* Game music (C64 remixes, Kevin MacLeod moods, MOBYGRATIS) */
const gmau = $('#hol-gmau'); const GM = { ready: false, coll: 'c64', list: [], order: [], pos: 0, startedUid: null, pending: null };
function gmSub() { const s = $('#hol-gmsub'); s.innerHTML = ''; const o = window.LTFGM.subOptions(GM.coll); o.forEach(([v, t]) => { const op = document.createElement('option'); op.value = v; op.textContent = t; s.appendChild(op); }); s.style.display = o.length ? '' : 'none'; }
function gmFill(autoplay) { GM.list = window.LTFGM.items(GM.coll, $('#hol-gmsub').value); GM.order = GM.list.map((_, i) => i).sort(() => Math.random() - 0.5); GM.pos = 0; gmLoad(autoplay); }
function gmCur() { return GM.list[GM.order[GM.pos]]; }
function gmLoad(autoplay) {
  const x = gmCur(); if (!x) return; gmau.src = x.url; GM.startedUid = null;
  $('#hol-gmcredit').innerHTML = `<b>${esc(x.title)}</b> · ${esc(x.credit)}${x.len ? ' · ' + esc(x.len) : ''}`;
  if (autoplay) { const p = gmau.play(); if (p && p.catch) p.catch(() => {}); }
}
gmau.addEventListener('play', () => { const x = gmCur(); if (!x) return; if (MODE !== 'gm') tab('gm'); if (GM.startedUid !== x.uid) { GM.startedUid = x.uid; if (window.LTFGM.played) window.LTFGM.played(x); songStart(x.title + (x.src === 'c64' ? ' — ' + x.by : x.mg ? ' — mobygratis' : ' — Kevin MacLeod'), { bpm: parseFloat(x.bpm), credit: x.src === 'c64' ? 'remix by ' + x.by : x.mg ? 'THANK YOU, MOBYGRATIS!' : 'Kevin MacLeod, CC BY 4.0' }); } setPlaying(true); });
gmau.addEventListener('pause', () => { if (!gmau.ended) setPlaying(false); });
gmau.addEventListener('ended', () => { GM.pos = (GM.pos + 1) % GM.order.length; gmLoad(true); });
let gmErr = 0; gmau.addEventListener('error', () => { if (!gmau.getAttribute('src')) return; if (++gmErr < 5) setTimeout(() => { GM.pos = (GM.pos + 1) % GM.order.length; gmLoad(true); }, 1200); });
gmau.addEventListener('playing', () => { gmErr = 0; });
$('#hol-gmnext').addEventListener('click', () => { GM.pos = (GM.pos + 1) % GM.order.length; gmLoad(true); });
$('#hol-gmcoll').addEventListener('change', function () { GM.coll = this.value; gmSub(); gmFill(false); });
$('#hol-gmsub').addEventListener('change', () => gmFill(false));
(function gmInit(n) {
  if (!window.LTFGM) { if (n < 100) setTimeout(() => gmInit(n + 1), 100); return; }
  window.LTFGM.load().then(() => {
    window.LTFGM.collections.forEach((c) => { const op = document.createElement('option'); op.value = c.key; op.textContent = c.label; $('#hol-gmcoll').appendChild(op); });
    GM.ready = true; gmSub(); gmFill(false);
    [...$('#hol-qsel').options].forEach((o) => { if (/^mobygratis/.test(o.value) && !window.LTFGM.collections.some((c) => c.key === o.value)) { o.disabled = true; o.textContent += ' (coming soon)'; } });
    if (GM.pending) { const k = GM.pending; GM.pending = null; gmPlay(k); }
  }).catch(() => {});
})(0);
function gmPlay(key) { tab('gm'); if (!GM.ready) { GM.pending = key; return; } if (key && key !== GM.coll) { GM.coll = key; $('#hol-gmcoll').value = key; gmSub(); } gmFill(true); }

/* My Spotify app (one connection for the whole site, via rko/ltf-spotify.js) */
let acctStop = null;
function acctSync() {
  if (MODE === 'acct' && !acctStop && window.LTFSP) acctStop = window.LTFSP.follow({ onSong: (t) => songStart(t), onPlaying: (p) => { if (MODE === 'acct') setPlaying(p); }, onStatus: (t) => { $('#hol-acct-status').textContent = t; } });
  if (MODE !== 'acct' && acctStop) { acctStop(); acctStop = null; }
}
(function acctInit(n) { if (!window.LTFSP) { if (n < 100) setTimeout(() => acctInit(n + 1), 100); return; } window.LTFSP.button($('#hol-acct-btn'), { ghostClass: 'alt' }); acctSync(); })(0);

/* Mic */
$('#hol-mic').addEventListener('click', async function () {
  if (micA) { micA.stream.getTracks().forEach((t) => t.stop()); micA.ctx.close(); micA = null; this.textContent = '\u{1F3A4} Start listening'; setPlaying(false); return; }
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)(); const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(stream).connect(an);
    micA = { stream, ctx, an, buf: new Float32Array(1024), avg: 0.02, quiet: 0 }; this.textContent = '■ Stop listening';
    songStart('Music in the room');
    const watch = () => { if (!micA) return; micA.an.getFloatTimeDomainData(micA.buf); let s = 0; for (const v of micA.buf) s += v * v; const rms = Math.sqrt(s / 1024); if (rms < 0.01) { micA.quiet += 200; if (micA.quiet > 2500 && S.playing) setPlaying(false); } else { if (micA.quiet > 2500) songStart('Music in the room'); micA.quiet = 0; if (!S.playing) setPlaying(true); } setTimeout(watch, 200); }; watch();
  } catch (e) { $('#hol-now').textContent = 'The microphone is blocked. Allow it in your browser and try again.'; }
});

/* Apple Music */
const AM = { t: 0, on: false, timer: null };
$('#hol-amload').addEventListener('click', () => { const v = $('#hol-amurl').value.trim(), m = v.match(/^https?:\/\/(?:embed\.)?music\.apple\.com\/(.+)$/i); if (!m) { $('#hol-now').textContent = 'That doesn’t look like an Apple Music link.'; return; } const u = 'https://embed.music.apple.com/' + m[1]; $('#hol-amembed').innerHTML = `<iframe id="hol-amframe" src="${esc(u)}" height="${/[?&]i=|\/song\//.test(u) ? 175 : 450}" style="width:100%;border:0;border-radius:10px" allow="autoplay *; encrypted-media *; fullscreen *; clipboard-write" sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation allow-top-navigation-by-user-activation" title="Apple Music player"></iframe>`; });
function amSet(on) { AM.on = on; $('#hol-ampause').textContent = on ? '⏸ Pause' : '▶ Resume'; setPlaying(on); clearInterval(AM.timer); if (on) AM.timer = setInterval(() => { if (MODE === 'am' && AM.on && ++AM.t >= 210) { AM.t = 0; songStart(null); } }, 1000); }
$('#hol-amnext').addEventListener('click', () => { AM.t = 0; songStart(null); amSet(true); });
$('#hol-ampause').addEventListener('click', () => { if (AM.on) amSet(false); else { if (S.cur < 0) songStart(null); amSet(true); } });
window.addEventListener('blur', () => setTimeout(() => { const a = document.activeElement; if (MODE === 'am' && a && a.id === 'hol-amframe' && !AM.on) { if (S.cur < 0) songStart(null); amSet(true); } }, 0));

/* Type my songs */
$('#hol-tstart').addEventListener('click', () => { songStart($('#hol-typed').value.trim() || null); $('#hol-typed').value = ''; });
$('#hol-typed').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#hol-tstart').click(); });
$('#hol-tend').addEventListener('click', songEnd);

/* Quick play */
try { const q = localStorage.getItem('hol.qp'); if (q) $('#hol-qsel').value = q; } catch (e) {}
$('#hol-qgo').addEventListener('click', () => {
  const v = $('#hol-qsel').value; try { localStorage.setItem('hol.qp', v); } catch (e) {}
  if (v === 'xmas') { if (!gmau.paused) gmau.pause(); tab('sp'); const p = pick(XMAS.length ? XMAS : PLAYLISTS); sel.value = p[1]; loadEmbed('spotify:playlist:' + p[1], true); }
  else if (v === 'spotify') { if (!gmau.paused) gmau.pause(); tab('sp'); const p = pick(PLAYLISTS); sel.value = p[1]; loadEmbed('spotify:playlist:' + p[1], true); }
  else gmPlay(v);
});
$('#hol-qstop').addEventListener('click', () => { if (MODE === 'gm') gmau.pause(); else if (MODE === 'sp' && ctrl) { try { ctrl.togglePlay(); } catch (e) {} } else setPlaying(false); });
function syncQuick() { $('#hol-qstop').hidden = !S.playing; $('#hol-fplay').textContent = S.playing ? '\u23F8' : '\u25B6'; }
$('#hol-fplay').addEventListener('click', () => { if (S.playing) $('#hol-qstop').click(); else if (MODE === 'gm' && gmau.getAttribute('src')) gmau.play().catch(() => {}); else $('#hol-qgo').click(); });

/* Full screen */
function fitFull() {
  const box = $('#hol');
  if (!box.classList.contains('hol-full')) { cv.style.width = ''; cv.style.height = ''; ['top', 'left', 'width', 'height'].forEach((k) => { box.style[k] = ''; }); return; }
  // iPhone Safari has no real full screen for pages: size the layer to exactly what's visible (its toolbars come and go)
  const v = window.visualViewport, vw = v ? v.width : window.innerWidth, vh = v ? v.height : window.innerHeight;
  box.style.top = (v ? v.offsetTop : 0) + 'px'; box.style.left = (v ? v.offsetLeft : 0) + 'px'; box.style.width = vw + 'px'; box.style.height = vh + 'px';
  const k = Math.min(vw / W, vh / H); cv.style.width = Math.floor(W * k) + 'px'; cv.style.height = Math.floor(H * k) + 'px';
}
const refit = () => { [30, 250, 700].forEach((t) => setTimeout(fitFull, t)); };
window.addEventListener('resize', refit); window.addEventListener('orientationchange', refit);
if (window.visualViewport) { window.visualViewport.addEventListener('resize', refit); window.visualViewport.addEventListener('scroll', () => setTimeout(fitFull, 30)); }
// while full screen, swipes must not scroll the page underneath (that's what makes Safari's bars jump in and out)
$('#hol').addEventListener('touchmove', (e) => { if ($('#hol').classList.contains('hol-full') && !/select|input/i.test(e.target.tagName)) e.preventDefault(); }, { passive: false });
function setFull(on) { setTimeout(holWake, 0); const ov = $('.hol-ov'); if (ov) (on ? $('.hol-hud') : $('.hol-stage')).appendChild(ov); $('#hol').classList.toggle('hol-full', on); document.documentElement.classList.toggle('hol-noscroll', on); $('#hol-fs').textContent = on ? '✕ Exit' : '⤢ Full screen'; refit(); }
$('#hol-enc').addEventListener('click', (e) => { e.stopPropagation(); encStart(); holWake(); });
$('#hol-fs').addEventListener('click', () => { const on = !$('#hol').classList.contains('hol-full'); setFull(on); const el = $('#hol'); try { if (on && el.requestFullscreen) el.requestFullscreen().catch(() => {}); else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) {} });
/* full screen, held sideways: hide the control bar after 4 seconds; any tap, move or key brings it back */
let holIdleT = 0;
function holWake() { const el = $('#hol'); el.classList.remove('hol-idle'); clearTimeout(holIdleT); if (el.classList.contains('hol-full') && innerWidth > innerHeight) holIdleT = setTimeout(() => { const ov = el.querySelector('.hol-hud'); const ae = document.activeElement; if (ov && ov.contains(ae) && ae.tagName === 'SELECT' && !holSelHeld) { holSelHeld = true; return holWake(); } if (ae && ov && ov.contains(ae)) ae.blur(); holSelHeld = false; el.classList.add('hol-idle'); }, 4000); }
let holSelHeld = false;
document.addEventListener('change', (e) => { const t = e.target; if (t && t.tagName === 'SELECT' && t.closest('#hol .hol-hud')) setTimeout(() => t.blur(), 50); }, true);
['pointerdown', 'pointermove', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { if ($('#hol').classList.contains('hol-full')) holWake(); }, { passive: true }));
window.addEventListener('resize', holWake); window.addEventListener('orientationchange', holWake);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('#hol').classList.contains('hol-full')) setFull(false); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setFull(false); });

/* ================================================================
   THE LIVING ROOM
   ================================================================ */
const WALL = 150;                       // where the wall meets the floor
const TX = 178, TY = 40, TB = 156;      // tree: centre x, top, bottom
const CY = 172, RX = 58, RY = 10;       // toy train oval round the tree
const FB = { x0: 250, x1: 282, y0: 112, y1: 150 }; // fireplace opening
const DOOR = { x0: 103, x1: 133, y0: 82, y1: 150 };
const WIN = { x0: 16, x1: 82, y0: 36, y1: 102 };
const CHAIR = { x: 333, seat: 164 };
const HORN = { x: 357, y: 137 };
const STOOL = { x: 307, top: 162 };

/* ---------- colour schemes (they change by themselves every 40 seconds) ---------- */
const SCHEMES = [
  { name: 'Classic', wall: '#6e1a1f', wall2: '#621619', trim: '#d9a441', rug: '#1f5a32', rug2: '#16422a', lights: ['#ff4a3a', '#ffd24a', '#3ad06a', '#4aa8ff', '#ff9af0'], rib: ['#d42a2a', '#2a8a3a', '#e8c040'], glow: '#ffcf7a' },
  { name: 'Frosty Blue', wall: '#1d3560', wall2: '#192e55', trim: '#cfe4ff', rug: '#dfe9fb', rug2: '#a8bce0', lights: ['#8fd8ff', '#ffffff', '#4a7aff', '#c0e8ff', '#9a8cff'], rib: ['#3a6ad8', '#e8f0ff', '#9ab0d8'], glow: '#bfe4ff' },
  { name: 'Candy Cane', wall: '#efe4dc', wall2: '#d8484a', trim: '#2a8a3a', rug: '#c42a2a', rug2: '#f4ece4', lights: ['#ff3a3a', '#ffffff', '#ff8ab0', '#3ad06a', '#ffffff'], rib: ['#ff3a3a', '#ffffff', '#2a8a3a'], glow: '#ffe0e0' },
  { name: '8-Bit', wall: '#2a1a6a', wall2: '#24165c', trim: '#fcbc3c', rug: '#0058f8', rug2: '#0040b0', lights: ['#f83800', '#fcbc3c', '#00d800', '#3cbcfc', '#f878f8'], rib: ['#f83800', '#00d800', '#fcbc3c'], glow: '#fcbc3c' },
  { name: 'Gold & Plum', wall: '#45173f', wall2: '#3d1438', trim: '#e8c060', rug: '#6a2a5a', rug2: '#521f46', lights: ['#ffd27a', '#ffb040', '#fff0b0', '#ff9a3c', '#ffe080'], rib: ['#e8c060', '#8a2a7a', '#fff0b0'], glow: '#ffd27a' },
  { name: 'Evergreen', wall: '#163d2a', wall2: '#133524', trim: '#e8e0c8', rug: '#7a1e22', rug2: '#5c1418', lights: ['#ff4a3a', '#ffffff', '#ffd24a', '#ff4a3a', '#ffffff'], rib: ['#d42a2a', '#ffffff', '#e8c040'], glow: '#fff0c0' }
];
let C = null;
function mixScheme() {
  const A = SCHEMES[S.schemePrev], B = SCHEMES[S.scheme], k = S.schemeK, o = { name: B.name };
  ['wall', 'wall2', 'trim', 'rug', 'rug2', 'glow'].forEach((key) => { o[key] = k >= 1 ? B[key] : mix(A[key], B[key], k); });
  o.lights = B.lights.map((c, i) => (k >= 1 ? c : mix(A.lights[i], c, k)));
  o.dim = o.lights.map((c) => mix(c, '#0a140c', 0.72));
  o.rib = B.rib.map((c, i) => (k >= 1 ? c : mix(A.rib[i], c, k)));
  o.wallD = mix(o.wall, '#000000', 0.35);
  return o;
}
function setScheme(i, quiet) { if (i === S.scheme) return; S.schemePrev = S.scheme; S.scheme = i; S.schemeK = 0; S.schemeNext = 40; if (!quiet) toast('\u{1F3A8} ' + SCHEMES[i].name); }
function nextScheme() { setScheme((S.scheme + 1) % SCHEMES.length); }

/* ---------- a tiny 3x5 pixel font for the retro bits ---------- */
const FONT = {
  A: [2, 5, 7, 5, 5], B: [6, 5, 6, 5, 6], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], E: [7, 4, 6, 4, 7], F: [7, 4, 6, 4, 4], G: [3, 4, 5, 5, 3], H: [5, 5, 7, 5, 5], I: [7, 2, 2, 2, 7],
  J: [1, 1, 1, 5, 2], K: [5, 5, 6, 5, 5], L: [4, 4, 4, 4, 7], M: [5, 7, 7, 5, 5], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], P: [6, 5, 6, 4, 4], Q: [2, 5, 5, 6, 3], R: [6, 5, 6, 5, 5],
  S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2], U: [5, 5, 5, 5, 7], V: [5, 5, 5, 5, 2], W: [5, 5, 7, 7, 5], X: [5, 5, 2, 5, 5], Y: [5, 5, 2, 2, 2], Z: [7, 1, 2, 4, 7],
  0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [6, 1, 2, 4, 7], 3: [6, 1, 2, 1, 6], 4: [5, 5, 7, 1, 1], 5: [7, 4, 6, 1, 6], 6: [3, 4, 6, 5, 2], 7: [7, 1, 2, 2, 2], 8: [2, 5, 2, 5, 2], 9: [2, 5, 3, 1, 6],
  ' ': [0, 0, 0, 0, 0], ':': [0, 2, 0, 2, 0], '-': [0, 0, 7, 0, 0], '!': [2, 2, 2, 0, 2], '.': [0, 0, 0, 0, 2], ',': [0, 0, 0, 2, 4], '&': [2, 5, 2, 5, 3], '*': [0, 5, 2, 5, 0],
  '?': [6, 1, 2, 0, 2], "'": [2, 2, 0, 0, 0], '♪': [3, 2, 2, 6, 6], '/': [1, 1, 2, 4, 4], '+': [0, 2, 7, 2, 0]
};
function pxText(s, x, y, c) {
  g.fillStyle = c; s = String(s).toUpperCase().replace(/[’‘]/g, "'");
  for (let i = 0; i < s.length; i++) { const gl = FONT[s[i]]; if (gl) for (let r = 0; r < 5; r++) { const b = gl[r]; if (b & 4) g.fillRect(x, y + r, 1, 1); if (b & 2) g.fillRect(x + 1, y + r, 1, 1); if (b & 1) g.fillRect(x + 2, y + r, 1, 1); } x += 4; }
}

/* ---------- word bubbles ---------- */
const BUB = [];
function sayAt(x, y, text, dur) { if (BUB.length > 4) BUB.shift(); BUB.push({ x, y, text, t: 0, dur: dur || 2.8 }); }
function say(who, text, dur) { if (BUB.length > 4) BUB.shift(); BUB.push({ who, text, t: 0, dur: dur || 2.8 }); }
function bubble(x, y, text, a) {
  const words = String(text).toUpperCase().split(' '), lines = []; let ln = '';
  words.forEach((wd) => { const t = ln ? ln + ' ' + wd : wd; if (ln && t.length > 24) { lines.push(ln); ln = wd; } else ln = t; }); if (ln) lines.push(ln);
  const w = Math.max(...lines.map((l) => l.length)) * 4 + 3, hh = lines.length * 6 + 3;
  const bx = Math.round(clamp(x - w / 2, 1, W - w - 1)), by = Math.round(clamp(y - hh - 3, 1, H - hh - 12));
  g.globalAlpha = a;
  R(bx, by, w, hh, '#ffffff'); R(bx, by, w, 1, '#2a2a3a'); R(bx, by + hh - 1, w, 1, '#2a2a3a'); R(bx, by, 1, hh, '#2a2a3a'); R(bx + w - 1, by, 1, hh, '#2a2a3a');
  const tx = Math.round(clamp(x, bx + 2, bx + w - 3)); P(tx, by + hh, '#ffffff'); P(tx, by + hh + 1, '#2a2a3a');
  lines.forEach((l, i) => pxText(l, bx + 2, by + 2 + i * 6, '#2a2a3a'));
  g.globalAlpha = 1;
}
function drawBubbles(dt) {
  for (let i = BUB.length - 1; i >= 0; i--) {
    const b = BUB[i]; b.t += dt; if (b.t > b.dur) { BUB.splice(i, 1); continue; }
    const a = Math.min(1, b.t * 6, (b.dur - b.t) * 3);
    const x = b.who ? b.who.x : b.x, y = b.who ? b.who.y - (b.who.h || 14) : b.y;
    bubble(x, y, b.text, a);
  }
}

/* ---------- public-domain carols (all written before 1929) ---------- */
const CAROLS = {
  'Jingle Bells': ['Dashing through the snow', 'In a one-horse open sleigh', 'Jingle bells, jingle bells', 'Jingle all the way!', 'Oh what fun it is to ride'],
  'Deck the Halls': ['Deck the halls with boughs of holly', 'Fa la la la la, la la la la', "'Tis the season to be jolly", 'Don we now our gay apparel'],
  'We Wish You a Merry Christmas': ['We wish you a merry Christmas', 'And a happy New Year!', 'Now bring us some figgy pudding', "We won't go until we get some!"],
  'O Christmas Tree': ['O Christmas tree, O Christmas tree', 'How lovely are thy branches!'],
  'Joy to the World': ['Joy to the world!', 'Let earth receive her King', 'And heaven and nature sing'],
  'Silent Night': ['Silent night, holy night', 'All is calm, all is bright'],
  'Hark! The Herald Angels Sing': ['Hark! The herald angels sing', 'Glory to the newborn King!'],
  'God Rest Ye Merry, Gentlemen': ['God rest ye merry, gentlemen', 'Let nothing you dismay', 'O tidings of comfort and joy!'],
  'Good King Wenceslas': ['Good King Wenceslas looked out', 'On the feast of Stephen', 'When the snow lay round about', 'Deep and crisp and even'],
  'Up on the Housetop': ['Up on the housetop reindeer pause', 'Out jumps good old Santa Claus', "Ho, ho, ho! Who wouldn't go?", 'Click, click, click!'],
  'Jolly Old Saint Nicholas': ['Jolly old Saint Nicholas', 'Lean your ear this way!'],
  'The Twelve Days of Christmas': ['On the first day of Christmas', 'A partridge in a pear tree!', 'Five golden rings!'],
  'Here We Come A-wassailing': ['Here we come a-wassailing', 'Among the leaves so green']
};
const CAROL_KEYS = Object.keys(CAROLS), ALL_LINES = [].concat(...Object.values(CAROLS));
const HUMS = ['hmm hmm hmmm', 'la la la la', 'fa la la la la', 'tra la la', 'doo doo doo'];
function elfLine() { return '♪ ' + (rnd() < 0.3 ? pick(HUMS) : pick(ALL_LINES)) + ' ♪'; }

/* ---------- the tree (drawn once into its own canvas) ---------- */
function hw(y) { const d = y - TY; if (d < 0) return 0; const tier = (d % 26) / 26; return Math.min(40, 1 + d * 0.32 * (0.68 + 0.32 * tier)); }
const treeCv = document.createElement('canvas'); treeCv.width = W; treeCv.height = H;
(function buildTree() {
  const t = treeCv.getContext('2d');
  for (let y = TY; y <= TB; y++) {
    const w = Math.round(hw(y)), d = y - TY;
    for (let x = -w; x <= w; x++) {
      const n = (Math.imul(x + 97, 73856093) ^ Math.imul(y, 19349663)) >>> 0, r = (n % 97) / 97;
      let c = x > w * 0.3 ? '#175a2c' : '#21703a';
      if (r < 0.12) c = '#2e8a48'; if (r > 0.9) c = '#0f3f1e';
      if (Math.abs(x) >= w - 1 && (d % 26) > 18) c = '#0f3f1e';
      if ((d % 26) < 2 && d > 26 && Math.abs(x) < w - 2) c = '#0f3f1e';
      t.fillStyle = c; t.fillRect(TX + x, y, 1, 1);
    }
  }
  // snow on the tips
  for (let y = TY + 20; y < TB; y += 26) { const w = Math.round(hw(y + 24)); t.fillStyle = '#e8f0ff'; t.fillRect(TX - w, y + 24, 2, 1); t.fillRect(TX + w - 1, y + 24, 2, 1); }
})();
const LIGHTS = [], BALLS = [];
for (let i = 0; i < 90; i++) { const y = TY + 7 + Math.floor(rnd() * (TB - TY - 9)), w = hw(y) - 2; if (w < 1) continue; const x = TX + Math.round((rnd() * 2 - 1) * w); LIGHTS.push({ x, y, b: clamp(Math.floor((TB - y) / (TB - TY) * 6), 0, 5), th: 0.18 + rnd() * 0.75, c: i % 5, ph: rnd() * 6 }); }
for (let i = 0; i < 18; i++) { const y = TY + 14 + Math.floor(rnd() * (TB - TY - 18)), w = hw(y) - 3; if (w < 2) continue; BALLS.push({ x: TX + Math.round((rnd() * 2 - 1) * w), y, c: i % 3 }); }
const SPARKS = [];
function sparkle(x, y, c, n) { for (let i = 0; i < (n || 1); i++) if (SPARKS.length < 160) SPARKS.push({ x: x + (n > 1 ? (rnd() - 0.5) * 8 : 0), y: y + (n > 1 ? (rnd() - 0.5) * 8 : 0), vx: n > 1 ? (rnd() - 0.5) * 30 : 0, vy: n > 1 ? -10 - rnd() * 20 : 0, l: 0.7 + rnd() * 0.4, c: c || '#ffffff' }); }
function drawSparks(dt) {
  for (let i = SPARKS.length - 1; i >= 0; i--) {
    const s = SPARKS[i]; s.l -= dt; if (s.l <= 0) { SPARKS.splice(i, 1); continue; }
    s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 30 * dt;
    P(s.x, s.y, s.c); if (s.l > 0.4) { P(s.x - 1, s.y, s.c); P(s.x + 1, s.y, s.c); P(s.x, s.y - 1, s.c); P(s.x, s.y + 1, s.c); }
  }
}
function glow(x, y, r, c, a) { if (a <= 0.005) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); const [cr, cg, cb] = hex(c); gr.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
const STAR = ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#'];
function drawTree(bd) {
  g.drawImage(treeCv, 0, 0);
  // garland swags
  for (let k = 0; k < 4; k++) {
    const y0 = TY + 20 + k * 27, sl = k % 2 ? 0.28 : -0.28;
    for (let x = -42; x <= 42; x++) { const y = Math.round(y0 + x * sl + Math.abs(x) * 0.06); if (y > TB - 2 || Math.abs(x) > hw(y) - 1) continue; P(TX + x, y, x % 3 === 0 ? C.rib[2] : C.trim); }
  }
  BALLS.forEach((b) => { const c = C.rib[b.c]; R(b.x - 1, b.y, 3, 1, c); P(b.x, b.y - 1, c); P(b.x, b.y + 1, c); P(b.x - 1, b.y - 1, '#ffffff'); });
  // the lights are the equalizer: bass at the bottom, treble at the top
  LIGHTS.forEach((L) => {
    const on = S.playing ? bd[L.b] > L.th : ((S.t * 0.7 + L.ph) % 2) < 1.3;
    const c = on ? C.lights[L.c] : C.dim[L.c];
    P(L.x, L.y, c);
    if (on) { g.globalAlpha = 0.45; P(L.x - 1, L.y, c); P(L.x + 1, L.y, c); P(L.x, L.y - 1, c); P(L.x, L.y + 1, c); g.globalAlpha = 1; }
  });
  // star
  const flash = S.playing ? Math.exp(-(S.beat % 1) * 5) : 0.3 + 0.2 * Math.sin(S.t * 2);
  const sc = mix(C.rib[2] || '#ffd24a', '#ffffff', flash * 0.8);
  STAR.forEach((row, j) => { for (let i = 0; i < 7; i++) if (row[i] === '#') P(TX - 3 + i, TY - 8 + j, sc); });
  if (flash > 0.5) { g.globalAlpha = flash * 0.6; const L = 3 + Math.round(flash * 5); R(TX, TY - 5 - L - 3, 1, L, '#ffffff'); R(TX, TY + 2, 1, L - 2, '#ffffff'); R(TX - 4 - L, TY - 5, L, 1, '#ffffff'); R(TX + 5, TY - 5, L, 1, '#ffffff'); g.globalAlpha = 1; }
  // stand and skirt
  R(TX - 4, TB, 9, 5, '#5a3418');
  for (let dy = 0; dy < 6; dy++) { const w = 22 + dy * 3; R(TX - w, TB + 3 + dy, w * 2 + 1, 1, dy === 5 ? '#f4f0ea' : C.rib[0]); }
}

/* ---------- presents under the tree ---------- */
const PRESENTS = [], BOXC = ['#d42a2a', '#2a5ad8', '#ffd24a', '#2a9a4a', '#a04ad8', '#f4f0ea', '#ff8ab0', '#3ac8d8'];
function newPresent() { const w = ri(6, 11), h = ri(5, 9); return { dx: Math.round((rnd() * 2 - 1) * 36), y: 163 + ri(0, 4), w, h, c: pick(BOXC), r: pick(['#ffd24a', '#ffffff', '#d42a2a', '#2a9a4a']), pop: 0.6 }; }
function addPresent() { if (PRESENTS.length >= 16) PRESENTS.shift(); const p = newPresent(); PRESENTS.push(p); PRESENTS.sort((a, b) => a.y - b.y); S.presentsIn++; sparkle(TX + p.dx, p.y - p.h, '#ffffff', 6); return p; }
for (let i = 0; i < 8; i++) { const p = newPresent(); p.pop = 0; PRESENTS.push(p); } PRESENTS.sort((a, b) => a.y - b.y);
function drawPresents(dt) {
  PRESENTS.forEach((p) => {
    p.pop = Math.max(0, p.pop - dt); const lift = Math.round(Math.sin(p.pop * 8) * p.pop * 4);
    const x = TX + p.dx - (p.w >> 1), y = p.y - p.h - Math.abs(lift);
    R(x, y, p.w, p.h, p.c); R(x + p.w - 1, y, 1, p.h, mix(p.c, '#000000', 0.3));
    R(x + (p.w >> 1), y, 1, p.h, p.r); R(x, y + (p.h >> 1), p.w, 1, p.r);
    P(x + (p.w >> 1) - 1, y - 1, p.r); P(x + (p.w >> 1) + 1, y - 1, p.r);
  });
}

/* ---------- the toy train round the tree, with a little band on flat cars ---------- */
S.trainA = 0;
function trackPass(back) {
  for (let a = 0; a < Math.PI * 2; a += 0.025) {
    const s = Math.sin(a); if ((s < 0) !== back) continue;
    const x = TX + RX * Math.cos(a), y = CY + RY * s;
    if (Math.round(a * 40) % 5 === 0) R(x - 1, y - 1, 3, 3, '#5a3418');
    P(x, y - 1, '#a8a8b0'); P(TX + (RX - 3) * Math.cos(a), CY + (RY - 2) * s + 1, '#a8a8b0');
  }
}
const BAND = ['drum', 'horn', 'fiddle', 'squeeze', 'cymbal'], COATS = ['#d42a2a', '#2a5ad8', '#e8c040', '#3a9a4a', '#a04ad8'];
function musician(kind, x, y, i) {
  const hit = S.playing ? Math.exp(-(((S.beat + i * 0.25) % 1)) * 6) : 0;
  R(x - 1, y - 3, 3, 3, '#2a2a6a'); R(x - 2, y - 6, 5, 3, COATS[i % 5]); R(x - 1, y - 8, 3, 2, '#f2c8a0');
  R(x - 1, y - 10, 3, 2, '#1a1a1a'); P(x, y - 11, '#ffd24a');
  const gold = '#ffd24a';
  if (kind === 'drum') { R(x - 2, y - 5, 5, 3, '#f4f0e8'); R(x - 2, y - 5, 5, 1, '#d42a2a'); const up = hit > 0.4 ? 0 : 2; P(x - 3, y - 6 - up, '#8a5a2a'); P(x + 3, y - 6 - up, '#8a5a2a'); }
  else if (kind === 'horn') { const u = hit > 0.4 ? -1 : 0; R(x + 1, y - 7 + u, 3, 1, gold); R(x + 4, y - 8 + u, 1, 3, gold); }
  else if (kind === 'fiddle') { R(x + 1, y - 6, 2, 2, '#8a4a1a'); const bo = Math.round(Math.sin(S.t * (S.playing ? 10 : 2)) * 2); R(x - 1 + bo, y - 8, 4, 1, '#e8e0c8'); }
  else if (kind === 'squeeze') { const aw = 1 + Math.round(hit * 2); R(x - aw - 1, y - 6, aw * 2 + 3, 2, '#d42a2a'); for (let k = -aw; k <= aw; k += 2) P(x + k, y - 6, '#ffffff'); }
  else { const sep = hit > 0.4 ? 0 : 2; R(x - 3 - sep, y - 8, 2, 1, gold); R(x + 2 + sep, y - 8, 2, 1, gold); if (hit > 0.6) { P(x, y - 9, '#ffffff'); P(x, y - 7, '#ffffff'); } }
}
function trainCar(i, a) {
  const x = Math.round(TX + RX * Math.cos(a)), y = Math.round(CY + RY * Math.sin(a)), dir = -Math.sin(a) >= 0 ? 1 : -1;
  if (i === 0) {
    g.save(); g.translate(x, y); g.scale(dir, 1);
    R(-6, -9, 5, 7, '#2a5ad8'); R(-7, -10, 7, 1, '#1a1a1a'); P(-4, -7, '#ffe680');
    R(-1, -7, 8, 4, '#d42a2a'); R(4, -11, 2, 4, '#1a1a1a'); P(1, -8, '#ffd24a'); P(7, -4, '#ffd24a'); P(8, -3, '#ffd24a');
    R(-5, -3, 2, 2, '#1a1a1a'); R(0, -3, 2, 2, '#1a1a1a'); R(4, -3, 2, 2, '#1a1a1a');
    g.restore(); return;
  }
  R(x - 6, y - 3, 12, 2, ['#7a4a2a', '#2a9a4a', '#d42a2a', '#2a5ad8', '#e8c040'][i % 5]); P(x - 4, y - 1, '#1a1a1a'); P(x + 3, y - 1, '#1a1a1a');
  musician(BAND[(i - 1) % 5], x, y - 3, i - 1);
}
function trainPass(back) { for (let i = 5; i >= 0; i--) { const a = S.trainA - i * 0.3; if ((Math.sin(a) < 0) === back) trainCar(i, a); } }
const PUFFS = [];
function puffsDraw(dt) { for (let i = PUFFS.length - 1; i >= 0; i--) { const p = PUFFS[i]; p.l -= dt; if (p.l <= 0) { PUFFS.splice(i, 1); continue; } p.y -= 9 * dt; p.x += p.vx * dt; g.globalAlpha = Math.min(0.8, p.l); circle(p.x, p.y, p.r + (1.2 - p.l) * 2 | 0, '#e8e8f0'); g.globalAlpha = 1; } }

/* ---------- toys (shelf train cargo, and the ones the elves make) ---------- */
function toy(kind, x, y) {
  x = Math.round(x); y = Math.round(y); const hit = S.playing ? Math.exp(-(S.beat % 1) * 5) : 0;
  switch (kind) {
    case 'bear': R(x - 3, y - 5, 7, 5, '#8a5a32'); R(x - 2, y - 9, 5, 4, '#8a5a32'); P(x - 2, y - 10, '#8a5a32'); P(x + 2, y - 10, '#8a5a32'); P(x, y - 7, '#d8b48a'); P(x - 1, y - 8, '#111'); P(x + 1, y - 8, '#111'); P(x - 4, y - 4, '#8a5a32'); P(x + 4, y - 4, '#8a5a32'); P(x, y - 5, '#d42a2a'); break;
    case 'bunny': R(x - 2, y - 5, 5, 5, '#f4f0ea'); R(x - 2, y - 8, 5, 3, '#f4f0ea'); R(x - 2, y - 12, 1, 4, '#f4f0ea'); R(x + 2, y - 12, 1, 4, '#f4f0ea'); P(x - 2, y - 10, '#f8a0b0'); P(x + 2, y - 10, '#f8a0b0'); P(x + 1, y - 7, '#111'); P(x - 3, y - 2, '#f4f0ea'); break;
    case 'tablet': { R(x - 6, y - 9, 12, 9, '#2a5ad8'); R(x - 4, y - 8, 8, 5, '#c8ccc8'); for (let i = 0; i < 7; i++) P(x - 3 + i, y - 6 + [0, -1, -1, 0, 1, 1, 0][i], '#4a4a4a'); R(x - 5, y - 2, 2, 2, '#ffffff'); R(x + 3, y - 2, 2, 2, '#ffffff'); P(x - 5 + (S.beatN & 1), y - 2, '#9aa6b8'); break; }
    case 'pegs': { R(x - 6, y - 9, 12, 9, '#1a1a22'); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const on = ((i * 3 + j + S.beatN) % 4) !== 0; P(x - 4 + i * 2, y - 7 + j * 2, on ? C.lights[(i + j) % 5] : '#333344'); } break; }
    case 'duck': R(x - 3, y - 4, 7, 4, '#ffd83a'); R(x + 1, y - 7, 3, 3, '#ffd83a'); R(x + 4, y - 6, 2, 1, '#ff8a1a'); P(x + 2, y - 6, '#111'); P(x - 4, y - 5, '#ffd83a'); break;
    case 'horse': { const w = hit > 0.5 ? 1 : 0; R(x - 6, y - 1, 12, 1, '#8a4a1a'); P(x - 7, y - 2, '#8a4a1a'); P(x + 6, y - 2, '#8a4a1a'); R(x - 4 + w, y - 6, 8, 3, '#f4f0ea'); P(x - 2 + w, y - 5, '#9a9aa2'); P(x + 1 + w, y - 5, '#9a9aa2'); R(x - 3 + w, y - 3, 1, 2, '#f4f0ea'); R(x + 2 + w, y - 3, 1, 2, '#f4f0ea'); R(x + 3 + w, y - 9, 3, 3, '#f4f0ea'); R(x + 2 + w, y - 9, 1, 3, '#8a4a1a'); P(x - 5 + w, y - 6, '#8a4a1a'); P(x + 5 + w, y - 8, '#111'); break; }
    case 'robot': R(x - 3, y - 6, 6, 6, '#9aa6b8'); R(x - 2, y - 9, 4, 3, '#b8c4d4'); P(x - 1, y - 8, '#ff3a3a'); P(x + 1, y - 8, '#ff3a3a'); P(x, y - 10, '#555'); P(x, y - 11, hit > 0.3 ? '#3af06a' : '#225a2a'); P(x - 4, y - 5 - (hit > 0.5 ? 1 : 0), '#9aa6b8'); P(x + 3, y - 5, '#9aa6b8'); P(x - 1, y - 4, '#ffd24a'); P(x + 1, y - 3, '#3ac8ff'); break;
    case 'jack': { const pop = S.playing ? Math.round(hit * 5) + 1 : 1; R(x - 4, y - 6, 8, 6, '#d42a2a'); P(x - 2, y - 4, '#ffd24a'); P(x + 1, y - 3, '#ffd24a'); R(x, y - 6 - pop, 1, pop, '#c8c8c8'); R(x - 2, y - 10 - pop, 4, 4, '#f8f0e0'); P(x, y - 8 - pop, '#ff3a3a'); P(x - 1, y - 9 - pop, '#111'); P(x + 1, y - 9 - pop, '#111'); R(x - 1, y - 12 - pop, 3, 2, '#2a9a4a'); P(x, y - 13 - pop, '#ffd24a'); break; }
    case 'top': { const k = Math.floor(S.t * 12) % 3, cs = ['#d42a2a', '#ffd24a', '#2a5ad8']; R(x - 3, y - 5, 7, 1, cs[k]); R(x - 3, y - 4, 7, 1, cs[(k + 1) % 3]); R(x - 2, y - 3, 5, 1, cs[(k + 2) % 3]); R(x - 1, y - 2, 3, 1, cs[k]); P(x, y - 1, '#555'); R(x, y - 7, 1, 2, '#8a5a2a'); break; }
    case 'drum': R(x - 4, y - 5, 8, 5, '#d42a2a'); for (let i = 0; i < 8; i++) P(x - 4 + i, y - 3 + (i & 1), '#ffffff'); R(x - 4, y - 6, 8, 1, '#ffd24a'); R(x - 4, y - 1, 8, 1, '#ffd24a'); P(x - 3, y - 8 + (hit > 0.5 ? 1 : 0), '#8a5a2a'); P(x + 3, y - 8, '#8a5a2a'); break;
    case 'dino': R(x - 4, y - 4, 7, 3, '#3aa84a'); R(x + 2, y - 8, 2, 4, '#3aa84a'); R(x + 2, y - 9, 4, 2, '#3aa84a'); P(x + 4, y - 9, '#111'); R(x - 6, y - 3, 2, 1, '#3aa84a'); P(x - 2, y - 5, '#ffd24a'); P(x, y - 5, '#ffd24a'); P(x - 3, y - 1, '#2a7a3a'); P(x + 1, y - 1, '#2a7a3a'); break;
    case 'doll': R(x - 3, y - 5, 6, 5, '#a04ad8'); R(x - 2, y - 9, 4, 4, '#f2c8a0'); R(x - 3, y - 10, 6, 2, '#d86a2a'); P(x - 3, y - 8, '#d86a2a'); P(x + 2, y - 8, '#d86a2a'); P(x - 1, y - 7, '#111'); P(x + 1, y - 7, '#111'); P(x, y - 3, '#ffffff'); break;
    case 'rocket': R(x - 1, y - 11, 3, 9, '#e8e8f0'); P(x, y - 12, '#d42a2a'); R(x - 1, y - 11, 3, 1, '#d42a2a'); R(x - 3, y - 4, 2, 2, '#d42a2a'); R(x + 2, y - 4, 2, 2, '#d42a2a'); P(x, y - 8, '#3ac8ff'); break;
    case 'ball': { const k = Math.floor(S.t * 3) & 1; circle(x, y - 3, 3, k ? '#d42a2a' : '#2a5ad8'); R(x - 3, y - 3, 7, 1, '#ffffff'); P(x - 1, y - 5, '#ffffff'); break; }
    case 'blocks': R(x - 5, y - 4, 4, 4, '#d42a2a'); R(x - 1, y - 4, 4, 4, '#2a5ad8'); R(x - 3, y - 8, 4, 4, '#3aa84a'); P(x - 4, y - 3, '#fff'); P(x, y - 3, '#fff'); P(x - 2, y - 7, '#fff'); break;
  }
}
const SHELF_TOYS = ['bear', 'tablet', 'duck', 'pegs', 'bunny', 'horse', 'robot', 'jack', 'dino', 'top', 'drum', 'doll', 'rocket'];
const FLOOR_KINDS = ['bear', 'duck', 'top', 'robot', 'drum', 'ball', 'blocks', 'horse', 'rocket', 'doll', 'dino', 'bunny'];
S.shelfX = 0;
function drawShelf(bd) {
  // shelf with the toy train along the top of the room
  R(0, 26, W, 3, '#7a4a2a'); R(0, 26, W, 1, '#a06a3a'); R(0, 25, W, 1, '#9a9aa6');
  for (let x = 30; x < W; x += 64) R(x, 29, 2, 4, '#5a3418');
  const N = SHELF_TOYS.length + 1, span = N * 24, L = W + span + 20;
  for (let i = 0; i < N; i++) {
    const x = Math.round((((S.shelfX - i * 24) % L) + L) % L - 30); if (x < -14 || x > W + 14) continue;
    if (i === 0) {
      R(x - 9, 13, 6, 8, '#2a5ad8'); R(x - 10, 12, 8, 1, '#1a1a1a'); P(x - 7, 15, '#ffe680'); R(x - 3, 16, 11, 5, '#d42a2a'); R(x + 5, 12, 2, 4, '#1a1a1a'); P(x + 1, 15, '#ffd24a'); P(x + 8, 19, '#ffd24a'); P(x + 9, 20, '#ffd24a');
      R(x - 7, 21, 3, 3, '#1a1a1a'); R(x - 1, 21, 3, 3, '#1a1a1a'); R(x + 4, 21, 3, 3, '#1a1a1a');
      continue;
    }
    R(x - 9, 20, 18, 3, ['#d42a2a', '#2a5ad8', '#ffd24a', '#2a9a4a'][i % 4]); R(x - 9, 20, 18, 1, '#ffffff33');
    P(x - 6, 23, '#1a1a1a'); P(x - 5, 23, '#1a1a1a'); P(x + 4, 23, '#1a1a1a'); P(x + 5, 23, '#1a1a1a'); R(x + 9, 22, 6, 1, '#555');
    toy(SHELF_TOYS[i - 1], x, 20);
  }
  // swag of lights under the shelf: a second little equalizer, low notes on the left
  for (let x = 0; x < W; x++) P(x, 30 + Math.round(5 * Math.sin(((x % 48) / 48) * Math.PI)), '#0f3a1e');
  for (let i = 0; i < 32; i++) {
    const x = 6 + i * 12, y = 31 + Math.round(5 * Math.sin((((x % 48) / 48)) * Math.PI)), b = Math.floor(i / 32 * bd.length);
    const on = S.playing ? bd[b] > 0.3 + 0.5 * (((i * 37) % 10) / 10) : ((S.t + i * 0.37) % 3) < 2;
    const c = on ? C.lights[i % 5] : C.dim[i % 5];
    R(x, y + 1, 1, 2, c); P(x, y, '#2a2a2a');
    if (on) { g.globalAlpha = 0.35; R(x - 1, y + 1, 3, 3, c); g.globalAlpha = 1; }
  }
}

/* ---------- walls, floor and rug ---------- */
function drawRoom() {
  R(0, 0, W, WALL, C.wall);
  for (let x = 0; x < W; x += 12) R(x, 0, 4, WALL, C.wall2);
  for (let y = 44; y < WALL - 8; y += 24) for (let x = 8; x < W; x += 24) { P(x, y, C.trim); P(x - 1, y + 1, C.wallD); P(x + 1, y + 1, C.wallD); P(x, y + 2, C.trim); }
  R(0, 0, W, 3, C.trim); R(0, 3, W, 1, C.wallD);
  R(0, WALL - 5, W, 5, '#f0e6d2'); R(0, WALL - 5, W, 1, '#ffffff'); R(0, WALL - 1, W, 1, '#b8a88a');
  for (let y = WALL; y < H; y += 6) { R(0, y, W, 6, ((y / 6) & 1) ? '#5a3a22' : '#553620'); R(0, y + 5, W, 1, '#3e2614'); for (let x = ((y * 7) % 48); x < W; x += 48) R(x, y, 1, 5, '#3e2614'); }
  const cx = 196, cy = 197, rx = 150, ry = 17;
  for (let dy = -ry; dy <= ry; dy++) { const w = Math.round(rx * Math.sqrt(1 - (dy / ry) ** 2)); R(cx - w, cy + dy, w * 2, 1, C.rug2); }
  for (let dy = -ry + 3; dy <= ry - 3; dy++) { const w = Math.round((rx - 8) * Math.sqrt(1 - (dy / (ry - 3)) ** 2)); R(cx - w, cy + dy, w * 2, 1, C.rug); }
  for (let a = 0; a < Math.PI * 2; a += 0.06) P(cx + Math.cos(a) * (rx - 5), cy + Math.sin(a) * (ry - 2), C.trim);
}

/* ---------- outside: night sky, snow, the sleigh, reindeer, carolers ---------- */
const SKY = []; for (let y = 0; y <= WALL; y++) SKY[y] = mix('#081028', '#30407e', clamp((y - 30) / 90, 0, 1));
const STARS = []; for (let i = 0; i < 34; i++) STARS.push({ x: 10 + rnd() * 124, y: 32 + rnd() * 60, ph: rnd() * 6 });
const SNOW = []; for (let i = 0; i < 70; i++) SNOW.push({ x: 8 + rnd() * 130, y: 30 + rnd() * 122, v: 7 + rnd() * 10, ph: rnd() * 6 });
function pine(x, base, h) { for (let k = 0; k < h; k++) { const w = Math.round(k * 0.4); R(x - w, base - h + k, w * 2 + 1, 1, '#0d2a26'); if (k % 4 === 3) P(x - w, base - h + k, '#e8f0ff'); } R(x, base, 1, 2, '#2a1a10'); }
function drawOutside(x0, y0, x1, y1, gy, front) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  for (let y = y0; y < y1; y++) R(x0, y, x1 - x0, 1, SKY[clamp(y, 0, WALL)]);
  STARS.forEach((s) => { if (Math.sin(S.t * 2 + s.ph) > -0.3) P(s.x, s.y, '#ffffff'); });
  circle(68, 46, 5, '#f4f0d8'); P(66, 45, '#d8d4bc'); P(69, 48, '#d8d4bc'); skyExtras(x0, x1);
  for (let x = x0; x < x1; x++) { const h = gy - 6 + Math.round(Math.sin(x * 0.07) * 2); R(x, h, 1, y1 - h, '#c8d6f0'); }
  pine(24, gy - 5, 14); pine(40, gy - 4, 10); pine(108, gy - 5, 16); pine(120, gy - 4, 11);
  // a neighbour's house
  R(52, gy - 14, 16, 10, '#3a2a3a'); for (let k = 0; k < 6; k++) R(51 + k, gy - 15 - k, 18 - k * 2, 1, '#e8f0ff');
  R(55, gy - 11, 3, 3, Math.sin(S.t * 3) > 0 ? '#ffe080' : '#ffc040'); R(62, gy - 11, 3, 3, '#ffe080');
  for (let x = x0; x < x1; x++) R(x, gy, 1, y1 - gy, '#e8f0ff');
  if (front) front();
  SNOW.forEach((f) => P(f.x + Math.sin(S.t + f.ph) * 2, f.y, '#ffffff'));
  g.restore();
}
function snowThink(dt) { SNOW.forEach((f) => { f.y += f.v * dt; if (f.y > 152) { f.y = 30; f.x = 8 + rnd() * 130; } }); }

function deerSprite(x, y, dir, eat, f, k) {
  k = k || 1; g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir * k, k);
  const b = '#8a5a32';
  R(-5, -8, 9, 4, b); R(-4, -4, 7, 1, '#c8a07a'); P(-6, -8, '#f4f0ea');
  const l = f ? 1 : 0; R(-5 + l, -4, 1, 4, b); R(-2 - l, -4, 1, 4, b); R(1 + l, -4, 1, 4, b); R(3 - l, -4, 1, 4, b);
  R(3, -11, 2, 4, b);
  if (eat) { R(4, -5, 3, 2, b); P(7, -4, '#1a1a1a'); R(4, -8, 1, 3, '#d8c8a0'); }
  else { R(4, -12, 3, 2, b); P(7, -11, '#1a1a1a'); P(5, -12, '#111'); R(4, -15, 1, 3, '#d8c8a0'); P(3, -16, '#d8c8a0'); P(5, -16, '#d8c8a0'); P(6, -15, '#d8c8a0'); }
  g.restore();
}
function tinyElf(x, y, dir, f, arm) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1);
  R(-1, -2, 1, 2, '#f4f0ea'); R(1, -2, 1, 2, '#f4f0ea'); if (f) P(0, -1, '#f4f0ea');
  R(-2, -5, 4, 3, '#2a9a4a'); R(-1, -7, 3, 2, '#f2c8a0'); P(2, -7, '#f2c8a0'); R(-1, -9, 3, 2, '#d42a2a'); P(-2, -9, '#d42a2a'); P(-3, -8, '#ffffff');
  if (arm) { P(2, -6, '#2a9a4a'); P(3, -7, '#f2c8a0'); }
  g.restore();
}
function startSleigh() { if (S.sleigh) return false; S.sleigh = { x: -60, t: 0 }; toast('\u{1F6F7} A sleigh is flying past the window!'); }
function sleighDraw() {
  const s = S.sleigh; if (!s) return;
  const x = Math.round(s.x), y = Math.round(50 + Math.sin(s.t * 2.2) * 3);
  for (let k = 1; k < 8; k++) { if ((k + Math.floor(s.t * 8)) % 2) P(x - k * 4, y + 2 + Math.round(Math.sin((s.t - k * 0.15) * 2.2) * 3) - Math.round(Math.sin(s.t * 2.2) * 3), '#ffe680'); }
  R(x, y, 9, 3, '#c42a2a'); R(x - 1, y + 3, 11, 1, '#ffd24a'); P(x + 10, y + 2, '#ffd24a'); R(x + 2, y - 3, 3, 3, '#d42a2a'); P(x + 3, y - 4, '#ffffff'); P(x + 4, y - 2, '#ffffff'); R(x + 5, y - 2, 3, 2, '#8a5a2a');
  R(x + 9, y, 32, 1, '#ffd24a');
  for (let i = 0; i < 4; i++) {
    const rx = x + 14 + i * 7, ry = y - 2 + Math.round(Math.sin(s.t * 8 + i)), f = Math.floor(s.t * 8 + i) % 2;
    R(rx, ry, 5, 2, '#8a5a32'); R(rx + 5, ry - 2, 2, 2, '#8a5a32'); P(rx + 5, ry - 3, '#d8c8a0'); P(rx + 6, ry - 4, '#d8c8a0'); P(rx + 4, ry - 4, '#d8c8a0');
    P(rx + (f ? 0 : 1), ry + 2, '#8a5a32'); P(rx + (f ? 4 : 3), ry + 2, '#8a5a32');
  }
}
function startDeer() { if (S.deer) return false; S.deer = { x: 92, st: 'walk', t: 0, ex: 6, est: 'wait', thrown: 0, carrots: [] }; toast('\u{1F98C} A reindeer is wandering by. The elves have carrots!'); }
function deerThink(dt) {
  const d = S.deer; if (!d) return; d.t += dt; const gy = 99;
  if (d.st === 'walk') { d.x -= 9 * dt; if (d.x < -16) { S.deer = null; return; } }
  else if (d.st === 'eat') { d.et -= dt; if (d.et < 0) { d.st = 'walk'; } }
  if (d.est === 'wait' && d.x < 78) { d.est = 'in'; }
  if (d.est === 'in') { d.ex += 12 * dt; if (d.ex >= 28) d.est = 'throw'; }
  if (d.est === 'throw') {
    d.tt = (d.tt || 0) + dt;
    if (d.thrown < 2 && d.tt > 0.6 + d.thrown * 1.4) { d.thrown++; const tx = d.x - 1; d.carrots.push({ x: d.ex + 3, y: gy - 7, vx: (tx - d.ex - 3) / 0.9, vy: -34, t: 0 }); if (d.thrown === 1) sayAt(WIN.x0 + 26, WIN.y1 - 10, 'Here, reindeer! Carrots!', 2.2); }
    if (d.thrown >= 2 && d.tt > 4.5) d.est = 'out';
  }
  if (d.est === 'out') { d.ex -= 14 * dt; if (d.ex < -6) d.est = 'gone'; }
  d.carrots.forEach((c) => { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 76 * dt; if (c.y >= gy - 1 && !c.done) { c.done = true; c.y = gy - 1; c.vx = 0; c.vy = 0; if (Math.abs(c.x - d.x) < 14) { d.st = 'eat'; d.et = 2.2; c.gone = true; sayAt(WIN.x0 + 40, WIN.y1 - 12, 'Munch munch!', 1.6); } } });
  d.carrots = d.carrots.filter((c) => !c.gone);
}
function deerDraw() {
  const d = S.deer; if (!d) return; const gy = 99;
  deerSprite(d.x, gy, -1, d.st === 'eat', Math.floor(d.t * 6) % 2 && d.st === 'walk');
  if (d.est !== 'wait' && d.est !== 'gone') tinyElf(d.ex, gy, d.est === 'out' ? -1 : 1, Math.floor(d.t * 8) % 2 && d.est !== 'throw', d.est === 'throw');
  d.carrots.forEach((c) => { R(c.x, c.y, 2, 1, '#ff8a1a'); P(c.x - 1, c.y, '#3aa84a'); });
}

/* carolers: walk past the window, knock, the door opens and they sing */
const CAR_COATS = ['#2a5ad8', '#7a1e22', '#2a7a3a', '#5a2a7a', '#8a5a2a'], CAR_SCARF = ['#ffd24a', '#d42a2a', '#f4f0ea', '#3ac8d8', '#ff8ab0'];
function startCarolers() {
  if (S.car || S.party) return false;
  const key = pick(CAROL_KEYS);
  S.car = { ph: 'walk', x: -12, t: 0, key, li: 0, next: 0, people: [0, 1, 2].map((i) => ({ coat: pick(CAR_COATS), scarf: pick(CAR_SCARF), hat: i, skin: pick(['#f2c8a0', '#d8a47a', '#a8744a', '#f4d8b8']) })) };
  toast('\u{1F3B6} Carolers are coming up the walk');
}
function carolerSprite(x, y, p, k, sing, f) {
  const Rk = (a, b, w, h, c) => R(x + a * k, y + b * k, w * k, h * k, c);
  Rk(-2 + (f ? 1 : 0), -1, 2, 1, '#2a1a10'); Rk(1 - (f ? 1 : 0), -1, 2, 1, '#2a1a10');
  Rk(-3, -9, 6, 8, p.coat); Rk(-3, -2, 6, 1, mix(p.coat, '#000000', 0.3));
  Rk(-2, -10, 5, 1, p.scarf); Rk(-2, -9, 1, 2, p.scarf);
  Rk(-2, -13, 4, 3, p.skin); Rk(1, -12, 1, 1, '#2a1a10'); Rk(0, -11, 1, 1, sing ? '#6a1a1a' : p.skin);
  if (p.hat === 0) { Rk(-2, -16, 4, 3, '#1a1a1a'); Rk(-3, -14, 6, 1, '#1a1a1a'); Rk(-2, -14, 4, 1, '#7a1e22'); }
  else if (p.hat === 1) { Rk(-3, -15, 6, 2, '#e8e0d0'); Rk(-3, -13, 1, 2, '#e8e0d0'); Rk(-2, -15, 4, 1, p.scarf); }
  else { Rk(-2, -15, 4, 2, p.scarf); Rk(0, -16, 1, 1, '#ffffff'); }
  Rk(0, -7, 3, 2, '#7a1e22'); Rk(1, -7, 1, 1, '#f4f0ea');
}
function carolThink(dt) {
  const c = S.car; if (!c) return; c.t += dt;
  if (c.ph === 'walk') { c.x += 13 * dt; if (c.x > 104) { c.ph = 'knock'; c.t = 0; sayAt(118, 80, 'Knock knock!', 1.4); } }
  else if (c.ph === 'knock') { if (c.t > 1.4) { c.ph = 'open'; c.t = 0; } }
  else if (c.ph === 'open') { S.door = Math.min(1, S.door + dt * 1.2); if (S.door >= 1) { c.ph = 'sing'; c.t = 0; c.next = 0.3; spawnSingers(); } }
  else if (c.ph === 'sing') {
    const lines = CAROLS[c.key]; c.next -= dt;
    if (c.next <= 0) { if (c.li < Math.min(4, lines.length) * 2) { const l = lines[c.li % lines.length]; say(c.people[1 + (c.li % 2 ? 0 : 0)], '♪ ' + l + ' ♪', 2.7); c.li++; c.next = 3; if (c.li === 1) toast('\u{1F3B6} The carolers sing “' + c.key + '”'); } else { c.ph = 'bye'; c.t = 0; say(c.people[1], 'Merry Christmas!', 2.4); } }
  }
  else if (c.ph === 'bye') { if (c.t > 2.4) { c.ph = 'close'; } }
  else if (c.ph === 'close') { S.door = Math.max(0, S.door - dt * 1.2); if (S.door <= 0) S.car = null; }
  if (c.ph === 'sing' || c.ph === 'bye') { c.people.forEach((p, i) => { p.x = [109, 118, 127][i] + Math.round(Math.sin(S.beat * Math.PI + i) * (S.playing ? 1 : 0)); p.y = i === 1 ? 150 : 148; p.h = 34; }); }
}
function carolWindowDraw() {
  const c = S.car; if (!c || c.ph !== 'walk') return;
  c.people.forEach((p, i) => carolerSprite(Math.round(c.x - i * 9), 100, p, 1, false, Math.floor(c.t * 6 + i) % 2));
}

/* ---------- window and front door ---------- */
const CANDLES = [{ x: 20, y: 103, h: 7, c: '#f4f0ea' }, { x: 78, y: 103, h: 7, c: '#f4f0ea' }, { x: 233, y: 83, h: 9, c: '#d42a2a' }, { x: 297, y: 83, h: 9, c: '#d42a2a' }, { x: 262, y: 83, h: 5, c: '#f4f0ea' }, { x: 270, y: 83, h: 6, c: '#2a9a4a' }, { x: 381, y: 163, h: 0, c: '' }];
CANDLES.pop();
CANDLES.forEach((c) => { c.ph = rnd() * 6; });
function candle(c) {
  R(c.x - 1, c.y - c.h, 3, c.h, c.c); P(c.x + 1, c.y - c.h, mix(c.c, '#000000', 0.25)); R(c.x - 2, c.y, 5, 1, '#d4af37');
  const fl = Math.sin(S.t * 13 + c.ph) + Math.sin(S.t * 7.3 + c.ph * 2), fh = Math.max(1, Math.round(2 + S.energy * 2.5 + fl * 0.8));
  const fx = c.x + (fl > 1.2 ? 1 : fl < -1.2 ? -1 : 0);
  glow(c.x, c.y - c.h - 2, 6 + S.energy * 4, C.glow, 0.25 + 0.3 * S.energy);
  for (let k = 0; k < fh; k++) P(k === fh - 1 ? fx : c.x, c.y - c.h - 1 - k, k === 0 ? '#fff4c0' : k < fh - 1 ? '#ffb040' : '#ff6a20');
  P(c.x, c.y - c.h, '#222');
}
function drawWindow() {
  R(10, 30, 78, 78, '#e8e0c8'); R(10, 30, 78, 1, '#ffffff');
  drawOutside(WIN.x0, WIN.y0, WIN.x1, WIN.y1, 99, () => { sleighDraw(); deerDraw(); carolWindowDraw(); sbfDraw(); snowmanDraw(); });
  R(48, WIN.y0, 2, WIN.y1 - WIN.y0, '#e8e0c8'); R(WIN.x0, 68, WIN.x1 - WIN.x0, 2, '#e8e0c8');
  // frost in the corners
  [[WIN.x0, WIN.y0, 1, 1], [WIN.x1 - 1, WIN.y0, -1, 1], [WIN.x0, WIN.y1 - 1, 1, -1], [WIN.x1 - 1, WIN.y1 - 1, -1, -1]].forEach(([x, y, sx, sy]) => { for (let k = 0; k < 5; k++) for (let j = 0; j < 5 - k; j++) if ((k + j) % 2 === 0) P(x + k * sx, y + j * sy, '#ffffffaa'); });
  R(6, 102, 86, 4, '#f0e6d2'); R(6, 106, 86, 1, '#b8a88a');
  // curtains, tied back
  for (let y = 28; y < 122; y++) { const tie = Math.abs(y - 78) < 3 ? 1 : 0, w = y < 78 ? 4 + Math.round((y - 28) * 0.12) : 10 - Math.round((y - 78) * 0.06); R(2, y, w, 1, C.rib[0]); R(96 - w, y, w, 1, C.rib[0]); if (tie) { R(2, y, w, 1, C.trim); R(96 - w, y, w, 1, C.trim); } }
  R(0, 26, 98, 3, '#7a4a2a');
}
function drawDoor() {
  const dw = DOOR.x1 - DOOR.x0, dh = DOOR.y1 - DOOR.y0;
  R(DOOR.x0 - 4, DOOR.y0 - 4, dw + 8, dh + 4, C.trim); R(DOOR.x0 - 4, DOOR.y0 - 4, dw + 8, 1, '#ffffff'); R(DOOR.x0 - 6, DOOR.y0 - 6, dw + 12, 2, C.trim);
  R(DOOR.x0, DOOR.y0, dw, dh, '#1a0c08');
  if (S.door > 0) {
    drawOutside(DOOR.x0, DOOR.y0, DOOR.x1, DOOR.y1, 140, null);
    const c = S.car;
    if (c && (c.ph === 'sing' || c.ph === 'bye' || c.ph === 'open' || c.ph === 'close')) {
      g.save(); g.beginPath(); g.rect(DOOR.x0, DOOR.y0, dw, dh); g.clip();
      const sing = c.ph === 'sing' && S.playing ? ((S.beat % 1) < 0.5) : c.ph === 'sing';
      [0, 2, 1].forEach((i) => { const p = c.people[i]; carolerSprite(p.x || 109 + i * 9, p.y || 150, p, 2, sing && (i === 1 || (S.beatN + i) % 2 === 0), 0); });
      g.restore();
    }
    g.globalAlpha = 0.25 * S.door; R(DOOR.x0 - 6, 150, dw + 12, 3, '#ffe0a0'); g.globalAlpha = 1;
  }
  const pw = Math.round(dw * (1 - S.door * 0.86)), dc = '#5a2414';
  R(DOOR.x0, DOOR.y0, pw, dh, dc); R(DOOR.x0 + pw - 1, DOOR.y0, 1, dh, '#3a160a');
  if (pw > 12) {
    R(DOOR.x0 + 4, DOOR.y0 + 5, pw - 8, 24, '#4a1c0e'); R(DOOR.x0 + 4, DOOR.y0 + 35, pw - 8, 28, '#4a1c0e');
    R(DOOR.x0 + 4, DOOR.y0 + 5, pw - 8, 1, '#6a2a16'); R(DOOR.x0 + 4, DOOR.y0 + 35, pw - 8, 1, '#6a2a16');
    R(DOOR.x0 + pw - 5, 117, 2, 2, '#ffd24a'); P(DOOR.x0 + pw - 5, 119, '#c89a2a');
  }
  if (pw > 24) { // wreath
    const wx = DOOR.x0 + 15, wy = DOOR.y0 + 17;
    for (let a = 0; a < Math.PI * 2; a += 0.18) { P(wx + Math.cos(a) * 7, wy + Math.sin(a) * 7, '#2a8a3a'); P(wx + Math.cos(a) * 6, wy + Math.sin(a) * 6, '#1f6a2a'); P(wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, '#2a8a3a'); }
    for (let k = 0; k < 8; k++) { const a = k * 0.785 + S.t * 0.2; P(wx + Math.cos(a) * 6, wy + Math.sin(a) * 6, (S.beatN + k) % 3 ? '#d42a2a' : '#ffe680'); }
    R(wx - 2, wy + 5, 5, 2, '#d42a2a'); P(wx - 3, wy + 7, '#d42a2a'); P(wx + 3, wy + 7, '#d42a2a'); P(wx - 3, wy + 8, '#d42a2a'); P(wx + 3, wy + 8, '#d42a2a');
  }
  R(DOOR.x0 - 7, 150, dw + 14, 2, '#8a7a6a');
}

/* ---------- fireplace, stockings with kittens, cookies, Santa's chair and gramophone ---------- */
const STOCK = [{ x: 238, kit: '#9a9aa2' }, { x: 253, kit: '#e8913a' }, { x: 279, kit: '#f0ece4' }, { x: 294, kit: '#5a4a3a' }].map((s, i) => ({ ...s, pop: 0, st: 0, t: 0, c: i }));
function popKitten(s) { s = s || pick(STOCK.filter((k) => k.st === 0)); if (!s || s.st) return; s.st = 1; s.t = 0; }
function stockThink(dt) {
  STOCK.forEach((s) => {
    if (!s.st) return; s.t += dt;
    if (s.st === 1) { s.pop = Math.min(1, s.pop + dt * 3); if (s.pop >= 1) { s.st = 2; s.t = 0; sayAt(s.x + 4, 82, pick(['mew!', 'mrrp?', 'meow!', 'mew mew']), 1.6); } }
    else if (s.st === 2) { if (s.t > 2.4) s.st = 3; }
    else { s.pop = Math.max(0, s.pop - dt * 2.5); if (s.pop <= 0) s.st = 0; }
  });
}
function drawStocking(s) {
  const x = s.x, y = 88, body = [C.rib[0], '#2a8a3a', C.rib[0], '#2a5ad8'][s.c];
  R(x - 1, y - 1, 1, 2, '#3a2a1a');
  R(x, y + 3, 8, 9, body); R(x + 2, y + 10, 8, 4, body); R(x + 8, y + 11, 2, 3, '#f4f0ea');
  for (let k = 0; k < 4; k++) P(x + 1 + k * 2, y + 6 + (k & 1) * 2, '#ffffff66');
  if (s.pop > 0) { const k = Math.round(s.pop * 5), kx = x + 2, ky = y + 2 - k; R(kx, ky, 5, k + 1, s.kit); P(kx, ky - 1, s.kit); P(kx + 4, ky - 1, s.kit); if (k > 2) { P(kx + 1, ky + 1, '#2a2'); P(kx + 3, ky + 1, '#2a2'); P(kx + 2, ky + 2, '#f08a9a'); } }
  R(x - 1, y, 10, 3, '#f4f0ea'); R(x - 1, y + 2, 10, 1, '#d8d4cc');
}
function drawFireplace(bd) {
  // chimney breast
  R(228, 29, 76, 121, '#8a4a3a');
  for (let y = 31; y < 150; y += 5) { R(228, y, 76, 1, '#6a3428'); for (let x = 228 + ((y / 5) & 1) * 6; x < 304; x += 12) R(x, y - 4, 1, 4, '#6a3428'); }
  // mantel and garland
  R(224, 84, 84, 4, '#6a3e22'); R(224, 84, 84, 1, '#9a6a3a'); R(226, 88, 80, 1, '#3e2414');
  for (let x = 226; x < 306; x++) { const y = 89 + Math.round(2 * Math.sin(((x - 226) / 20) * Math.PI)); P(x, y, '#2a7a3a'); if (x % 7 === 0) P(x, y + 1, C.lights[(x / 7) % 5 | 0]); }
  // stone surround and opening
  R(242, 104, 48, 46, '#b8b0a4'); R(242, 104, 48, 1, '#d8d0c4');
  for (let y = 108; y < 150; y += 6) R(242, y, 48, 1, '#9a9286');
  R(FB.x0, FB.y0, FB.x1 - FB.x0, FB.y1 - FB.y0, '#120806');
  for (let y = FB.y0 + 2; y < FB.y1; y += 4) R(FB.x0 + 2, y, FB.x1 - FB.x0 - 4, 1, '#2a120c');
  drawFire(bd);
  santaChimneyDraw();
  // hearth
  R(236, 150, 60, 6, '#a89e90'); R(236, 150, 60, 1, '#c8beb0');
  R(248, 146, 36, 4, '#1a1a1a'); for (let x = 249; x < 284; x += 3) R(x, 140, 1, 6, '#2a2a2a'); R(248, 140, 36, 1, '#2a2a2a');
  STOCK.forEach(drawStocking);
}
function drawFire(bd) {
  const dim = S.fireDim;
  R(255, 144, 22, 3, '#5a3418'); R(258, 141, 16, 3, '#6a4020'); P(257, 145, '#ff8a2a');
  for (let i = 0; i < 12; i++) {
    const x = 253 + Math.round(i * 2.3), b = Math.max(bd[(i * 3) % bd.length] || 0, 0.25 + 0.08 * Math.sin(S.t * 3 + i));
    const h = Math.max(1, Math.round((4 + b * 15 + Math.sin(S.t * 11 + i * 1.7) * 3) * dim * (1 - Math.abs(i - 5.5) / 12)));
    for (let k = 0; k < h; k++) { const f = k / h; R(x, 142 - k, 2, 1, f < 0.35 ? '#fff0a0' : f < 0.68 ? '#ffb030' : '#e8401a'); }
  }
  if (S.playing && rnd() < 0.15 * S.energy * dim) EMBERS.push({ x: 258 + rnd() * 16, y: 132, l: 1 });
}
const EMBERS = [];
function embersDraw(dt) { for (let i = EMBERS.length - 1; i >= 0; i--) { const e = EMBERS[i]; e.l -= dt * 0.8; e.y -= 18 * dt; e.x += Math.sin(S.t * 5 + i) * 0.4; if (e.l <= 0 || e.y < FB.y0 + 2) { EMBERS.splice(i, 1); continue; } P(e.x, e.y, e.l > 0.5 ? '#ffd040' : '#ff6a20'); } }
function drawStool() {
  R(STOOL.x - 7, STOOL.top, 14, 2, '#8a5a2a'); R(STOOL.x - 6, STOOL.top + 2, 1, 14, '#6a4020'); R(STOOL.x + 5, STOOL.top + 2, 1, 14, '#6a4020');
  R(STOOL.x - 6, STOOL.top - 1, 9, 1, '#f4f0ea');
  for (let i = 0; i < S.cookies; i++) { R(STOOL.x - 5 + i * 3, STOOL.top - 2, 2, 1, '#c88a4a'); P(STOOL.x - 5 + i * 3, STOOL.top - 2, '#4a2a1a'); }
  R(STOOL.x + 3, STOOL.top - 6, 3, 5, '#c8d8e8'); if (S.milk > 0) R(STOOL.x + 3, STOOL.top - 5, 3, 4, '#fcfcff');
}
function drawChair(sitting) {
  const rk = S.rock, dx = Math.round(rk * 1.5), x = CHAIR.x + dx;
  // rockers
  for (let k = -18; k <= 18; k++) P(CHAIR.x + k, 178 + Math.round((k * k) / 120 - rk * k / 14), '#6a3a1a');
  R(x - 12, 166, 1, 12, '#7a4a22'); R(x + 10, 166, 1, 12, '#7a4a22');
  R(x + 10, 134, 3, 32, '#7a4a22'); for (let y = 138; y < 162; y += 5) R(x + 9, y, 1, 3, '#7a4a22'); R(x + 9, 133, 5, 2, '#9a6a3a');
  R(x - 13, 164, 26, 3, '#8a5a2a'); R(x - 12, 163, 22, 1, C.rib[0]);
  R(x - 12, 154, 2, 10, '#7a4a22'); R(x - 13, 153, 25, 2, '#9a6a3a');
  if (sitting) santaSit(x, CHAIR.seat);
}
function santaSit(x, y) {
  g.save(); g.translate(x, y); g.scale(-1, 1);
  const hum = S.santa.hum > 0;
  R(-1, 0, 12, 4, '#c42a2a'); R(8, 4, 3, 9, '#c42a2a'); R(7, 12, 5, 2, '#1a1a1a');
  R(-3, -12, 10, 13, '#d42a2a'); R(-3, -2, 10, 2, '#f4f0ea'); R(3, -12, 2, 10, '#f4f0ea');
  R(-3, -6, 10, 2, '#1a1a1a'); R(3, -6, 2, 2, '#ffd24a');
  R(5, -10, 3, 6, '#d42a2a'); R(6, -4, 3, 2, '#1a1a1a');
  R(0, -17, 6, 4, '#f2c8a0'); P(5, -16, '#e88a7a'); P(4, -16, '#222');
  R(-1, -14, 8, 4, '#f8f8f8'); R(0, -10, 6, 2, '#f8f8f8'); P(2, -9, '#f8f8f8'); R(2, -14, 4, 1, '#ffffff');
  if (hum) P(4, -13, '#6a1a1a');
  R(-1, -19, 8, 2, '#d42a2a'); R(-3, -20, 5, 2, '#d42a2a'); R(-1, -17, 8, 1, '#f4f0ea'); R(-6, -20, 2, 2, '#ffffff');
  g.restore();
}
function santaStand(x, y, dir, f, pose) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1);
  const s = f ? 1 : 0;
  R(-5 + s, -2, 4, 2, '#1a1a1a'); R(1 - s, -2, 4, 2, '#1a1a1a');
  R(-4 + s, -8, 3, 6, '#c42a2a'); R(1 - s, -8, 3, 6, '#c42a2a');
  R(-6, -18, 12, 11, '#d42a2a'); R(-6, -9, 12, 2, '#f4f0ea'); R(-1, -18, 2, 10, '#f4f0ea');
  R(-6, -13, 12, 2, '#1a1a1a'); R(-1, -13, 3, 2, '#ffd24a');
  R(-8, -17, 2, 7, '#c42a2a'); R(-8, -10, 2, 2, '#1a1a1a');
  if (pose === 'eat') { R(5, -21, 2, 5, '#d42a2a'); R(4, -22, 2, 2, '#1a1a1a'); P(4, -21, '#c88a4a'); }
  else if (pose === 'wave') { R(6, -24, 2, 7, '#d42a2a'); R(6, -26, 2, 2, '#1a1a1a'); }
  else { R(6, -17, 2, 7, '#d42a2a'); R(6, -10, 2, 2, '#1a1a1a'); }
  R(-3, -23, 6, 4, '#f2c8a0'); P(3, -22, '#e88a7a'); P(1, -22, '#222');
  R(-4, -20, 8, 4, '#f8f8f8'); R(-3, -16, 6, 2, '#f8f8f8'); R(0, -20, 4, 1, '#ffffff');
  if (pose === 'eat' && Math.floor(S.t * 6) % 2) P(2, -19, '#6a1a1a');
  R(-4, -26, 8, 3, '#d42a2a'); R(-6, -27, 4, 2, '#d42a2a'); R(-4, -23, 8, 1, '#f4f0ea'); R(-8, -27, 2, 2, '#ffffff');
  g.restore();
}
function drawGramophone() {
  R(347, 164, 32, 2, '#6a4020'); R(349, 166, 2, 14, '#5a3418'); R(375, 166, 2, 14, '#5a3418');
  R(353, 156, 20, 8, '#7a4a2a'); R(353, 156, 20, 1, '#d4af37'); R(353, 163, 20, 1, '#d4af37');
  R(354, 154, 18, 2, '#1a1a1a'); P(355 + Math.floor(S.t * (S.playing ? 14 : 0)) % 16, 154, '#5a5a6a'); P(363, 154, '#d42a2a');
  R(373, 158, 3, 1, '#d4af37'); P(376, 159, '#d4af37');
  // horn: neck up from the box, bell opening toward the room
  for (let i = 0; i <= 13; i++) { const cx = 366 - i * 0.7, cy = 152 - i * 1.1, r = Math.round(1 + i * 0.45); circle(cx, cy, r, i > 11 ? '#5a3a10' : (i % 3 === 0 ? '#e8bc4a' : '#d4a437')); }
  circle(HORN.x, HORN.y, 4, '#3a2408');
}
const RINGS = [], NOTES = [];
function gramoThink(dt) {
  for (let i = RINGS.length - 1; i >= 0; i--) { const r = RINGS[i]; r.r += 26 * dt; if (r.r > 46) RINGS.splice(i, 1); }
  for (let i = NOTES.length - 1; i >= 0; i--) { const n = NOTES[i]; n.l -= dt * 0.35; n.x += n.vx * dt; n.y += n.vy * dt; if (n.l <= 0) NOTES.splice(i, 1); }
}
function gramoDraw() {
  RINGS.forEach((r) => { g.globalAlpha = clamp(1 - r.r / 46, 0, 1) * 0.8; for (let a = Math.PI * 0.95; a < Math.PI * 1.6; a += 1.2 / Math.max(4, r.r)) P(HORN.x + Math.cos(a) * r.r, HORN.y + Math.sin(a) * r.r * 0.9, r.c); });
  g.globalAlpha = 1;
  NOTES.forEach((n) => { g.globalAlpha = Math.min(1, n.l * 2); const x = Math.round(n.x + Math.sin(S.t * 3 + n.ph) * 2), y = Math.round(n.y); R(x, y + 3, 2, 2, n.c); R(x + 1, y, 1, 3, n.c); if (n.two) { R(x + 4, y + 3, 2, 2, n.c); R(x + 5, y, 1, 3, n.c); R(x + 1, y, 5, 1, n.c); } else P(x + 2, y + 1, n.c); });
  g.globalAlpha = 1;
}
function fishLamp() {
  const x = 58, b = 172, gl = 0.5 + 0.5 * Math.min(1, S.energy);
  glow(x, b - 42, 26, C.glow, 0.22 + 0.25 * gl);
  R(x - 7, b - 2, 15, 2, '#3a2a1a'); R(x - 5, b - 3, 11, 1, '#5a4a3a');
  // an orange fish standing on its tail, holding up the lamp
  R(x - 4, b - 6, 9, 3, '#e8913a'); P(x - 5, b - 7, '#e8913a'); P(x + 5, b - 7, '#e8913a'); R(x - 1, b - 8, 3, 2, '#e8913a');
  for (let k = 0; k < 22; k++) { const w = Math.round(4 * Math.sin((k / 22) * Math.PI)) + 1; R(x - w, b - 9 - k, w * 2 + 1, 1, k % 4 === 1 ? '#ffb060' : '#ee8a2a'); }
  P(x - 5, b - 20, '#ffb060'); P(x - 6, b - 21, '#ffb060'); P(x + 5, b - 18, '#ffb060'); P(x + 6, b - 19, '#ffb060');
  P(x + 1, b - 26, '#ffffff'); P(x + 2, b - 26, '#1a1a1a'); R(x - 1, b - 31, 3, 1, '#c4621f');
  R(x, b - 41, 1, 10, '#d4af37');
  for (let k = 0; k < 10; k++) { const w = 4 + Math.round(k * 0.6); R(x - w, b - 52 + k, w * 2 + 1, 1, k % 3 === 0 ? mix(C.rib[0], '#ffffff', 0.2) : C.rib[0]); }
  for (let i = -10; i <= 10; i += 2) P(x + i, b - 42 + ((i / 2) & 1), C.trim);
  g.globalAlpha = 0.6 * gl; R(x - 6, b - 41, 13, 1, '#fff4c0'); g.globalAlpha = 1;
}
function elfHole() { const x = 204, y = WALL - 1; R(x, y - 9, 8, 9, '#2a1a10'); R(x + 1, y - 10, 6, 1, '#2a1a10'); const open = S.hole > 0; if (!open) { R(x + 1, y - 8, 6, 8, '#2a8a3a'); P(x + 5, y - 4, '#ffd24a'); } else { R(x + 1, y - 8, 2, 8, '#2a8a3a'); g.globalAlpha = 0.5; R(x + 3, y - 8, 4, 8, '#ffe0a0'); g.globalAlpha = 1; } }

/* ---------- Santa: rocks in his chair, sometimes pops up the chimney to come down it for cookies ---------- */
S.santa = { st: 'chair', x: CHAIR.x, y: 176, t: 0, hum: 0, dir: -1 };
function startSanta() {
  const s = S.santa; if (s.st !== 'chair') return;
  if (S.cookies < 1) { taskCookies(); toast('\u{1F36A} The elves are fetching fresh cookies first'); S.santaNext = 12; return; }
  s.st = 'poof'; s.t = 0; say({ x: CHAIR.x, y: 136, h: 0 }, 'Back in a jiffy! Ho ho!', 2);
  toast('\u{1F385} Santa is heading up to the roof…'); S.santaNext = 80 + rnd() * 60;
}
function santaThink(dt) {
  const s = S.santa; s.t += dt; s.hum = Math.max(0, s.hum - dt);
  S.rock = s.st === 'chair' ? Math.sin(S.t * (S.playing ? Math.PI * S.bpm / 120 : 1.6)) * (S.playing ? 0.6 + S.energy * 0.6 : 0.4) : Math.max(-1, Math.min(1, S.rock * 0.95));
  if (s.st === 'chair') { if (s.t > 12 && rnd() < dt / 8) { s.t = 0; s.hum = 2.6; say({ x: CHAIR.x - 2, y: 142, h: 0 }, pick(['Ho ho ho!', 'Merry Christmas!', '♪ Jingle bells... ♪', 'What a lovely tune!', '♪ Deck the halls... ♪', 'Mmm, I smell cookies.']), 2.6); } }
  else if (s.st === 'poof') { if (s.t < 0.6) sparkle(CHAIR.x + rnd() * 10 - 5, 150 + rnd() * 12, pick(['#ffffff', '#ffd24a', '#ff4a3a']), 1); if (s.t > 0.8) { s.st = 'roof'; s.t = 0; } }
  else if (s.st === 'roof') { if (s.t > 2.2) { s.st = 'down'; s.t = 0; s.y = FB.y0 - 4; S.fireDim = 0.12; for (let i = 0; i < 6; i++) PUFFS.push({ x: 258 + rnd() * 16, y: 132 + rnd() * 6, vx: (rnd() - 0.5) * 10, r: 2, l: 1.2 }); sayAt(266, 108, 'Ho ho ho!', 1.8); } }
  else if (s.st === 'down') { s.y += 22 * dt; if (s.y >= FB.y1 - 2) { s.y = FB.y1 - 2; s.st = 'out'; s.t = 0; s.x = 266; } }
  else if (s.st === 'out') { if (walkTo(s, 266, 178, 16, dt)) { s.st = 'toCookies'; } }
  else if (s.st === 'toCookies') { if (walkTo(s, STOOL.x - 10, 180, 16, dt)) { s.st = 'eat'; s.t = 0; s.dir = 1; s.bites = 0; } }
  else if (s.st === 'eat') {
    if (s.t > 0.9 && (S.cookies > 0 || S.milk > 0)) { s.t = 0; if (S.cookies > 0) { S.cookies--; say(s, pick(['Nom!', 'Mmm!', 'Delicious!']), 0.9); } else { S.milk = 0; say(s, 'Gulp! Ahh.', 1.2); } }
    else if (s.t > 1.4 && S.cookies <= 0 && S.milk <= 0) { s.st = 'thanks'; s.t = 0; say(s, 'Ho ho ho! Merry Christmas!', 2.4); }
  }
  else if (s.st === 'thanks') { if (s.t > 2.2) s.st = 'toChair'; }
  else if (s.st === 'toChair') { if (walkTo(s, CHAIR.x, 180, 14, dt)) { s.st = 'chair'; s.t = 0; } }
  if (s.st !== 'down' && s.st !== 'roof') S.fireDim = Math.min(1, S.fireDim + dt * 0.25);
}
function walkTo(o, tx, ty, sp, dt) { const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy); o.wt = (o.wt || 0) + dt; if (Math.abs(dx) > 0.3) o.dir = dx > 0 ? 1 : -1; if (d <= sp * dt || d < 0.5) { o.x = tx; o.y = ty; return true; } o.x += dx / d * sp * dt; o.y += dy / d * sp * dt; return false; }
function santaChimneyDraw() { const s = S.santa; if (s.st !== 'down') return; g.save(); g.beginPath(); g.rect(FB.x0, FB.y0, FB.x1 - FB.x0, FB.y1 - FB.y0); g.clip(); santaStand(266, s.y, 1, 0, 'wave'); g.restore(); }
function santaWalking() { const s = S.santa; return ['out', 'toCookies', 'eat', 'thanks', 'toChair'].includes(s.st); }

/* ---------- nutcrackers ---------- */
const NUTK = [
  { coat: '#d42a2a', pants: '#2a3a8a', beard: '#f4f4f4', hat: 'shako' },
  { coat: '#2a5ad8', pants: '#f4f0ea', beard: '#2a1a10', hat: 'crown' },
  { coat: '#2a8a3a', pants: '#1a1a1a', beard: '#b8b8c0', hat: 'helmet' },
  { coat: '#7a3ab8', pants: '#c42a2a', beard: '#f4f4f4', hat: 'bear' }
];
const NUTS = [{ x: 84, y: 190, kind: 0 }, { x: 140, y: 206, kind: 1 }, { x: 224, y: 192, kind: 2 }, { x: 288, y: 208, kind: 3 }].map((n) => ({ ...n, chomp: 0, shells: [], h: 32 }));
function nutSprite(n) {
  const x = n.x, y = n.y - nutHop(n, NUTS.indexOf(n)), K = NUTK[n.kind], gold = '#ffd24a';
  n.shells.forEach(([dx, dy]) => P(x + dx, y + dy, '#c8a070'));
  R(x - 5, y - 2, 10, 2, '#2a1a10');
  R(x - 4, y - 5, 3, 3, '#111'); R(x + 1, y - 5, 3, 3, '#111');
  R(x - 3, y - 11, 2, 6, K.pants); R(x + 1, y - 11, 2, 6, K.pants);
  R(x - 4, y - 18, 8, 7, K.coat); R(x - 4, y - 13, 8, 1, '#1a1a1a'); P(x, y - 16, gold); P(x, y - 14, gold); R(x - 5, y - 18, 2, 1, gold); R(x + 3, y - 18, 2, 1, gold);
  R(x - 5, y - 17, 1, 5, K.coat); R(x + 4, y - 17, 1, 5, K.coat); P(x - 5, y - 12, '#f4d8b8'); P(x + 4, y - 12, '#f4d8b8');
  const open = n.chomp > 0 && Math.floor(S.t * 10) % 2 ? 2 : 0;
  R(x - 3, y - 23, 6, 4, '#f4d8b8'); P(x - 2, y - 22, '#111'); P(x + 1, y - 22, '#111'); P(x - 2, y - 21, '#f08a8a'); P(x + 1, y - 21, '#f08a8a'); P(x, y - 21, '#e8b898');
  if (open) R(x - 2, y - 19, 4, open, '#3a0a0a');
  R(x - 3, y - 19 + open, 6, 2, K.beard); P(x - 4, y - 22, K.beard); P(x + 3, y - 22, K.beard); P(x - 1, y - 19 + open, '#ffffff'); P(x + 1, y - 19 + open, '#ffffff');
  if (K.hat === 'shako') { R(x - 3, y - 29, 6, 6, '#1a1a1a'); R(x - 1, y - 27, 2, 2, gold); R(x - 4, y - 24, 8, 1, '#1a1a1a'); P(x, y - 30, '#d42a2a'); }
  else if (K.hat === 'crown') { R(x - 3, y - 26, 6, 2, gold); P(x - 3, y - 27, gold); P(x, y - 27, gold); P(x + 2, y - 27, gold); P(x - 1, y - 25, '#d42a2a'); P(x + 1, y - 25, '#2a8a3a'); }
  else if (K.hat === 'helmet') { R(x - 3, y - 26, 6, 3, '#c8c8d0'); P(x - 2, y - 26, '#ffffff'); R(x - 1, y - 30, 2, 4, '#d42a2a'); P(x + 1, y - 31, '#d42a2a'); }
  else { R(x - 4, y - 31, 8, 8, '#1a1a1a'); P(x - 2, y - 30, '#3a3a3a'); P(x + 1, y - 28, '#3a3a3a'); R(x - 4, y - 24, 8, 1, gold); }
}

/* ---------- elves ---------- */
const ELF_COLS = [['#2a9a4a', '#d42a2a'], ['#d42a2a', '#2a9a4a'], ['#3a7ad8', '#f4f0ea'], ['#2a9a4a', '#ffd24a'], ['#8a3ad8', '#3aa84a']];
const ELVES = [], TOYS = [];
function exitPt() {
  const r = rnd();
  if (r < 0.28) return { x: -8, y: 184 + rnd() * 22 };
  if (r < 0.5) return { x: 392, y: 186 + rnd() * 22 };
  if (r < 0.75) return { x: 208, y: 152, hole: 1 };
  return { x: TX + (rnd() < 0.5 ? -27 : 27), y: 160, tree: 1 };
}
function floorPt() { return { x: 20 + rnd() * 330, y: 184 + rnd() * 24 }; }
function treeSpot() { return { x: TX - 30 + rnd() * 60, y: 184 + rnd() * 5 }; }
function spawnElf(plan, from, force) {
  if (ELVES.length >= (force ? 13 : 7)) return null;
  from = from || exitPt(); const [col, hat] = pick(ELF_COLS);
  const e = { x: from.x, y: from.y, dir: from.x < 190 ? 1 : -1, col, hat, plan, i: 0, w: 0, wt: rnd() * 2, pose: 'idle', carry: null, h: 15, box: pick(BOXC), home: from };
  plan.push({ go: [from.x, from.y] });
  if (from.hole) S.hole = 1.2;
  ELVES.push(e); return e;
}
function elfThink(e, dt) {
  const s = e.plan[e.i]; if (!s) { e.dead = true; if (e.home.hole) S.hole = 1.2; return; }
  if (s.go) { e.pose = 'walk'; if (walkTo(e, s.go[0], s.go[1], s.sp || 24, dt)) e.i++; }
  else if (s.wait != null) { e.pose = s.pose || 'idle'; if (s.dir) e.dir = s.dir; if (s.tick) s.tick(e, dt); e.w += dt; if (e.w >= s.wait) { e.w = 0; e.i++; } }
  else { if (s.fn) s.fn(e); e.i++; }
}
function elfSprite(e) {
  const x = Math.round(e.x), y = Math.round(e.y);
  g.save(); g.translate(x, y); if (e.dir < 0) g.scale(-1, 1);
  const f = e.pose === 'walk' ? Math.floor(e.wt * 9) % 2 : 0, hop = ((e.pose === 'sing' && S.playing) || e.conga) && ((S.playing ? S.beat : S.t * 2) % 1) < 0.3 ? -1 : 0;
  g.translate(0, hop);
  R(-3 + f, -1, 3, 1, '#3a1a0a'); P(-4 + f, -2, '#3a1a0a'); R(1 - f, -1, 3, 1, '#3a1a0a'); P(4 - f, -2, '#3a1a0a');
  R(-2 + f, -4, 1, 3, '#f4f0ea'); P(-2 + f, -3, '#d42a2a'); R(1 - f, -4, 1, 3, '#f4f0ea'); P(1 - f, -3, '#d42a2a');
  R(-3, -8, 7, 4, e.col); P(-3, -4, e.col); P(-1, -4, e.col); P(1, -4, e.col); P(3, -4, e.col);
  R(-3, -6, 7, 1, '#1a1a1a'); P(0, -6, '#ffd24a');
  R(-2, -11, 4, 3, '#f2c8a0'); P(2, -10, '#f2c8a0'); P(3, -11, '#f2c8a0'); P(-3, -10, '#f2c8a0');
  P(1, -10, '#111'); P(1, -9, e.pose === 'sing' ? '#6a1a1a' : '#f08a8a');
  R(-2, -12, 4, 1, '#f4f0ea'); R(-2, -14, 4, 2, e.hat); R(-4, -14, 2, 1, e.hat); P(-5, -13, e.hat); P(-6, -13, '#ffffff');
  const beatDown = S.playing ? (S.beat % 1) < 0.35 : Math.floor(S.t * 3) % 2 === 0;
  if (e.pose === 'hammer') { R(3, -7, 1, 2, '#f2c8a0'); if (beatDown) { R(4, -4, 1, 3, '#8a5a2a'); R(3, -2, 3, 2, '#7a7a8a'); } else { R(4, -10, 1, 4, '#8a5a2a'); R(3, -11, 3, 2, '#7a7a8a'); } }
  else if (e.pose === 'sing') { P(-4, -8, e.col); P(-5, -9, '#f2c8a0'); P(4, -8, e.col); P(5, -9, '#f2c8a0'); }
  else if (e.pose === 'feed') { R(4, -8, 3, 1, e.col); P(7, -8, '#f2c8a0'); P(8, -9, '#8a5a2a'); }
  else if (e.pose === 'sweep') { const sw = Math.round(Math.sin(S.t * 10) * 2); for (let k = 0; k < 7; k++) P(2 + k + (k > 4 ? sw : 0), -7 + k, '#8a5a2a'); R(7 + sw, -1, 4, 1, '#d8b44a'); R(7 + sw, 0, 4, 1, '#b8943a'); }
  else if (e.pose === 'lift' || e.carry) { R(-3, -11, 1, 3, e.col); R(3, -11, 1, 3, e.col); P(-3, -12, '#f2c8a0'); P(3, -12, '#f2c8a0'); }
  else { P(-4, -7, e.col); P(4, -7, e.col); }
  g.restore();
  if (e.carry === 'present') { const by = y - 19 + hop; R(x - 3, by, 7, 5, e.box); R(x, by, 1, 5, '#ffd24a'); R(x - 3, by + 2, 7, 1, '#ffd24a'); P(x - 1, by - 1, '#ffd24a'); P(x + 1, by - 1, '#ffd24a'); }
  else if (e.carry === 'plate') { R(x - 4, y - 15, 9, 1, '#f4f0ea'); for (let i = 0; i < 3; i++) R(x - 3 + i * 3, y - 16, 2, 1, '#c88a4a'); R(x + 3, y - 19, 2, 3, '#fcfcff'); }
  else if (e.carry === 'orn') { const c = e.orn ? C.rib[e.orn.c] : '#d42a2a'; R(x - 1, y - 17, 3, 3, c); P(x - 1, y - 17, '#ffffff'); }
  else if (e.carry === 'cocoa') { R(x - 2, y - 17, 4, 3, '#f4f0ea'); P(x + 2, y - 16, '#f4f0ea'); R(x - 2, y - 17, 4, 1, '#6a3a1a'); g.globalAlpha = 0.6; P(x - 1, y - 19 - ((S.t * 4) % 2 | 0), '#ffffff'); g.globalAlpha = 1; }
  else if (e.carry === 'broom') { for (let k = 0; k < 9; k++) P(x - 4 + k, y - 15 + Math.round(k * 0.4), '#8a5a2a'); R(x + 4, y - 13, 3, 3, '#d8b44a'); }
  else if (e.carry && e.carry.indexOf('toy:') === 0) toy(e.carry.slice(4), x, y - 14);
}
/* the elves' jobs */
function maybeSing(e, p) { if (rnd() < (p || 0.35)) say(e, elfLine(), 2.6); }
function taskBring(note) { const sp = treeSpot(); return spawnElf([{ fn: (e) => { e.carry = 'present'; } }, { go: [sp.x, sp.y] }, { wait: 0.5, pose: 'lift', dir: sp.x < TX ? 1 : -1 }, { fn: (e) => { e.carry = null; addPresent(); if (note) say(e, note, 2.6); else maybeSing(e); } }, { wait: 0.7 }]); }
function taskTake() { const sp = treeSpot(); return spawnElf([{ go: [sp.x, sp.y] }, { wait: 0.5, pose: 'lift' }, { fn: (e) => { if (PRESENTS.length > 3) { const i = Math.floor(rnd() * PRESENTS.length); e.box = PRESENTS[i].c; PRESENTS.splice(i, 1); e.carry = 'present'; say(e, pick(['Special delivery!', 'This one goes to the neighbours!', 'Off to the sleigh!']), 2.2); } } }]); }
function taskToy() { const p = floorPt(); return spawnElf([{ go: [p.x, p.y] }, { wait: 3.6, pose: 'hammer', tick: (e) => { if (rnd() < 0.08) sparkle(e.x + e.dir * 5, e.y - 2, pick(['#ffe680', '#ffffff', '#ffb040']), 1); } }, { fn: (e) => { const kind = pick(FLOOR_KINDS); TOYS.push({ x: e.x + e.dir * 7, y: e.y + 1, kind, h: 12 }); S.toysMade++; sparkle(e.x + e.dir * 7, e.y - 4, '#ffffff', 6); say(e, rnd() < 0.5 ? 'Ta-da!' : elfLine(), 2); if (TOYS.length > 7) TOYS.shift(); } }, { wait: 0.6 }]); }
function taskWrap() {
  const t = TOYS.find((k) => !k.claim); if (!t) return taskToy(); t.claim = 1; const sp = treeSpot();
  return spawnElf([{ go: [t.x - 6, t.y] }, { fn: (e) => { const i = TOYS.indexOf(t); if (i >= 0) TOYS.splice(i, 1); e.carry = 'toy:' + t.kind; } }, { go: [sp.x, sp.y] }, { wait: 0.6, pose: 'lift' }, { fn: (e) => { e.carry = null; addPresent(); say(e, pick(['Wrapped!', 'Under the tree it goes!', elfLine()]), 2); } }, { wait: 0.5 }]);
}
function taskFeed(n) {
  n = n || pick(NUTS.filter((k) => !k.busy)); if (!n) return taskSing(); n.busy = 1; const side = rnd() < 0.5 ? -1 : 1;
  return spawnElf([{ fn: (e) => { e.carry = null; } }, { go: [n.x + side * 9, n.y + 1] }, { wait: 1, pose: 'feed', dir: -side }, { fn: () => { n.chomp = 1.4; S.nutsTotal++; for (let i = 0; i < 3; i++) n.shells.push([ri(-8, 8), ri(-2, 1)]); sayAt(n.x, n.y - 32, pick(['CRUNCH!', 'CRACK!', 'Mmm, walnuts!', 'CRUNCH CRUNCH!']), 1.4); } }, { wait: 0.8, pose: 'sing' }, { fn: (e) => { n.busy = 0; maybeSing(e, 0.25); } }]);
}
function taskSweep(n) {
  n.busy = 1;
  return spawnElf([{ fn: (e) => { e.carry = 'broom'; } }, { go: [n.x - 10, n.y + 2] }, { fn: (e) => { e.carry = null; } }, { wait: 2.4, pose: 'sweep', dir: 1, tick: () => { if (n.shells.length && rnd() < 0.08) n.shells.pop(); } }, { fn: (e) => { n.shells = []; n.busy = 0; e.carry = 'broom'; say(e, pick(['All tidy!', 'Picking up the slack!', 'Shells be gone!']), 1.8); } }]);
}
function taskCookies() {
  if (S.cookieElf) return null; S.cookieElf = 1;
  return spawnElf([{ fn: (e) => { e.carry = 'plate'; } }, { go: [STOOL.x - 10, 182] }, { wait: 0.8, pose: 'lift', dir: 1 }, { fn: (e) => { e.carry = null; S.cookies = 3; S.milk = 1; S.cookieElf = 0; say(e, 'Fresh cookies and milk!', 2.2); sparkle(STOOL.x, STOOL.top - 4, '#ffe680', 5); } }, { wait: 0.6 }]);
}
function taskSing() { const p = floorPt(); return spawnElf([{ go: [p.x, p.y] }, { fn: (e) => say(e, elfLine(), 3.6) }, { wait: 4, pose: 'sing' }]); }
function spawnSingers() { for (let i = 0; i < 2; i++) spawnElf([{ go: [126 + i * 12 + rnd() * 6, 182 + rnd() * 6] }, { wait: 0.6 + i * 1.5, dir: -1 }, { fn: (e) => say(e, '♪ ' + pick(CAROLS[S.car ? S.car.key : 'Jingle Bells']) + ' ♪', 3) }, { wait: 6, pose: 'sing', dir: -1 }]); }
function elfJob() {
  if (S.cookies < 3 && S.santa.st === 'chair' && !S.cookieElf && rnd() < 0.7) return taskCookies();
  const dirty = NUTS.find((n) => n.shells.length >= 6 && !n.busy); if (dirty && rnd() < 0.7) return taskSweep(dirty);
  if (TOYS.filter((t) => !t.claim).length >= 3 && rnd() < 0.6) return taskWrap();
  if (PRESENTS.length > 13 && rnd() < 0.6) return taskTake();
  const r = rnd() * 12;
  return r < 3 ? taskBring() : r < 6 ? taskToy() : r < 9 ? taskFeed() : r < 11 ? taskSing() : (PRESENTS.length > 6 ? taskTake() : taskBring());
}

/* ---------- three cats ---------- */
const CATS = [
  { name: 'the sandy cat', col: '#d8b47a', dark: '#b08a50', white: null, L: 7, bh: 3, lh: 2, hs: 3, x: 120, y: 202, sp: 15 },
  { name: 'the black-and-white cat', col: '#1e1e26', dark: '#0e0e14', white: '#f4f4f0', pat: 'tux', L: 9, bh: 3, lh: 2, hs: 4, x: 250, y: 194, sp: 14 },
  { name: 'the big orange-and-white cat', col: '#e8913a', dark: '#b8621f', white: '#fbf4ea', pat: 'belly', L: 12, bh: 4, lh: 3, hs: 5, x: 60, y: 208, sp: 11 }
].map((c) => ({ ...c, st: 'sit', t: 2 + rnd() * 4, dir: 1, h: 12, tx: c.x, ty: c.y }));
function catThink(c, dt) {
  if (c.st === 'sit') {
    c.t -= dt; if (c.t > 0) return;
    const r = rnd();
    if (r < 0.22) { c.tx = 256 + rnd() * 22; c.ty = 178 + rnd() * 4; c.why = 'fire'; }
    else if (r < 0.4 && TOYS.length) { const t = pick(TOYS); c.tx = t.x - 8; c.ty = t.y; c.why = 'toy'; c.toy = t; }
    else if (r < 0.52 && ELVES.length) { const e = pick(ELVES); c.tx = e.x - 10; c.ty = clamp(e.y, 180, 210); c.why = 'elf'; }
    else { const p = floorPt(); c.tx = p.x; c.ty = p.y; c.why = ''; }
    c.st = 'walk';
  } else {
    if (walkTo(c, c.tx, c.ty, c.why === 'elf' ? c.sp * 1.6 : c.sp, dt)) {
      c.st = 'sit'; c.t = c.why === 'fire' ? 8 + rnd() * 8 : 3 + rnd() * 6;
      if (c.why === 'orn') catBatOrn(c);
      else if (c.why === 'toy' && c.toy) { c.dir = 1; c.toy.x += 6; sayAt(c.x, c.y - 14, 'pounce!', 1.2); }
      else if (c.why === 'fire' && rnd() < 0.5) say(c, 'purrrr', 1.8);
      else if (rnd() < 0.15) say(c, pick(['meow', 'mrow?', 'mrrp']), 1.4);
    }
  }
}
function catSprite(c) {
  const x = Math.round(c.x), y = Math.round(c.y), col = c.col, wh = c.white || col, L = c.L, bh = c.bh, lh = c.lh, hs = c.hs;
  g.save(); g.translate(x, y); if (c.dir < 0) g.scale(-1, 1);
  if (c.st === 'sit') {
    const sh = bh + lh + 2, bw = Math.ceil(L * 0.6), sw = S.playing ? ((S.beatN % 2) ? 1 : -1) : 0;
    R(0, -sh, bw, sh, col); R(bw - 2, -sh - hs + 1, hs + 1, hs, col); P(bw - 2, -sh - hs, col); P(bw - 2 + hs, -sh - hs, col);
    if (c.pat === 'tux') { R(bw - 1, -sh + 1, 2, sh - 1, wh); R(bw - 1, -sh - 1, hs - 1, 1, wh); R(bw - 1, -1, 3, 1, wh); }
    if (c.pat === 'belly') { R(bw - 2, -sh + 1, 2, sh - 2, wh); R(bw, -sh - 1, hs - 1, 1, wh); R(bw - 1, -1, 3, 1, wh); for (let k = 1; k < sh - 1; k += 2) P(1, -sh + k, c.dark); }
    P(bw, -sh - hs + 2, '#2a2'); P(bw + hs - 2, -sh - hs + 2, '#2a2');
    R(-3, -1, 3, 1, c.dark); P(-3, -2 + sw, c.dark);
  } else {
    const f = Math.floor((c.wt || 0) * 7) % 2;
    R(0, -lh - bh, L, bh, col); R(L - 1, -lh - bh - hs + 2, hs + 1, hs, col); P(L - 1, -lh - bh - hs + 1, col); P(L - 1 + hs, -lh - bh - hs + 1, col);
    R(1, -lh, 1, lh - f, col); R(3, -lh, 1, lh - 1 + f, col); R(L - 4, -lh, 1, lh - 1 + f, col); R(L - 2, -lh, 1, lh - f, col);
    if (c.pat === 'tux') { R(L - 3, -lh - bh + 1, 2, bh - 1, wh); R(L, -lh - bh, hs - 1, 1, wh); P(1, -1, wh); P(L - 2, -1, wh); }
    if (c.pat === 'belly') { R(2, -lh - 1, L - 4, 1, wh); R(L, -lh - bh, hs - 1, 1, wh); P(1, -1, wh); P(L - 2, -1, wh); for (let k = 2; k < L - 2; k += 3) P(k, -lh - bh, c.dark); }
    P(L + hs - 2, -lh - bh - hs + 3, '#2a2');
    R(-2, -lh - bh, 2, 1, col); P(-3, -lh - bh - 1 - f, col);
  }
  g.restore();
}


/* ================================================================
   MORE: the TV, the reindeer dance party, and a dozen festive surprises
   ================================================================ */

/* ---------- TV on the wall right of the fireplace: holiday screensavers ---------- */
const TV = { x: 309, y: 42, w: 68, h: 42 };
const TV_MODES = ['tree', 'wreath', 'bars', 'flake'], TVPK = [];
S.tvMode = 0; S.tvT = 0;
function lv(bd, i) { return S.playing ? clamp(bd[((i % bd.length) + bd.length) % bd.length], 0, 1.15) : 0.32 + 0.22 * Math.sin(S.t * 2.1 + i * 0.9); }
function drawTV(bd) {
  const { x, y, w, h } = TV, sx = x + 3, sy = y + 3, sw = w - 6, sh = h - 6, cx = sx + sw / 2, cy = sy + sh / 2;
  const red = '#e8262e', grn = '#22b04a', gold = '#ffd24a', wht = '#f4f4f4';
  glow(x + w / 2, y + h / 2, 46, '#9fdcff', 0.07 + 0.1 * S.energy);
  R(x - 1, y - 1, w + 2, h + 2, '#060608'); R(x, y, w, h, '#1c1c22'); R(x, y, w, 1, '#3a3a44'); R(sx, sy, sw, sh, '#05070d');
  g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
  const m = TV_MODES[S.tvMode];
  if (m === 'tree') {
    for (let i = 0; i < 8; i++) {
      const ly = sy + sh - 6 - i * 3.6, base = (8 - i) * 3.4, wv = Math.max(1, Math.round(base * (0.45 + 0.6 * lv(bd, i))));
      R(cx - wv, ly, wv * 2, 3, i % 2 ? grn : '#178a38');
      if (lv(bd, i) > 0.55) { P(cx - wv, ly + 1, red); P(cx + wv - 1, ly + 1, gold); P(cx - (wv >> 1), ly, wht); }
    }
    R(cx - 2, sy + sh - 3, 4, 3, '#7a4a2a');
    const s = S.playing ? Math.exp(-(S.beat % 1) * 4) : 0.4;
    const sc = mix(gold, '#ffffff', s); R(cx - 1, sy + 1, 3, 3, sc); P(cx, sy, sc); P(cx - 2, sy + 2, sc); P(cx + 2, sy + 2, sc);
    for (let k = 0; k < 10; k++) { const fx = sx + ((k * 37 + Math.floor(S.t * 7)) % sw), fy = sy + ((k * 53 + S.t * 9) % sh); if (Math.abs(fx - cx) > 18) P(fx, fy, '#9ab0d8'); }
  } else if (m === 'wreath') {
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * Math.PI * 2 + S.t * 0.15, L = 2 + Math.round(lv(bd, i) * 8);
      for (let r = 9; r < 9 + L; r++) P(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, r > 9 + L - 2 ? (i % 2 ? red : gold) : (i % 2 ? grn : '#178a38'));
    }
    for (let a = 0; a < Math.PI * 2; a += 0.08) { P(cx + Math.cos(a) * 8, cy + Math.sin(a) * 7.2, '#1f7a34'); P(cx + Math.cos(a) * 7, cy + Math.sin(a) * 6.3, '#2a9a44'); }
    for (let k = 0; k < 6; k++) { const a = k * 1.05 + S.t * 0.4; P(cx + Math.cos(a) * 7, cy + Math.sin(a) * 6.3, (k + S.beatN) % 2 ? red : gold); }
    R(cx - 3, cy + 6, 7, 2, red); P(cx - 2, cy + 8, red); P(cx + 2, cy + 8, red);
  } else if (m === 'bars') {
    for (let i = 0; i < 12; i++) {
      const bx = sx + 1 + i * 5, hh = Math.round(clamp(lv(bd, i) * (sh - 7), 1, sh - 5)), top = sy + sh - 1 - hh;
      for (let yy = top; yy < sy + sh - 1; yy++) R(bx, yy, 4, 1, i % 3 === 1 ? grn : (((yy + Math.floor(S.t * 8)) >> 1) & 1 ? red : wht));
      TVPK[i] = Math.max((TVPK[i] || 0) - 0.3, hh); R(bx, sy + sh - 2 - Math.round(TVPK[i]), 4, 1, gold);
      P(bx + 1, top - 1, '#ffffff');
    }
    for (let k = 0; k < 14; k++) P(sx + ((k * 29) % sw), sy + ((k * 41 + S.t * 12) % (sh - 4)), '#cfe4ff');
  } else {
    const arms = 6, rot = S.t * 0.4;
    for (let k = 0; k < arms; k++) {
      const a = rot + k / arms * Math.PI * 2, L = 6 + Math.round(lv(bd, k) * 11), c = k % 2 ? '#bfe8ff' : wht;
      for (let r = 0; r <= L; r++) P(cx + Math.cos(a) * r, cy + Math.sin(a) * r, c);
      const br = L * 0.6;
      for (let r = 0; r < 4; r++) { P(cx + Math.cos(a) * br + Math.cos(a + 0.8) * r, cy + Math.sin(a) * br + Math.sin(a + 0.8) * r, c); P(cx + Math.cos(a) * br + Math.cos(a - 0.8) * r, cy + Math.sin(a) * br + Math.sin(a - 0.8) * r, c); }
      P(cx + Math.cos(a) * L, cy + Math.sin(a) * L, k % 2 ? red : grn);
    }
    R(cx - 1, cy - 1, 3, 3, gold);
  }
  g.globalAlpha = 0.2; for (let yy = sy; yy < sy + sh; yy += 2) R(sx, yy, sw, 1, '#000000'); g.globalAlpha = 1;
  g.restore();
  P(x + w - 4, y + h - 2, S.playing ? '#3af06a' : '#d42a2a');
}

/* ---------- reindeer dance party ---------- */
const DEER_NAMES = ['Dasher', 'Dancer', 'Prancer', 'Vixen', 'Comet', 'Cupid', 'Donner', 'Blitzen'];
S.party = null; S.ball = 0;
function startParty() {
  if (S.party || S.car) return false;
  const names = DEER_NAMES.slice().sort(() => rnd() - 0.5);
  S.party = { ph: 'open', t: 0, next: 2, deer: [0, 1, 2, 3].map((i) => ({ x: 118, y: 152, tx: 150 + i * 38, ty: 188 + (i % 2) * 9, dir: 1, wt: 0, st: 'wait', name: names[i], spin: i % 2, h: 30 })) };
  toast('\u{1F98C} The reindeer are coming in for a dance party!');
  sayAt(118, 78, 'Knock knock! Party time!', 1.6);
}
function partyThink(dt) {
  const p = S.party; S.ball = p && (p.ph === 'enter' || p.ph === 'dance') ? Math.min(1, S.ball + dt / 2) : Math.max(0, S.ball - dt / 2);
  if (!p) return; p.t += dt;
  if (p.ph === 'open') { S.door = Math.min(1, S.door + dt * 1.2); if (S.door >= 1) { p.ph = 'enter'; p.t = 0; } }
  else if (p.ph === 'enter') {
    let done = 0;
    p.deer.forEach((d, i) => { if (p.t < i * 0.8) return; d.st = 'walk'; if (walkTo(d, d.tx, d.ty, 26, dt)) { d.st = 'dance'; done++; } });
    if (done === p.deer.length) { p.ph = 'dance'; p.t = 0; say(p.deer[0], 'Dance party!', 2); }
  }
  else if (p.ph === 'dance') {
    p.next -= dt; if (p.next <= 0) { p.next = 3.2; const d = pick(p.deer); say(d, pick(['Ho ho ho-down!', 'Hooves in the air!', d.name + ' has the moves!', '♪ Jingle all the way! ♪', 'Spin it!', 'Prance, prance!']), 2.2); }
    if (rnd() < dt * 2) sparkle(214 + (rnd() - 0.5) * 10, 6 + S.ball * 44, pick(C.lights), 1);
    ELVES.forEach((e) => { if (e.pose === 'idle') e.pose = 'sing'; });
    if (p.t > 18) { p.ph = 'leave'; p.t = 0; say(p.deer[0], 'Merry Christmas, everybody!', 2.2); }
  }
  else if (p.ph === 'leave') {
    let gone = 0;
    p.deer.forEach((d, i) => { if (d.st === 'gone') { gone++; return; } if (p.t < i * 0.7) return; d.st = 'walk'; if (walkTo(d, 118, 152, 30, dt)) d.st = 'gone'; });
    if (gone === p.deer.length) { p.ph = 'close'; }
  }
  else if (p.ph === 'close') { S.door = Math.max(0, S.door - dt * 1.2); if (S.door <= 0 && S.ball <= 0) S.party = null; }
}
function partyActors(actors) {
  const p = S.party; if (!p) return;
  p.deer.forEach((d) => {
    if (d.st === 'gone' || (d.st === 'wait')) return;
    actors.push([d.y, () => {
      const beatPh = S.playing ? S.beat % 1 : (S.t * 2) % 1, hop = d.st === 'dance' && beatPh < 0.3 ? 3 : 0;
      const dir = d.st === 'dance' ? (d.spin ? ((S.beatN & 1) ? 1 : -1) : ((S.beatN >> 1) & 1 ? 1 : -1)) : d.dir;
      const f = d.st === 'walk' ? Math.floor(d.wt * 6) % 2 : (beatPh < 0.5 ? 1 : 0);
      const sy = d.y < WALL + 4 ? 0 : 0;
      deerSprite(d.x, d.y - hop + sy, dir, false, f, 2);
    }]);
  });
}
function partyOverlay() {
  if (S.ball > 0) {
    const by = Math.round(6 + S.ball * 44); R(214, 4, 1, by - 9, '#8a8a96');
    circle(214, by, 5, '#b8c0d0');
    for (let k = 0; k < 12; k++) { const a = k * 0.52 + S.t * 2; P(214 + Math.cos(a) * 4, by + Math.sin(k * 1.7) * 4, (k + Math.floor(S.t * 6)) % 3 ? '#ffffff' : pick(C.lights)); }
  }
  const p = S.party; if (!p || p.ph !== 'dance') return;
  for (let k = 0; k < 8; k++) { const x = 200 + Math.cos(S.t * 0.9 + k * 0.8) * 160, y = 110 + Math.sin(S.t * 1.3 + k * 2) * 70; glow(x, y, 9, C.lights[k % 5], 0.4); }
}

/* ---------- snowball fight out the window ---------- */
S.sbf = null;
function startSnowball() { if (S.sbf) return false; S.sbf = { t: 0, next: 0.8, turn: 0, balls: [], puffs: [] }; toast('❄️ Snowball fight outside!'); }
function sbfThink(dt) {
  const s = S.sbf; if (!s) return; s.t += dt; const gy = 99;
  s.next -= dt;
  if (s.next <= 0 && s.t < 10) { s.next = 0.8 + rnd() * 0.6; const from = s.turn ? 72 : 26, to = s.turn ? 26 : 72; s.balls.push({ x: from, y: gy - 8, vx: (to - from) / 0.9 + (rnd() - 0.5) * 10, vy: -30 }); s.turn ^= 1; if (rnd() < 0.3) sayAt(s.turn ? 30 : 70, WIN.y1 - 12, pick(['Incoming!', 'Got you!', 'Missed me!', 'Snowball!']), 1.2); }
  s.balls.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 66 * dt; if (b.y > gy - 2 || b.x < 22 || b.x > 76) { b.dead = true; for (let i = 0; i < 4; i++) s.puffs.push({ x: b.x, y: Math.min(b.y, gy - 2), vx: (rnd() - 0.5) * 30, vy: -10 - rnd() * 14, l: 0.5 }); } });
  s.balls = s.balls.filter((b) => !b.dead);
  s.puffs.forEach((q) => { q.l -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; }); s.puffs = s.puffs.filter((q) => q.l > 0);
  if (s.t > 12 && !s.balls.length) S.sbf = null;
}
function sbfDraw() {
  const s = S.sbf; if (!s) return; const gy = 99, th = (k) => (s.t * 3 + k) % 1 < 0.3;
  R(18, gy - 4, 6, 4, '#e8f0ff'); R(74, gy - 4, 6, 4, '#e8f0ff');
  tinyElf(26, gy - 1, 1, 0, th(0)); tinyElf(72, gy - 1, -1, 0, th(0.5));
  s.balls.forEach((b) => { R(b.x, b.y, 2, 2, '#ffffff'); });
  s.puffs.forEach((q) => P(q.x, q.y, '#ffffff'));
}

/* ---------- gingerbread run ---------- */
S.ginger = null;
function startGinger() { if (S.ginger) return false; S.ginger = { t: 0, men: [0, 1, 2, 3, 4].map((i) => ({ x: -10 - i * 15, y: 202 - (i % 2) * 5, h: 12 })) }; toast('\u{1F36A} The gingerbread men are making a run for it!'); setTimeout(() => { if (S.ginger) say(S.ginger.men[0], 'Run, run, as fast as you can!', 2.6); }, 1500); setTimeout(() => { if (S.ginger) say(S.ginger.men[0], "You can't catch me, I'm the Gingerbread Man!", 2.8); const c = CATS[0]; c.st = 'walk'; c.tx = 360; c.ty = 204; c.why = ''; }, 4500); }
function gingerThink(dt) { const gm = S.ginger; if (!gm) return; gm.t += dt; gm.men.forEach((m) => { m.x += 24 * dt; }); if (gm.men[gm.men.length - 1].x > 400) S.ginger = null; }
function gingerSprite(m, i) {
  const hop = (S.playing ? ((S.beat + i * 0.2) % 1) < 0.3 : ((S.t * 3 + i * 0.2) % 1) < 0.3) ? 2 : 0, x = Math.round(m.x), y = Math.round(m.y) - hop, b = '#b8743a', ic = '#ffffff';
  const f = Math.floor(S.t * 8 + i) % 2;
  R(x - 2, y - 11, 5, 4, b); R(x - 3, y - 7, 7, 4, b); P(x - 4, y - 7 + f, b); P(x + 4, y - 7 + (1 - f), b);
  R(x - 2 - f, y - 3, 2, 3, b); R(x + 1 + f, y - 3, 2, 3, b);
  P(x - 1, y - 10, '#2a1a0a'); P(x + 1, y - 10, '#2a1a0a'); P(x, y - 8, ic); P(x - 1, y - 8, ic); P(x + 1, y - 8, ic);
  P(x, y - 6, '#e8262e'); P(x, y - 4, '#22b04a'); P(x - 3, y - 4, ic); P(x + 3, y - 4, ic);
}
function gingerActors(actors) { const gm = S.ginger; if (!gm) return; gm.men.forEach((m, i) => { if (m.x > -8 && m.x < W + 8) actors.push([m.y, () => gingerSprite(m, i)]); }); }

/* ---------- nutcracker march ---------- */
S.march = 0;
function startMarch() { if (S.march > S.t) return false; S.march = S.t + 10; toast('\u{1FA96} The nutcrackers are on parade!'); say(NUTS[0], 'Ten-hut! Forward, march!', 2.4); setTimeout(() => say(NUTS[2], 'Left! Right! Left!', 2.2), 3500); setTimeout(() => say(NUTS[3], 'Hup, two, three, four!', 2.2), 6500); }
function nutHop(n, i) { if (S.march <= S.t) return 0; const ph = S.playing ? (S.beat + (i & 1) * 0.5) % 1 : (S.t * 2 + (i & 1) * 0.5) % 1; return ph < 0.4 ? 2 : 0; }

/* ---------- snow indoors ---------- */
S.isnow = 0; const ISNOW = [];
function startIndoorSnow() { if (S.isnow > S.t) return false; S.isnow = S.t + 15; ISNOW.length = 0; for (let i = 0; i < 110; i++) ISNOW.push({ x: rnd() * W, y: -rnd() * 160, v: 10 + rnd() * 12, ph: rnd() * 6 }); toast('\u{1F328} It’s snowing indoors!'); setTimeout(() => { const e = pick(ELVES); if (e) say(e, 'Brrr! Who left the sky open?', 2.4); }, 1500); }
function isnowThink(dt) { if (!ISNOW.length) return; const on = S.isnow > S.t; ISNOW.forEach((f) => { f.y += f.v * dt; if (f.y > H - 9) { if (on) { f.y = -4; f.x = rnd() * W; } else f.dead = true; } }); for (let i = ISNOW.length - 1; i >= 0; i--) if (ISNOW[i].dead) ISNOW.splice(i, 1); }
function isnowDraw() { ISNOW.forEach((f) => { if (f.y > 0) { const x = f.x + Math.sin(S.t * 1.5 + f.ph) * 3; P(x, f.y, '#ffffff'); if (f.ph > 4) P(x + 1, f.y, '#dfeaff'); } }); }

/* ---------- mistletoe ---------- */
S.mist = null; const HEARTS = [];
const HEART = ['.#.#.', '#####', '.###.', '..#..'];
function startMistletoe() {
  if (S.mist) return false; const mx = 240 + Math.round(rnd() * 60);
  S.mist = { x: mx, t: 0, drop: 0 }; toast('\u{1F33F} Who’s under the mistletoe?');
  [-1, 1].forEach((side) => spawnElf([{ go: [mx + side * 5, 194] }, { wait: 0.4, dir: -side }, { fn: (e) => { if (side > 0) { for (let k = 0; k < 4; k++) setTimeout(() => HEARTS.push({ x: mx + (rnd() - 0.5) * 6, y: 176, l: 2 }), k * 400); say(e, 'Mwah!', 1.6); } } }, { wait: 2.4, pose: 'sing', dir: -side }], side < 0 ? { x: -8, y: 194 } : { x: 392, y: 196 }, true));
}
function mistThink(dt) { const m = S.mist; if (m) { m.t += dt; m.drop = m.t < 14 ? Math.min(1, m.drop + dt) : Math.max(0, m.drop - dt); if (m.t > 14 && m.drop <= 0) S.mist = null; } HEARTS.forEach((h) => { h.l -= dt * 0.6; h.y -= 12 * dt; h.x += Math.sin(S.t * 4 + h.l * 3) * 0.3; }); for (let i = HEARTS.length - 1; i >= 0; i--) if (HEARTS[i].l <= 0) HEARTS.splice(i, 1); }
function mistDraw() {
  const m = S.mist; if (!m) return; const y = Math.round(29 + m.drop * 46);
  R(m.x, 29, 1, y - 29, '#c8b890');
  R(m.x - 3, y, 7, 3, '#3a8a3a'); P(m.x - 4, y + 1, '#2a7a2a'); P(m.x + 4, y + 1, '#2a7a2a'); P(m.x - 1, y + 3, '#f4f4f4'); P(m.x + 1, y + 3, '#f4f4f4'); P(m.x, y + 4, '#f4f4f4'); P(m.x, y - 1, '#d42a2a');
}
function heartsDraw() { HEARTS.forEach((h) => { g.globalAlpha = Math.min(1, h.l); HEART.forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === '#') P(h.x - 2 + i, h.y + j, '#ff3a6a'); }); }); g.globalAlpha = 1; }

/* ---------- northern lights and a shooting star ---------- */
S.aurora = 0; S.shoot = null;
function startWish() { if (S.aurora > S.t) return false; S.aurora = S.t + 18; setTimeout(() => { S.shoot = { t: 0 }; toast('\u{1F320} A shooting star! Make a wish…'); }, 3500); toast('\u{1F30C} The northern lights are out tonight'); }
function skyExtras(x0, x1) {
  const a = S.aurora > S.t ? Math.min(1, (S.aurora - S.t) / 3, (18 - (S.aurora - S.t)) / 3) : 0;
  if (a > 0) { const cols = ['#3af0a0', '#5ac8ff', '#c070ff']; for (let k = 0; k < 3; k++) { g.globalAlpha = 0.28 * a; for (let x = x0; x < x1; x++) { const y = 42 + k * 6 + Math.sin(x * 0.08 + S.t * 0.8 + k) * 4 + Math.sin(x * 0.03 - S.t * 0.5) * 3; R(x, y, 1, 6 + Math.round(Math.sin(x * 0.2 + S.t + k) * 2), cols[k]); } } g.globalAlpha = 1; }
  const s = S.shoot; if (s && s.t < 1.4) { const x = 20 + s.t * 70, y = 38 + s.t * 18; for (let k = 0; k < 8; k++) { g.globalAlpha = 1 - k / 8; P(x - k * 2, y - k * 0.5, k ? '#cfe4ff' : '#ffffff'); } g.globalAlpha = 1; }
}

/* ---------- an ornament falls, the cats bat it around, an elf puts it back ---------- */
S.orn = null;
function startOrnament() {
  if (S.orn) return false; const low = BALLS.filter((b) => b.y > 100); if (!low.length) return false;
  const b = pick(low); BALLS.splice(BALLS.indexOf(b), 1);
  S.orn = { b, x: b.x, y: b.y, vx: (b.x < TX ? -1 : 1) * 14, vy: 0, st: 'fall', t: 0, bats: 0, next: 1.2 };
  toast('\u{1F384} Oops! An ornament fell off the tree');
}
function ornThink(dt) {
  const o = S.orn; if (!o) return; o.t += dt;
  if (o.st === 'fall' || o.st === 'roll') {
    o.x += o.vx * dt; o.y += o.vy * dt; o.vy += 120 * dt; o.vx *= (1 - dt * 0.8);
    const floor = 194; if (o.y >= floor) { o.y = floor; if (Math.abs(o.vy) > 25) o.vy = -o.vy * 0.4; else { o.vy = 0; o.st = 'roll'; } }
    o.x = clamp(o.x, 14, 370);
    o.next -= dt;
    if (o.st === 'roll' && o.next <= 0 && o.bats < 3) { o.next = 99; const c = pick(CATS); c.st = 'walk'; c.tx = o.x - 8; c.ty = clamp(o.y, 182, 210); c.why = 'orn'; }
    if (o.bats >= 3 && !o.elf) { o.elf = 1; spawnElf([{ go: [o.x - 6, o.y] }, { fn: (e) => { o.st = 'carried'; e.carry = 'orn'; e.orn = o.b; say(e, 'I’ll take that!', 1.6); } }, { go: [o.b.x, 184] }, { wait: 0.6, pose: 'lift' }, { fn: (e) => { e.carry = null; BALLS.push(o.b); sparkle(o.b.x, o.b.y, '#ffffff', 6); say(e, 'Good as new!', 1.8); S.orn = null; } }]); }
  }
}
function catBatOrn(c) { const o = S.orn; if (!o || o.st !== 'roll') return; o.vx = (rnd() < 0.5 ? -1 : 1) * (40 + rnd() * 30); o.vy = -20; o.st = 'fall'; o.bats++; o.next = 1.6; c.dir = o.vx > 0 ? 1 : -1; sayAt(c.x, c.y - 14, pick(['bat!', 'pounce!', 'swat!']), 1.1); }
function ornActors(actors) { const o = S.orn; if (!o || o.st === 'carried') return; actors.push([Math.max(o.y, 180), () => { const c = C.rib[o.b.c]; R(o.x - 1, o.y - 1, 3, 3, c); P(o.x - 1, o.y - 1, '#ffffff'); P(o.x, o.y - 2, '#d4af37'); }]); }

/* ---------- a puppy pops out of a present ---------- */
S.pup = null;
function startPuppy() {
  if (S.pup || PRESENTS.length < 2) return false; const p = pick(PRESENTS);
  S.pup = { st: 'shake', t: 0, p, x: TX + p.dx, y: 186, dir: 1, wt: 0, next: 0, h: 12 }; toast('\u{1F381} One of the presents is wiggling…');
}
function pupThink(dt) {
  const u = S.pup; if (!u) return; u.t += dt; u.wt += dt;
  if (u.st === 'shake') { u.p.pop = 0.35 + 0.1 * Math.sin(u.t * 30); if (u.t > 2) { const i = PRESENTS.indexOf(u.p); if (i >= 0) PRESENTS.splice(i, 1); sparkle(u.x, u.p.y - 6, '#ffffff', 10); u.st = 'run'; u.t = 0; u.y = 186; say(u, 'Yip yip!', 1.6); toast('\u{1F436} Surprise! A puppy!'); CATS.forEach((c, k) => setTimeout(() => sayAt(c.x, c.y - 14, pick(['!', 'hiss!', '?!']), 1.2), 300 + k * 300)); } }
  else if (u.st === 'run') {
    u.next -= dt; if (u.next <= 0) { u.next = 0.9 + rnd() * 0.6; const p = floorPt(); u.tx = p.x; u.ty = p.y; if (rnd() < 0.3) say(u, pick(['Yip!', 'Woof!', 'Arf arf!']), 1.1); }
    walkTo(u, u.tx, u.ty, 55, dt);
    if (u.t > 11) { u.st = 'out'; say(u, 'Woof!', 1.2); }
  } else if (u.st === 'out') { if (walkTo(u, 400, 204, 60, dt)) S.pup = null; }
}
function pupActors(actors) {
  const u = S.pup; if (!u || u.st === 'shake') return;
  actors.push([u.y, () => {
    g.save(); g.translate(Math.round(u.x), Math.round(u.y)); g.scale(u.dir, 1);
    const f = Math.floor(u.wt * 12) % 2, wag = Math.floor(u.wt * 16) % 2;
    R(-4, -6, 8, 4, '#f4f0ea'); P(-2, -5, '#8a5a32'); P(1, -6, '#8a5a32'); P(0, -5, '#8a5a32');
    R(-4 + f, -2, 1, 2, '#f4f0ea'); R(-2 - f, -2, 1, 2, '#f4f0ea'); R(1 + f, -2, 1, 2, '#f4f0ea'); R(3 - f, -2, 1, 2, '#f4f0ea');
    R(3, -9, 4, 4, '#f4f0ea'); R(3, -9, 1, 3, '#8a5a32'); P(5, -8, '#111'); P(7, -7, '#111'); P(4, -6, '#d42a2a'); P(5, -6, '#d42a2a');
    P(-5, -7 - wag, '#f4f0ea'); P(-6, -8 - wag, '#f4f0ea');
    g.restore();
  }]);
}

/* ---------- elf conga line ---------- */
function startConga() {
  const pts = []; for (let k = 0; k <= 40; k++) { const a = Math.PI + k / 40 * Math.PI * 2 * -1; pts.push([TX + 120 * Math.cos(a), 192 - 12 * Math.sin(a)]); }
  pts.push([TX - 120, 192], [392, 198]);
  toast('\u{1F483} Elf conga line!');
  for (let i = 0; i < 5; i++) { const e = spawnElf([{ wait: i * 0.5 }].concat(pts.map((p) => ({ go: p, sp: 32 }))), { x: -8, y: 192 }, true); if (e) { e.conga = 1; if (i === 0) setTimeout(() => say(e, 'Conga line! ♪ Jingle bells! ♪', 2.4), 1500); } }
}

/* ---------- a snowman at the window ---------- */
S.snowman = null;
function startSnowman() { if (S.snowman) return false; S.snowman = { x: 96, st: 'in', t: 0 }; toast('⛄ Someone’s at the window…'); }
function snowmanThink(dt) {
  const s = S.snowman; if (!s) return; s.t += dt;
  if (s.st === 'in') { s.x -= 14 * dt; if (s.x <= 62) { s.st = 'wave'; s.t = 0; sayAt(62, WIN.y1 - 30, pick(['Brrr! Let me in!', 'Happy holidays!', 'Got any cocoa?']), 2.4); } }
  else if (s.st === 'wave') { if (s.t > 6) s.st = 'out'; }
  else { s.x += 14 * dt; if (s.x > 100) S.snowman = null; }
}
function snowmanDraw() {
  const s = S.snowman; if (!s) return; const x = Math.round(s.x), gy = 100;
  circle(x, gy - 6, 6, '#f4f8ff'); circle(x, gy - 16, 5, '#f4f8ff'); circle(x, gy - 25, 4, '#f4f8ff');
  P(x, gy - 14, '#1a1a1a'); P(x, gy - 17, '#1a1a1a'); P(x - 2, gy - 26, '#1a1a1a'); P(x + 1, gy - 26, '#1a1a1a'); R(x - 3, gy - 24, 2, 1, '#ff8a1a');
  R(x - 3, gy - 33, 6, 4, '#1a1a1a'); R(x - 4, gy - 29, 8, 1, '#1a1a1a'); R(x - 3, gy - 30, 6, 1, '#d42a2a');
  R(x - 4, gy - 21, 8, 2, '#d42a2a');
  const wave = s.st === 'wave' ? Math.round(Math.sin(S.t * 8) * 2) : 0;
  for (let k = 0; k < 6; k++) P(x - 5 - k, gy - 17 - k + (k > 3 ? wave : 0), '#6a4020');
  for (let k = 0; k < 5; k++) P(x + 5 + k, gy - 16 + Math.round(k * 0.3), '#6a4020');
}

/* ---------- hot cocoa for Santa ---------- */
S.cocoa = 0;
function startCocoa() {
  if (S.santa.st !== 'chair' || S.cocoa > S.t) return false;
  toast('☕ Hot cocoa for Santa');
  spawnElf([{ fn: (e) => { e.carry = 'cocoa'; } }, { go: [CHAIR.x - 20, 182] }, { wait: 0.6, pose: 'lift', dir: 1 }, { fn: (e) => { e.carry = null; S.cocoa = S.t + 12; say({ x: CHAIR.x, y: 136, h: 0 }, 'Ahh, hot cocoa! Thank you!', 2.4); maybeSing(e, 0.5); } }, { wait: 0.5 }]);
}
function cocoaDraw() {
  if (S.cocoa <= S.t || S.santa.st !== 'chair') return;
  const x = CHAIR.x - 14 + Math.round(S.rock * 1.5), y = 151;
  R(x, y, 4, 3, '#f4f0ea'); P(x + 4, y + 1, '#f4f0ea'); R(x, y, 4, 1, '#6a3a1a');
  for (let k = 0; k < 3; k++) { g.globalAlpha = 0.6; P(x + 1 + Math.round(Math.sin(S.t * 3 + k) * 1), y - 2 - k * 2 - ((S.t * 4) % 2 | 0), '#ffffff'); }
  g.globalAlpha = 1;
}

/* ---------- the menu of events ---------- */
const EVENTS = [
  ['party', '\u{1F98C} Reindeer dance party', startParty], ['car', '\u{1F3B6} Carolers at the door', () => startCarolers()], ['santa', '\u{1F385} Santa down the chimney', () => (S.santa.st !== 'chair' ? false : startSanta())],
  ['sleigh', '\u{1F6F7} Sleigh across the sky', () => startSleigh()], ['deer', '\u{1F955} Feed the reindeer', () => startDeer()], ['snowball', '❄️ Snowball fight', startSnowball],
  ['ginger', '\u{1F36A} Gingerbread run', startGinger], ['march', '\u{1FA96} Nutcracker march', startMarch], ['isnow', '\u{1F328} Snow indoors', startIndoorSnow],
  ['mist', '\u{1F33F} Mistletoe', startMistletoe], ['wish', '\u{1F30C} Northern lights & a shooting star', startWish], ['orn', '\u{1F384} Ornament falls (cats!)', startOrnament],
  ['pup', '\u{1F436} Puppy in a present', startPuppy], ['conga', '\u{1F483} Elf conga line', startConga], ['snowman', '⛄ Snowman at the window', startSnowman],
  ['cocoa', '☕ Hot cocoa for Santa', startCocoa],
  ['kittens', '\u{1F431} Kittens in the stockings', () => { STOCK.forEach((s, i) => setTimeout(() => popKitten(s), i * 350)); toast('\u{1F431} Kittens in the stockings!'); }],
  ['chorus', '\u{1F3B5} Elf chorus', () => { toast('\u{1F3B5} Elf chorus!'); const key = pick(CAROL_KEYS); for (let i = 0; i < 3; i++) spawnElf([{ go: [150 + i * 22, 190 + (i % 2) * 6] }, { wait: i * 0.9, dir: -1 }, { fn: (e) => say(e, '♪ ' + CAROLS[key][i % CAROLS[key].length] + ' ♪', 3) }, { wait: 5, pose: 'sing' }], null, true); }]
];
function surprise(kind) {
  if (kind) { const ev = EVENTS.find((x) => x[0] === kind); if (ev && ev[2]() === false) toast('That one is already happening. Try another!'); return; }
  const order = EVENTS.slice().sort(() => rnd() - 0.5);
  for (const ev of order) { if (ev[0] === 'santa' && S.santa.st !== 'chair') continue; if (ev[2]() !== false) return; }
}
function moreThink(dt) {
  partyThink(dt); sbfThink(dt); gingerThink(dt); isnowThink(dt); mistThink(dt); ornThink(dt); pupThink(dt); snowmanThink(dt);
  if (S.shoot) { S.shoot.t += dt; if (S.shoot.t > 1.5) S.shoot = null; }
  S.tvT += dt; if (S.tvT > 15) { S.tvT = 0; S.tvMode = (S.tvMode + 1) % TV_MODES.length; }
}

/* ================================================================
   EVENTS, BEATS, MAIN LOOP
   ================================================================ */
onBeatFns.push((n) => {
  for (let i = 0; i < 2 + Math.round(S.energy * 3); i++) { const L = pick(LIGHTS); sparkle(L.x, L.y, '#ffffff', 1); }
  RINGS.push({ r: 4, c: C.lights[n % 5] });
  if (n % 2 === 0) NOTES.push({ x: HORN.x - 4, y: HORN.y - 6, vx: -12 - rnd() * 10, vy: -8 - rnd() * 6, l: 1, c: C.lights[(n >> 1) % 5], two: rnd() < 0.4, ph: rnd() * 6 });
  if (n % 4 === 0) { const a = S.trainA, x = TX + RX * Math.cos(a), y = CY + RY * Math.sin(a); PUFFS.push({ x: x + (Math.sin(a) > 0 ? -4 : 4), y: y - 12, vx: 0, r: 1, l: 1 }); }
});
function holidayNewSong() {
  const n = S.songs.length;
  taskBring(n === 1 ? 'A present for the first song!' : rnd() < 0.5 ? 'Another song, another present!' : null);
  if (n > 1 && n % 4 === 0) setTimeout(() => surprise(), 4000);
}
function encStart() { surprise(); }

function think(dt) {
  moreThink(dt); snowThink(dt); stockThink(dt); santaThink(dt); carolThink(dt); deerThink(dt); gramoThink(dt);
  if (S.sleigh) { S.sleigh.t += dt; S.sleigh.x += 26 * dt; if (S.sleigh.x > 110) S.sleigh = null; }
  S.trainA += dt * (0.28 + (S.playing ? 0.3 + S.energy * 0.25 : 0));
  S.shelfX += dt * (S.playing ? 16 + S.energy * 8 : 9);
  S.hole = Math.max(0, S.hole - dt);
  NUTS.forEach((n) => { n.chomp = Math.max(0, n.chomp - dt); });
  ELVES.forEach((e) => { elfThink(e, dt); e.wt += dt; });
  for (let i = ELVES.length - 1; i >= 0; i--) if (ELVES[i].dead) ELVES.splice(i, 1);
  CATS.forEach((c) => catThink(c, dt));
  S.elfNext -= dt; if (S.elfNext <= 0) { S.elfNext = S.playing ? 2.5 + rnd() * 3 : 6 + rnd() * 6; if (ELVES.length < 5) elfJob(); }
  S.kitNext -= dt; if (S.kitNext <= 0) { S.kitNext = 7 + rnd() * 10; popKitten(); }
  S.evNext -= dt; if (S.evNext <= 0) { S.evNext = (S.playing ? 22 : 35) + rnd() * 20; surprise(); }
  S.santaNext -= dt; if (S.santaNext <= 0) { S.santaNext = 60; if (S.santa.st === 'chair' && !S.car) startSanta(); }
  if (S.schemeAuto) { S.schemeNext -= dt; if (S.schemeNext <= 0) nextScheme(); }
  S.schemeK = Math.min(1, S.schemeK + dt / 3);
}
function draw(dt, bd) {
  drawRoom(); drawWindow(); drawDoor(); drawShelf(bd); drawFireplace(bd); CANDLES.forEach(candle); embersDraw(dt); elfHole(); drawTV(bd);
  fishLamp(); drawGramophone(); drawStool(); drawChair(S.santa.st === 'chair'); cocoaDraw();
  trackPass(true); trainPass(true); drawTree(bd); drawPresents(dt); trackPass(false); trainPass(false); mistDraw();
  const actors = [];
  partyActors(actors); gingerActors(actors); ornActors(actors); pupActors(actors);
  TOYS.forEach((t) => actors.push([t.y, () => toy(t.kind, t.x, t.y)]));
  NUTS.forEach((n) => actors.push([n.y, () => nutSprite(n)]));
  ELVES.forEach((e) => actors.push([e.y, () => elfSprite(e)]));
  CATS.forEach((c) => actors.push([c.y, () => catSprite(c)]));
  if (santaWalking()) { const s = S.santa; actors.push([s.y, () => santaStand(s.x, s.y, s.dir, s.st === 'eat' || s.st === 'thanks' ? 0 : Math.floor((s.wt || 0) * 6) % 2, s.st === 'eat' ? 'eat' : s.st === 'thanks' ? 'wave' : '')]); }
  actors.sort((a, b) => a[0] - b[0]).forEach((a) => a[1]());
  partyOverlay(); isnowDraw(); heartsDraw();
  puffsDraw(dt); gramoDraw(); drawSparks(dt);
  // fire glow on the room
  glow(266, 148, 70, '#ff9a3c', (0.1 + 0.16 * S.energy) * S.fireDim);
  drawBubbles(dt);
  // retro status bar (fades away with the other controls in full screen until you move the mouse or press a key)
  const hudOn = !(document.documentElement.classList.contains('ltf-tv-idle') || (root.querySelector('#hol') && root.querySelector('#hol').classList.contains('hol-idle')));
  S.hudA = clamp((S.hudA == null ? 1 : S.hudA) + (hudOn ? dt * 3 : -dt * 1.5), 0, 1);
  if (S.hudA > 0.01) {
  g.globalAlpha = 0.72 * S.hudA; R(0, H - 8, W, 8, '#000000'); g.globalAlpha = S.hudA;
  pxText(`* PRESENTS ${String(PRESENTS.length).padStart(2, '0')}  COOKIES ${S.cookies}  NUTS ${String(S.nutsTotal).padStart(3, '0')}  TOYS ${String(S.toysMade).padStart(2, '0')}  SONGS ${String(S.songs.length).padStart(2, '0')}`, 3, H - 6, '#ffe680');
  const sn = C.name.toUpperCase(); pxText(sn, W - sn.length * 4 - 3, H - 6, C.lights[Math.floor(S.t * 2) % 5]);
  g.globalAlpha = 1;
  }
}
let lastT = performance.now(), hudT = 0;
function step(dt) {
  S.t += dt; beatTick(dt); C = mixScheme();
  const bd = bands(8);
  think(dt); draw(dt, bd);
  { const on = !!(S.toast && S.t < S.toast.until), cap = $('#hol-cap'); if (cap.classList.contains('on') !== on) cap.classList.toggle('on', on); if (on && cap.textContent !== S.toast.t) cap.textContent = S.toast.t; }
  hudT += dt; if (hudT > 1) { hudT = 0; $('#hol-clock').textContent = S.toast && S.t < S.toast.until ? S.toast.t : `\u{1F3A8} ${SCHEMES[S.scheme].name}${S.schemeAuto ? ' · new colours in ' + Math.max(0, Math.ceil(S.schemeNext)) + 's' : ''}`; }
}
function frame(now) { requestAnimationFrame(frame); const dt = clamp((now - lastT) / 1000, 0, 0.1); lastT = now; step(dt); }
C = mixScheme();
requestAnimationFrame(frame);

/* ---------- taps on the scene ---------- */
cv.addEventListener('click', (e) => {
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  const st = STOCK.find((s) => x > s.x - 2 && x < s.x + 11 && y > 86 && y < 104); if (st) return popKitten(st);
  if (x > 97 && x < 139 && y > 76 && y < 150) return (rnd() < 0.5 ? startParty() : startCarolers()) === false ? (startCarolers() === false && startParty()) : 0;
  if (x > 10 && x < 88 && y > 30 && y < 106) return S.sleigh ? startDeer() : startSleigh();
  if (x > 228 && x < 304 && y > 29 && y < 150) return startSanta();
  const n = NUTS.find((k) => Math.abs(x - k.x) < 6 && y > k.y - 32 && y < k.y); if (n) return taskFeed(n.busy ? null : n);
  if (x > 316 && x < 352 && y > 130 && y < 180) { say({ x: CHAIR.x, y: 136, h: 0 }, pick(['Ho ho ho!', 'Merry Christmas!', 'Have you been good this year?']), 2.2); S.santa.hum = 2; return; }
  if (Math.abs(x - TX) < hw(y) && y > TY - 8 && y < TB) { for (let i = 0; i < 12; i++) { const L = pick(LIGHTS); sparkle(L.x, L.y, C.lights[i % 5], 1); } sparkle(TX, TY - 5, '#ffffff', 10); return; }
  elfJob();
});

/* ---------- buttons ---------- */
(function () { const sel = $('#hol-evsel'); EVENTS.forEach(([k, label]) => { const o = document.createElement('option'); o.value = k; o.textContent = label; sel.appendChild(o); }); })();
$('#hol-evgo').addEventListener('click', () => { const v = $('#hol-evsel').value; surprise(v === 'random' ? null : v); });
$('#hol-xrand').addEventListener('click', () => { const p = pick(XMAS.length ? XMAS : PLAYLISTS); sel.value = p[1]; loadEmbed('spotify:playlist:' + p[1], true); });
try { const sv = localStorage.getItem('hol.scheme'); if (sv && sv !== 'auto' && SCHEMES[+sv]) { S.schemeAuto = false; S.scheme = S.schemePrev = +sv; $('#hol-scheme').value = sv; } } catch (e) {}
$('#hol-scheme').addEventListener('change', function () { try { localStorage.setItem('hol.scheme', this.value); } catch (e) {} if (this.value === 'auto') { S.schemeAuto = true; S.schemeNext = 40; } else { S.schemeAuto = false; setScheme(+this.value); } });
$('#hol-fscheme').addEventListener('click', () => { nextScheme(); if (!S.schemeAuto) $('#hol-scheme').value = String(S.scheme); });

window.holDebug = { EVENTS, surprise, S, step, surprise, startSanta, startCarolers, startSleigh, startDeer, taskToy, taskFeed, taskBring, songStart, setPlaying, ELVES, CATS, NUTS, TOYS, PRESENTS };
})();
