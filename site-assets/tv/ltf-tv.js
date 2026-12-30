/* Like the Fish TV helper: makes every music experience work with a TV remote.
   Switches on inside the Like the Fish TV app (user agent "LTFTV") or when a page is opened with ?tv=1.
   Remote:  OK = play (then: surprise)   ⏯ = play/pause   ▶ / ⏩ = next song   ◀ / ▼ / ≡ = pick music (big tiles)
            ▲ = surprise   BACK = close the picker, then leave full screen, then the menu
   Spotify: window.ltfTvConnect() shows a QR code; the phone signs in and hands the login to the TV. */
(function () {
  'use strict';
  if (window.__ltfTv) return; window.__ltfTv = 1;
  const inApp = /LTFTV/.test(navigator.userAgent);
  const tvParam = /[?&]tv=1\b/.test(location.search);
  let tvSession = false; try { tvSession = sessionStorage.getItem('ltf.tv') === '1'; } catch (e) {}
  if (!inApp && !tvParam && !tvSession) return;
  try { sessionStorage.setItem('ltf.tv', '1'); } catch (e) {}
  const native = window.LTFTVNative || null;
  const BASE = ((document.currentScript && document.currentScript.src) || 'https://cdn.jsdelivr.net/gh/nathancliffordsalmon-sketch/crossfader@main/site-assets/tv/ltf-tv.js').replace(/tv\/ltf-tv\.js.*$/, '');
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const css = document.createElement('style');
  css.textContent = `
html.ltf-tv #wpadminbar{display:none!important}
html.ltf-tv :focus-visible,html.ltf-tv a:focus,html.ltf-tv button:focus,html.ltf-tv select:focus,html.ltf-tv input:focus{outline:4px solid #ffd24a!important;outline-offset:3px!important;box-shadow:0 0 0 8px rgba(255,210,74,.35)!important}
#ltf-tv-toast{position:fixed;left:50%;top:4vh;transform:translateX(-50%);z-index:2147483647;background:rgba(12,8,30,.92);color:#fff;border:2px solid #ffd24a;border-radius:14px;padding:12px 22px;font:600 24px/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .3s;max-width:86vw;text-align:center}
#ltf-tv-toast.on{opacity:1}
#ltf-tv-toast small{display:block;font-size:18px;font-weight:400;color:#ffe6a8;margin-top:6px}
#ltf-tv-qr{position:fixed;inset:0;z-index:2147483647;background:rgba(8,4,20,.94);display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;color:#fff}
#ltf-tv-qr .box{display:flex;gap:4vw;align-items:center;background:linear-gradient(180deg,#2a1a5a,#140a26);border:3px solid #1db954;border-radius:24px;padding:4vh 4vw;max-width:86vw}
#ltf-tv-qr .qr{background:#fff;border-radius:14px;padding:12px;line-height:0;color:#140a26}
#ltf-tv-qr .qr svg{width:34vh;height:34vh}
#ltf-tv-qr h2{margin:0 0 1.5vh;font-size:clamp(22px,3vw,44px);color:#1db954}
#ltf-tv-qr p{margin:.8vh 0;font-size:clamp(14px,1.6vw,24px);line-height:1.4}
#ltf-tv-qr b.code{white-space:nowrap;font:800 clamp(22px,3vw,44px) monospace;letter-spacing:.12em;color:#ffd24a}
#ltf-tv-qr small{display:block;margin-top:2vh;color:#c8b8ff;font-size:clamp(12px,1.2vw,18px)}
/* full screen: bars, buttons and info fade out after a few seconds; any remote press or mouse move brings them back */
html.ltf-tv :is(.hol-hud,.isl-hud,.shr-hud,.hol-ov,.isl-ov,.shr-ov,.hol-fs,.isl-fs,.shr-fs,.ltf-cast-btn,.pq-fsbar,#pq-fsx,#pq-fsshop,.cif-ov,.cif-fs,.cif-fsbar,.rtg-fsbtn,.rtg-ctlbtn,.rtg-hud,.ra-fs-x){transition:opacity .35s ease}
html.ltf-tv-idle :is(.hol-hud,.isl-hud,.shr-hud,.hol-ov,.isl-ov,.shr-ov,.hol-fs,.isl-fs,.shr-fs,.ltf-cast-btn,.pq-fsbar,#pq-fsx,#pq-fsshop,.cif-ov,.cif-fs,.cif-fsbar,.rtg-fsbtn,.rtg-ctlbtn,.rtg-hud,.ra-fs-x){opacity:0!important;pointer-events:none!important;transition:opacity .9s ease}
html.ltf-tv-idle,html.ltf-tv-idle *{cursor:none!important}
/* one Spotify login for the whole TV app: the web player (which wants its own login) is hidden; music plays in the Spotify app */
html.ltf-sp iframe[src*="open.spotify.com"],html.ltf-sp [id$="-embed"]:not([id$="-amembed"]),html.ltf-sp #rtg-embed,html.ltf-sp .rtg-fullsongs{display:none!important}
.ltf-sp-note{display:none}
html.ltf-sp .ltf-sp-note{display:block;margin:8px 0;padding:10px 14px;border-radius:10px;background:#0d3b1e;color:#d8ffe4;font:600 16px/1.4 system-ui,sans-serif}`;
  document.head.appendChild(css);
  document.documentElement.classList.add('ltf-tv');

  const q = (s) => { try { return document.querySelector(s); } catch (e) { return null; } };
  const qa = (s) => { try { return Array.from(document.querySelectorAll(s)); } catch (e) { return []; } };
  const shown = (el) => !!el && (el.offsetParent !== null || getComputedStyle(el).position === 'fixed') && getComputedStyle(el).visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
  let toastT = 0;
  function toast(msg, sub, ms) {
    let el = q('#ltf-tv-toast'); if (!el) { el = document.createElement('div'); el.id = 'ltf-tv-toast'; document.body.appendChild(el); }
    el.innerHTML = msg + (sub ? '<small>' + sub + '</small>' : ''); el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms || 2400);
  }

  /* ---------- hide the bars when nobody is touching anything ---------- */
  let idleT = 0;
  function wake() {
    const h = document.documentElement; if (h.classList.contains('ltf-tv-idle')) h.classList.remove('ltf-tv-idle');
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      const ae = document.activeElement, busy = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
      if (!busy && !q('#ltf-tv-qr') && typeof window.__ltfTvFull === 'function' && window.__ltfTvFull()) h.classList.add('ltf-tv-idle'); else wake();
    }, 4000);
  }
  ['keydown', 'mousemove', 'pointerdown', 'wheel', 'touchstart'].forEach((ev) => document.addEventListener(ev, wake, { capture: true, passive: true }));
  wake();

  /* ---------- on-screen keyboard: the app opens it whenever a text box gets focus ---------- */
  function kb(t) { if (native && t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') && !/^(button|checkbox|radio|range|submit|file|color)$/i.test(t.type || '')) { try { native.showKeyboard(); } catch (err) {} } }
  document.addEventListener('focusin', (e) => kb(e.target), true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter') kb(e.target); }, true);

  /* ---------- Spotify with a QR code ---------- */
  function spotifyConnected() { try { const t = JSON.parse(localStorage.getItem('rtg-sp-tok') || '{}') || {}; return !!(t.tok || t.refresh); } catch (e) { return false; } }
  let qrPoll = 0;
  function closeQR() { const o = q('#ltf-tv-qr'); if (o) o.remove(); clearInterval(qrPoll); qrPoll = 0; }
  function loadQRLib() { return new Promise((res, rej) => { if (window.qrcode) return res(); const s = document.createElement('script'); s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  async function connectSpotify() {
    closeQR();
    const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', n = new Uint8Array(8); crypto.getRandomValues(n);
    const code = Array.from(n, (b) => A[b % A.length]).join(''), url = 'https://likethefish.ca/tv-link/?c=' + code;
    const o = document.createElement('div'); o.id = 'ltf-tv-qr';
    o.innerHTML = `<div class="box"><div class="qr" id="ltf-tv-qrimg">…</div><div><h2>🎧 Connect Spotify</h2>
      <p>Point your phone’s camera at the code and sign in to Spotify on your phone.</p>
      <p>Or on any phone or computer go to <b>likethefish.ca/tv-link</b> and enter <b class="code">${code.slice(0, 4)}-${code.slice(4)}</b></p>
      <p>Then play music in Spotify and pick this <b>Fire TV</b> as the speaker (or use the Spotify app on the TV). The experiences follow along.</p>
      <small>Waiting for your phone… · BACK to cancel · the code works for 10 minutes</small></div></div>`;
    document.body.appendChild(o);
    try { await loadQRLib(); const qr = window.qrcode(0, 'M'); qr.addData(url); qr.make(); q('#ltf-tv-qrimg').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 1, scalable: true }); } catch (e) { const im = q('#ltf-tv-qrimg'); if (im) im.textContent = 'likethefish.ca/tv-link'; }
    const t0 = Date.now();
    qrPoll = setInterval(async () => {
      if (Date.now() - t0 > 10 * 60 * 1000) { closeQR(); toast('The code expired', 'Choose Connect Spotify to get a new one'); return; }
      try {
        const r = await fetch('/wp-json/ltf/v1/tvlink?code=' + code + '&t=' + Date.now(), { cache: 'no-store' }); const j = await r.json();
        if (j && j.data) { localStorage.setItem('rtg-sp-tok', j.data); closeQR(); toast('✅ Spotify connected', 'Play music in Spotify and pick this Fire TV as the speaker', 5000); setTimeout(() => location.reload(), 2500); }
      } catch (e) {}
    }, 3000);
  }
  window.ltfTvConnect = connectSpotify;
  window.ltfTvSpotify = spotifyConnected;
  window.__ltfTvToast = toast;

  /* ---------- the remote drives the real Spotify app (needs the "control playback" permission) ---------- */
  function loadLTFSP() { return new Promise((res) => { if (window.LTFSP) return res(); const s = document.createElement('script'); s.src = BASE + 'rko/ltf-spotify.js'; s.onload = res; s.onerror = res; document.head.appendChild(s); }); }
  async function spApi(method, path, body) {
    await loadLTFSP(); if (!window.LTFSP) return { status: 0 };
    const tk = await window.LTFSP.token(); if (!tk) return { status: 401 };
    try {
      const r = await fetch('https://api.spotify.com/v1' + path, { method, headers: { Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      let j = null; try { j = await r.json(); } catch (e) {}
      return { status: r.status, j };
    } catch (e) { return { status: 0 }; }
  }
  async function spState() { const r = await spApi('GET', '/me/player'); return r.status === 200 && r.j ? r.j : null; }
  async function spDevice() {
    const r = await spApi('GET', '/me/player/devices'); if (r.status === 401) return { relogin: true };
    const d = (r.j && r.j.devices) || [];
    return d.find((x) => x.is_active) || d.find((x) => /fire|cube|tv/i.test(x.name || '') || x.type === 'TV') || d[0] || null;
  }
  function needPermission(r) { const t = JSON.stringify((r && r.j) || ''); return r && (r.status === 401 || (r.status === 403 && /scope|permission/i.test(t))); }
  const FALLBACK_PL = [['Little Toy Trains Xmas', '1q7EovJ41z7lqw42TWNFSk'], ['Blue Xmas', '5yGXLeg8LmYBB4GQhIYd2b'], ['Good Mood Songs', '5deKqn3QCxmLCkGwOT6ZYH'], ['Video Games', '4KvLmylCkqYL0BBmgxVawD'], ['Nova Scotia', '3bsHXvDpP5NnP9D5RDTbfh']];
  function playlists() {
    const all = (window.PQ_PLAYLISTS && window.PQ_PLAYLISTS.length) ? window.PQ_PLAYLISTS : FALLBACK_PL;
    if (/holiday/.test(location.pathname)) { const x = all.filter(([n]) => /xmas|christmas|holiday|santa|noel|winter/i.test(n)); if (x.length) return x; }
    return all;
  }
  async function spPlay(pl) {
    let dev = await spDevice();
    if (dev && dev.relogin) { toast('Spotify needs you to sign in again', 'Scan the new code with your phone', 6000); setTimeout(connectSpotify, 2500); return false; }
    if (!dev && native && (native.openSpotifyUri || native.openSpotify)) {
      // Spotify isn't running on the TV yet: open it (straight to this playlist on app 1.5+); the app comes back by itself
      toast('Opening Spotify for a moment…', 'Like the Fish comes right back · if it doesn’t, press BACK', 9000);
      const uri = pl ? 'spotify:' + ((pl[2]) || 'playlist') + ':' + pl[1] : '';
      try { if (native.openSpotifyUri) native.openSpotifyUri(uri); else native.openSpotify(); } catch (e) {}
      for (let i = 0; i < 16 && !dev; i++) { await sleep(1500); dev = await spDevice(); if (dev && dev.relogin) dev = null; }
    }
    if (!dev) { toast('No Spotify speaker found', 'Open Spotify on your phone, play anything and pick this Fire TV as the speaker', 8000); return false; }
    const kind = (pl && pl[2]) || 'playlist';
    const body = !pl ? undefined : kind === 'track' ? { uris: ['spotify:track:' + pl[1]] } : { context_uri: 'spotify:' + kind + ':' + pl[1] };
    const r = await spApi('PUT', '/me/player/play?device_id=' + encodeURIComponent(dev.id), body);
    if (needPermission(r)) { toast('One more step', 'Connect Spotify again so the TV can start songs (scan the new code)', 6000); setTimeout(connectSpotify, 2500); return false; }
    if (r.status >= 300) { toast('Spotify didn’t start', r.status === 403 ? 'Starting songs from the TV needs Spotify Premium' : 'Try again, or start it from your phone', 6000); return false; }
    if (pl && kind === 'playlist') spApi('PUT', '/me/player/shuffle?state=true&device_id=' + encodeURIComponent(dev.id));
    return true;
  }

  const onMenu = /^\/tv\/?$/.test(location.pathname);
  if (onMenu) {
    window.ltfTvBack = () => { if (q('#ltf-tv-qr')) { closeQR(); return true; } return false; };
    window.ltfTvKey = () => {};
    return;
  }

  /* ---------- the music picker (common/ltf-deck.js): big tiles for every music choice, works with the remote ---------- */
  if (!window.LTFDeck) { const s = document.createElement('script'); s.src = BASE + 'common/ltf-deck.js'; document.head.appendChild(s); }
  const deck = () => window.LTFDeck || null;

  /* ---------- each experience's controls ---------- */
  const P = location.pathname;
  const byText = (sel, re) => qa(sel).find((b) => re.test((b.textContent || '') + ' ' + (b.getAttribute('title') || '')));
  const first = (...sels) => { for (const s of sels) { const el = typeof s === 'function' ? s() : q(s); if (el) return el; } return null; };
  const quickBar = () => { const go = qa('button.go').find((b) => /^\s*▶\s*play\s*$/i.test(b.textContent || '')); return go ? go.parentElement : null; };
  const C = {
    fs: () => first('button[id$="-fs"]', '.rtg-fsbtn', '.cif-fs', '#dive', '#ra-full', () => byText('button', /full\s*screen|fullscreen|⤢|⛶/i)),
    exit: () => qa('#fsClose, .ra-fs-x, #pq-fsx, .cif-fsx').find(shown) || null,
    full: () => !!(q('.isl-full, .hol-full, .shr-full, .rtg-full, .cif-full, #pq-tv.full, .pq-full') || C.exit() || (() => { const b = C.fs(); return b && /exit|✕/i.test(b.textContent || ''); })()),
    qsel: () => first('select[id$="-qsel"]', '#qpSel', '.cif-gmcoll', '#ra-gmcoll', () => { const b = quickBar(); return b && b.querySelector('select'); }),
    play: () => first('button[id$="-qgo"]', '#qpGo', '.cif-gmgo', '#ra-rkobtn', () => { const b = quickBar(); return b && b.querySelector('button.go'); }),
    stop: () => first(() => { const s = q('button[id$="-qstop"]'); return s && !s.hidden ? s : null; }, () => { const b = quickBar(); const s = b && b.querySelector('button.stop'); return s && !s.hidden && getComputedStyle(s).display !== 'none' ? s : null; }),
    next: () => first('button[id$="-gmnext"]', '#rko-next', '.cif-gmnext', '#ra-next', () => (/fishamp/.test(P) ? q('#next') : null), 'button[id$="-amnext"]'),
    surprise: () => first('button[id$="-enc"]', '#rtg-cray', () => qa('.cif-boom').find(shown) || q('.cif-boom'), '#fsNext', '#pq-vzmode', 'button[id$="-fscheme"]', 'button[id$="-skip"]'),
    follow: () => first('[data-tab="acct"]', '.cif-acct', '#ra-spbtn', () => byText('button', /my spotify app|my spotify account|follow whatever/i))
  };
  function isFull() { return C.full(); }
  window.__ltfTvFull = isFull;
  function setFull(on) {
    if (isFull() === on) return;
    if (!on) { const x = C.exit(); if (x) { x.click(); return; } }
    const b = C.fs(); if (b) b.click();
  }
  let state = 'idle'; // idle | playing | following | paused
  function audioPlaying() { return qa('audio,video').some((a) => !a.paused && !a.ended); }
  function playing() { return state === 'playing' || audioPlaying() || !!C.stop(); }
  function play() { const b = C.play(); if (!b) return false; b.click(); state = 'playing'; return true; }
  function follow(quiet) {
    const b = C.follow(); if (!b || !spotifyConnected()) return false;
    if (state !== 'following') b.click();
    state = 'following';
    if (!quiet) toast('🎧 Following your Spotify', 'OK = play / surprise · ▶ next song · ◀ change playlist', 4500);
    return true;
  }
  function pause() {
    if (/fishamp/.test(P)) { const p = q('#pause'); if (p) p.click(); }
    else if (/retroamp/.test(P)) { const p = q('#ra-play'); if (p && audioPlaying()) p.click(); }
    else { const s = C.stop(); if (s) s.click(); }
    qa('audio,video').forEach((a) => a.pause()); if (state !== 'following') state = 'paused'; return true;
  }
  function surprise() {
    if (/retroamp/.test(P)) { const v = q('#ra-viz'); if (v) { v.selectedIndex = (v.selectedIndex + 1) % v.options.length; v.dispatchEvent(new Event('change', { bubbles: true })); toast('✨ ' + v.options[v.selectedIndex].text); return true; } }
    if (/shore-club/.test(P)) {
      const cyc = (id, label) => { const v = q(id); if (!v || !v.options.length) return false; v.selectedIndex = (v.selectedIndex + 1) % v.options.length; v.dispatchEvent(new Event('change', { bubbles: true })); toast(label + v.options[v.selectedIndex].text); return true; };
      const r = Math.random();
      if (r < 0.4 && cyc('#shr-fact', '🎶 Now on stage: ')) return true;
      if (r < 0.75 && cyc('#shr-fscn', '✨ ')) return true;
      const b2 = r < 0.88 ? qa('#shr button.beach')[0] : q('#shr-dn'); if (b2) { b2.click(); toast(r < 0.88 ? '🏖 Off to the beach!' : '🌙 ' + (b2.textContent || '').trim()); return true; }
    }
    const b = C.surprise(); if (b) { b.click(); toast('🎁 Surprise!'); return true; }
    return false;
  }
  async function nextSong() {
    if (state === 'following') { const r = await spApi('POST', '/me/player/next'); if (needPermission(r)) { toast('One more step', 'Connect Spotify again so the TV can skip songs'); setTimeout(connectSpotify, 2500); } else toast('⏭ Next song'); return; }
    const b = C.next(); if (b) { b.click(); toast('⏭ Next song'); return; }
    toast('⏭ Use the player for the next song', 'Press ▼ to show the controls');
  }
  /* ◀ walks through: Like the Fish playlists in your Spotify app (once connected), then game music and the other quick-play choices */
  function changeMusic() {
    const sel = C.qsel(), list = [];
    const isSpotifyOpt = (o) => /spotify|christmas playlist/i.test(o.text) || /^(spotify|xmas)$/.test(o.value);
    if (spotifyConnected() && C.follow()) playlists().slice(0, 12).forEach((pl) => list.push({ label: '🎧 ' + pl[0] + ' (Spotify)', go: async () => { follow(true); if (await spPlay(pl)) toast('🎧 ' + pl[0], 'Playing in Spotify · the room follows along'); } }));
    if (sel) Array.from(sel.options).forEach((o, i) => { if (o.disabled || o.value === '' || (spotifyConnected() && isSpotifyOpt(o))) return; list.push({ label: o.text, go: () => { if (state === 'following') spApi('PUT', '/me/player/pause'); state = 'idle'; sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true })); setTimeout(play, 80); toast('🎵 ' + o.text.trim()); } }); });
    if (!list.length) { toast('◀ Pick music from the controls', 'Press ▼ to show them'); return; }
    changeMusic.i = ((changeMusic.i == null ? -1 : changeMusic.i) + 1) % list.length;
    list[changeMusic.i].go();
  }
  function showControls() {
    setFull(false);
    setTimeout(() => { const b = C.play() || C.fs(); if (b) { b.scrollIntoView({ block: 'center' }); b.focus(); } }, 200);
    toast('Controls', 'Arrows + OK to choose · ≡ = back to full screen', 3500);
  }
  /* OK: in Spotify mode, start a playlist if nothing is playing, otherwise a surprise; else quick play */
  async function okPressed() {
    if (state === 'following') {
      const st = await spState();
      if (st && st.is_playing) { surprise(); return; }
      if (st && st.item) { const r = await spApi('PUT', '/me/player/play'); if (r.status < 300) { toast('▶ Playing'); return; } }
      const pl = playlists()[Math.floor(Math.random() * playlists().length)];
      if (await spPlay(pl)) toast('🎧 ' + pl[0], 'Playing in Spotify · OK again = a surprise · ◀ = another playlist', 5000);
      return;
    }
    if (playing()) { surprise(); return; }
    const s = C.qsel();
    if (spotifyConnected() && (!s || isSpotifyOpt(s.options[s.selectedIndex])) && follow(true)) return okPressed();
    if (play()) toast('▶ Playing', 'OK again = a surprise · ◀ = change the music');
  }
  async function playPause() {
    if (state === 'following') {
      const st = await spState();
      const r = await spApi('PUT', st && st.is_playing ? '/me/player/pause' : '/me/player/play');
      if (needPermission(r)) { toast('One more step', 'Connect Spotify again so the TV can pause and play'); setTimeout(connectSpotify, 2500); return; }
      toast(st && st.is_playing ? '⏸ Paused' : '▶ Playing'); return;
    }
    if (playing()) { pause(); toast('⏸ Paused'); } else { okPressed(); setFull(true); }
  }

  /* ---------- every Spotify control in every experience uses the one QR login ---------- */
  function markSpotify() {
    const on = spotifyConnected(); document.documentElement.classList.toggle('ltf-sp', on);
    if (!on) return;
    qa('[id$="-embed"]:not([id$="-amembed"]), #rtg-embed').forEach((emb) => {
      if (emb.previousElementSibling && emb.previousElementSibling.classList && emb.previousElementSibling.classList.contains('ltf-sp-note')) return;
      const n = document.createElement('div'); n.className = 'ltf-sp-note'; n.textContent = '🎧 Spotify is connected: these playlists play in the Spotify app on this TV, with full songs.';
      emb.parentNode.insertBefore(n, emb);
    });
  }
  setTimeout(markSpotify, 1500); window.addEventListener('storage', markSpotify);
  window.ltfTvPlaySpotify = playOnSpotify;
  window.__ltfTvFollowing = () => state === 'following';
  /* picking game music or the mic: stop following Spotify (and pause it, so two things don't play at once) */
  window.__ltfTvLeaveFollow = () => { if (state === 'following') { spApi('PUT', '/me/player/pause'); state = 'idle'; } };
  window.ltfTvBackFromSpotify = () => { wake(); setFull(true); };
  window.ltfTvSpotifyMissing = () => toast('Spotify isn’t installed on this TV', 'Get it from the Amazon Appstore, or play Spotify on your phone and pick this Fire TV as the speaker', 8000);
  window.__ltfTvSurprise = () => (/retroamp|shore-club/.test(P) ? surprise() : false);
  function parseSpotify(u) { const m = String(u || '').match(/(playlist|album|track)[\/:]([A-Za-z0-9]{10,})/); return m ? ['Your link', m[2], m[1]] : null; }
  function plFromSelect(sel) { if (!sel || !sel.value) return null; const o = sel.options[sel.selectedIndex]; const id = parseSpotify(sel.value) ? parseSpotify(sel.value)[1] : sel.value; return /^[A-Za-z0-9]{16,}$/.test(id) ? [o ? o.text : 'Playlist', id, 'playlist'] : null; }
  function randomPl(xmas) { let L = playlists(); if (xmas) { const x = ((window.PQ_PLAYLISTS && window.PQ_PLAYLISTS.length) ? window.PQ_PLAYLISTS : FALLBACK_PL).filter(([n]) => /xmas|christmas|holiday|santa|noel|winter/i.test(n)); if (x.length) L = x; } return L[Math.floor(Math.random() * L.length)]; }
  async function playOnSpotify(pl) {
    if (!pl) return;
    follow(true);
    if (await spPlay(pl)) { toast('🎧 ' + pl[0], 'Playing in Spotify · the room follows along', 5000); setFull(true); }
  }
  const isSpotifyOpt = (o) => !!o && (/spotify|christmas playlist/i.test(o.text) || /^(spotify|xmas)$/.test(o.value));
  document.addEventListener('click', (e) => {
    const el = e.target && e.target.closest ? e.target.closest('a,button') : null; if (!el) return;
    const id = el.id || '', cls = (el.className && el.className.baseVal == null ? el.className : '') || '', txt = (el.textContent || '').trim();
    const connected = spotifyConnected();
    const stop = () => { e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); };
    // Spotify log-in links and "connect" buttons: use the QR code instead
    if (el.tagName === 'A' && /accounts\.spotify\.com|open\.spotify\.com/.test(el.href || '')) { stop(); if (connected) toast('🎧 Spotify is already connected', 'Music plays in the Spotify app on this TV'); else connectSpotify(); return; }
    if (el.tagName === 'BUTTON' && /connect my spotify|log in with spotify|connect spotify/i.test(txt)) { stop(); if (connected) { follow(); } else connectSpotify(); return; }
    if (!connected) return;
    // quick-play bars: a Spotify choice plays in the Spotify app
    const qsel = C.qsel();
    if (el === C.play() && qsel && isSpotifyOpt(qsel.options[qsel.selectedIndex])) { stop(); playOnSpotify(randomPl(qsel.value === 'xmas')); return; }
    if (/(^|\s)cif-play(\s|$)/.test(cls)) { stop(); playOnSpotify(plFromSelect(q('.cif-pl')) || randomPl()); return; }
    // the Spotify tab: random, Christmas, load
    if (/-xrand$/.test(id)) { stop(); playOnSpotify(randomPl(true)); return; }
    if (/(-rand$|^spRand$)/.test(id) || /(^|\s)cif-rand(\s|$)/.test(cls)) { stop(); playOnSpotify(randomPl()); return; }
    if (/(-load$|-embed-load$|^spLoad$)/.test(id)) {
      stop();
      const url = q('input[id$="-url"]'), fromUrl = url && url.value ? parseSpotify(url.value) : null;
      playOnSpotify(fromUrl || plFromSelect(q('select[id$="-pl"], #spSel, .cif-pl')) || randomPl());
      return;
    }
  }, true);
  document.addEventListener('change', (e) => {
    const t = e.target; if (!spotifyConnected() || !t || t.tagName !== 'SELECT') return;
    if (/(-pl$|^spSel$)/.test(t.id || '') || /(^|\s)cif-pl(\s|$)/.test(t.className || '')) { e.stopImmediatePropagation(); playOnSpotify(plFromSelect(t)); }
  }, true);

  /* ---------- keys: arrows and OK come straight from the remote; the app sends ⏯ ⏪ ⏩ ≡ through ltfTvKey ---------- */
  window.ltfTvKey = function (name) {
    wake();
    if (q('#ltf-tv-qr')) return;
    if (name === 'playpause') playPause();
    else if (name === 'next') nextSong();
    else if (name === 'prev') { if (deck()) { if (deck().isOpen()) deck().close(); else deck().open(); } else changeMusic(); }
    else if (name === 'menu') { if (deck()) { if (deck().isOpen()) deck().close(); else deck().open(); return; } if (isFull()) showControls(); else { setFull(true); if (document.activeElement) document.activeElement.blur(); toast('Full screen', 'OK = play · ▲ = surprise · ▼ = controls'); } }
  };
  window.ltfTvBack = function () {
    wake();
    if (q('#ltf-tv-qr')) { closeQR(); return true; }
    if (deck() && deck().isOpen()) { deck().close(); return true; }
    const ae = document.activeElement;
    if (ae && (ae.tagName === 'SELECT' || ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA')) { ae.blur(); return true; }
    if (isFull()) { showControls(); return true; }
    return false;
  };
  document.addEventListener('keydown', (e) => {
    if (q('#ltf-tv-qr')) { e.preventDefault(); return; }
    const t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') return;
    const k = e.key;
    if (k === 'MediaPlayPause' || k === 'MediaPlay' || k === 'MediaPause') { e.preventDefault(); window.ltfTvKey('playpause'); return; }
    if (!isFull()) return; // outside full screen the remote moves around the controls normally
    let used = true;
    if (k === 'Enter' || k === ' ') okPressed();
    else if (k === 'ArrowUp') { if (!surprise()) used = false; }
    else if (k === 'ArrowDown') { if (deck()) deck().open(); else showControls(); }
    else if (k === 'ArrowRight' || k === 'MediaTrackNext' || k === 'MediaFastForward') nextSong();
    else if (k === 'ArrowLeft' || k === 'MediaTrackPrevious' || k === 'MediaRewind') { if (deck()) deck().open(); else changeMusic(); }
    else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* ---------- on arrival: go full screen and show the remote guide ---------- */
  let tries = 0;
  (function arrive() {
    const b = C.fs();
    if (!b) { if (++tries < 40) setTimeout(arrive, 250); return; }
    setTimeout(() => {
      setFull(true); if (document.activeElement) document.activeElement.blur();
      const guide = () => toast('Press OK to play · ◀ or ▼ to pick music', 'OK = play / surprise · ▶ next song · ▲ surprise · BACK menu', 7000);
      if (!spotifyConnected()) { guide(); return; }
      // only follow Spotify when something is actually playing there; otherwise leave the room free for any music
      spState().then((st) => { if (st && st.is_playing && follow(true)) toast('🎧 Playing along with your Spotify', 'OK = a surprise · ▶ next song · ◀ pick other music · BACK menu', 6000); else guide(); });
    }, 700);
  })();
})();
