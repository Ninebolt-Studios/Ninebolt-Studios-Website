/* Ninebolt profile + leaderboards.
   Uses the same account as every Ninebolt game. Because the games and this site share
   ninebolt-studios.github.io, if you're signed in to any game you're signed in here too. */
(function () {
  'use strict';

  const FB_CFG = { apiKey: 'AIzaSyAptGcd7k_mjVwkZPdnMLgR-4KPABtBOPU', authDomain: 'dustline-8da4d.firebaseapp.com', projectId: 'dustline-8da4d', storageBucket: 'dustline-8da4d.firebasestorage.app', messagingSenderId: '288529644668', appId: '1:288529644668:web:edb5d96554bc6d647eddf9' };
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/';

  // one leaderboard per game: which collection, which number ranks it, and how to label it
  const BOARDS = [
    { id: 'ashfall', name: 'Ashfall', icon: 'ashfall-icon.png', col: 'leaderboard', by: 'kills', label: 'eliminations', extra: d => (d.wins || 0) + ' wins' },
    { id: 'boltrush', name: 'Boltrush', icon: 'boltrush-icon.png', col: 'lb_br', by: 'wins', label: 'race wins', extra: d => (d.cars || 0) + ' cars' },
    { id: 'knockout-isles', name: 'Knockout Isles', icon: 'ki-icon.png', col: 'lb_ki', by: 'wins', label: 'wins', extra: d => (d.kos || 0) + ' KOs' },
    { id: 'four-square', name: 'Four Square Smash', icon: 'fs-icon.png', col: 'lb_fs', by: 'wins', label: 'wins', extra: d => (d.king || 0) + ' rallies as King' },
    { id: 'send-it', name: 'Send It', icon: 'si-icon.png', col: 'lb_si', by: 'best', label: 'best run', extra: d => d.bigName ? 'biggest: ' + d.bigName : (d.wins || 0) + ' wins' },
  ];

  // each game's in-game achievements (id, icon, name, how to get it), copied from the games
  const ACH = {"br": [["race1", "🏁", "Off the line", "Finish your first race"], ["win1", "🏆", "Top step", "Win a race"], ["win10", "👑", "Champion", "Win 10 races"], ["drift", "💨", "Sideways", "Bank a 2,000-point drift"], ["air", "🚀", "Big air", "Land a BIG AIR jump"], ["cones", "🧡", "Cone collector", "Smash 25 cones or barrels"], ["shock", "⚡", "Shocker", "Shock 10 rivals with items"], ["tour", "🗺️", "World tour", "Finish a race on 3 different tracks"], ["ghost", "👻", "Beat yourself", "Beat your own ghost in Time Trial"], ["garage", "🚗", "Full garage", "Own all 4 cars"], ["daily7", "📅", "Regular", "Claim 7 daily rewards"]], "ki": [["m1", "🏝️", "First brawl", "Play your first match"], ["w1", "🏆", "Last one standing", "Win a match"], ["w10", "👑", "Ruler of the isles", "Win 10 matches"], ["ko5", "💥", "Rampage", "Get 5 knockouts in one match"], ["ko100", "👊", "Heavy hitter", "Get 100 knockouts"], ["max", "⚡", "Full power", "Land a max-power SMASH"], ["bomb", "💣", "Kaboom", "Knock someone out with a bomb"], ["big", "🌋", "Last of twenty", "Win Last Isle Standing with 20 players"], ["hats", "🎩", "Fashionista", "Own 4 hats"], ["online", "🌐", "Squad up", "Play an online match with friends"], ["emote", "😂", "Show-off", "Use an emote"], ["daily7", "📅", "Regular", "Claim 7 daily rewards"]], "fs": [["m1", "🏐", "Recess!", "Play your first match"], ["w1", "🏆", "Playground champ", "Win a match"], ["w10", "🥇", "Legend of recess", "Win 10 matches"], ["crown", "👑", "Crowned", "Make it to the King square"], ["reign", "🏰", "Long live the King", "Survive 5 rallies in a row as King"], ["king50", "💎", "Royal", "Survive 50 rallies as King"], ["smash", "💥", "Smashed it", "Get someone out with a smash"], ["hits", "✋", "Rally master", "Hit the ball 200 times"], ["online", "🌐", "Squad up", "Play an online match with friends"], ["balls", "🎨", "Ball collector", "Own 3 balls"], ["daily7", "📅", "Regular", "Claim 7 daily rewards"]], "si": [["run1", "⛷️", "Drop in", "Finish your first run"], ["t360", "🔄", "Full rotation", "Land a 360"], ["back", "🤸", "Head over heels", "Land a backflip"], ["cork7", "🌀", "Cork 7!", "Land a Cork 7 (any direction)"], ["dc10", "🌪️", "Double trouble", "Land a Double Cork 10"], ["t1080", "🔥", "1080 club", "Land 1080° of spin or more"], ["perfect", "💯", "Stomped", "Land 25 perfect landings"], ["rails", "🛤️", "Rail rat", "Slide rails for 30 seconds in total"], ["line4", "🔗", "Line it up", "Get a line multiplier of ×1.6"], ["run50k", "🚀", "Huge run", "Score 50,000 in one run"], ["jam", "🏆", "Jam champ", "Win a slopestyle jam or Big Air"], ["send", "✋", "SEND it", "Win a Game of SEND"], ["online", "🌐", "Crew session", "Ride an online jam"], ["daily7", "📅", "Season pass holder", "Claim 7 daily rewards"]]};
  const GAMES = { br: 'Boltrush', ki: 'Knockout Isles', fs: 'Four Square Smash', si: 'Send It' };
  const ICONS = { br: 'boltrush-icon.png', ki: 'ki-icon.png', fs: 'fs-icon.png', si: 'si-icon.png' };
  const hrs = s => { s = +s || 0; const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + 'h ' + m + 'm' : m + 'm'; };
  // Ninebolt badges, earned from your stats across every game
  function nbBadges(x) {
    const owns = (list, k) => Array.isArray(list) && list.includes(k);
    return [
      { ico: '🎮', n: 'Explorer', d: 'Play all 5 Ninebolt games', ok: x.played >= 5, p: x.played + ' / 5' },
      { ico: '🏆', n: 'Winner', d: 'Win 10 games in total', ok: x.wins >= 10, p: Math.min(x.wins, 10) + ' / 10' },
      { ico: '👑', n: 'Legend', d: 'Win 100 games in total', ok: x.wins >= 100, p: Math.min(x.wins, 100) + ' / 100' },
      { ico: '🏅', n: 'Collector', d: 'Earn 25 in-game achievements', ok: x.ach >= 25, p: Math.min(x.ach, 25) + ' / 25' },
      { ico: '💯', n: 'Completionist', d: 'Earn every achievement in one game', ok: x.full, p: x.full ? 'Done' : 'Not yet' },
      { ico: '⏱️', n: 'Dedicated', d: 'Play for 10 hours in total', ok: x.playT >= 36000, p: hrs(Math.min(x.playT, 36000)) + ' / 10h' },
      { ico: '🎄', n: 'Christmas 2026', d: 'Play during the Christmas event (Dec 14 – Jan 2)', ok: owns(x.br.glows, 'xmas') || owns(x.ki.hats, 'santa') || owns(x.fs.balls, 'xmas') || owns(x.si.skis, 'holly'), p: 'Event' },
      { ico: '🎆', n: 'New Year 2027', d: 'Play during the New Year event (Dec 31 – Jan 2)', ok: owns(x.br.glows, 'ny27') || owns(x.ki.hats, 'ny27') || owns(x.fs.balls, 'ny27') || owns(x.si.skis, 'ny27') || !!x.career.ny27, p: 'Event' },
    ];
  }
  const $ = id => document.getElementById(id);
  const root = $('profileRoot');
  if (!root) return;
  let auth = null, db = null, user = null, board = BOARDS[0];

  const loadJs = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => (+n || 0).toLocaleString();

  /* ---------- your profile ---------- */
  function renderSignedOut(msg) {
    $('profCard').innerHTML = `
      <div class="prof-out">
        <h3>Sign in to see your Ninebolt profile</h3>
        <p>Use the account from any Ninebolt game (Ashfall, Boltrush, Knockout Isles, Four Square Smash or Send It).</p>
        <form id="profForm" class="prof-form">
          <input id="profEmail" type="email" placeholder="Email" autocomplete="email" required>
          <input id="profPass" type="password" placeholder="Password" autocomplete="current-password" required>
          <button class="btn go" type="submit">Sign in</button>
        </form>
        <p class="prof-msg" id="profMsg">${esc(msg || '')}</p>
      </div>`;
    $('profForm').onsubmit = async e => {
      e.preventDefault(); $('profMsg').textContent = 'Signing in…';
      try { await auth.signInWithEmailAndPassword($('profEmail').value.trim(), $('profPass').value); }
      catch (err) { $('profMsg').textContent = /invalid|wrong|not-found/.test(err.code || '') ? 'Wrong email or password. No account yet? Make one in any of our games.' : 'Could not sign in. Try again.'; }
    };
  }

  function decodeAshfall(code) { try { return JSON.parse(decodeURIComponent(escape(atob(String(code).slice(4))))); } catch (e) { return null; } }

  async function renderProfile() {
    $('profCard').innerHTML = '<div class="prof-loading">Loading your profile…</div>';
    let save = {}, ash = {};
    try { const d = await db.collection('saves').doc(user.uid).get(); save = d.exists ? d.data() : {}; } catch (e) { /* no save yet */ }
    try { const d = await db.collection('leaderboard').doc(user.uid).get(); ash = d.exists ? d.data() : {}; } catch (e) { /* not on the board yet */ }
    const ashSave = decodeAshfall(save.code) || {}, career = ashSave.career || {};
    const br = save.br || {}, ki = save.ki || {}, fs = save.fs || {}, si = save.si || {};
    const name = ash.name || ashSave.name || 'Player';
    const has = o => o && Object.keys(o).length > 0, played = (has(ashSave) || has(ash) ? 1 : 0) + ['br', 'ki', 'fs', 'si'].filter(k => has(save[k])).length;
    const playT = (+career.playT || 0) + ['br', 'ki', 'fs', 'si'].reduce((n, k) => n + (+(save[k] || {}).playT || 0), 0);
    const full = ['br', 'ki', 'fs', 'si'].some(k => ACH[k].every(a => ((save[k] || {}).ach || {})[a[0]]));
    const achievements = ['br', 'ki', 'fs', 'si'].reduce((n, k) => n + Object.keys((save[k] || {}).ach || {}).length, 0);
    const totalWins = (+ash.wins || +career.wins || 0) + (+br.wins || 0) + (+ki.wins || 0) + (+fs.wins || 0) + (+si.wins || 0);
    const badges = nbBadges({ played, wins: totalWins, ach: achievements, full, playT, br, ki, fs, si, career }), got = badges.filter(b => b.ok).length;
    const tiles = [
      { icon: 'ashfall-icon.png', game: 'Ashfall', t: career.playT, a: num(ash.kills || career.kills), al: 'eliminations', b: num(ash.wins || career.wins), bl: 'wins' },
      { icon: 'boltrush-icon.png', game: 'Boltrush', t: br.playT, a: num(br.wins), al: 'race wins', b: num((br.cars || []).length), bl: 'cars owned' },
      { icon: 'ki-icon.png', game: 'Knockout Isles', t: ki.playT, a: num(ki.wins), al: 'wins', b: num(ki.kos), bl: 'knockouts' },
      { icon: 'fs-icon.png', game: 'Four Square Smash', t: fs.playT, a: num(fs.wins), al: 'wins', b: num(fs.games), bl: 'matches' },
      { icon: 'si-icon.png', game: 'Send It', t: si.playT, a: num(si.best), al: 'best run', b: num(si.wins), bl: 'wins' },
    ];
    $('profCard').innerHTML = `
      <div class="prof-head">
        <div class="prof-ava">${esc(name.slice(0, 1).toUpperCase())}</div>
        <div><h3>${esc(name)}</h3><p>Ninebolt player · <b>${num(totalWins)}</b> total wins · <b>${num(achievements)}</b> achievements · ⏱ <b>${hrs(playT)}</b> played</p></div>
        <button class="btn ghost prof-out-btn" id="profOut" type="button">Sign out</button>
      </div>
      <div class="prof-tiles">${tiles.map(t => `
        <div class="prof-tile"><div class="pt-top"><img src="${t.icon}" alt="" class="app-ico"><b>${t.game}</b>${t.t ? `<em class="pt-time">⏱ ${hrs(t.t)}</em>` : ''}</div>
          <div class="pt-nums"><div><strong>${t.a}</strong><span>${t.al}</span></div><div><strong>${t.b}</strong><span>${t.bl}</span></div></div></div>`).join('')}
      </div>
      <h4 class="prof-sub">⚡ Ninebolt badges <span>${got} / ${badges.length}</span></h4>
      <div class="nb-badges">${badges.map(b => `<div class="nb-badge${b.ok ? ' ok' : ''}" title="${esc(b.d)}"><i>${b.ico}</i><b>${esc(b.n)}</b><small>${b.ok ? '✓ Earned' : esc(b.d + ' · ' + b.p)}</small></div>`).join('')}</div>
      <h4 class="prof-sub">🏅 Achievements</h4>
      <div class="prof-ach">${Object.keys(ACH).map(k => { const mine = (save[k] || {}).ach || {}, n = ACH[k].filter(a => mine[a[0]]).length; return `
        <details class="ach-game"${n ? ' open' : ''}><summary><img src="${ICONS[k]}" alt="" class="app-ico"><b>${GAMES[k]}</b><span>${n} / ${ACH[k].length}</span><i class="ach-bar"><i style="width:${Math.round(n / ACH[k].length * 100)}%"></i></i></summary>
          <div class="ach-grid">${ACH[k].map(a => `<div class="ach${mine[a[0]] ? ' ok' : ''}" title="${esc(a[3])}"><i>${a[1]}</i><b>${esc(a[2])}</b><small>${esc(a[3])}</small></div>`).join('')}</div></details>`; }).join('')}</div>`;
    $('profOut').onclick = () => auth.signOut();
  }

  /* ---------- leaderboards ---------- */
  function renderTabs() {
    $('lbTabs').innerHTML = BOARDS.map(b => `<button type="button" class="lb-tab${b === board ? ' on' : ''}" data-id="${b.id}"><img src="${b.icon}" alt="" class="app-ico">${b.name}</button>`).join('');
    $('lbTabs').querySelectorAll('button').forEach(el => { el.onclick = () => { board = BOARDS.find(b => b.id === el.dataset.id); renderTabs(); loadBoard(); }; });
  }
  async function loadBoard() {
    const list = $('lbList'); list.innerHTML = '<div class="lb-row skel"></div>'.repeat(5);
    try {
      const snap = await db.collection(board.col).orderBy(board.by, 'desc').limit(10).get();
      const rows = snap.docs.map(d => ({ uid: d.id, ...d.data() })).filter(r => (+r[board.by] || 0) > 0);
      if (!rows.length) { list.innerHTML = `<p class="lb-empty">No one on the ${esc(board.name)} board yet. Sign in to the game and play a match to be the first!</p>`; return; }
      list.innerHTML = rows.map((r, i) => `
        <div class="lb-row${user && r.uid === user.uid ? ' me' : ''}">
          <span class="lb-rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span>
          <span class="lb-name">${esc(String(r.name || 'Player').slice(0, 16))}${user && r.uid === user.uid ? ' <em>(you)</em>' : ''}</span>
          <span class="lb-extra">${esc(board.extra(r))}</span>
          <span class="lb-score">${num(r[board.by])} <small>${esc(board.label)}</small></span>
        </div>`).join('');
    } catch (e) { list.innerHTML = '<p class="lb-empty">Could not load the leaderboard right now. Try again in a bit.</p>'; }
  }

  async function start() {
    renderTabs();
    try {
      await loadJs(FB + 'firebase-app-compat.js');
      await Promise.all([loadJs(FB + 'firebase-auth-compat.js'), loadJs(FB + 'firebase-firestore-compat.js')]);
      if (!(firebase.apps && firebase.apps.length)) firebase.initializeApp(FB_CFG);
      auth = firebase.auth(); db = firebase.firestore();
    } catch (e) { $('profCard').innerHTML = '<p class="lb-empty">Profiles need an internet connection.</p>'; $('lbList').innerHTML = ''; return; }
    auth.onAuthStateChanged(u => { user = u || null; if (user) renderProfile(); else renderSignedOut(); loadBoard(); });
  }
  // only load Firebase when the section is about to be seen (keeps the page fast)
  if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); start(); } }, { rootMargin: '400px' }); io.observe(root); }
  else start();
})();
