/* Ninebolt suggestion box: post ideas, vote on other players' ideas.
   Uses the same Ninebolt account as every game (signed in through the Profile section). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const box = $('ideasRoot'); if (!box) return;
  const GAMES = ['Any game', 'Ashfall', 'Boltrush', 'Knockout Isles', 'Four Square Smash', 'Send It', 'Blackjack: Arsenal', 'Website'];
  const BAD = /\b(fuck|shit|bitch|cunt|nigg|fag|retard|porn|sex)\w*/i;  // keep the box friendly
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let db = null, user = null, sort = 'votes', posting = false;

  box.innerHTML = `
    <div class="card idea-form">
      <div class="idea-row"><select id="ideaGame" aria-label="Game">${GAMES.map(g => `<option>${g}</option>`).join('')}</select>
        <input id="ideaName" maxlength="24" placeholder="Your name (shown with your idea)" aria-label="Your name"></div>
      <textarea id="ideaText" maxlength="280" rows="3" placeholder="Your idea: a new skin, a new map, a fix…" aria-label="Your idea"></textarea>
      <div class="idea-row"><span class="idea-msg" id="ideaMsg"></span><span class="idea-count" id="ideaCount">0 / 280</span><button class="btn go" id="ideaPost" type="button">Post idea</button></div>
    </div>
    <div class="idea-tabs"><button type="button" class="lb-tab on" data-s="votes">🔥 Top</button><button type="button" class="lb-tab" data-s="at">🆕 New</button></div>
    <div id="ideaList" class="idea-list"><div class="prof-loading">Loading ideas…</div></div>`;
  try { $('ideaName').value = localStorage.getItem('nb-idea-name') || ''; } catch (e) {}
  $('ideaText').addEventListener('input', () => { $('ideaCount').textContent = $('ideaText').value.length + ' / 280'; });
  box.querySelectorAll('.idea-tabs button').forEach(b => b.onclick = () => { sort = b.dataset.s; box.querySelectorAll('.idea-tabs button').forEach(x => x.classList.toggle('on', x === b)); load(); });
  const msg = (t, ok) => { $('ideaMsg').textContent = t; $('ideaMsg').style.color = ok ? '#6aff7a' : ''; };

  // the Profile section loads Firebase; wait for it
  const wait = setInterval(() => {
    if (!(window.firebase && firebase.apps && firebase.apps.length && firebase.firestore && firebase.auth)) return;
    clearInterval(wait); db = firebase.firestore();
    firebase.auth().onAuthStateChanged(u => { user = u || null; $('ideaPost').textContent = user ? 'Post idea' : 'Sign in to post'; load(); });
  }, 300);
  setTimeout(() => { if (!db) $('ideaList').innerHTML = '<div class="prof-loading">Ideas could not load. Check your internet and refresh.</div>'; }, 15000);

  $('ideaPost').onclick = async () => {
    if (!user) { document.getElementById('profile').scrollIntoView({ behavior: 'smooth' }); msg('Sign in with your Ninebolt account in the Profile section first.'); return; }
    const text = $('ideaText').value.trim().replace(/\s+/g, ' '), name = ($('ideaName').value.trim() || (user.email || 'Player').split('@')[0]).slice(0, 24);
    if (text.length < 3) { msg('Write a little more first.'); return; }
    if (BAD.test(text) || BAD.test(name)) { msg('Keep it friendly please!'); return; }
    let last = 0; try { last = +localStorage.getItem('nb-idea-last') || 0; } catch (e) {}
    if (Date.now() - last < 60000) { msg('Wait a minute before posting another idea.'); return; }
    if (posting) return; posting = true; msg('Posting…');
    try {
      await db.collection('ideas').add({ text, game: $('ideaGame').value, name, uid: user.uid, at: Date.now(), votes: 1, voters: [user.uid] });
      try { localStorage.setItem('nb-idea-last', String(Date.now())); localStorage.setItem('nb-idea-name', name); } catch (e) {}
      $('ideaText').value = ''; $('ideaCount').textContent = '0 / 280'; msg('Posted! Thanks for the idea 💡', true); sort = 'at';
      box.querySelectorAll('.idea-tabs button').forEach(x => x.classList.toggle('on', x.dataset.s === 'at')); load();
    } catch (e) { msg(e && e.code === 'permission-denied' ? 'The suggestion box isn’t switched on yet (the database rules need updating).' : 'Could not post. Try again.'); }
    posting = false;
  };

  async function vote(id, el) {
    if (!user) { msg('Sign in with your Ninebolt account in the Profile section to vote.'); document.getElementById('profile').scrollIntoView({ behavior: 'smooth' }); return; }
    el.disabled = true;
    try { await db.collection('ideas').doc(id).update({ votes: firebase.firestore.FieldValue.increment(1), voters: firebase.firestore.FieldValue.arrayUnion(user.uid) }); load(); }
    catch (e) { el.disabled = false; msg('Could not vote. Try again.'); }
  }
  async function remove(id) { if (!confirm('Delete your idea?')) return; try { await db.collection('ideas').doc(id).delete(); load(); } catch (e) { msg('Could not delete it.'); } }

  async function load() {
    if (!db) return;
    try {
      const snap = await db.collection('ideas').orderBy(sort, 'desc').limit(40).get();
      const list = $('ideaList');
      if (snap.empty) { list.innerHTML = '<div class="prof-loading">No ideas yet. Be the first!</div>'; return; }
      list.innerHTML = '';
      snap.forEach(d => { const v = d.data(), mine = user && v.uid === user.uid, voted = user && (v.voters || []).includes(user.uid);
        const row = document.createElement('div'); row.className = 'idea';
        row.innerHTML = `<button class="idea-vote${voted ? ' on' : ''}" type="button" ${voted ? 'disabled' : ''} aria-label="Vote">▲<b>${+v.votes || 0}</b></button>
          <div class="idea-body"><p>${esc(v.text)}</p><small><span class="idea-game">${esc(v.game)}</span> · ${esc(v.name)} · ${new Date(+v.at || 0).toLocaleDateString()}${mine ? ' · <a href="#" class="idea-del">delete</a>' : ''}</small></div>`;
        if (!voted) row.querySelector('.idea-vote').onclick = e => vote(d.id, e.currentTarget);
        if (mine) row.querySelector('.idea-del').onclick = e => { e.preventDefault(); remove(d.id); };
        list.appendChild(row); });
    } catch (e) { $('ideaList').innerHTML = '<div class="prof-loading">' + (e && e.code === 'permission-denied' ? 'The suggestion box opens as soon as the new database rules are published.' : 'Ideas could not load. Refresh to try again.') + '</div>'; }
  }
})();
