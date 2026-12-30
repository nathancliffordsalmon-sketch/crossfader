/* Like the Fish: the music remote for every experience (Holiday, Island, Shore Club, Phantasea, Rubber Tree,
   Fishings, FISHAMP, RetroAmp…). One script, loaded on each experience page after the experience's own script.

   - A slim dock at the bottom: 🎵 Pick music · ⏯ · ⏭ · 🎲 surprise · ⤢ full screen, with the song that's playing.
   - "Pick music" opens one big, simple sheet: Start something (quick play), the Like the Fish playlists as tiles
     (with a filter box), follow my Spotify app, paste a link, microphone, and "In this experience" (the scene,
     event and style pickers the experience already has, as tap-able chips).
   - Full screen (on any device, and always on the TV app): the dock and the experience's own bars fade away
     after a few seconds; any tap, mouse move or remote press brings them back.
   - TV remote: arrows move between tiles, OK picks, BACK closes. ltf-tv.js opens the sheet with ◀ / ▼ / ≡.

   It never plays music itself: it drives each experience's own controls (quick play, Spotify player, game music,
   mic), so every music source and credit those already have keeps working. Public API: window.LTFDeck. */
(function () {
  'use strict';
  if (window.LTFDeck) return;
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const BASE = SRC ? SRC.replace(/common\/ltf-deck\.js.*$/, '') : 'https://cdn.jsdelivr.net/gh/nathancliffordsalmon-sketch/crossfader@main/site-assets/';
  const UA = navigator.userAgent || '';
  let tvSession = false; try { tvSession = sessionStorage.getItem('ltf.tv') === '1'; } catch (e) {}
  const TV = /LTFTV/.test(UA) || /[?&]tv=1\b/.test(location.search) || tvSession;

  /* On the TV app, load the remote helper from this same version (the app's own copy then stands down). */
  if (TV && !window.__ltfTvLoaded && !window.__ltfTv) {
    window.__ltfTvLoaded = 1;
    const s = document.createElement('script'); s.src = BASE + 'tv/ltf-tv.js'; (document.head || document.documentElement).appendChild(s);
  }

  /* ---------- catch the Spotify player's controller, so the dock can play/pause it ---------- */
  let spCtrl = null, spPlaying = false;
  function wrapApi(a) {
    if (!a || a.__ltfDeckW) return; a.__ltfDeckW = 1;
    const cc = a.createController;
    a.createController = function (el, opts, cb) {
      return cc.call(a, el, opts, function (c) {
        spCtrl = c; if (!window.ltfCtrl) window.ltfCtrl = c;
        try { c.addListener('playback_update', (e) => { const d = (e && e.data) || {}; spPlaying = !d.isPaused && !d.isBuffering; paint(); }); } catch (x) {}
        if (cb) cb(c);
      });
    };
  }
  (function () {
    let h = window.onSpotifyIframeApiReady;
    if (h) { const orig = h; h = function (a) { wrapApi(a); return orig(a); }; }
    try {
      Object.defineProperty(window, 'onSpotifyIframeApiReady', {
        configurable: true,
        get: () => h,
        set: (f) => { h = function (a) { wrapApi(a); return f && f(a); }; }
      });
    } catch (e) {}
    if (window.SpotifyIframeApi) wrapApi(window.SpotifyIframeApi);
  })();

  const q = (s, r) => { try { return (r || document).querySelector(s); } catch (e) { return null; } };
  const qa = (s, r) => { try { return Array.from((r || document).querySelectorAll(s)); } catch (e) { return []; } };
  const shown = (el) => { if (!el) return false; const cs = getComputedStyle(el); return cs.display !== 'none' && cs.visibility !== 'hidden' && (el.offsetParent !== null || cs.position === 'fixed'); };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P = location.pathname;

  /* ---------- each experience's controls (they share naming patterns; a few have their own) ---------- */
  const byText = (sel, re) => qa(sel).find((b) => re.test((b.textContent || '') + ' ' + (b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '')));
  const first = (...sels) => { for (const s of sels) { const el = typeof s === 'function' ? s() : q(s); if (el) return el; } return null; };
  const quickBar = () => { const go = qa('button.go').find((b) => /^\s*▶\s*play\s*$/i.test(b.textContent || '')); return go ? go.parentElement : null; };
  const ROOTS = '#hol,#isl,#shr,#pq,#pq-root,#fishamp,#rtg,#cif,#ra,#retroamp,#hol-root,#isl-root,#shr-root';
  const C = {
    root: () => q('#hol,#isl,#shr,#pq,#fishamp,#rtg,#cif,#ra,#retroamp') || q(ROOTS),
    fs: () => first('button[id$="-fs"]:not(#pq-fsx)', '.rtg-fsbtn', '.cif-fs', '#dive', '#ra-full', () => byText('button', /full\s*screen|fullscreen|⤢|⛶/i)),
    exit: () => qa('#fsClose, .ra-fs-x, #pq-fsx, .cif-fsx').find(shown) || null,
    full: () => !!(q('.isl-full, .hol-full, .shr-full, .rtg-full, .cif-full, #pq-tv.full, .pq-full, #fs.open') || C.exit() || document.fullscreenElement || (() => { const b = C.fs(); return b && /exit|✕/i.test(b.textContent || ''); })()),
    qsel: () => first('select[id$="-qsel"]', '#qpSel', '.cif-gmcoll', '#ra-gmcoll', () => { const b = quickBar(); return b && b.querySelector('select'); }),
    play: () => first('button[id$="-qgo"]', '#qpGo', '.cif-gmgo', '#ra-rkobtn', () => { const b = quickBar(); return b && b.querySelector('button.go'); }),
    stop: () => first(() => { const s = q('button[id$="-qstop"]'); return s && !s.hidden ? s : null; }, () => { const b = quickBar(); const s = b && b.querySelector('button.stop'); return s && !s.hidden && getComputedStyle(s).display !== 'none' ? s : null; }),
    next: () => first('button[id$="-gmnext"]', '#rko-next', '.cif-gmnext', '#ra-next', () => (/fishamp/.test(P) ? q('#next') : null), 'button[id$="-amnext"]'),
    surprise: () => first('button[id$="-enc"]', '#rtg-cray', () => qa('.cif-boom').find(shown) || q('.cif-boom'), '#fsNext', '#pq-vzmode', 'button[id$="-fscheme"]', 'button[id$="-skip"]'),
    pl: () => first('select[id$="-pl"]', '#spSel', '.cif-pl'),
    url: () => first('input[id$="-url"]:not([id$="-amurl"])', '#spUrl'),
    load: () => first('button[id$="-load"]:not([id$="-amload"])', '#spLoad'),
    rand: () => first('button[id$="-rand"]:not([id$="-xrand"])', '#spRand', '.cif-rand'),
    spTab: () => first('[data-tab="sp"]', () => byText('button', /^\s*spotify player( here)?\s*$/i)),
    acctTab: () => q('[data-tab="acct"]'),
    follow: () => first(() => { const h = q('[id$="-acct-btn"]'); return h && (h.tagName === 'BUTTON' ? h : h.querySelector('button')); }, '.cif-acct', '#ra-spbtn', () => byText('button', /my spotify app|my spotify account|follow whatever|connect my spotify/i)),
    micTab: () => q('[data-tab="mic"]'),
    mic: () => first('button[id$="-mic"]:not([id$="-vzmic"])', '#spMic', () => byText('button', /start listening|use the mic|dance to the room/i)),
    now: () => first(() => qa('[id$="-now"], #pq-songnow, #fsName, #gmNow, .cif-now, #rtg-now').find((e) => (e.textContent || '').trim())),
    panel: () => first('[data-tab="sp"]', 'select[id$="-pl"]', '#spSel', 'select[id$="-qsel"]', '#qpSel', () => C.qsel())
  };
  /* selects that pick music (the sheet has its own way to do those) */
  const MUSIC_SEL = /(-qsel|-pl|-gmcoll|-gmsub|-rkosel|^qpSel|^spSel|^gmColl|^gmSub|^rko-sel|^gm-coll|-amurl)$/;

  function audioPlaying() { return qa('audio,video').some((a) => !a.paused && !a.ended && a.currentTime > 0); }
  function isPlaying() { return spPlaying || audioPlaying() || !!C.stop(); }
  function spConnected() { try { const t = JSON.parse(localStorage.getItem('rtg-sp-tok') || '{}') || {}; return !!(t.tok || t.refresh); } catch (e) { return false; } }
  function playlists() {
    let L = (window.PQ_PLAYLISTS && window.PQ_PLAYLISTS.length) ? window.PQ_PLAYLISTS.slice() : [];
    if (!L.length) { const s = C.pl(); if (s) L = Array.from(s.options).filter((o) => /^[A-Za-z0-9]{16,}$/.test(o.value)).map((o) => [o.text, o.value]); }
    L = L.filter(([n]) => !/^secret$/i.test(n));
    const xmas = (n) => /xmas|christmas|holiday|santa|noel|winter/i.test(n);
    if (/holiday/.test(P)) L.sort((a, b) => xmas(b[0]) - xmas(a[0]));
    return L;
  }

  /* ---------- styles ---------- */
  const css = document.createElement('style');
  css.textContent = `
.ltfd,.ltfd *{box-sizing:border-box}
.ltfd{font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-tap-highlight-color:transparent}
#ltfd-dock{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:2147483600;display:flex;align-items:center;gap:6px;padding:6px;border-radius:999px;background:rgba(14,10,28,.82);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);box-shadow:0 10px 30px rgba(0,0,0,.45);color:#fff;max-width:calc(100vw - 20px);transition:opacity .45s ease,transform .45s ease}
#ltfd-dock.ltfd button{all:unset;cursor:pointer;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;gap:6px;height:46px;min-width:46px;padding:0 12px;border-radius:999px;font:700 16px/1 system-ui,sans-serif;color:#fff;background:rgba(255,255,255,.08);transition:background .15s,transform .1s}
#ltfd-dock.ltfd button:hover{background:rgba(255,255,255,.18)}
#ltfd-dock.ltfd button:active{transform:scale(.95)}
#ltfd-dock.ltfd button:focus-visible{outline:3px solid #ffd24a;outline-offset:2px}
#ltfd-dock.ltfd button.main{background:#ff7a1a;color:#1a0d00;padding:0 18px}
#ltfd-dock.ltfd button.main:hover{background:#ff9140}
#ltfd-dock.ltfd button[disabled]{opacity:.35;cursor:default}
#ltfd-dock.ltfd .now{max-width:min(34vw,340px);padding:0 8px 0 4px;font:500 13px/1.25 system-ui,sans-serif;color:#e9e2ff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ltfd-dock.ltfd .now:empty{display:none}
#ltfd-dock.away{opacity:0;transform:translate(-50%,20px);pointer-events:none}
@media (max-width:640px){#ltfd-dock.ltfd .now,#ltfd-dock .lbl{display:none}#ltfd-dock.ltfd button{height:44px;min-width:44px;padding:0 10px}}
html.ltfd-full #ltfd-dock{bottom:max(64px,calc(env(safe-area-inset-bottom) + 56px))}
html.ltfd-idle #ltfd-dock{opacity:0;transform:translate(-50%,24px);pointer-events:none}
html.ltfd-idle :is(.hol-hud,.isl-hud,.shr-hud,.hol-ov,.isl-ov,.shr-ov,.hol-fs,.isl-fs,.shr-fs,.ltf-cast-btn,.pq-fsbar,#pq-fsx,#pq-fsshop,#pq-fsinfo,.cif-ov,.cif-fs,.cif-fsbar,.rtg-fsbtn,.rtg-ctlbtn,.rtg-hud,.ra-fs-x,#fsClose,#fsNext,#fsPlay,#fsCast,#fsName,#fsSub,.fsbar,.fs-ui){opacity:0!important;pointer-events:none!important;transition:opacity .9s ease!important}
html.ltfd-idle,html.ltfd-idle *{cursor:none!important}
#ltfd-sheet{position:fixed;inset:0;z-index:2147483640;display:none;background:rgba(6,3,16,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;overflow:auto;overscroll-behavior:contain;padding:max(18px,3vh) max(14px,3vw) 40px}
#ltfd-sheet.on{display:block;animation:ltfdIn .18s ease}
@keyframes ltfdIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
#ltfd-sheet.ltfd .wrap{max-width:1180px;margin:0 auto}
#ltfd-sheet.ltfd .top{display:flex;align-items:center;gap:12px;margin-bottom:6px}
#ltfd-sheet h2{margin:0;flex:1;font:800 clamp(22px,2.6vw,38px)/1.1 system-ui,sans-serif;color:#ffd24a;letter-spacing:.01em}
#ltfd-sheet.ltfd .hint{margin:0 0 14px;color:#cfc4ff;font-size:clamp(13px,1.15vw,17px)}
#ltfd-sheet h3{margin:22px 0 10px;font:700 clamp(14px,1.25vw,19px)/1.2 system-ui,sans-serif;color:#fff;opacity:.9;text-transform:uppercase;letter-spacing:.08em}
#ltfd-sheet.ltfd .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(140px,15vw,220px),1fr));gap:12px}
#ltfd-sheet.ltfd .grid.big{grid-template-columns:repeat(auto-fill,minmax(clamp(160px,18vw,260px),1fr))}
#ltfd-sheet.ltfd .ltfd-t{all:unset;box-sizing:border-box;cursor:pointer;position:relative;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;min-height:clamp(74px,8.5vw,118px);padding:12px 14px;border-radius:16px;background:var(--bg,linear-gradient(135deg,#2a1a5a,#3c2380));border:2px solid rgba(255,255,255,.1);color:#fff;transition:transform .12s,border-color .12s,box-shadow .12s;overflow:hidden}
#ltfd-sheet.ltfd .ltfd-t:hover{border-color:rgba(255,255,255,.4)}
#ltfd-sheet.ltfd .ltfd-t:focus,#ltfd-sheet.ltfd .ltfd-t:focus-visible,#ltfd-sheet.ltfd .ltfd-t.f{outline:none;transform:scale(1.04);border-color:#ffd24a;box-shadow:0 0 0 3px #ffd24a,0 10px 30px rgba(255,210,74,.25);z-index:1}
#ltfd-sheet.ltfd .ltfd-t .e{position:absolute;top:8px;right:10px;font-size:clamp(22px,2.2vw,34px);opacity:.95}
#ltfd-sheet.ltfd .ltfd-t b{font:700 clamp(14px,1.3vw,19px)/1.15 system-ui,sans-serif;padding-right:30px;text-shadow:0 1px 3px rgba(0,0,0,.5)}
#ltfd-sheet.ltfd .ltfd-t small{font:400 clamp(11px,.95vw,14px)/1.3 system-ui,sans-serif;color:#f2ecff;opacity:.85}
#ltfd-sheet.ltfd .ltfd-t.on{border-color:#1db954;box-shadow:0 0 0 2px #1db954}
#ltfd-sheet.ltfd .ltfd-t.on::after{content:"▶ playing";position:absolute;left:12px;top:9px;font:700 11px system-ui;color:#b8ffcf}
#ltfd-sheet.ltfd .x{all:unset;cursor:pointer;width:48px;height:48px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:24px;background:rgba(255,255,255,.12);color:#fff}
#ltfd-sheet.ltfd .x:focus-visible,#ltfd-sheet.ltfd .x.f{outline:3px solid #ffd24a}
#ltfd-sheet input{all:unset;box-sizing:border-box;width:100%;max-width:520px;padding:12px 16px;border-radius:12px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.18);color:#fff;font:500 16px system-ui,sans-serif}
#ltfd-sheet input:focus{border-color:#ffd24a}
#ltfd-sheet.ltfd .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#ltfd-sheet.ltfd .chips{display:flex;flex-wrap:wrap;gap:8px}
#ltfd-sheet.ltfd .chip{all:unset;cursor:pointer;padding:10px 14px;border-radius:999px;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.12);font:600 clamp(13px,1.05vw,16px) system-ui,sans-serif;color:#fff}
#ltfd-sheet.ltfd .chip:hover{background:rgba(255,255,255,.2)}
#ltfd-sheet.ltfd .chip:focus,#ltfd-sheet.ltfd .chip.f{outline:none;border-color:#ffd24a;box-shadow:0 0 0 3px #ffd24a}
#ltfd-sheet.ltfd .chip.sel{background:#ff7a1a;color:#1a0d00;border-color:#ff7a1a}
#ltfd-sheet.ltfd .grp{margin:10px 0 4px;font:600 13px system-ui;color:#cfc4ff}
#ltfd-sheet.ltfd .note{margin:10px 0 0;color:#cfc4ff;font-size:13px;line-height:1.45}
#ltfd-sheet.ltfd .note a{color:#ffb070}
#ltfd-sheet.ltfd .more{margin-top:10px}
#ltfd-toast{position:fixed;left:50%;top:max(16px,3vh);transform:translateX(-50%);z-index:2147483646;background:rgba(14,10,28,.92);color:#fff;border:2px solid #ffd24a;border-radius:14px;padding:10px 18px;font:600 clamp(15px,1.4vw,22px)/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .3s;max-width:88vw;text-align:center}
#ltfd-toast.on{opacity:1}
#ltfd-toast small{display:block;font-weight:400;font-size:.78em;color:#ffe6a8;margin-top:4px}
html.ltf-tv #ltfd-dock{bottom:3vh}
html.ltf-tv #ltfd-dock.ltfd button{height:58px;min-width:58px;font-size:20px}
html.ltf-tv #ltfd-dock.ltfd .now{font-size:17px;max-width:40vw}
html.ltf-tv .ltfd-tvonly{display:inline}
#ltfd-sheet.ltfd .ltfd-tvonly{display:none}
html.ltf-tv .ltfd-notv{display:none!important}`;
  (document.head || document.documentElement).appendChild(css);

  /* ---------- toast ---------- */
  let toastT = 0;
  function toast(msg, sub, ms) {
    if (window.__ltfTvToast) { window.__ltfTvToast(msg, sub, ms); return; }
    let el = q('#ltfd-toast'); if (!el) { el = document.createElement('div'); el.id = 'ltfd-toast'; el.className = 'ltfd'; host().appendChild(el); }
    el.innerHTML = esc(msg) + (sub ? '<small>' + esc(sub) + '</small>' : ''); el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms || 2600);
  }
  /* everything of ours lives inside the element that's in full screen (otherwise it can't be seen there) */
  function host() { const f = document.fullscreenElement || document.webkitFullscreenElement; return (f && f.tagName !== 'IFRAME' && f.tagName !== 'VIDEO' && f.tagName !== 'CANVAS') ? f : document.body; }
  function rehome() { const h = host(); ['#ltfd-dock', '#ltfd-sheet', '#ltfd-toast'].forEach((s) => { const el = q(s); if (el && el.parentNode !== h) h.appendChild(el); }); }
  document.addEventListener('fullscreenchange', () => { rehome(); setTimeout(() => { paint(); place(); }, 50); wake(); });
  document.addEventListener('webkitfullscreenchange', () => { rehome(); wake(); });

  /* ---------- actions ---------- */
  let lastKind = '';
  function setSel(sel, value) { if (!sel) return false; sel.value = value; if (sel.value !== value) return false; sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true })); return true; }
  function quickOptions() {
    const s = C.qsel(); if (!s) return [];
    return Array.from(s.options).filter((o) => !o.disabled && o.value !== '').map((o) => ({ value: o.value, text: o.text.trim() }));
  }
  const isSpotifyOpt = (o) => /spotify|christmas playlist/i.test(o.text) || /^(spotify|xmas)$/.test(o.value);
  function quickPlay(value) {
    const s = C.qsel(), go = C.play();
    if (!s || !go) return false;
    const o = Array.from(s.options).find((x) => x.value === value);
    if (TV && spConnected() && o && isSpotifyOpt(o) && window.ltfTvPlaySpotify) { window.ltfTvPlaySpotify(randomPl(value === 'xmas')); lastKind = 'sp'; return true; }
    if (o && !isSpotifyOpt(o) && window.__ltfTvLeaveFollow) window.__ltfTvLeaveFollow();
    setSel(s, value); go.click(); lastKind = o && isSpotifyOpt(o) ? 'sp' : 'gm';
    if (lastKind === 'sp') nudgeSpotify();
    return true;
  }
  function randomPl(xmas) {
    let L = playlists(); if (xmas) { const x = L.filter(([n]) => /xmas|christmas|holiday|santa|noel|winter/i.test(n)); if (x.length) L = x; }
    return L[Math.floor(Math.random() * L.length)];
  }
  function stopOthers() { qa('audio').forEach((a) => { if (!a.paused) a.pause(); }); }
  function playSpotify(pl) {
    if (!pl) return;
    if (TV && spConnected() && window.ltfTvPlaySpotify) { window.ltfTvPlaySpotify([pl[0], pl[1], pl[2] || 'playlist']); lastKind = 'sp'; return; }
    stopOthers();
    const tab = C.spTab(); if (tab) tab.click();
    const kind = pl[2] || 'playlist', link = 'https://open.spotify.com/' + kind + '/' + pl[1];
    const url = C.url(), load = C.load(), sel = C.pl();
    if (url && load) { url.value = link; url.dispatchEvent(new Event('input', { bubbles: true })); if (sel && kind === 'playlist') try { sel.value = pl[1]; } catch (e) {} load.click(); }
    else if (sel && kind === 'playlist' && setSel(sel, pl[1])) { /* the experience loads it on change */ }
    else { const r = C.rand(); if (r) r.click(); else return toast('This experience can’t take Spotify links', 'Try “Start something” instead'); }
    lastKind = 'sp';
    toast('🎧 ' + pl[0], 'Loading the Spotify player…');
    nudgeSpotify();
  }
  /* The Spotify player usually starts by itself; if it hasn't after a few seconds, say what to do. */
  let nudgeT = 0;
  function nudgeSpotify() {
    clearTimeout(nudgeT);
    let tries = 0;
    const tryPlay = () => { if (spPlaying) return; const c = spCtrl || window.ltfCtrl; if (c) try { c.play(); } catch (e) {} if (++tries < 3) nudgeT = setTimeout(tryPlay, 1500); else nudgeT = setTimeout(() => { if (!spPlaying && !audioPlaying()) toast('Tap ▶ in the green Spotify player', 'Pick music → “Show the Spotify player”. Only 30-second clips? Log in to Spotify in this browser.', 7000); }, 2500); };
    nudgeT = setTimeout(tryPlay, 1800);
  }
  function followSpotify() {
    if (TV) { if (window.ltfTvConnect && !spConnected()) { window.ltfTvConnect(); return; } }
    const t = C.acctTab(); if (t) t.click();
    setTimeout(() => {
      const b = C.follow();
      if (b) { b.click(); lastKind = 'acct'; if (spConnected()) toast('🎧 Following your Spotify app', 'Play anything in Spotify (phone, computer, speaker) and the room follows along', 5000); }
      else if (window.LTFSP && window.LTFSP.connect) window.LTFSP.connect();
      else toast('Open “My Spotify app” in the controls below the experience');
    }, 120);
  }
  function useMic() {
    stopOthers(); if (window.__ltfTvLeaveFollow) window.__ltfTvLeaveFollow();
    const t = C.micTab(); if (t) t.click();
    setTimeout(() => { const b = C.mic(); if (b) { b.click(); lastKind = 'mic'; toast('🎤 Listening to the room', 'Allow the microphone if your browser asks'); } else toast('This experience doesn’t have a mic mode'); }, 120);
  }
  function showControls() {
    close();
    if (C.full()) { const x = C.exit(); if (x) x.click(); else { const b = C.fs(); if (b && /exit|✕/i.test(b.textContent || '')) b.click(); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); } }
    setTimeout(() => { const t = lastKind === 'mic' ? C.micTab() : lastKind === 'acct' ? C.acctTab() : C.spTab(); if (t && lastKind) t.click(); const el = C.panel(); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); try { el.focus({ preventScroll: true }); } catch (e) {} } }, 250);
  }
  function playPause() {
    if (TV && window.ltfTvKey && window.__ltfTvFollowing && window.__ltfTvFollowing()) { window.ltfTvKey('playpause'); return; }
    const c = spCtrl || window.ltfCtrl;
    if (isPlaying()) {
      const s = C.stop(); if (s) s.click();
      else if (spPlaying && c) try { c.togglePlay(); } catch (e) {}
      else if (/fishamp/.test(P)) { const p = q('#pause'); if (p) p.click(); }
      else if (/retroamp/.test(P)) { const p = q('#ra-play'); if (p) p.click(); }
      qa('audio,video').forEach((a) => { if (!a.paused) a.pause(); });
      spPlaying = false;
    } else {
      if (lastKind === 'sp' && c) { try { c.resume ? c.resume() : c.togglePlay(); } catch (e) {} }
      else if (!C.play()) { open(); return; }
      else C.play().click();
    }
    setTimeout(paint, 300);
  }
  function next() {
    if (TV && window.ltfTvKey && window.__ltfTvFollowing && window.__ltfTvFollowing()) { window.ltfTvKey('next'); return; }
    const b = C.next(); if (b && (lastKind !== 'sp' || !spPlaying)) { b.click(); toast('⏭ Next song'); return; }
    const s = C.qsel(); if (lastKind === 'sp' || (s && isSpotifyOpt(s.options[s.selectedIndex] || {}))) { const pl = randomPl(/holiday/.test(P)); playSpotify(pl); return; }
    if (b) { b.click(); toast('⏭ Next song'); }
  }
  function surprise() {
    if (window.__ltfTvSurprise && window.__ltfTvSurprise()) return;
    const b = C.surprise(); if (b) { b.click(); toast('🎁 Surprise!'); } else toast('No surprises here — try “In this experience” under 🎵');
  }
  function toggleFull() {
    if (C.full()) { const x = C.exit(); if (x) { x.click(); return; } }
    const b = C.fs(); if (b) b.click(); else { const r = C.root(); if (r && r.requestFullscreen) r.requestFullscreen().catch(() => {}); }
    setTimeout(() => { paint(); place(); }, 300);
  }


  /* ---------- smooth mode: for slow devices (Fire TV) and anything that starts to lag ----------
     Glow shadows and canvas filters are very slow on TV graphics chips, so smooth mode switches them off
     (the experiences' own bloom still glows), caps animation at 30 frames a second, and tells experiences
     (window.LTF_LITE + an 'ltf-lite' event) so they can draw fewer pixels. Choice is remembered per device. */
  let liteOn = false;
  const LITE_KEY = 'ltf.smooth';
  function liteSaved() { try { return localStorage.getItem(LITE_KEY); } catch (e) { return null; } }
  function setLite(on, remember) {
    if (remember) try { localStorage.setItem(LITE_KEY, on ? '1' : '0'); } catch (e) {}
    if (on === liteOn) return;
    liteOn = on; window.LTF_LITE = on;
    document.documentElement.classList.toggle('ltfd-lite', on);
    window.dispatchEvent(new Event('ltf-lite'));
  }
  (function patchCanvas() {
    const P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if (!P) return;
    const sb = Object.getOwnPropertyDescriptor(P, 'shadowBlur'), fl = Object.getOwnPropertyDescriptor(P, 'filter');
    if (sb && sb.set) Object.defineProperty(P, 'shadowBlur', { configurable: true, enumerable: sb.enumerable, get() { return sb.get.call(this); }, set(v) { sb.set.call(this, liteOn ? 0 : v); } });
    if (fl && fl.set) Object.defineProperty(P, 'filter', { configurable: true, enumerable: fl.enumerable, get() { return fl.get.call(this); }, set(v) { fl.set.call(this, liteOn ? 'none' : v); } });
    // 30 frames a second in smooth mode: callbacks wait for every other screen refresh
    const raf = window.requestAnimationFrame.bind(window), caf = window.cancelAnimationFrame.bind(window);
    let queue = new Map(), nextId = 1, pending = 0, last = 0;
    function tick(ts) {
      pending = 0;
      if (liteOn && ts - last < 30) { pending = raf(tick); return; }
      last = ts; const run = queue; queue = new Map();
      run.forEach((cb) => { try { cb(ts); } catch (e) { setTimeout(() => { throw e; }); } });
    }
    window.requestAnimationFrame = function (cb) { const id = nextId++; queue.set(id, cb); if (!pending) pending = raf(tick); return id; };
    window.cancelAnimationFrame = function (id) { queue.delete(id); if (!queue.size && pending) { caf(pending); pending = 0; } };
  })();
  if (liteSaved() === '1' || (TV && liteSaved() !== '0')) setLite(true);
  /* not decided yet on this device: watch the frame rate while something animates; under ~40 fps, switch on */
  function watchFps() {
    if (liteOn || liteSaved() === '0') return;
    const raf = window.requestAnimationFrame;
    let n = 0, t0 = 0, slow = 0;
    (function f(ts) {
      if (liteOn || document.hidden) { if (!liteOn) setTimeout(watchFps, 5000); return; }
      if (!t0) t0 = ts;
      if (++n === 90) {
        const fps = 90000 / (ts - t0);
        if (fps < 40 && (C.full() || isPlaying())) slow++; else slow = 0;
        if (slow >= 2) { setLite(true); toast('⚡ Smooth mode is on', 'This device was struggling, so the fancy glows are off. Change it under 🎵 Pick music.', 5000); return; }
        n = 0; t0 = ts;
      }
      raf(f);
    })(performance.now());
  }
  setTimeout(watchFps, 4000);

  /* ---------- the dock ---------- */
  let dock = null;
  function buildDock() {
    dock = document.createElement('div'); dock.id = 'ltfd-dock'; dock.className = 'ltfd'; dock.setAttribute('role', 'toolbar'); dock.setAttribute('aria-label', 'Music');
    dock.innerHTML = `<button class="main" data-a="pick" title="Pick music (M)">🎵<span class="lbl"> Pick music</span></button>
      <button data-a="pp" title="Play / pause (Space)" aria-label="Play or pause">▶</button>
      <button data-a="next" title="Next song (N)" aria-label="Next song">⏭</button>
      <button data-a="sur" title="Surprise! (S)" aria-label="Surprise">🎲</button>
      <span class="now" aria-live="polite"></span>
      <button data-a="fs" title="Full screen (F)" aria-label="Full screen">⤢</button>`;
    dock.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return; wake();
      ({ pick: open, pp: playPause, next, sur: surprise, fs: toggleFull })[b.dataset.a]();
    });
    host().appendChild(dock);
  }
  function paint() {
    if (!dock) return;
    const pp = q('[data-a="pp"]', dock); pp.textContent = isPlaying() ? '⏸' : '▶';
    const n = C.now(); const t = n ? (n.textContent || '').trim() : '';
    const now = q('.now', dock); if (now.textContent !== t) now.textContent = t;
    q('[data-a="fs"]', dock).textContent = C.full() ? '✕' : '⤢';
    q('[data-a="fs"]', dock).title = C.full() ? 'Leave full screen (F)' : 'Full screen (F)';
    q('[data-a="next"]', dock).disabled = !C.next() && !C.qsel() && !playlists().length;
    q('[data-a="sur"]', dock).hidden = !C.surprise() && !/retroamp|shore-club/.test(P);
    q('[data-a="fs"]', dock).hidden = !C.fs() && !C.full();
  }
  /* keep the dock out of the way when the experience is scrolled off screen */
  let rootVisible = true;
  function watchRoot() {
    const r = C.root(); if (!r || !('IntersectionObserver' in window)) return;
    new IntersectionObserver((es) => { rootVisible = es.some((x) => x.isIntersecting); place(); }, { threshold: 0.15 }).observe(r);
  }
  function place() { const f = C.full(); document.documentElement.classList.toggle('ltfd-full', f); if (dock) dock.classList.toggle('away', !rootVisible && !f && !TV); }

  /* ---------- fade everything when nobody's touching anything (full screen only) ---------- */
  let idleT = 0;
  function wake() {
    const h = document.documentElement; h.classList.remove('ltfd-idle');
    clearTimeout(idleT);
    idleT = setTimeout(() => {
      const ae = document.activeElement, busy = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
      const hovering = dock && dock.matches(':hover');
      if (!busy && !hovering && !isOpen() && !q('#ltf-tv-qr') && C.full()) { if (ae && dock && dock.contains(ae)) ae.blur(); h.classList.add('ltfd-idle'); }
    }, TV ? 4000 : 3000);
  }
  ['mousemove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach((ev) => document.addEventListener(ev, () => { wake(); }, { capture: true, passive: true }));

  /* ---------- the sheet ---------- */
  let sheet = null;
  const PAL = ['#5b2a86,#a43c8f', '#1b4b7a,#2a8fb8', '#7a2a2a,#d0603a', '#1d5c3a,#3aa66a', '#3a2a7a,#6a4ad0', '#7a5a1a,#d0a03a', '#5a1a4a,#c0408a', '#1a4a5a,#3aa0b0', '#4a3a1a,#a0703a', '#2a2a5a,#5a6ad0'];
  const grad = (s) => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return 'linear-gradient(135deg,' + PAL[Math.abs(h) % PAL.length] + ')'; };
  const EMO = [[/c64|commodore/i, '🕹️'], [/relax/i, '🌊'], [/encaps/i, '🔮'], [/insan/i, '⚡'], [/glow/i, '✨'], [/drive/i, '🚗'], [/xmas|christmas|holiday/i, '🎄'], [/random|surprise/i, '🎲'], [/spotify/i, '🎧'], [/mic/i, '🎤']];
  const emo = (t) => { for (const [re, e] of EMO) if (re.test(t)) return e; return '🎵'; };
  function tile(label, sub, emoji, bg, attrs) { return `<button class="ltfd-t" ${attrs || ''} style="--bg:${bg}"><span class="e">${emoji}</span><b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`; }
  function thingsHtml() {
    const r = C.root(); if (!r) return '';
    const out = [];
    qa('select', r).forEach((s) => {
      if (MUSIC_SEL.test(s.id || '') || /cif-pl|cif-gmcoll/.test(s.className || '') || s.options.length < 2 || s.options.length > 40) return;
      const label = s.getAttribute('aria-label') || (s.title) || (s.previousElementSibling && s.previousElementSibling.tagName === 'LABEL' ? s.previousElementSibling.textContent : '') || 'Choose';
      const go = s.nextElementSibling && s.nextElementSibling.tagName === 'BUTTON' && /happen|go|show|play/i.test(s.nextElementSibling.textContent || '') ? s.nextElementSibling : null;
      if (out.some((o) => o.label === label)) return;
      out.push({ label, html: Array.from(s.options).map((o, i) => `<button class="chip${i === s.selectedIndex && !go ? ' sel' : ''}" data-sel="${esc(s.id || '')}" data-i="${i}">${esc(o.text.trim())}</button>`).join(''), sel: s });
    });
    const sb = C.surprise();
    const buttons = [];
    if (sb) buttons.push(`<button class="chip" data-click="surprise">🎲 ${esc(((sb.textContent || '').trim() || 'Surprise').replace(/^🎲\s*/, ''))}</button>`);
    qa('.isl-ov button,.hol-ov button,.shr-ov button,#shr-dn,#shr button.beach,#pq-new,#pq-sim', r).forEach((b, i) => { const t = (b.getAttribute('aria-label') || b.textContent || '').trim(); if (!t || /play or pause|full screen/i.test(t) || b === sb) return; b.dataset.ltfdB = 'b' + i; buttons.push(`<button class="chip" data-b="${b.dataset.ltfdB}">${esc((b.textContent || '').trim().length <= 3 ? (b.textContent || '').trim() + ' ' + t : (b.textContent || '').trim())}</button>`); });
    if (!out.length && !buttons.length) return '';
    return `<h3>✨ In this experience</h3>${buttons.length ? `<div class="chips">${buttons.join('')}</div>` : ''}${out.map((o) => `<div class="grp">${esc(o.label)}</div><div class="chips">${o.html}</div>`).join('')}`;
  }
  function plGrid(filter) {
    const f = (filter || '').trim().toLowerCase();
    const L = playlists().filter(([n]) => !f || n.toLowerCase().includes(f));
    if (!L.length) return `<p class="note">No playlist matches “${esc(filter)}”.</p>`;
    return L.map(([n, id]) => tile(n, '', '🎧', grad(n), `data-pl="${esc(id)}" data-n="${esc(n)}"`)).join('');
  }
  function build() {
    const qo = quickOptions();
    const tv = TV, conn = spConnected();
    const start = [];
    if (playlists().length) start.push(tile('Surprise me', 'A random Like the Fish playlist', '🎲', 'linear-gradient(135deg,#ff7a1a,#ff3f6c)', 'data-act="randpl"'));
    qo.filter((o) => !(isSpotifyOpt(o) && /random/i.test(o.text) && playlists().length)).forEach((o) => start.push(tile(o.text.replace(/^[\p{Extended_Pictographic}\uFE0F\s]+/u, ''), isSpotifyOpt(o) ? 'Spotify' : 'Free game music · plays right away', emo(o.text + ' ' + o.value), grad(o.value), `data-q="${esc(o.value)}"`)));
    const ways = [];
    if (C.follow() || tv) ways.push(tile(conn ? 'Follow my Spotify app' : (tv ? 'Connect Spotify' : 'Follow my Spotify app'), conn ? 'Connected ✓ · play anything in Spotify, the room follows' : (tv ? 'Scan a QR code with your phone (one time)' : 'Sign in once · full songs, any device'), '🎧', 'linear-gradient(135deg,#0d3b1e,#1db954)', 'data-act="follow"'));
    if (C.mic() && !tv) ways.push(tile('Use the microphone', 'Dance to whatever is playing in the room', '🎤', 'linear-gradient(135deg,#3a1a1a,#a33a3a)', 'data-act="mic"'));
    if (!tv && (C.url() || C.pl())) ways.push(tile('Show the Spotify player', 'Leave full screen and see the green player', '🟢', 'linear-gradient(135deg,#123a22,#2f7a4a)', 'data-act="player"'));
    ways.push(tile('All the controls', 'Everything this experience can do', '⚙️', 'linear-gradient(135deg,#2a2a3a,#4a4a6a)', 'data-act="controls"'));
    sheet.innerHTML = `<div class="wrap">
      <div class="top"><h2>🎵 Pick your music</h2><button class="x" data-act="close" aria-label="Close">✕</button></div>
      <p class="hint">${tv ? 'Arrows to move · OK to play · BACK to close' : 'Tap anything to start it. Press M any time to come back here.'}</p>
      ${start.length ? `<h3>Start something</h3><div class="grid big">${start.join('')}</div>` : ''}
      ${playlists().length ? `<h3>Like the Fish playlists${tv && conn ? ' · plays in Spotify' : ''}</h3>
        <div class="row" style="margin-bottom:10px"><input type="search" id="ltfd-f" placeholder="🔎 Find a playlist…" aria-label="Find a playlist"></div>
        <div class="grid" id="ltfd-pls">${plGrid('')}</div>
        ${C.url() && !tv ? `<div class="row more"><input type="url" id="ltfd-link" placeholder="…or paste any Spotify link (playlist, album or song)" aria-label="Spotify link"><button class="chip" data-act="link">▶ Play link</button></div>` : ''}` : ''}
      <h3>More ways to play</h3><div class="grid">${ways.join('')}</div>
      ${thingsHtml()}
      <h3>⚙️ Picture</h3><div class="chips"><button class="chip${liteOn ? ' sel' : ''}" data-act="lite">⚡ Smooth mode: ${liteOn ? 'on' : 'off'}</button></div>
      <p class="note">Smooth mode turns off the heaviest glow effects and runs at 30 frames a second. It’s on by default on the TV app; turn it on anywhere things feel laggy.</p>
      ${!tv && playlists().length ? `<p class="note">Spotify tip: hearing only 30-second clips? <a href="https://accounts.spotify.com/login" target="_blank" rel="noopener">Log in to Spotify</a> in this browser once, or use “Follow my Spotify app”.</p>` : ''}
    </div>`;
    const f = q('#ltfd-f', sheet);
    if (f) f.addEventListener('input', () => { q('#ltfd-pls', sheet).innerHTML = plGrid(f.value); });
    const l = q('#ltfd-link', sheet); if (l) l.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); playLink(); } });
  }
  function playLink() {
    const l = q('#ltfd-link', sheet), m = String((l && l.value) || '').match(/(playlist|album|track)[\/:]([A-Za-z0-9]{10,})/);
    if (!m) { toast('That doesn’t look like a Spotify link', 'In Spotify: Share → Copy link'); return; }
    close(); playSpotify(['Your link', m[2], m[1]]);
  }
  function onSheetClick(e) {
    const b = e.target.closest('button'); if (!b) { if (e.target === sheet) close(); return; }
    if (b.dataset.pl) { close(); playSpotify([b.dataset.n, b.dataset.pl, 'playlist']); return; }
    if (b.dataset.q != null) { close(); if (quickPlay(b.dataset.q)) toast('▶ ' + b.querySelector('b').textContent); return; }
    if (b.dataset.sel != null) {
      const s = b.dataset.sel ? document.getElementById(b.dataset.sel) : null; if (!s) return;
      s.selectedIndex = +b.dataset.i; s.dispatchEvent(new Event('change', { bubbles: true }));
      const go = s.nextElementSibling && s.nextElementSibling.tagName === 'BUTTON' ? s.nextElementSibling : null;
      if (go && /happen|go|show|play/i.test(go.textContent || '')) go.click();
      qa(`[data-sel="${b.dataset.sel}"]`, sheet).forEach((c) => c.classList.toggle('sel', c === b && !go));
      toast('✨ ' + b.textContent); if (go) close(); return;
    }
    if (b.dataset.b) { const t = q(`[data-ltfd-b="${b.dataset.b}"]`); close(); if (t) t.click(); return; }
    if (b.dataset.click === 'surprise') { close(); surprise(); return; }
    switch (b.dataset.act) {
      case 'close': close(); break;
      case 'randpl': close(); playSpotify(randomPl(/holiday/.test(P))); break;
      case 'follow': close(); followSpotify(); break;
      case 'mic': close(); useMic(); break;
      case 'player': lastKind = 'sp'; showControls(); break;
      case 'controls': showControls(); break;
      case 'link': playLink(); break;
      case 'lite': setLite(!liteOn, true); build(); { const c = q('[data-act="lite"]', sheet); if (c) c.focus({ preventScroll: true }); } toast(liteOn ? '⚡ Smooth mode on' : '✨ Full effects on'); break;
    }
  }
  function isOpen() { return !!(sheet && sheet.classList.contains('on')); }
  let lastFocus = null;
  function open() {
    if (!sheet) { sheet = document.createElement('div'); sheet.id = 'ltfd-sheet'; sheet.className = 'ltfd'; sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-label', 'Pick your music'); sheet.addEventListener('click', onSheetClick); }
    host().appendChild(sheet);
    build(); lastFocus = document.activeElement;
    sheet.classList.add('on'); sheet.scrollTop = 0;
    document.documentElement.classList.remove('ltfd-idle');
    qa('#ltf-tv-toast.on, #ltfd-toast.on').forEach((t) => t.classList.remove('on'));
    const firstTile = q('.ltfd-t', sheet); if (firstTile) setTimeout(() => firstTile.focus({ preventScroll: true }), 30);
  }
  function close() {
    if (!isOpen()) return false;
    sheet.classList.remove('on');
    if (lastFocus && lastFocus.focus && document.contains(lastFocus) && !TV) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
    else if (document.activeElement && sheet.contains(document.activeElement)) document.activeElement.blur();
    wake(); return true;
  }

  /* ---------- remote / keyboard ---------- */
  function navTargets() { return qa('.ltfd-t, .chip, .x, input', sheet).filter((el) => el.offsetParent !== null); }
  function move(dir) {
    const all = navTargets(), cur = document.activeElement && sheet.contains(document.activeElement) ? document.activeElement : null;
    if (!cur) { if (all[0]) all[0].focus(); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bd = Infinity;
    for (const el of all) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, dx = x - ax, dy = y - ay;
      const ok = dir === 'r' ? dx > 4 && Math.abs(dy) < a.height * 0.6 : dir === 'l' ? dx < -4 && Math.abs(dy) < a.height * 0.6 : dir === 'd' ? dy > 4 : dy < -4;
      if (!ok) continue;
      const d = (dir === 'l' || dir === 'r') ? Math.abs(dx) + Math.abs(dy) * 4 : Math.abs(dy) + Math.abs(dx) * 0.6;
      if (d < bd) { bd = d; best = el; }
    }
    if (best) { best.focus({ preventScroll: true }); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
  }
  window.addEventListener('keydown', (e) => {
    if (isOpen()) {
      const t = e.target, typing = t && t.tagName === 'INPUT';
      const k = e.key;
      if (k === 'Escape' || k === 'GoBack' || k === 'BrowserBack') { e.preventDefault(); e.stopImmediatePropagation(); close(); return; }
      if (typing && (k === 'ArrowLeft' || k === 'ArrowRight' || (k.length === 1))) return;
      const dir = { ArrowRight: 'r', ArrowLeft: 'l', ArrowDown: 'd', ArrowUp: 'u' }[k];
      if (dir) { e.preventDefault(); e.stopImmediatePropagation(); move(dir); return; }
      if (k === 'Enter' || k === ' ') { if (typing) { if (t.id === 'ltfd-link' || t.id === 'ltfd-f') return; } if (t && sheet.contains(t) && t.tagName === 'BUTTON') { e.preventDefault(); e.stopImmediatePropagation(); t.click(); } return; }
      e.stopImmediatePropagation(); return;
    }
    if (TV) return; // the TV helper handles the remote outside the sheet
    const t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable) || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'm') { e.preventDefault(); open(); }
    else if (k === 'n' && dock) { e.preventDefault(); next(); }
  }, true);

  /* ---------- start up once the experience is on the page ---------- */
  let tries = 0;
  function boot() {
    if (!C.root() && !C.qsel() && !C.fs()) { if (++tries < 60) return setTimeout(boot, 250); return; }
    if (!document.body) return setTimeout(boot, 100);
    buildDock(); paint(); watchRoot(); wake();
    setInterval(() => { paint(); place(); }, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

  window.LTFDeck = { open, close, isOpen, toast, playSpotify, quickPlay, playPause, next, surprise, toggleFull, wake, controls: C, isPlaying, setLite, version: 2 };
})();
