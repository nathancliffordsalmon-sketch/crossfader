/* Like the Fish TV helper: makes the music experiences work with a TV remote.
   Switches on inside the Like the Fish TV app (user agent "LTFTV") or when a page is opened with ?tv=1.
   Remote:  OK = play (then: surprise)   ⏯ = play/pause   ▶ / ⏩ = next song   ◀ / ⏪ = change the music
            ▲ = surprise   ▼ or ≡ = show the controls (≡ again = back to full screen)   BACK = leave full screen, then the menu */
(function () {
  'use strict';
  if (window.__ltfTv) return; window.__ltfTv = 1;
  const inApp = /LTFTV/.test(navigator.userAgent);
  const tvParam = /[?&]tv=1\b/.test(location.search);
  if (!inApp && !tvParam && sessionStorage.getItem('ltf.tv') !== '1') return;
  try { sessionStorage.setItem('ltf.tv', '1'); } catch (e) {}

  const css = document.createElement('style');
  css.textContent = `
html.ltf-tv #wpadminbar{display:none!important}
html.ltf-tv :focus-visible,html.ltf-tv a:focus,html.ltf-tv button:focus,html.ltf-tv select:focus{outline:4px solid #ffd24a!important;outline-offset:3px!important;box-shadow:0 0 0 8px rgba(255,210,74,.35)!important}
#ltf-tv-toast{position:fixed;left:50%;top:4vh;transform:translateX(-50%);z-index:2147483647;background:rgba(12,8,30,.92);color:#fff;border:2px solid #ffd24a;border-radius:14px;padding:12px 22px;font:600 24px/1.3 system-ui,sans-serif;pointer-events:none;opacity:0;transition:opacity .3s;max-width:86vw;text-align:center}
#ltf-tv-toast.on{opacity:1}
#ltf-tv-toast small{display:block;font-size:18px;font-weight:400;color:#ffe6a8;margin-top:6px}
#ltf-tv-home{position:fixed;right:2vw;bottom:3vh;z-index:2147483646;font:600 20px system-ui,sans-serif;background:#d8323a;color:#fff;border:0;border-radius:12px;padding:10px 18px}`;
  document.head.appendChild(css);
  document.documentElement.classList.add('ltf-tv');

  const onMenu = /^\/tv\/?$/.test(location.pathname);
  const q = (s) => document.querySelector(s);
  const qa = (s) => Array.from(document.querySelectorAll(s));
  let toastT = 0;
  function toast(msg, sub, ms) {
    let el = q('#ltf-tv-toast'); if (!el) { el = document.createElement('div'); el.id = 'ltf-tv-toast'; document.body.appendChild(el); }
    el.innerHTML = msg + (sub ? '<small>' + sub + '</small>' : ''); el.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), ms || 2200);
  }
  if (onMenu) { window.ltfTvBack = () => false; window.ltfTvKey = () => {}; return; }

  /* --- find the controls of whichever experience this page is --- */
  const vis = (el) => el && el.offsetParent !== null || (el && getComputedStyle(el).position === 'fixed');
  const byId = (suffix) => q('[id$="-' + suffix + '"]');
  const byText = (re) => qa('button').find((b) => re.test(b.textContent || ''));
  const fsBtn = () => byId('fs') || byText(/full\s*screen|⤢|⛶/i);
  const FULL = ['.isl-full', '.hol-full', '.shr-full', '.rtg-full', '.cif-full', '#pq-tv.full', '.pq-full'];
  function isFull() { if (FULL.some((s) => q(s))) return true; const b = fsBtn(); return !!(b && /exit|✕/i.test(b.textContent || '')); }
  function setFull(on) { if (isFull() !== on) { const b = fsBtn(); if (b) b.click(); } }
  function playing() {
    const stop = byId('qstop'); if (stop) return !stop.hidden;
    return qa('audio,video').some((a) => !a.paused) || /⏸/.test((byId('fplay') || {}).textContent || '');
  }
  function play() { const b = byId('qgo') || byId('fplay') || byText(/^\s*▶\s*play/i); if (b) { b.click(); return true; } return false; }
  function pause() { const st = byId('qstop'); if (st && !st.hidden) { st.click(); return true; } const b = byId('fplay'); if (b && /⏸/.test(b.textContent || '')) { b.click(); return true; } qa('audio,video').forEach((a) => a.pause()); return true; }
  function surprise() { const b = byId('enc') || byId('fscheme') || byId('skip'); if (b) { b.click(); toast('🎁 Surprise!'); return true; } return false; }
  function nextSong() {
    const gm = byId('gmnext'), au = byId('gmau');
    if (gm && au && (!au.paused || au.currentTime > 0)) { gm.click(); toast('⏭ Next song'); return; }
    const am = byId('amnext'); if (am && vis(am)) { am.click(); toast('⏭ Next song'); return; }
    if (gm) { gm.click(); toast('⏭ Next song'); return; }
    toast('⏭ Use the Spotify player for the next song', 'Press ▼ to show the controls');
  }
  function changeMusic(dir) {
    const sel = byId('qsel'); if (!sel) { toast('◀ ▶ Pick music from the controls', 'Press ▼ to show them'); return; }
    let i = sel.selectedIndex;
    for (let n = 0; n < sel.options.length; n++) { i = (i + dir + sel.options.length) % sel.options.length; if (!sel.options[i].disabled) break; }
    sel.selectedIndex = i; sel.dispatchEvent(new Event('change', { bubbles: true }));
    play(); toast('🎵 ' + sel.options[i].text);
  }
  function showControls() { setFull(false); setTimeout(() => { const b = byId('qgo') || fsBtn(); if (b) { b.scrollIntoView({ block: 'center' }); b.focus(); } }, 150); toast('Controls', 'Use the arrows and OK · ≡ = back to full screen'); }

  /* --- keys: the page gets arrows and OK straight from the remote; the app sends ⏯ ⏪ ⏩ ≡ through ltfTvKey --- */
  window.ltfTvKey = function (name) {
    if (name === 'playpause') { if (playing()) { pause(); toast('⏸ Paused'); } else { if (play()) toast('▶ Playing'); setFull(true); } }
    else if (name === 'next') nextSong();
    else if (name === 'prev') changeMusic(1);
    else if (name === 'menu') { if (isFull()) showControls(); else { setFull(true); document.activeElement && document.activeElement.blur(); toast('Full screen', 'OK = play · ▲ = surprise · ▼ = controls'); } }
  };
  window.ltfTvBack = function () {
    const ae = document.activeElement;
    if (ae && ae.tagName === 'SELECT') { ae.blur(); return true; }
    if (isFull()) { showControls(); return true; }
    return false;
  };
  document.addEventListener('keydown', (e) => {
    const t = e.target, tag = t && t.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'IFRAME') return;
    const k = e.key;
    if (k === 'MediaPlayPause' || k === 'MediaPlay' || k === 'MediaPause') { e.preventDefault(); window.ltfTvKey('playpause'); return; }
    if (!isFull()) return; // outside full screen the remote moves around the controls normally
    let used = true;
    if (k === 'Enter' || k === ' ') { if (playing()) surprise(); else { if (play()) toast('▶ Playing', 'OK again = a surprise'); } }
    else if (k === 'ArrowUp') { if (!surprise()) used = false; }
    else if (k === 'ArrowDown') showControls();
    else if (k === 'ArrowRight' || k === 'MediaTrackNext' || k === 'MediaFastForward') nextSong();
    else if (k === 'ArrowLeft' || k === 'MediaTrackPrevious' || k === 'MediaRewind') changeMusic(1);
    else used = false;
    if (used) { e.preventDefault(); e.stopPropagation(); }
  }, true);

  /* --- on arrival: go full screen and show the remote guide --- */
  let tries = 0;
  (function arrive() {
    const b = fsBtn();
    if (!b) { if (++tries < 40) setTimeout(arrive, 250); return; }
    setTimeout(() => {
      setFull(true); if (document.activeElement) document.activeElement.blur();
      toast('Press OK to play', 'OK = play / surprise · ▶ next song · ◀ change music · ▲ surprise · ▼ controls · BACK menu', 7000);
    }, 600);
  })();
})();
