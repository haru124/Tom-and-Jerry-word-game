// Screens and interactions. Uses Core (rules), WORDS (data), and Auth/Stats/Backend (services).
(() => {
  const $ = s => document.querySelector(s), C = Core;
  const MSG = { short: 'Need exactly 4 letters', letters: 'Letters only, please', repeat: 'No repeated letters allowed', dupe: 'You already tried that one' };
  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let user = null, profile = null, game = null, cur = '', busy = false, name = 'Champ', diff = 'intermediate';
  const ch = t => `<span class="ch">${t}</span>`;
  const show = id => document.querySelectorAll('.screen').forEach(e => { e.hidden = e.id !== id; });
  const toast = t => { const e = $('#toast'); e.innerHTML = ch(esc(t)); e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2300); };
  const msg = t => { $('#msg').innerHTML = t ? ch(esc(t)) : ''; };
  const pct = p => p.total_games ? Math.round(100 * p.wins / p.total_games) : 0;
  function renderMe() { // top-right bar on the menu: stats, leaderboard, sign out
    $('#me').innerHTML = !Backend.enabled ? '' : (profile ? `<span class="pill">${ch(esc(profile.name))} · ${ch('🔥 ' + profile.current_streak)} · ${ch(pct(profile) + '% wins')}</span>` : '')
      + `<button class="pill" data-act="leaders">${ch('Leaderboard')}</button>` + (user ? `<button class="pill" data-act="signout">${ch('Sign out')}</button>` : '');
  }
  async function setUser(u) { // runs on page load and whenever login state changes
    user = u; profile = null;
    if (u) { try { profile = await Stats.myProfile(); if (profile) $('#name').value = profile.name; } catch (e) {} }
    renderMe();
  }
  async function saveResult(won) { // after each finished game
    const el = $('#e-stats'); el.innerHTML = '';
    if (!Backend.enabled) return;
    if (!user) { el.innerHTML = ch('Log in with Google to save your streak'); return; }
    try { profile = await Stats.record(won); renderMe(); el.innerHTML = ch(`Streak ${profile.current_streak} · Win rate ${pct(profile)}% (${profile.wins}/${profile.total_games})`); }
    catch (e) { el.innerHTML = ch('Could not save your result'); }
  }
  async function showLeaders() {
    const b = $('#lb'); b.textContent = 'Loading…'; $('#lbm').hidden = false;
    try {
      const rows = await Stats.leaderboard();
      b.innerHTML = rows.length ? `<table class="lb"><tr><th>#</th><th>Name</th><th>Win %</th><th>Wins</th><th>Games</th><th>Streak</th></tr>${rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.name)}</td><td>${Math.round(r.win_pct)}%</td><td>${r.wins}</td><td>${r.total_games}</td><td>${r.current_streak}</td></tr>`).join('')}</table>` : 'No games played yet.';
    } catch (e) { b.textContent = 'Could not load the leaderboard.'; }
  }
  try { $('#name').value = localStorage.getItem('tj_name') || ''; } catch (e) {}
  function renderTiles() {
    $('#cur').innerHTML = [0, 1, 2, 3].map(i => `<div class="tile${cur[i] ? ' f' : ''}">${ch((cur[i] || '').toUpperCase())}</div>`).join('');
  }
  function renderHist() {
    $('#hist').innerHTML = game.guesses.map(g => `<li><span class="w">${ch(g.word.toUpperCase())}</span><b class="tm">${ch(g.tom + ' Tom')}</b><b class="jr">${ch(g.jerry + ' Jerry')}</b></li>`).join('') || `<li class="empty">${ch('No guesses yet')}</li>`;
    const n = C.livesLeft(game);
    $('#left').innerHTML = ch(n + (n === 1 ? ' life left' : ' lives left'));
    $('#hist').scrollTop = 1e6;
  }
  function begin(d) {
    diff = d || diff; name = ($('#name').value.trim() || 'Champ').slice(0, 16);
    try { localStorage.setItem('tj_name', $('#name').value.trim()); } catch (e) {}
    if (user && profile && name !== profile.name) Stats.rename(user.id, name).then(() => { profile.name = name; renderMe(); }).catch(() => {});
    game = C.newGame(WORDS, diff); cur = ''; busy = false; msg(''); renderTiles(); renderHist();
    $('#setup').hidden = true;
    $('#cap').innerHTML = esc(`Grabbing a word for you, ${name}…`);
    show('s-spin'); setTimeout(() => { show('s-play'); msg(`You have ${game.maxGuesses} lives. Best of luck, ${name}!`); }, 1800);
  }
  function submit() {
    const r = C.checkGuess(game, cur);
    if (!r.ok) { msg(MSG[r.reason]); const t = $('#cur'); t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); return; }
    const g = C.submitGuess(game, r.guess).guesses.at(-1); cur = ''; renderHist();
    if (game.status !== 'playing') { msg(''); busy = true; setTimeout(finish, 900); return; }
    msg(C.livesLeft(game) === 1 ? 'Hold your horses! Only 1 life left.' : (g.tom + g.jerry === 0 ? 'Booooo! No letters match.' : 'Good guess! Keep going.'));
  }
  function finish() {
    const won = game.status === 'won', n = game.guesses.length;
    $('#e-img').src = won ? IMG.won : IMG.lost;
    $('#e-text').innerHTML = won ? ch(esc(`Bravo, ${name}! Solved in ${n} ${n === 1 ? 'guess' : 'guesses'}`)) : `${ch('Out of lives! The word was')} <b>${ch(game.secret.toUpperCase())}</b>`;
    show('s-end'); saveResult(won);
  }
  function press(k) {
    if (busy || !game || game.status !== 'playing') return;
    if (k === 'back') cur = cur.slice(0, -1);
    else if (k === 'enter') { submit(); return renderTiles(); }
    else if (/^[a-z]$/.test(k) && cur.length < 4) cur += k;
    renderTiles();
  }
  $('#kb').innerHTML = ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'].map(r => `<div class="krow">${[...r].map(k => k === '+' ? `<button class="key w" data-k="enter" aria-label="Enter">${ch('↵')}</button>` : k === '-' ? `<button class="key w" data-k="back" aria-label="Delete">${ch('⌫')}</button>` : `<button class="key" data-k="${k}">${ch(k.toUpperCase())}</button>`).join('')}</div>`).join('');
  document.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) return press(k.dataset.k);
    const d = e.target.closest('[data-diff]'); if (d) return begin(d.dataset.diff);
    const a = e.target.closest('[data-act]'); if (!a) return;
    ({ setup: () => { $('#setup').hidden = false; $('#name').focus(); }, replay: () => begin(), home: () => show('s-start'), how: () => { $('#how').hidden = false; },
       close: () => { $('#how').hidden = true; $('#setup').hidden = true; $('#lbm').hidden = true; }, google: () => !Backend.enabled ? toast('Login is not set up yet. See docs/SETUP.md') : user ? toast('You are logged in as ' + (profile ? profile.name : 'a player')) : Auth.signInWithGoogle(),
       leaders: showLeaders, signout: () => Auth.signOut() })[a.dataset.act]?.();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !$('#setup').hidden) return begin();
    if ($('#s-play').hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter') press('enter'); else if (e.key === 'Backspace') press('back'); else if (/^[a-zA-Z]$/.test(e.key)) press(e.key.toLowerCase());
  });
  show('s-start');
  if (Backend.enabled) Auth.onChange(setUser);
})();
