// app.js: how the prototype behaves.
//
// The idea in one breath: S holds everything that's true right now (the date, the
// chats, which screen you're on). A tap changes S, then draw() redraws the phone from S.
//
//   1. Dates          4. Things that happen as time passes
//   2. People, data   5. Screens
//   3. Chat actions   6. Taps and the control panel

/* ---------------- 1. Dates ---------------- */
const MIN = 60e3, DAY = 864e5;
const at = (ms, h = 0, m = 0) => new Date(ms).setHours(h, m, 0, 0);
const addDays = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() + n); return +d; };
const addMonth = ms => { const d = new Date(ms), day = d.getDate(); d.setMonth(d.getMonth() + 1); if (d.getDate() !== day) d.setDate(0); return +d; };
const daysTo = ms => Math.round((at(ms) - at(S.now)) / DAY);
const show = (ms, o) => new Date(ms).toLocaleDateString('en-US', o);
const long = ms => show(ms, { weekday: 'short', month: 'short', day: 'numeric' });
const short = ms => show(ms, { month: 'short', day: 'numeric' });
const clock = ms => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const endOf = ms => at(ms, 23, 59); // groups close at 11:59 PM on their end date
const dayName = ms => { const n = daysTo(ms); return n === 0 ? 'Today' : n === -1 ? 'Yesterday' : n > -7 ? show(ms, { weekday: 'long' }) : long(ms); };

/* ---------------- 2. People and starting data ---------------- */
const P = {
  me: ['Shreya', '#1f7a5c'], ananya: ['Ananya', '#6b4fbb'], rohan: ['Rohan', '#1f7a5c'],
  priya: ['Priya', '#a23b72'], dev: ['Dev', '#2d6cb5'], mummy: ['Mummy', '#9c4a10'], papa: ['Papa', '#3b4a54'],
};
const nm = id => P[id][0];
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
let S;

const newChat = o => ({ msgs: [], q: [], unread: 0, end: null, ended: null, note: true, remDays: 1, reminded: false, dis: 'Off', saved: [], admins: [], left: {}, ...o });

function seed(kind) {
  const now = at(Date.now(), 9, 41);
  S = { now, me: 'me', nav: [{ v: 'chats' }], chats: [], n: 0, filter: 'All', find: '', task: null };
  const T = (d, h, m) => at(addDays(now, d), h, m);
  const msg = (who, text, t) => ({ k: 'msg', who, text, at: t });
  S.chats.push(
    newChat({ id: 'fam', name: 'Maheshwari Family', ini: 'MF', color: '#2d6cb5', group: 1, fav: 1, unread: 3, members: ['me', 'mummy', 'papa'], admins: ['papa'],
      msgs: [msg('papa', 'Landed safe', T(-1, 20, 12)), msg('mummy', 'Did you eat?', T(0, 9, 2)), msg('mummy', 'Papa is making dal', T(0, 9, 15)), msg('mummy', 'Dinner at 8 tonight?', T(0, 9, 36))] }),
    newChat({ id: 'wed', name: 'Riya’s Wedding', ini: 'RW', color: '#a23b72', group: 1, end: endOf(addDays(now, 9)), members: ['me', 'priya', 'ananya', 'mummy', 'papa'], admins: ['priya'],
      msgs: [{ k: 'sys', who: 'priya', text: 'created group “Riya’s Wedding”', at: T(-12, 18, 0) }, { k: 'exp', who: 'priya', text: `set this group to end on ${long(addDays(now, 9))}. Everyone gets a reminder the day before.`, at: T(-12, 18, 1) },
        msg('ananya', 'wearing the green lehenga, final answer', T(-1, 19, 4)), { k: 'msg', who: 'priya', text: 'Mehendi photos are up!', pics: WEDDING, n: 22, v: 2, at: T(0, 8, 15) }] }),
    newChat({ id: 'ana', members: ['me', 'ananya'], fav: 1, msgs: [msg('me', 'saving you a seat', T(0, 8, 0)), msg('ananya', 'lol see you in class', T(0, 8, 2))] }),
    newChat({ id: 'ise', name: 'ISE 164 Study Group', ini: 'IS', color: '#9c4a10', group: 1, members: ['me', 'dev', 'rohan'], admins: ['me'], msgs: [msg('dev', 'Quiz is on chapter 15', T(-1, 17, 20))] }),
    newChat({ id: 'roh', members: ['me', 'rohan'], msgs: [msg('rohan', 'Sending the cabin link', T(-1, 14, 6))] }),
    newChat({ id: 'pap', members: ['me', 'papa'], msgs: [msg('papa', 'Call me when you are free', T(-2, 11, 30))] }));
  if (kind) { // tasks 2 to 4 start with a trip already under way
    const [ago, left] = kind === 'eve' ? [6, 1] : [2, 5];
    S.now = T(-ago, 16, 2);
    const c = makeGroup({ name: 'Tahoe Trip', members: ['ananya', 'rohan', 'priya', 'dev'], end: endOf(addDays(now, left)), note: true, dis: 'Off' });
    c.msgs.push(msg('me', 'Made us a group for Tahoe! It closes on its own after the trip', S.now), msg('rohan', 'wait that’s so smart', S.now + MIN));
    advance(now); banner = null;
    c.unread = 0; c.start = c.end;
    S.nav.push({ v: 'chat', id: c.id });
  }
}

/* ---------------- 3. What you can do to a chat ---------------- */
const find = id => S.chats.find(c => c.id === id);
const other = c => c.members.find(m => m !== S.me);
const title = c => c.group ? c.name : nm(other(c));
const isAdmin = c => c.admins.includes(S.me);
// Leaving works like real WhatsApp: you keep the chat up to the moment you left, but nothing new arrives.
const gone = c => c.left[S.me];
const vis = c => gone(c) ? c.msgs.filter(m => m.at <= gone(c)) : c.msgs;
const mineToSee = c => c.members.includes(S.me) || gone(c);
const chips = c => vis(c).filter(m => m.pics);
const media = c => chips(c).reduce((s, m) => ({ n: s.n + m.n, v: s.v + m.v }), { n: 0, v: 0 });
const total = c => { const m = media(c); return m.n + m.v; };
const lockDate = c => endOf(addDays(c.ended.at, 7));
const TIMERS = { '24 hours': 1, '7 days': 7, '90 days': 90 };

function post(c, m) {
  const t = TIMERS[c.dis];
  if (m.k === 'msg' && t) m.exp = S.now + t * DAY;
  c.msgs.push({ at: S.now, id: ++S.n, ...m });
  if (m.who !== 'me' && m.k === 'msg' && c.members.includes('me') && !(S.me === 'me' && here().id === c.id)) c.unread++;
}

