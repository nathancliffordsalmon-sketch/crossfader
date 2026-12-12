/* Like the Fish TV: the home screen of the Fire TV app (likethefish.ca/tv/). Big cards, moved with the remote's arrows. */
(function () {
  'use strict';
  const root = document.getElementById('ltf-tv-menu'); if (!root || root.dataset.ready) return; root.dataset.ready = '1';
  document.body.appendChild(root); // escape the theme's content column so it can fill the screen
  const SRC = (document.currentScript && document.currentScript.src) || '';
  const BASE = SRC.replace(/tv\/tv-menu\.js.*$/, '');
  const XP = [
    ['/holiday-experience/', 'Holiday Experience', 'The tree is the equalizer. Elves, Santa, a reindeer dance party.', BASE + 'holiday/holiday-thumb.png', '#3a0d14', '🎄', 1],
    ['/island-sessions/', 'Island Sessions', 'Clifford, three cats and whatever washes ashore.', BASE + 'island/island-thumb.png', '#0c1638', '🏝️', 1],
    ['/shore-club-sessions/', 'Shore Club Sessions', 'Hubbards’ dance hall: five neon acts and 240 regulars.', '', '#2a0a2a', '⚓', 1],
    ['/phantasea-sessions/', 'Phantasea', 'Roll a party; they battle monsters while your music plays.', BASE + 'phantasea-thumb.jpg', '#1c1040', '🎲', 0],
    ['/rubber-tree-sessions/', 'Rubber Tree Sessions', 'Every song grows a leaf. Six feet = sparkle.', '/wp-content/uploads/2026/11/rubber-tree-sessions.webp', '#1c120a', '🌱', 0],
    ['/fishing/', 'Fishings', '100 Fishings dance on pixel pedestals, then fireworks.', '', '#0b0b18', '🎆', 0],
    ['/fishamp/', 'FISHAMP', 'Aquarium tides and eight full-screen visualizers.', '', '#03050a', '🐟', 0],
    ['/retroamp/', 'RetroAmp', 'A Winamp-style player for my playlists.', '', '#1d2027', '📻', 0]
  ];
  const css = document.createElement('style');
  css.textContent = `
body:has(#ltf-tv-menu){overflow:hidden!important}
#ltf-tv-menu{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(ellipse at 50% -10%,#3a1a6a,#140a26 55%,#07040f);color:#fff;font-family:system-ui,sans-serif;overflow:auto;padding:4vh 4vw 6vh;box-sizing:border-box}
#ltf-tv-menu h1{margin:0 0 .4vh;font:800 clamp(28px,4.2vw,64px)/1 system-ui,sans-serif;letter-spacing:.04em;color:#ffd24a;text-shadow:0 4px 0 #7a1e22}
#ltf-tv-menu .sub{margin:0 0 3vh;font-size:clamp(14px,1.6vw,24px);color:#e8dcff}
#ltf-tv-menu .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:2.2vw}
#ltf-tv-menu a{position:relative;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:16/10;border-radius:18px;overflow:hidden;text-decoration:none;color:#fff;border:3px solid rgba(255,255,255,.14);transition:transform .15s,box-shadow .15s,border-color .15s;outline:none!important;background-size:cover;background-position:center;image-rendering:pixelated}
#ltf-tv-menu a::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 30%,rgba(0,0,0,.85))}
#ltf-tv-menu a .e{position:absolute;top:10%;left:50%;transform:translateX(-50%);font-size:clamp(34px,5vw,80px)}
#ltf-tv-menu a b,#ltf-tv-menu a small,#ltf-tv-menu a i{position:relative;z-index:1;padding:0 1.1vw}
#ltf-tv-menu a b{font:800 clamp(16px,1.7vw,28px)/1.1 system-ui,sans-serif}
#ltf-tv-menu a small{font-size:clamp(11px,1.05vw,17px);color:#f0e8ff;padding-bottom:1.2vh;margin-top:.4vh}
#ltf-tv-menu a i{position:absolute;top:1vh;right:.8vw;font:700 clamp(10px,.9vw,15px) system-ui;font-style:normal;background:#2a8a3a;border-radius:99px;padding:3px 10px}
#ltf-tv-menu a:focus,#ltf-tv-menu a.f{transform:scale(1.07);border-color:#ffd24a;box-shadow:0 0 0 4px #ffd24a,0 14px 40px rgba(255,210,74,.35);z-index:2}
#ltf-tv-menu .grid.sp{margin-top:2.2vw;grid-template-columns:repeat(4,1fr)}
#ltf-tv-menu .help{margin-top:3vh;font-size:clamp(12px,1.2vw,20px);color:#c8b8ff}
#ltf-tv-menu .help kbd{display:inline-block;background:#2a1a5a;border:1px solid #6a5aa8;border-radius:6px;padding:1px 8px;margin:0 3px;font:inherit;color:#fff}`;
  document.head.appendChild(css);
  root.innerHTML = `<h1>LIKE THE FISH TV</h1><p class="sub">Pick an experience and press <b>OK</b>. Your music, game music or the Like the Fish playlists.</p>
  <div class="grid">${XP.map(([href, t, d, img, bg, e, remote]) => `<a href="${href}?tv=1" style="background-color:${bg};${img ? `background-image:url('${img}')` : ''}">${img ? '' : `<span class="e">${e}</span>`}<b>${t}</b><small>${d}</small></a>`).join('')}</div>
  <div class="grid sp"><a href="#spotify" data-act="sp" style="background:linear-gradient(135deg,#0d3b1e,#1db954)"><span class="e">🎧</span><b id="ltf-tv-spt">Connect Spotify</b><small id="ltf-tv-sps">Scan a QR code with your phone. Then the experiences follow whatever you play in Spotify.</small></a><a href="#update" data-act="up" id="ltf-tv-up" hidden style="background:linear-gradient(135deg,#1a1440,#3a2a8a)"><span class="e">⬆️</span><b id="ltf-tv-upt">App updates</b><small id="ltf-tv-ups">Checking for a newer version…</small></a></div>
  <p class="help">In an experience: <kbd>OK</kbd> play, then a surprise · <kbd>▶</kbd> next song · <kbd>◀</kbd> change the music · <kbd>▲</kbd> surprise · <kbd>▼</kbd> controls · <kbd>⏯</kbd> pause · <kbd>BACK</kbd> back here</p>`;
  const hasUpdater = !!(window.LTFTVNative && window.LTFTVNative.checkUpdate);
  const cards = Array.from(root.querySelectorAll('a')).filter((a) => a.dataset.act !== 'up' || hasUpdater);
  let i = 0; try { i = +sessionStorage.getItem('ltf.tv.menu') || 0; } catch (e) {}
  function cols() { return getComputedStyle(root.querySelector('.grid')).gridTemplateColumns.split(' ').length; }
  function focus(n) { i = Math.max(0, Math.min(cards.length - 1, n)); cards.forEach((c, k) => c.classList.toggle('f', k === i)); cards[i].focus({ preventScroll: false }); try { sessionStorage.setItem('ltf.tv.menu', i); } catch (e) {} }
  function act(a) {
    if (a.dataset.act === 'sp') { if (window.ltfTvConnect) window.ltfTvConnect(); return true; }
    if (a.dataset.act === 'up') { const N = window.LTFTVNative; if (N && N.updateApp) { upText('⬆️ Updating…', 'Getting the newest version'); N.updateApp(); } return true; }
    return false;
  }
  /* app updates: the Fire TV app checks GitHub for a newer version and installs it from here */
  function upText(t, s) { const a = document.getElementById('ltf-tv-upt'), b = document.getElementById('ltf-tv-ups'); if (a) a.textContent = t; if (b) b.textContent = s; }
  window.ltfTvUpdateInfo = function (v) {
    const card = document.getElementById('ltf-tv-up'); if (!card) return;
    card.hidden = false;
    if (v.latest && v.latest > v.current) {
      upText('⬆️ Update to version ' + v.latestName, 'Press OK to download it, then choose Install. You’re on ' + v.currentName + '.');
      card.style.boxShadow = '0 0 0 4px #1db954'; card.style.borderColor = '#1db954';
      if (!sessionStorage.getItem('ltf.tv.upnote')) { sessionStorage.setItem('ltf.tv.upnote', '1'); const t = document.createElement('div'); t.textContent = '⬆️ A new version of Like the Fish TV is ready. Choose “Update” at the bottom of the menu.'; t.style.cssText = 'position:fixed;left:50%;top:3vh;transform:translateX(-50%);z-index:2147483647;background:#0d3b1e;color:#fff;border:2px solid #1db954;border-radius:14px;padding:12px 22px;font:600 22px system-ui,sans-serif'; document.body.appendChild(t); setTimeout(() => t.remove(), 7000); }
    } else upText('✅ Version ' + v.currentName, v.latest ? 'You have the newest version. Press OK to reinstall it anyway.' : 'Couldn’t check for updates right now. Press OK to reinstall the newest version.');
  };
  window.ltfTvUpdateState = function (st, d) {
    if (st === 'downloading') upText('⬇️ Downloading… ' + (d >= 0 ? d + '%' : ''), 'Keep the TV on');
    else if (st === 'installing') upText('📦 Choose Install', 'Android’s installer is open. After it installs, choose Open.');
    else if (st === 'permission') upText('One-time setup', 'Turn on Like the Fish TV under Settings → My Fire TV → Developer options → Install unknown apps, then come back and press OK again.');
    else if (st === 'error') upText('Update didn’t work', 'Check the internet connection and press OK to try again. (' + (d || '') + ')');
  };
  if (window.LTFTVNative && window.LTFTVNative.checkUpdate) { document.getElementById('ltf-tv-up').hidden = false; setTimeout(() => window.LTFTVNative.checkUpdate(), 600); }
  cards.forEach((a) => a.addEventListener('click', (e) => { if (act(a)) e.preventDefault(); }));
  function spState() { const on = window.ltfTvSpotify && window.ltfTvSpotify(); const t = document.getElementById('ltf-tv-spt'), s = document.getElementById('ltf-tv-sps'); if (t && on) { t.textContent = '✅ Spotify connected'; s.textContent = 'Play music in Spotify and pick this Fire TV as the speaker. Press OK to connect again.'; } }
  setTimeout(spState, 800);
  document.addEventListener('keydown', (e) => {
    if (document.getElementById('ltf-tv-qr')) return;
    const c = cols(); let n = i;
    if (e.key === 'ArrowRight') n = i + 1; else if (e.key === 'ArrowLeft') n = i - 1; else if (e.key === 'ArrowDown') n = i + c; else if (e.key === 'ArrowUp') n = i - c;
    else if (e.key === 'Enter') { e.preventDefault(); if (!act(cards[i])) location.href = cards[i].href; return; } else return;
    e.preventDefault(); if (n >= cards.length && e.key === 'ArrowDown' && i < cards.length - 1) n = cards.length - 1; if (n >= 0 && n < cards.length) focus(n);
  }, true);
  cards.forEach((c, k) => c.addEventListener('focus', () => { i = k; cards.forEach((x, j) => x.classList.toggle('f', j === k)); }));
  focus(i);
})();
