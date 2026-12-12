/* Like the Fish TV: the phone side of "Connect Spotify with a QR code" (likethefish.ca/tv-link/).
   The TV shows a QR code with a one-time code. This page signs in to Spotify on the phone,
   then hands the login to the TV through /wp-json/ltf/v1/tvlink. */
(function () {
  'use strict';
  const root = document.getElementById('ltf-tv-link'); if (!root || root.dataset.ready) return; root.dataset.ready = '1';
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const KEY = 'ltf-tvlink-code';
  /* Always sign in with the site's own Spotify app ID: an old or mistyped ID saved in this browser
     (for example from Rubber Tree's one-time setup box) makes Spotify answer "Invalid client". */
  const CLIENT_ID = 'f371dea691a34f28b53f71ff15b17fad';
  window.SPOTIFY_CLIENT_ID = CLIENT_ID;
  /* the TV also needs to start, pause and skip songs in the Spotify app */
  window.SPOTIFY_SCOPE = 'user-read-currently-playing user-read-playback-state user-modify-playback-state';
  const SCOPE_KEY = 'ltf-sp-scope2';
  const sget = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const sset = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  try { if (localStorage.getItem('rtg-cid') !== CLIENT_ID) localStorage.setItem('rtg-cid', CLIENT_ID); } catch (e) {}
  function startOver() { ['rtg-cid', 'rtg-pkce', 'rtg-sp-tok', 'ltf-sp-return', 'ltf-sp-scope2'].forEach((k) => { try { localStorage.removeItem(k); } catch (e) {} }); try { localStorage.setItem('rtg-cid', CLIENT_ID); } catch (e) {} start(); }
  const css = document.createElement('style');
  css.textContent = `
#ltf-tv-link{max-width:520px;margin:10px auto 30px;font:18px/1.45 system-ui,sans-serif;text-align:center}
#ltf-tv-link .card{background:linear-gradient(180deg,#2a1a5a,#140a26);color:#fff;border-radius:20px;padding:26px 20px;box-shadow:6px 6px 0 #2b1055}
#ltf-tv-link h2{margin:0 0 8px;color:#ffd24a;font-size:28px}
#ltf-tv-link button{font:700 20px system-ui,sans-serif;border:0;border-radius:14px;padding:14px 22px;margin:10px 4px;cursor:pointer;background:#1db954;color:#06210f}
#ltf-tv-link button.alt{background:#3a2a7a;color:#fff}
#ltf-tv-link input{font:700 26px monospace;letter-spacing:4px;text-transform:uppercase;width:12ch;text-align:center;padding:10px;border-radius:12px;border:2px solid #ffd24a;background:#fff;color:#140a26}
#ltf-tv-link .ok{font-size:64px;line-height:1}
#ltf-tv-link small{display:block;color:#d8ccff;margin-top:10px}`;
  document.head.appendChild(css);
  function codeFrom(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12); }
  let code = codeFrom(new URLSearchParams(location.search).get('c'));
  try { if (code) localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() })); else { const r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && Date.now() - r.at < 10 * 60 * 1000) code = r.code; } } catch (e) {}
  function show(html) { root.innerHTML = '<div class="card">' + html + '</div>'; }
  function askCode() {
    show(`<h2>📺 Connect your TV</h2><p>Type the code shown on your TV.</p><input id="tvl-code" maxlength="9" placeholder="ABCD-1234" autocomplete="off"><br><button id="tvl-go">Next</button>`);
    root.querySelector('#tvl-go').onclick = () => { const c = codeFrom(root.querySelector('#tvl-code').value); if (c.length < 6) return; code = c; try { localStorage.setItem(KEY, JSON.stringify({ code, at: Date.now() })); } catch (e) {} start(); };
  }
  async function send() {
    const tok = localStorage.getItem('rtg-sp-tok');
    show('<h2>Sending to your TV…</h2>');
    try {
      const r = await fetch('/wp-json/ltf/v1/tvlink', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, data: tok }) });
      const j = await r.json(); if (!j.ok) throw new Error(j.error || 'failed');
      try { localStorage.removeItem(KEY); } catch (e) {}
      show(`<div class="ok">✅</div><h2>Your TV is connected</h2><p>Play anything in Spotify. On your phone, tap the speaker icon and pick your <b>Fire TV</b>, or use the Spotify app on the TV. Like the Fish TV follows along, song by song.</p><small>You can close this page.</small>`);
    } catch (e) { show(`<h2>That didn’t work</h2><p>The code may have expired (they last 10 minutes). Show a new code on the TV and scan it again.</p><button class="alt" id="tvl-again">Type a code</button>`); root.querySelector('#tvl-again').onclick = askCode; }
  }
  function start() {
    if (!code) return askCode();
    if (!window.LTFSP) { show('<h2>Loading…</h2>'); return setTimeout(start, 300); }
    const sc = sget(SCOPE_KEY);
    if (window.LTFSP.connected() && (sc === '1' || sc === 'pending')) { sset(SCOPE_KEY, '1'); return send(); }
    show(`<h2>🎧 Sign in to Spotify</h2><p>Sign in on this phone and your TV will be connected too. Like the Fish only reads what you’re playing; it can’t change anything in your Spotify.</p><button id="tvl-sp">Sign in with Spotify</button><small>TV code: ${code.slice(0, 4)}-${code.slice(4)}</small><small><a href="#" id="tvl-reset" style="color:#ffd24a">Trouble signing in? Start over</a></small>`);
    root.querySelector('#tvl-sp').onclick = () => { sset(SCOPE_KEY, 'pending'); window.LTFSP.connect(); };
    root.querySelector('#tvl-reset').onclick = (e) => { e.preventDefault(); startOver(); };
  }
  if (!window.LTFSP) { const s = document.createElement('script'); s.src = SRC.replace(/tv\/tv-link\.js.*$/, 'rko/ltf-spotify.js'); document.head.appendChild(s); }
  start();
})();