function makeGroup(d) {
  const ini = d.name.trim().split(/\s+/).slice(0, 2).map(w => [...w][0]).join('').toUpperCase();
  const c = newChat({ id: 'g' + (++S.n), name: d.name.trim(), ini, color: '#1f7a5c', group: 1, members: ['me', ...d.members], admins: ['me'], end: d.end, note: d.note, dis: d.dis, event: d.event, mine: 1 });
  S.chats.push(c);
  const names = d.members.map(nm);
  post(c, { k: 'sys', who: 'me', text: `created group “${c.name}”` });
  post(c, { k: 'sys', who: 'me', text: 'added ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names.at(-1) : names[0]) });
  if (c.end) post(c, { k: 'exp', who: 'me', text: `set this group to end on ${long(c.end)}. Everyone gets a reminder ${remWord(c)}.` });
  // Friends keep chatting while you skip ahead. Each line lands part of the way to the end date.
  const span = (c.end || addDays(S.now, 7)) - S.now, w = i => d.members[i % d.members.length];
  c.q = [
    [.12, 0, 'who’s bringing snacks'], [.2, 1, 'on it. also speaker'],
    [.42, 0, 'Look at this view!!', ['bay', 'sunset'], 2, 0], [.5, 3, 'ok these came out so good', ['trail', 'cabin', 'fire', 'snow'], 26, 4],
    [.62, 2, 'mine from the last day', ['beach', 'fire', 'bay', 'sunset'], 20, 2], [.66, 1, 'best trip ever'],
  ].map(([f, i, text, pics, n, v]) => {
    let t = S.now + span * f; const h = new Date(t).getHours();
    if (span > 2 * DAY && (h < 9 || h > 21)) t = at(t, h < 9 ? 10 : 20, Math.round(f * 50));
    return { k: 'msg', who: w(i), text, pics, n, v, at: t };
  }).filter(m => m.at > S.now).sort((a, b) => a.at - b.at);
  return c;
}

function setEnd(c, end, note) {
  const had = c.end;
  Object.assign(c, { end, reminded: false, event: null });
  if (note != null) c.note = note;
  post(c, { k: 'exp', who: S.me, text: !end ? 'removed the end date. This group stays open.' : had ? `changed the end date to ${long(end)}` : `set this group to end on ${long(end)}. Everyone gets a reminder ${remWord(c)}.` });
}

function closeGroup(c, who) {
  c.ended = { at: S.now, who }; c.q = [];
  if (c.note) post(c, { k: 'lock', who });
}

function restore(c) {
  Object.assign(c, { ended: null, end: null, reminded: false, start: c.start });
  post(c, { k: 'exp', who: S.me, text: 'restored this group. It has no end date now.' });
}

/* ---------------- 4. Things that happen as time passes ---------------- */
const remWord = c => c.remDays === 1 ? 'the day before' : c.remDays === 7 ? 'a week before' : `${c.remDays} days before`;
// Reminder goes out at 9 AM. If that moment already passed, it goes out on the last day instead.
const remindAt = c => { const t = at(addDays(c.end, -c.remDays), 9); return t > (c.setAt || 0) ? t : at(c.end, 9); };

function advance(to) {
  for (let guard = 0; guard < 500; guard++) {
    let next = null;
    const consider = (t, fn) => { if (t <= to && (!next || t < next.t)) next = { t, fn }; };
    for (const c of S.chats) {
      if (c.removed) continue;
      const ping = b => { if (c.members.includes(S.me)) banner = b; };
      if (c.q[0]) consider(c.q[0].at, () => post(c, c.q.shift()));
      if (c.ended) consider(lockDate(c), () => {
        ping({ text: 'The 7 days are up, so it’s gone for everyone.', title: `${title(c)} was removed` });
        // Anyone who left earlier keeps their own old copy until they delete it
        if (Object.keys(c.left).length) Object.assign(c, { removed: true, members: [], admins: [] }); else S.chats = S.chats.filter(x => x !== c);
      });
      else if (c.end) {
        if (!c.reminded) consider(Math.max(remindAt(c), S.now), () => { c.reminded = true; post(c, { k: 'rem', who: 'app', end: c.end }); ping({ id: c.id, title: title(c), text: `Ends ${endWord(c)}. Save your photos before then.` }); });
        consider(c.end, () => { closeGroup(c, 'app'); ping({ id: c.id, title: title(c), text: 'This group has ended. You can read it for 7 more days.' }); });
      }
    }
    if (!next) break;
    S.now = Math.max(S.now, next.t); next.fn();
  }
  S.now = Math.max(S.now, to);
  for (const c of S.chats) c.msgs = c.msgs.filter(m => !m.exp || m.exp > S.now);
}
const endWord = c => { const n = daysTo(c.end); return n <= 0 ? 'today' : n === 1 ? 'tomorrow' : long(c.end); };
function chip(c, brief) {
  if (gone(c)) return `<span class="chip off">${icon('exit', 12)}You left</span>`;
  if (c.ended) return `<span class="chip off">${icon('lock', 12)}Ended</span>`;
  if (!c.end) return '';
  const n = daysTo(c.end);
  return `<span class="chip ${n <= 1 ? 'red' : ''}">${icon('hourglass', 12)}Ends ${n <= 1 ? endWord(c) : brief ? short(c.end) : long(c.end)}</span>`;
}

/* ---------------- 5. Screens ---------------- */
const $ = s => document.querySelector(s);
const here = () => S.nav.at(-1);
let banner = null, toast = null, typing = null, timers = [];
const av = (ini, color, size) => `<span class="av" style="width:${size}px;height:${size}px;background:${color};font-size:${size * .38}px">${esc(ini)}</span>`;
const face = (c, s) => c.group ? av(c.ini, c.color, s) : av(nm(other(c))[0], P[other(c)][1], s);
const status = () => `<div class="status"><span>${clock(S.now).replace(/ .M/, '')}</span><svg viewBox="0 0 68 13" fill="currentColor" aria-hidden="true"><path d="M0 9h3v4H0zM5 6h3v7H5zM10 3h3v10h-3zM15 0h3v13h-3zM32 13l3-3.500a4.500 4.500 0 0 0-6 0zM26 6l1.800 2a6.300 6.300 0 0 1 8.400 0L38 6a9 9 0 0 0-12 0zM23 2.800l1.600 1.900a11 11 0 0 1 14.800 0L41 2.800a13.500 13.500 0 0 0-18 0z"/><rect x="46.500" y=".5" width="18" height="12" rx="3" fill="none" stroke="currentColor"/><rect x="48.500" y="2.500" width="14" height="8" rx="1.500"/></svg></div>`;
const nav = (l, t, r = '<span></span>') => `<div class="nav">${l}<h2>${t}</h2>${r}</div>`;
const backBtn = (t = '') => `<button class="link" data-a="back" aria-label="Back ${t}">${icon('back', 22)}${t}</button>`;
const sq = (i, color) => `<span class="sq" style="background:${color}">${icon(i, 18)}</span>`;
const li = (a, ic, color, t, { sub, v, k, cls = '', badge = '', go = 1 } = {}) =>
  `<button class="li" data-a="${a}">${sq(ic, color)}<span class="t ${cls}">${t}${badge}${sub ? `<small>${sub}</small>` : ''}</span>${v ? `<span class="v ${k ? 'k' : ''}">${v}</span>` : ''}${go ? icon('next', 16) : ''}</button>`;
const HOME = '<div class="home"></div>';
const YOU = who => who === S.me ? 'You' : who === 'app' ? 'This group' : nm(who);

const VIEWS = {
  chats() {
    const last = c => vis(c).at(-1)?.at || 0;
    const list = S.chats.filter(mineToSee)
      .filter(c => title(c).toLowerCase().includes(S.find.toLowerCase()))
      .filter(c => S.filter === 'All' || (S.filter === 'Unread' ? c.unread && S.me === 'me' : S.filter === 'Groups' ? c.group : c.fav))
      .sort((a, b) => last(b) - last(a));
    const when = t => { const n = daysTo(t); return n === 0 ? clock(t) : n === -1 ? 'Yesterday' : n > -7 ? show(t, { weekday: 'long' }) : short(t); };
    const prev = c => {
      if (gone(c)) return 'You left';
      const m = c.msgs.at(-1); if (!m) return 'No messages yet';
      if (m.k === 'rem') return 'Reminder: save your photos';
      if (m.k === 'lock') return 'This group has ended';
      if (m.k !== 'msg') return YOU(m.who) + ' ' + esc(m.text);
      return (m.who === S.me ? 'You: ' : c.group ? nm(m.who) + ': ' : '') + esc(m.text);
    };
    return `<div class="view white">${status()}<div class="topbar"><button class="round" data-a="stub" aria-label="More" style="background:#f0f2f5;width:36px;height:36px">${icon('dots', 20)}</button><span style="flex:1"></span><button class="round" data-a="stub" aria-label="Camera">${icon('camera')}</button><button class="round g" data-a="add" aria-label="New group">${icon('plus')}</button></div>
    <h2 class="big">Chats</h2><label class="search">${icon('search', 18)}<input id="find" placeholder="Search" aria-label="Search chats" value="${esc(S.find)}"></label>
    <div class="filters">${['All', 'Unread', 'Favorites', 'Groups'].map(f => `<button data-a="filter:${f}" aria-pressed="${S.filter === f}">${f}</button>`).join('')}</div>
    <div class="body">${list.map(c => { const u = S.me === 'me' && c.unread; return `<button class="chat" data-a="open:${c.id}">${face(c, 52)}<span class="m"><span class="l1"><b>${esc(title(c))}</b>${chip(c, 1)}<time class="${u ? 'un' : ''}">${when(last(c))}</time></span><span class="l2"><span>${prev(c)}</span>${u ? `<i class="badge" style="font-style:normal">${u}</i>` : ''}</span></span></button>`; }).join('') || '<p class="empty">No chats here.</p>'}</div>
    <div class="tabs">${[['ring', 'Updates'], ['phone', 'Calls'], ['people', 'Communities'], ['bubble', 'Chats'], ['gear', 'Settings']].map(([i, t]) => `<button data-a="${t === 'Chats' ? 'noop' : 'stub'}" class="${t === 'Chats' ? 'on' : ''}">${icon(i)}${t}</button>`).join('')}</div><div class="barbg">${HOME}</div></div>`;
  },

  add() {
    const d = S.draft;
    return `<div class="view">${status()}${nav('<button class="link" data-a="back">Cancel</button>', 'Add members', `<button class="link bold" data-a="toNew" ${d.members.length ? '' : 'disabled'}>Next</button>`)}
    <div class="body"><p class="cap">${d.members.length ? plural(d.members.length, 'person').replace('persons', 'people') + ' picked' : 'Who’s in the group?'}</p><div class="card">${Object.keys(P).filter(p => p !== 'me').map(p => `<button class="li" data-a="pick:${p}" role="checkbox" aria-checked="${d.members.includes(p)}">${av(nm(p)[0], P[p][1], 38)}<span class="t">${nm(p)}</span><span class="ck">${d.members.includes(p) ? icon('check', 22) : ''}</span></button>`).join('')}</div></div>${HOME}</div>`;
  },

  create() {
    const d = S.draft, n = d.end && daysTo(d.end);
    return `<div class="view">${status()}${nav(backBtn(), 'New group', `<button class="link bold" id="go" data-a="create" ${d.name.trim() ? '' : 'disabled'}>Create</button>`)}
    <div class="body"><div class="card namebox"><span class="av" style="width:56px;height:56px;background:#e4e9ed;color:#54656f">${icon('camera')}</span><label>Group name<input id="gname" maxlength="40" placeholder="Tahoe Trip" autocomplete="off" value="${esc(d.name)}"></label></div>
    <p class="cap">Members: ${d.members.length}</p><div class="card who">${d.members.map(p => `<div>${av(nm(p)[0], P[p][1], 48)}${nm(p)}</div>`).join('')}</div>
    <p class="cap">Group settings</p><div class="card">
    ${li('go:dis', 'timer', '#3b4a54', 'Disappearing messages', { v: d.dis })}
    ${li('sheet:end', 'hourglass', '#8f5a00', 'End date', { badge: '<span class="new">NEW</span>', v: d.end ? long(d.end) : 'Off', k: d.end, sub: d.end ? (d.event ? `Matches ${esc(d.event)}` : `Closes in ${plural(n, 'day')}`) : '' })}
    ${li('stub', 'people', '#2d6cb5', 'Group permissions')}</div>
    <p class="note">End date closes the group for everyone on the day you pick, like the last day of a trip. Everyone gets a reminder the day before, so there’s time to save photos.</p></div>${HOME}</div>`;
  },

  chat({ id }) {
    const c = find(id), out = gone(c); let day = '';
    const rows = vis(c).map((m, i) => {
      let h = ''; const d = dayName(m.at);
      if (d !== day) { day = d; h = `<div class="mid">${d}</div>`; }
      const fresh = m.id && m.id === S.fresh ? 'pop' : '';
      if (m.k === 'sys') return h + `<div class="mid">${YOU(m.who)} ${esc(m.text)}</div>`;
      if (m.k === 'exp') return h + `<div class="mid exp">${icon('hourglass', 16)}<span>${YOU(m.who)} ${esc(m.text)}</span></div>`;
      if (m.k === 'lock') return h + `<div class="mid lock">${icon('lock', 16)}<span>${m.who === 'app' ? 'This group reached its end date.' : YOU(m.who) + ' ended this group.'} ${c.ended ? `It’s read-only until ${long(lockDate(c))}, then it’s removed for everyone.` : ''} No one shows up as having left.</span></div>`;
      if (m.k === 'rem') {
        const live = !c.ended && c.end === m.end, left = daysTo(m.end), saved = c.saved.includes(S.me), t = total(c);
        const w = left <= 0 ? 'today' : left === 1 ? 'tomorrow' : 'on ' + long(m.end);
        return h + `<div class="rem ${live ? '' : 'old'}"><span class="be">${icon('bell', 20)}</span><div><b>${esc(c.name)} ${live ? 'ends ' + w : c.ended ? 'has ended' : 'end date changed'}</b><p>${live && out ? `It closes for everyone still in it on ${long(m.end)}.` : live && saved ? `Your photos are saved, so you’re all set. The group closes by itself ${w} at 11:59 PM. You don’t need to leave.` : live ? `The chat closes for everyone on ${long(m.end)} at 11:59 PM.${t ? ' Save your photos and videos before then.' : ''}` : c.ended ? `You can still read it until ${long(lockDate(c))}.` : `It was going to end ${long(m.end)}.`}</p></div>
        ${live && (t || isAdmin(c)) ? `<div class="acts">${t ? `<button class="btn" data-a="sheet:save">${icon(saved ? 'check' : 'down', 18)}${saved ? 'Saved' : 'Save all media'}</button>` : ''}${isAdmin(c) ? '<button class="btn ghost" data-a="sheet:end">Extend</button>' : ''}</div>` : ''}</div>`;
      }
      const mine = m.who === S.me, cnt = (m.n || 0) + (m.v || 0);
      const pics = m.pics ? `<div class="pics">${m.pics.slice(0, cnt > 4 || m.pics.length === 4 ? 4 : 2).map((p, j, a) => `<button data-a="view:${p}" aria-label="Open photo">${photo(p)}${j === a.length - 1 && cnt > a.length ? `<span class="more">+${cnt - a.length}</span>` : ''}</button>`).join('')}</div>` : '';
      return h + `<div class="bub ${mine ? 'me' : ''} ${fresh}">${c.group && !mine ? `<b style="color:${P[m.who][1]}">${nm(m.who)}</b>` : ''}${pics}${esc(m.text)}<time>${clock(m.at)}</time></div>`;
    }).join('');
    const sub = c.group ? chip(c) || `<small>${c.members.map(m => m === S.me ? 'You' : nm(m)).join(', ')}</small>` : '<small>online</small>';
    return `<div class="view"><div class="barbg">${status()}</div><div class="chead"><button class="link" data-a="back" aria-label="Back to chats" style="padding:0 4px">${icon('back')}</button><button class="title" data-a="${c.group ? 'go:info' : 'stub'}">${face(c, 40)}<span style="min-width:0"><b>${esc(title(c))}</b>${sub}</span></button>${c.ended || out ? '' : `<button class="round" data-a="stub" aria-label="Video call">${icon('video')}</button><button class="round" data-a="stub" aria-label="Call">${icon('phone', 22)}</button>`}</div>
    <div class="body wall" id="wall">${rows}${out ? '<div class="mid">You left</div>' : ''}${!out && typing?.id === id && typing.who !== S.me ? `<div class="bub typing" aria-label="${nm(typing.who)} is typing"><i></i><i></i><i></i></div>` : ''}</div>
    ${out ? '<div class="over"><p>You can’t send messages to this group because you’re no longer a member.</p><div><button class="btn ghost" data-a="alert:del">Delete chat</button></div></div>' : c.ended ? `<div class="over"><p>This group has ended, so no one can send new messages. You can still read it until ${long(lockDate(c))}.</p><div>${isAdmin(c) ? `<button class="btn ghost" data-a="restore">${icon('restore', 18)}Restore group</button>` : ''}${total(c) ? `<button class="btn" data-a="sheet:save">${icon('down', 18)}Save all media</button>` : ''}</div></div>`
      : `<form class="comp" id="comp"><button type="button" data-a="stub" aria-label="Attach">${icon('plus')}</button><input id="say" aria-label="Message" autocomplete="off" placeholder="Message" value="${esc(c.typed || '')}"><button type="${c.typed ? 'submit' : 'button'}" id="sendb" ${c.typed ? '' : 'data-a="stub"'} aria-label="${c.typed ? 'Send' : 'Voice message'}">${icon(c.typed ? 'send' : 'mic')}</button></form>`}<div class="barbg">${HOME}</div></div>`;
  },

  info({ id }) {
    const c = find(id), out = gone(c), n = c.members.length, t = total(c), left = c.end && daysTo(c.end);
    return `<div class="view">${status()}${nav(backBtn('Chat'), 'Group info')}
    <div class="body"><div class="hero">${av(c.ini, c.color, 76)}<h2>${esc(c.name)}</h2><p>${out ? 'You’re no longer in this group' : `Group · ${n} members`}</p></div>
    ${out ? '' : `<p class="cap">Expiring chat</p><div class="card">${c.ended ? li('noop', 'lock', '#54656f', 'Ended', { v: `Read-only until ${short(lockDate(c))}`, go: 0 })
      : li('sheet:end', 'hourglass', '#8f5a00', 'End date', { v: c.end ? long(c.end) : 'Off', k: c.end, sub: c.end ? (left <= 0 ? 'Last day' : plural(left, 'day') + ' left') : '' }) + (c.end ? li('sheet:remind', 'bell', '#2d6cb5', 'Reminder', { v: c.remDays === 7 ? '1 week before' : plural(c.remDays, 'day') + ' before' }) : '')}</div>`}
    <p class="cap">Media</p><div class="card">${li('go:media', 'image', '#2d6cb5', 'Media, links and docs', { v: String(t) })}${t ? li('sheet:save', 'down', '#00765f', c.saved.includes(S.me) ? 'Saved to Photos' : 'Save all media', { cls: 'grn' }) : ''}</div>
    ${c.ended || out ? '' : `<p class="cap">Settings</p><div class="card">${li('go:dis', 'timer', '#3b4a54', 'Disappearing messages', { v: c.dis })}</div>`}
    ${out ? '' : `<p class="cap">${n} members</p><div class="card">${c.members.map(m => `<div class="li">${av(nm(m)[0], P[m][1], 36)}<span class="t">${m === S.me ? 'You' : nm(m)}</span>${c.admins.includes(m) ? '<span class="v" style="font-size:14px">Admin</span>' : ''}</div>`).join('')}</div>`}
    <div class="card" style="margin-block:20px">${isAdmin(c) && !c.ended ? li('alert:end', 'minus', '#b3261e', 'End group now', { cls: 'red', sub: `Closes the chat for all ${n} members`, go: 0 }) : ''}${out ? li('alert:del', 'close', '#b3261e', 'Delete chat', { cls: 'red', go: 0 }) : li('alert:exit', 'exit', '#b3261e', 'Exit group', { cls: 'red', go: 0 })}</div></div>${HOME}</div>`;
  },

  dis({ id }) {
    const c = id ? find(id) : S.draft, can = !id || isAdmin(c);
    return `<div class="view">${status()}${nav(backBtn(), 'Disappearing messages')}<div class="body"><div class="hero" style="padding:12px 32px 0"><span class="av" style="width:72px;height:72px;background:var(--mint);color:var(--green)">${icon('timer', 34)}</span><p>New messages in this chat disappear after the time you choose. Messages sent before you turn this on won’t change, and the group itself stays.</p></div>
    <p class="cap">Message timer</p><div class="card" role="radiogroup">${['24 hours', '7 days', '90 days', 'Off'].map(o => `<button class="li" role="radio" aria-checked="${c.dis === o}" data-a="setdis:${o}" ${can ? '' : 'disabled'}><span class="ck">${c.dis === o ? icon('check', 22) : ''}</span><span class="t">${o}</span></button>`).join('')}</div>${can ? '' : '<p class="note">Only admins can change this.</p>'}
    ${(!id || c.group) && can ? `<p class="cap">Want the whole group to end?</p><div class="card">${li('sheet:end', 'hourglass', '#8f5a00', c.end ? 'Change the end date' : 'Set an end date instead', { cls: 'grn', sub: c.end ? `Ends ${long(c.end)}` : 'Closes the group for everyone on a date' })}</div>` : ''}</div>${HOME}</div>`;
  },

  media({ id }) {
    const c = find(id), all = chips(c).flatMap(m => Array.from({ length: m.n + m.v }, (_, i) => ({ p: i < m.pics.length ? m.pics[i] : (id === 'wed' ? WEDDING : TRIP)[i % (id === 'wed' ? 2 : 7)], v: i >= m.n })));
    return `<div class="view white">${status()}${nav(backBtn(), 'Media', all.length ? '<button class="link bold" data-a="sheet:save">Save all</button>' : undefined)}<div class="body">${all.length ? `<div class="gal">${all.map((x, i) => `<button data-a="view:${x.p}" aria-label="Open item ${i + 1}">${photo(x.p)}${x.v ? '<span class="vid">▶ 0:12</span>' : ''}</button>`).join('')}</div>` : '<p class="empty">Photos and videos people share will show up here.</p>'}</div>${HOME}</div>`;
  },

  view({ p }) { return `<div class="view dark">${status()}${nav(backBtn(), '')}<div class="full">${photo(p)}</div>${HOME}</div>`; },
};

/* sheets slide up from the bottom; alerts sit in the middle */
const target = () => { const id = here().id; return id ? find(id) : S.draft; };
const pickRow = (key, t, v, sub) => `<button class="li" role="radio" aria-checked="${S.sheet.sel === key}" data-a="opt:${key}"><span class="ck">${S.sheet.sel === key ? icon('check', 22) : ''}</span><span class="t">${t}${sub ? `<small>${sub}</small>` : ''}</span>${v ? `<span class="v">${v}</span>` : ''}</button>`;
const sheetNav = (t, ok) => `<div class="grab"></div><div class="nav"><button class="link" data-a="close">Cancel</button><h2>${t}</h2>${ok == null ? '<span></span>' : `<button class="link bold" data-a="apply" ${ok ? '' : 'disabled'}>Done</button>`}</div>`;

function calendar() {
  const s = S.sheet, m = new Date(s.month), y = m.getFullYear(), mo = m.getMonth(), blanks = new Date(y, mo, 1).getDay(), len = new Date(y, mo + 1, 0).getDate();
  return `<div class="card cal"><header><button data-a="month:-1" aria-label="Previous month" ${+new Date(y, mo, 1) <= S.now ? 'disabled' : ''}>${icon('back', 20)}</button>${show(+m, { month: 'long', year: 'numeric' })}<button data-a="month:1" aria-label="Next month">${icon('next', 20)}</button></header>
  <div class="days">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<span>${d}</span>`).join('')}${'<span></span>'.repeat(blanks)}${Array.from({ length: len }, (_, i) => { const t = +new Date(y, mo, i + 1); return `<button data-a="date:${t}" aria-label="${long(t)}" aria-pressed="${s.date && at(s.date) === t}" ${t <= S.now ? 'disabled' : ''}>${i + 1}</button>`; }).join('')}</div></div>`;
}
const SHEETS = {
  end() {
    const c = target(), s = S.sheet, name = esc(c.name.trim() || 'This group'), change = !!c.end && c.members && c.id;
    if (c.id && !isAdmin(c)) return `${sheetNav('End date')}<div class="save"><span class="disc" style="background:var(--amber);color:var(--amber-ink)">${icon('hourglass', 30)}</span><h3>${c.end ? `Ends ${long(c.end)}` : 'No end date'}</h3><p>Only admins can change this. ${c.admins.map(nm).join(' and ')} ${c.admins.length > 1 ? 'are admins' : 'is the admin'} here.</p></div><div class="foot"><button class="btn wide" data-a="close">Got it</button></div>${HOME}`;
    if (s.cal) return `<div class="grab"></div><div class="nav"><button class="link" data-a="calback">${icon('back', 20)}Back</button><h2>${s.sel === 'event' ? 'Match an event' : 'Pick a date'}</h2><span></span></div>${s.sel === 'event' ? `<div class="card namebox"><label>Event name<input id="evname" maxlength="30" placeholder="Cabin weekend" value="${esc(s.event || '')}"></label></div><p class="cap">Last day of the event</p>` : ''}${calendar()}<div class="foot"><button class="btn wide" data-a="apply" ${s.date ? '' : 'disabled'}>${s.date ? (change ? `Save ${long(s.date)}` : `End on ${long(s.date)}`) : 'Pick a day'}</button></div>${HOME}`;
    const ok = !!s.sel && s.sel !== s.was;
    const rows = change
      ? pickRow('keep', `Keep ${long(c.end)}`) + pickRow('+1', 'Extend 1 day', long(addDays(c.end, 1))) + pickRow('+7', 'Extend 1 week', long(addDays(c.end, 7))) + pickRow('date', 'Pick another date', 'Choose')
      : pickRow('off', 'Off', '', 'Group stays until you delete it') + pickRow('1', '24 hours', long(addDays(S.now, 1))) + pickRow('7', '1 week', long(addDays(S.now, 7))) + pickRow('30', '1 month', long(addMonth(S.now))) + pickRow('date', 'Custom date', s.was === 'date' ? long(c.end) : 'Choose') + pickRow('event', 'Match an event', s.was === 'event' ? long(c.end) : '', s.was === 'event' ? esc(c.event) : 'Ends on the event’s last day');
    return `${sheetNav(change ? 'Change end date' : 'End date', ok || s.noteTouched)}<div class="body"><p class="note top">${change ? `${name} currently ends ${long(c.end)} (${daysTo(c.end) <= 0 ? 'today' : plural(daysTo(c.end), 'day') + ' left'}).` : `Pick when “${name}” closes for everyone. The date shows in the chat, and you can change it later in Group info.`}</p>
    <div class="card" role="radiogroup">${rows}</div>${change ? `<div class="card"><button class="li" data-a="noend"><span class="t red">Remove end date<small>The group stays until someone deletes it</small></span></button><button class="li" data-a="alert:end"><span class="t red">End group now<small>Close it for everyone today</small></span></button></div><p class="note" style="margin:10px 16px 0">Only admins can change the end date. Everyone sees a message in the chat when it changes.</p>`
      : `<div class="card"><button class="li" role="switch" aria-checked="${s.note}" data-a="note"><span class="t">Post a “group ended” note<small>One quiet message. Never “X left.”</small></span><span class="tog"></span></button></div>`}</div>
    <div class="foot"><button class="btn wide" data-a="apply" ${ok || s.noteTouched ? '' : 'disabled'}>${change ? 'Save new date' : s.sel === 'off' && ok ? 'Turn off end date' : 'Set end date'}</button></div>${HOME}`;
  },
  remind() {
    const c = target(), can = isAdmin(c);
    return `${sheetNav('Reminder')}<p class="note top">Everyone in the group gets this, with a button to save all the photos.</p><div class="card" role="radiogroup">${[1, 2, 7].map(n => `<button class="li" role="radio" aria-checked="${c.remDays === n}" data-a="rem:${n}" ${can ? '' : 'disabled'}><span class="ck">${c.remDays === n ? icon('check', 22) : ''}</span><span class="t">${n === 7 ? '1 week' : plural(n, 'day')} before</span></button>`).join('')}</div>${can ? '' : '<p class="note">Only admins can change this.</p>'}<div style="height:16px"></div>${HOME}`;
  },
  save() {
    const c = target(), m = media(c), t = m.n + m.v, busy = S.sheet.busy, pics = [...new Set(chips(c).flatMap(x => x.pics))].slice(0, t > 4 ? 4 : t);
    return `${sheetNav('Save all media')}<div class="save"><span class="disc">${icon('down', 30)}</span><h3>${busy ? 'Saving' : 'Save'} ${plural(t, 'item')} from “${esc(c.name)}”</h3><p>${plural(m.n, 'photo')} · ${plural(m.v, 'video')} · ${Math.round(m.n * 2.500 + m.v * 32)} MB</p>
    ${busy ? '<div class="prog"><i></i></div>' : `<div class="strip">${pics.map(photo).join('')}${t > pics.length ? `<span>+${t - pics.length}</span>` : ''}</div>`}<p>They’ll be saved to your Photos app in a new album called “${esc(c.name)}”. Nothing is deleted from the chat.</p></div><div class="foot"><button class="btn wide" data-a="savego" ${busy ? 'disabled' : ''}>${icon('down', 20)}${busy ? 'Saving' : 'Save all to Photos'}</button></div>${HOME}`;
  },
};
const ALERTS = {
  end: c => [`End “${esc(c.name)}” for everyone?`, `The chat closes for all ${c.members.length} members right away. It stays read-only for 7 days so people can save photos, then it’s removed. No “left” or “removed” messages are posted.`,
    [['endnow', 'End for everyone', 'red'], ...(total(c) ? [['savefirst', 'Save all media first', '']] : [])]],
  exit: c => [`Exit “${esc(c.name)}”?`, (c.end && !c.ended ? `You don’t have to. This group closes by itself ${daysTo(c.end) <= 1 ? endWord(c) : 'on ' + long(c.end)}. ` : '') + 'If you exit, you stop getting messages, but the chat stays in your list until you delete it.',
    [['exitnow', 'Exit group', 'red'], ...(isAdmin(c) && !c.ended ? [['alert:end', 'End for everyone instead', '']] : [])]],
  del: c => [`Delete “${esc(c.name)}”?`, 'This removes the chat and its messages from your phone only.', [['delnow', 'Delete chat', 'red']]],
};

let shownOver = '';
function draw(motion) {
  if (here().id && !find(here().id)) S.nav = S.nav.slice(0, 1); // the chat was removed while you were in it
  if (S.me === 'me' && here().v === 'chat') find(here().id).unread = 0;
  const box = $('#screen'), old = box.lastElementChild, focus = document.activeElement?.id, caret = document.activeElement?.selectionStart;
  const y = old?.querySelector('.body')?.scrollTop, key = JSON.stringify(here()), same = box.dataset.key === key;
  const wrap = document.createElement('div'); wrap.innerHTML = VIEWS[here().v](here());
  const el = wrap.firstElementChild;
  box.replaceChildren(...(motion && old ? motion === 'push' ? [old, el] : [el, old] : [el]));
  if (motion && old) {
    old.inert = true; (motion === 'push' ? el : old).classList.add(motion === 'push' ? 'push' : 'popout');
    setTimeout(() => old.remove(), motion === 'push' ? 340 : 270);
  }
  box.dataset.key = key;
  const body = el.querySelector('.body');
  if (body) body.scrollTop = here().v === 'chat' ? 1e6 : same ? y : 0;

  const over = $('#over'), kind = S.alert ? 'a' + S.alert : S.sheet ? 's' + S.sheet.k + (S.sheet.cal ? 'c' : '') : '', fresh = kind[0] !== shownOver[0];
  const sy = over.querySelector('.body')?.scrollTop;
  let html = '';
  if (S.alert) {
    const [t, p, btns] = ALERTS[S.alert](find(here().id));
    html = `<div class="dim"></div><div class="alert ${fresh ? 'in' : ''}" role="alertdialog" aria-modal="true" aria-label="${t}" tabindex="-1"><h3>${t}</h3><p>${p}</p>${btns.map(([a, l, k]) => `<button class="${k}" data-a="${a}">${l}</button>`).join('')}<button data-a="close">Cancel</button></div>`;
  } else if (S.sheet) html = `<button class="dim" data-a="close" aria-label="Close" tabindex="-1"></button><div class="sheet ${fresh ? 'in' : ''}" role="dialog" aria-modal="true" tabindex="-1">${SHEETS[S.sheet.k]()}</div>`;
  over.innerHTML = html;
  if (!fresh && sy && over.querySelector('.body')) over.querySelector('.body').scrollTop = sy;
  if (kind && kind !== shownOver) over.querySelector('[role=dialog],[role=alertdialog]').focus({ preventScroll: true });
  shownOver = kind; el.inert = !!kind;

  const f = focus && document.getElementById(focus);
  if (f && f !== document.activeElement && f.tagName === 'INPUT') { f.focus({ preventScroll: true }); try { f.setSelectionRange(caret, caret); } catch { } }
  drawFloat(); drawPanel();
}
const drawFloat = () => {
  const c = banner?.id && find(banner.id);
  $('#float').innerHTML = (banner ? `<button class="bann" data-a="${c ? 'open:' + c.id : 'hush'}">${c ? face(c, 40) : av('·', '#54656f', 40)}<span><b>${esc(banner.title)}</b>${esc(banner.text)}</span></button>` : '') + (toast ? `<div class="toast">${toast.ok ? icon('check', 22) : ''}<span>${esc(toast.text)}</span></div>` : '');
};
let toastT, bannT;
const say = (text, ok) => { toast = { text, ok }; clearTimeout(toastT); toastT = setTimeout(() => { toast = null; drawFloat(); }, 3600); };
const later = (fn, ms) => timers.push(setTimeout(fn, ms));

/* ---------------- 6. Taps ---------------- */
const go = v => { S.nav.push(v); return 'push'; };
const back = () => { if (S.nav.length > 1) { S.nav.pop(); return 'pop'; } };
const REPLIES = ['haha yes', 'ok I’m so in', 'adding that to the list', 'wait send me the address again', 'love this', 'same here', 'can’t wait'];

const DO = {
  noop() { }, hush() { banner = null; },
  stub() { say('Not part of this prototype'); },
  back, filter(f) { S.filter = f; },
  open(id) { banner = null; S.sheet = S.alert = null; if (here().id === id && here().v === 'chat') return; S.nav = [S.nav[0]]; return go({ v: 'chat', id }); },
  go(v) { return go({ v, ...(here().id && { id: here().id }) }); },
  add() { S.draft = { name: '', members: [], end: null, note: true, dis: 'Off', sel: 'off' }; return go({ v: 'add' }); },
  pick(p) { const m = S.draft.members, i = m.indexOf(p); i < 0 ? m.push(p) : m.splice(i, 1); },
  toNew() { return go({ v: 'create' }); },
  create() {
    if (S.me !== 'me') return say('Switch back to Shreya’s phone to create groups');
    const c = makeGroup(S.draft); c.setAt = S.now; S.nav = [S.nav[0], { v: 'chat', id: c.id }];
    reply(c, c.end ? 'wait that’s so smart' : 'yay', 1400);
    return 'push';
  },
  view(p) { return go({ v: 'view', p, id: here().id }); },
  sheet(k) {
    const c = target(); S.alert = null;
    S.sheet = { k };
    if (k === 'end') { const was = c.id ? (c.end ? 'keep' : 'off') : c.sel; Object.assign(S.sheet, { sel: was, was, note: c.note, month: c.end || S.now }); }
  },
  opt(sel) {
    const s = S.sheet; s.sel = sel;
    if (sel === 'date' || sel === 'event') Object.assign(s, { cal: true, date: null, event: '', month: S.now });
  },
  calback() { Object.assign(S.sheet, { cal: false, sel: S.sheet.was }); },
  month(n) { const d = new Date(S.sheet.month); S.sheet.month = +new Date(d.getFullYear(), d.getMonth() + +n, 1); },
  date(t) { S.sheet.date = endOf(+t); },
  note() { S.sheet.note = !S.sheet.note; S.sheet.noteTouched = true; },
  apply() {
    const c = target(), s = S.sheet;
    const end = s.cal ? s.date : { keep: c.end, off: null, '+1': addDays(c.end, 1), '+7': addDays(c.end, 7), 1: endOf(addDays(S.now, 1)), 7: endOf(addDays(S.now, 7)), 30: endOf(addMonth(S.now)) }[s.sel] ?? (s.sel === 'off' ? null : c.end);
    const event = s.sel === 'event' ? (s.event || '').trim() || 'your event' : s.sel === s.was ? c.event : null;
    if (!c.id) { Object.assign(c, { end, event, note: s.note, sel: s.sel }); S.sheet = null; return; }
    if (end !== c.end) { c.setAt = S.now; setEnd(c, end, s.note); } else c.note = s.note;
    S.sheet = null; return toChat(c);
  },
  noend() { const c = target(); setEnd(c, null); S.sheet = null; return toChat(c); },
  rem(n) { const c = target(); c.remDays = +n; c.setAt = S.now; S.sheet = null; say(`Everyone gets a reminder ${remWord(c)}`, 1); },
  setdis(o) { const c = target(); if (c.dis === o) return; c.dis = o; if (c.id) post(c, { k: 'sys', who: S.me, text: o === 'Off' ? 'turned off disappearing messages' : `turned on disappearing messages. New messages disappear after ${o}.` }); },
  savego() {
    const c = target(); S.sheet.busy = true;
    later(() => { if (!c.saved.includes(S.me)) c.saved.push(S.me); S.sheet = null; say(`Saved ${plural(total(c), 'item')} to Photos.${c.end && !c.ended && !gone(c) ? ' You’re done. This group closes by itself.' : ''}`, 1); after(); draw(); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 300 : 1500);
  },
  alert(k) { S.sheet = null; S.alert = k; },
  savefirst() { S.alert = null; S.sheet = { k: 'save' }; },
  close() { S.sheet = S.alert = null; timers.forEach(clearTimeout); timers = []; typing = null; },
  endnow() { const c = target(); closeGroup(c, S.me); S.alert = null; typing = null; return toChat(c); },
  exitnow() {
    const c = target(); S.alert = null; c.left[S.me] = S.now; S.now += MIN; c.unread = S.me === 'me' ? 0 : c.unread;
    c.members = c.members.filter(m => m !== S.me); c.admins = c.admins.filter(m => m !== S.me);
    if (!c.admins.length && c.members.length) c.admins = [c.members[0]]; // someone has to be admin
    return toChat(c);
  },
  delnow() { const c = target(); delete c.left[S.me]; if (c.removed && !Object.keys(c.left).length) S.chats = S.chats.filter(x => x !== c); S.alert = null; S.nav = [S.nav[0]]; say('Chat deleted'); return 'pop'; },
  restore() { restore(target()); say('Group restored for everyone', 1); },
  // controls outside the phone
  as(p) { S.me = p; toast = null; S.nav = [S.nav[0]]; S.sheet = S.alert = null; const c = S.focus && find(S.focus); if (c && mineToSee(c)) S.nav.push({ v: 'chat', id: c.id }); },
  skip(n) { jump(at(addDays(S.now, +n), 9, 41)); },
  jump(t) { jump(+t); },
  task(i) { reset(); const t = TASKS[i]; seed(t.seed); S.task = { i: +i, taps: 0, t0: 0 }; },
  reset() { reset(); seed(); },
};
const reset = () => { timers.forEach(clearTimeout); timers = []; typing = banner = toast = null; };
function jump(t) {
  reset(); S.sheet = S.alert = null; advance(t);
  if (banner && banner.id === here().id && here().v === 'chat') banner = null;
  clearTimeout(bannT); bannT = setTimeout(() => { banner = null; drawFloat(); }, 6000);
}
function toChat(c) { const i = S.nav.findIndex(x => x.v === 'chat' && x.id === c.id); if (i >= 0 && i < S.nav.length - 1) { S.nav = S.nav.slice(0, i + 1); return 'pop'; } }
function reply(c, text, ms = 1800) {
  const who = c.members.find(m => m !== S.me); if (!who) return;
  later(() => { if (!find(c.id) || c.ended) return; typing = { id: c.id, who }; draw(); }, ms / 3);
  later(() => { typing = null; if (!find(c.id) || c.ended) return; S.now += MIN; post(c, { k: 'msg', who, text }); S.fresh = S.n; draw(); S.fresh = 0; }, ms);
}

// The same four tasks people did in the usability test
const trip = () => S.chats.find(c => c.mine);
const TASKS = [
  { t: 'Make a group that ends', goal: 'Make a group for a trip and have it close by itself in a week.', done: () => trip()?.end && daysTo(trip().end) === 7 },
  { t: 'Extend it by a day', goal: 'The trip got longer. Move the end date back by one day.', seed: 'mid', done: () => trip()?.end && trip().start && Math.round((trip().end - trip().start) / DAY) === 1 },
  { t: 'Save every photo', goal: 'The group ends tomorrow. Save all the photos and videos.', seed: 'eve', done: () => trip()?.saved.includes('me') },
  { t: 'End it for everyone', goal: 'The trip’s over. Close the group for everyone right now.', seed: 'mid', done: () => trip()?.ended },
];
function after() { const k = S.task; if (k && !k.done && TASKS[k.i].done()) { k.done = 1; k.secs = Math.round((Date.now() - k.t0) / 1000); } }

function drawPanel() {
  const cur = here().id && find(here().id);
  let c = cur?.end || cur?.ended ? cur : find(S.focus);
  if (!c || !(c.end || c.ended)) c = S.chats.filter(x => !x.removed && (x.end || x.ended)).sort((a, b) => (a.mine ? 0 : 1) - (b.mine ? 0 : 1))[0];
  S.focus = cur?.group ? cur.id : c?.id;
  const stop = (label, t, last) => { const past = t <= S.now; return [t, `<li class="${past ? 'done' : ''}">${past ? `<div>${label}<span>${long(t)}</span></div>` : `<button data-a="jump:${t}"><b>${label}</b><span>${long(t)}</span></button>`}</li>`]; };
  let tl = '<p class="goal">No group has an end date right now.</p>';
  if (c) {
    const closes = c.ended ? c.ended.at : c.end, stops = [stop('Group closes', closes), stop('Removed for everyone', c.ended ? lockDate(c) : endOf(addDays(closes, 7)))];
    if (!c.ended || c.reminded) stops.unshift(stop('Reminder goes out', c.reminded ? c.msgs.findLast(m => m.k === 'rem')?.at ?? S.now : remindAt(c)));
    stops.push([S.now + .5, `<li class="now"><div><b>Phone’s date</b><span>${long(S.now)}</span></div></li>`]);
    tl = `<ol class="tl">${stops.sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}</ol>`;
  }
  const k = S.task;
  $('#controls').innerHTML = `<h2>${c ? `Skip ahead in ${esc(title(c))}` : 'Skip ahead'}</h2>${tl}<div class="row" style="margin-top:6px"><button class="pill" data-a="skip:1">1 day later</button><button class="pill" data-a="skip:7">1 week later</button></div>
  <h2>Whose phone is this?</h2><div class="seg"><button data-a="as:me" aria-pressed="${S.me === 'me'}">Shreya</button><button data-a="as:rohan" aria-pressed="${S.me === 'rohan'}">Rohan</button></div>
  <h2>Try a task from the usability test</h2><div class="tasks">${TASKS.map((t, i) => `<button class="pill" data-a="task:${i}" aria-pressed="${k?.i === i}">${t.t}</button>`).join('')}</div>
  ${k ? `<p class="goal" role="status">${k.done ? `<b>Done in ${plural(k.taps, 'tap')} and ${plural(k.secs, 'second')}.</b>${k.i === 2 && !trip()?.ended ? ' No need to leave the group. Tap “Group closes” above to watch it end by itself.' : ''}` : `${TASKS[k.i].goal} <b>${plural(k.taps, 'tap')}</b>`}</p>` : ''}
  <div class="row" style="margin-top:14px"><button class="pill" data-a="reset">Start over</button></div>`;
}

function run(action) {
  const i = action.indexOf(':'), name = i < 0 ? action : action.slice(0, i);
  const motion = DO[name](i < 0 ? undefined : action.slice(i + 1));
  after(); draw(motion);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]'); if (!b || b.disabled) return;
  const k = S.task, inPhone = b.closest('#phone');
  if (k && !k.done && inPhone) { k.taps++; k.t0 ||= Date.now(); }
  const f = !inPhone && b.dataset.a; run(b.dataset.a);
  if (f) [...document.querySelectorAll('#panel [data-a]')].find(x => x.dataset.a === f)?.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  const { id, value } = e.target;
  if (id === 'gname') { S.draft.name = value; $('#go').disabled = !value.trim(); }
  if (id === 'evname') S.sheet.event = value;
  if (id === 'find') { S.find = value; draw(); }
  if (id === 'say') { const c = target(), was = !!c.typed; c.typed = value.trim() ? value : ''; if (was !== !!c.typed) draw(); }
});
document.addEventListener('submit', e => {
  e.preventDefault(); const c = target(), text = (c.typed || '').trim(); if (!text) return;
  c.typed = ''; $('#say').value = ''; S.now += MIN; post(c, { k: 'msg', who: S.me, text }); S.fresh = S.n;
  if (S.task && !S.task.done) S.task.taps++;
  reply(c, REPLIES[S.n % REPLIES.length]); draw(); S.fresh = 0;
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && (S.sheet || S.alert)) run('close'); });

// Shrink the phone to fit short windows, but leave it full size on an actual phone
const fit = () => { $('#phone').style.zoom = innerWidth <= 480 ? 1 : Math.min(1, Math.max(.6, (innerHeight - 32) / 880), (innerWidth - 32) / 417); };
addEventListener('resize', fit); fit();

function start(saved) { if (saved?.S) { S = saved.S; S.chats.forEach(c => c.left ||= {}); } else seed(); draw(); }
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S: { ...S, sheet: null, alert: null } }));
if (hot?.ready) hot.ready(start); else start(hot?.data);
