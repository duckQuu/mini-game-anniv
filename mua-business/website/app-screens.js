/* by.reikaa studio app — screens: Today, Calendar, Bookings, Clients, Money, and the detail views. */

/* ---------- Things that need you ---------- */
function needsList() {
  const out = [];
  const t0 = today(), t1 = RK.addDays(t0, 1), t7 = RK.addDays(t0, 7);
  D.bookings.forEach(b => {
    if (b.status === 'cancelled' || !b.date) return;
    const t = totalsOf(b), st = stateOf(b), who = esc(nameOf(b)), when = dShort(b.date);
    if (st === 'pending' && t.deposit > 0 && t.net < t.deposit) {
      out.push({ k: 'dp' + b.id, pri: 2, date: b.date, ic: '⏳', tone: 'warn', title: `Waiting for DP · ${who}`, text: `${when} · DP ${rp(t.deposit)}. The date is not held yet.`,
        btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="askDp">${ic('wa')} Ask for DP</button><button class="btn sm" data-act="pay" data-id="${b.id}" data-kind="deposit">Record DP</button>` });
    } else if (st === 'pending') {
      out.push({ k: 'cf' + b.id, pri: 3, date: b.date, ic: '❔', tone: 'warn', title: `To confirm · ${who}`, text: `${when}. Confirm the booking when you have agreed.`, btns: `<button class="btn sm" data-act="markBooked" data-id="${b.id}">Mark as booked</button>` });
    }
    if (st === 'done' && t.balance > 0) {
      out.push({ k: 'ow' + b.id, pri: 1, date: b.date, ic: '💸', tone: 'bad', title: `Still owes ${rp(t.balance)} · ${who}`, text: `Job on ${when}.`,
        btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="balance">${ic('wa')} Remind</button><button class="btn sm" data-act="pay" data-id="${b.id}" data-kind="balance">Record payment</button>` });
    } else if (st === 'booked' && t.balance > 0 && b.date <= RK.addDays(t0, 3)) {
      out.push({ k: 'bl' + b.id, pri: 2, date: b.date, ic: '💰', tone: 'warn', title: `Balance ${rp(t.balance)} · ${who}`, text: `Job on ${when}. Due ${S().booking.balanceDue}.`,
        btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="balance">${ic('wa')} Remind</button><button class="btn sm" data-act="pay" data-id="${b.id}" data-kind="balance">Record payment</button>` });
    }
    if (b.date === t1 && st !== 'done') out.push({ k: 'h1' + b.id, pri: 2, date: b.date, ic: '🌙', tone: 'info', title: `Tomorrow · ${who}`, text: `${b.start ? 'Starts ' + tm(b.start) + (leaveOf(b) ? ', leave by ' + tm(leaveOf(b)) : '') : 'No start time yet'}. Send the H-1 reminder.`,
      btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="h1">${ic('wa')} Send H-1 reminder</button>` });
    if (b.date === t7 && st !== 'done') out.push({ k: 'h7' + b.id, pri: 4, date: b.date, ic: '📋', tone: 'info', title: `One week to go · ${who}`, text: 'Check the details: ready time, address, faces and look.',
      btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="h7">${ic('wa')} Send H-7 check</button>` });
    if (!b.start && b.date >= t0) out.push({ k: 'nt' + b.id, pri: 3, date: b.date, ic: '🕒', tone: 'warn', title: `No start time · ${who}`, text: `${when}. Add the time so jobs can't overlap.`, btns: `<button class="btn sm" data-act="editBooking" data-id="${b.id}">Add time</button>` });
    if (b.date >= t0) { const c = clashesOf(b); if (c.hard.length && c.hard.some(o => o.id > b.id)) out.push({ k: 'cl' + b.id, pri: 0, date: b.date, ic: '⚠️', tone: 'bad', title: `Two jobs overlap on ${when}`, text: `${who} and ${esc(nameOf(c.hard[0]))}. Move one of them.`, btns: `<button class="btn sm" data-act="openBooking" data-id="${b.id}">Open</button>` }); }
    if (st === 'done' && !b.thanked && RK.daysBetween(b.date, t0) <= 3) out.push({ k: 'ty' + b.id, pri: 5, date: b.date, ic: '🤍', tone: 'ok', title: `Say thank you · ${who}`, text: 'Ask for a review or an Instagram tag while the day is fresh.',
      btns: `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="thanks">${ic('wa')} Send thank-you</button><button class="btn sm quiet" data-act="skipThanks" data-id="${b.id}">Skip</button>` });
  });
  if (typeof pageOutdated === 'function' && pageOutdated()) out.push({ k: 'pub', pri: 6, date: '', ic: '🌐', tone: 'info', title: 'Your booking page is out of date', text: 'New bookings or settings since you last published. Publish again so clients see the right free dates.', btns: '<button class="btn sm" data-act="setting" data-k="publish">Publish</button>' });
  return out.sort((a, b) => a.pri - b.pri || (a.date || '').localeCompare(b.date || ''));
}
ACT.markBooked = el => { const b = bookingOf(el.dataset.id); b.status = 'booked'; refresh(); toast('Booked. The date is held.'); };
ACT.skipThanks = el => { const b = bookingOf(el.dataset.id); b.thanked = true; refresh(); };
ACT.editBooking = el => openBookingForm(el.dataset.id);

function checklistItems() {
  const s = S();
  return [
    ['Check your services and prices', s.services.some(x => x.price !== RK.DEFAULT_STUDIO.services.find(d => d.id === x.id)?.price) || D.meta.checklist.prices, 'services'],
    ['Add your WhatsApp number', !!s.profile.whatsapp, 'profile'],
    ['Set working hours and days off', D.meta.checklist.hours, 'hours'],
    ['Add how clients pay you', s.payment.some(p => p.account || p.qr), 'payment'],
    ['Add your best photos', !!s.profile.cover || s.profile.gallery.length > 0, 'profile'],
    ['Publish your booking page', !!D.meta.publishedAt, 'publish'],
    ['Add your first booking', D.bookings.length > 0 && !D.meta.sample, 'new']
  ];
}
ACT.checklist = el => { const k = el.dataset.k; if (k === 'new') openBookingForm(null); else { if (k === 'hours' || k === 'services') D.meta.checklist[k === 'services' ? 'prices' : k] = true; save(); openSetting(k); } };

function jobCard(b, big) {
  const c = clientOf(b.clientId) || {};
  const faces = (b.lines || []).filter(l => !RK.isAddon(S(), l.itemId)).reduce((s, l) => s + (+l.qty || 0), 0);
  return `<div class="job" data-act="openBooking" data-id="${b.id}">
    <div class="time">${b.start ? tm(b.start) : '—'}<small>${b.start ? 'to ' + tm(endOf(b)) : 'no time'}</small></div>
    <div><div class="row between"><b>${esc(c.name || 'No name')}</b>${badgeOf(b)}</div>
      <div class="muted small">${esc([b.occasion, faces + (faces === 1 ? ' face' : ' faces'), b.venue].filter(Boolean).join(' · '))}</div>
      ${big && b.start ? `<span class="leave">${ic('car', 14)} Arrive ${tm(arriveOf(b))}${leaveOf(b) ? ' · leave by ' + tm(leaveOf(b)) : ''}</span>` : ''}
      ${big ? `<div class="row" style="margin-top:8px">${c.phone ? `<button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="h1">${ic('wa')} WhatsApp</button>` : ''}${mapsUrl(b) ? `<a class="btn sm" href="${esc(mapsUrl(b))}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${ic('pin')} Directions</a>` : ''}</div>` : ''}
    </div></div>`;
}

Screens.today = () => {
  const t0 = today(), h = new Date().getHours();
  const greet = h < 11 ? 'Good morning' : h < 15 ? 'Good afternoon' : h < 19 ? 'Good evening' : 'Good night';
  const todays = onDate(t0), tom = onDate(RK.addDays(t0, 1));
  const weekEnd = RK.addDays(t0, 6);
  const week = active().filter(b => b.date >= t0 && b.date <= weekEnd).length;
  const month = t0.slice(0, 7);
  const inMonth = D.payments.filter(p => (p.date || '').startsWith(month)).reduce((s, p) => s + (p.kind === 'refund' ? -1 : 1) * (+p.amount || 0), 0);
  const toCollect = active().reduce((s, b) => s + totalsOf(b).balance, 0);
  const needs = needsList();
  const cl = checklistItems(), clDone = cl.filter(x => x[1]).length;
  const upcoming = active().filter(b => b.date > RK.addDays(t0, 1)).sort((a, b) => a.date.localeCompare(b.date) || (a.start || '').localeCompare(b.start || '')).slice(0, 5);
  return `
  <div class="page-head"><div class="grow"><h1>${greet}</h1><p class="muted">${dLong(t0)}</p></div><button class="btn primary desk" data-act="newBooking">${ic('plus')} New booking</button></div>
  <div class="stats">
    <div class="stat"><span>Jobs in the next 7 days</span><b>${week}</b></div>
    <div class="stat"><span>Received in ${RK.MONTHS.en[+month.slice(5) - 1]}</span><b>${rp(inMonth)}</b></div>
    <div class="stat hl"><span>Still to collect</span><b>${rp(toCollect)}</b></div>
  </div>
  ${!D.meta.hideChecklist && clDone < cl.length ? `<div class="card checklist"><div class="card-head"><h2>Get ready · ${clDone}/${cl.length}</h2><button class="btn sm quiet" data-act="dismissChecklist">Hide</button></div>
    <div class="list">${cl.map(([label, done, k]) => `<div class="li ${done ? 'done' : ''}" data-act="checklist" data-k="${k}"><span class="tick">${done ? '✓' : ''}</span><div class="body"><div class="t">${label}</div></div>${ic('right', 16)}</div>`).join('')}</div></div>` : ''}
  <div class="card"><div class="card-head"><h2>Today</h2><span class="muted small">${todays.length ? todays.length + ' job' + (todays.length > 1 ? 's' : '') : ''}</span></div>
    ${todays.length ? todays.map(b => jobCard(b, true)).join('') : `<div class="empty" style="padding:14px"><b>No jobs today</b>${tom.length ? 'Rest up for tomorrow.' : 'A good day to post on Instagram or restock your kit.'}</div>`}</div>
  ${needs.length ? `<div class="card"><div class="card-head"><h2>Needs you</h2><span class="badge rose">${needs.length}</span></div>
    ${needs.map(n => `<div class="need"><span class="ic ${n.tone}">${n.ic}</span><div class="body"><b>${n.title}</b><p>${n.text}</p><div class="row">${n.btns}</div></div></div>`).join('')}</div>` : ''}
  ${tom.length ? `<div class="card"><div class="card-head"><h2>Tomorrow</h2><span class="muted small">${dShort(RK.addDays(t0, 1))}</span></div>${tom.map(b => jobCard(b, true)).join('')}</div>` : ''}
  <div class="card"><div class="card-head"><h2>Coming up</h2><a class="btn sm quiet" href="#bookings">All bookings</a></div>
    ${upcoming.length ? `<div class="list">${upcoming.map(bookingRow).join('')}</div>` : `<div class="empty"><b>No bookings coming up</b>Share your booking link so clients can pick a free day.<br><button class="btn soft" data-act="shareLink">${ic('share')} Share my booking link</button></div>`}</div>`;
};

/* ---------- Calendar ---------- */
let calMonth = today().slice(0, 7), calSel = today(), blockMode = false, blockStart = '';
Screens.calendar = () => {
  const first = RK.parse(calMonth + '-01');
  const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const t0 = today(), s = S();
  let cells = RK.DAYS.en.map(d => `<div class="dow">${d.slice(0, 3)}</div>`).join('');
  for (let i = 0; i < first.getDay(); i++) cells += '<span></span>';
  for (let d = 1; d <= daysIn; d++) {
    const iso = calMonth + '-' + RK.pad(d);
    const jobs = onDate(iso);
    const blk = RK.blockedOn(s, iso), peak = RK.peakOn(s, iso);
    const off = !s.hours.days.includes(RK.parse(iso).getDay());
    const inRange = blockMode && blockStart && ((iso >= blockStart && iso <= calHover) || iso === blockStart);
    const cls = [iso === t0 && 'today', iso < t0 && 'past', blk && 'blocked', !blk && off && 'off', peak && 'peak', iso === calSel && !blockMode && 'sel', inRange && 'range'].filter(Boolean).join(' ');
    cells += `<button class="${cls}" data-day="${iso}" aria-label="${dLong(iso)}, ${jobs.length} jobs"><span class="d">${d}</span>
      <span class="evs">${jobs.slice(0, 3).map(b => `<span class="ev ${stateOf(b)}">${b.start ? tm(b.start) + ' ' : ''}${esc(firstName(nameOf(b)))}</span>`).join('')}${jobs.length > 3 ? `<span class="ev">+${jobs.length - 3}</span>` : ''}</span>
      ${blk ? `<span class="tag">${esc(blk.note || 'Off')}</span>` : peak ? `<span class="tag p">${esc(peak.label || 'Busy')}</span>` : ''}</button>`;
  }
  return `
  <div class="page-head"><div class="grow"><h1>Calendar</h1><p class="muted">See your free days in one look. Tap a day to see who is booked.</p></div></div>
  <div class="card">
    <div class="cal-head"><button class="icon-btn" data-act="calNav" data-n="-1" aria-label="Previous month">${ic('left')}</button><h2>${RK.MONTHS.en[first.getMonth()]} ${first.getFullYear()}</h2>
      <button class="btn sm" data-act="calToday">Today</button><button class="icon-btn" data-act="calNav" data-n="1" aria-label="Next month">${ic('right')}</button></div>
    ${blockMode ? `<div class="alert info">${blockStart ? `From ${dShort(blockStart)}. <b>Tap the last day</b>, or <button class="btn sm" data-act="blockOne">Block just this day</button>` : '<b>Tap the first day</b>, then the last day you are off.'} <button class="btn sm quiet" data-act="blockCancel">Cancel</button></div>` : ''}
    <div class="mcal">${cells}</div>
    <div class="legend"><span><i style="background:var(--soft)"></i>Booked</span><span><i style="background:var(--warn-bg)"></i>Waiting for DP</span><span><i style="background:var(--bad-bg)"></i>Day off / blocked</span><span><i style="border:1px solid #EFCB87"></i>Busy date (extra %)</span><span><i style="background:repeating-linear-gradient(135deg,transparent 0 3px,var(--soft) 3px 5px)"></i>Not a working day</span></div>
    <div class="row" style="margin-top:14px"><button class="btn" data-act="blockStart">Block days off</button><button class="btn" data-act="freeDates">${ic('wa')} Share free dates</button><button class="btn" data-act="exportIcs">${ic('calendar')} Phone calendar</button></div>
  </div>
  <div class="card" id="day-panel">${dayPanel(calSel)}</div>`;
};
let calHover = '';
function dayPanel(iso) {
  const s = S(), jobs = onDate(iso), blk = RK.blockedOn(s, iso), peak = RK.peakOn(s, iso);
  const cancelled = D.bookings.filter(b => b.date === iso && b.status === 'cancelled');
  const off = !s.hours.days.includes(RK.parse(iso).getDay());
  const info = RK.dayInfo(s, busyList(), iso);
  const label = { free: 'Open on your booking page', past: 'Past', soon: 'Too soon to book online', far: 'Too far ahead to book online', blocked: 'Blocked', off: 'Not a working day', full: 'Full on your booking page' }[info.status];
  return `<div class="card-head"><h2>${dLong(iso)}</h2></div>
    <div class="row" style="margin-bottom:10px"><span class="badge ${info.status === 'free' ? 'ok' : ''}">${label}</span>${peak ? `<span class="badge warn">${esc(peak.label || 'Busy date')} +${peak.pct}%</span>` : ''}${blk ? `<span class="badge bad">${esc(blk.note || 'Day off')}</span>` : ''}</div>
    ${jobs.length ? `<div class="list">${jobs.map(bookingRow).join('')}</div>` : '<p class="muted">No bookings on this day.</p>'}
    ${cancelled.length ? `<details class="more"><summary>${cancelled.length} cancelled</summary><div class="list">${cancelled.map(bookingRow).join('')}</div></details>` : ''}
    <div class="row" style="margin-top:12px">${iso >= today() && !blk ? `<button class="btn primary" data-act="newBooking" data-date="${iso}">${ic('plus')} Booking on this day</button>` : ''}
      ${blk ? `<button class="btn" data-act="unblock" data-id="${blk.id}">Unblock ${blk.from === blk.to ? 'this day' : dShort(blk.from) + '–' + dShort(blk.to)}</button>` : iso >= today() ? `<button class="btn" data-act="blockDay" data-day="${iso}">Block this day</button>` : ''}
      ${off ? '<span class="small muted">Change working days in Studio → Working hours.</span>' : ''}</div>`;
}
Screens.calendar.after = el => {
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-day]'); if (!b) return;
    const iso = b.dataset.day;
    if (blockMode) {
      if (!blockStart) { blockStart = iso; calHover = iso; render(); }
      else { const [f, t] = blockStart <= iso ? [blockStart, iso] : [iso, blockStart]; addBlock(f, t); }
      return;
    }
    calSel = iso; $$('.mcal button.sel').forEach(x => x.classList.remove('sel')); b.classList.add('sel'); $('#day-panel').innerHTML = dayPanel(iso);
  });
  el.addEventListener('mouseover', e => { if (!blockMode || !blockStart) return; const b = e.target.closest('[data-day]'); if (b && b.dataset.day !== calHover) { calHover = b.dataset.day; $$('.mcal button[data-day]').forEach(x => x.classList.toggle('range', x.dataset.day >= blockStart && x.dataset.day <= calHover || x.dataset.day === blockStart)); } });
};
ACT.calNav = el => { calMonth = RK.addMonths(calMonth + '-01', +el.dataset.n).slice(0, 7); render(); };
ACT.calToday = () => { calMonth = today().slice(0, 7); calSel = today(); render(); };
ACT.blockStart = () => { blockMode = true; blockStart = ''; render(); };
ACT.blockCancel = () => { blockMode = false; blockStart = ''; render(); };
ACT.blockOne = () => addBlock(blockStart, blockStart);
ACT.blockDay = el => addBlock(el.dataset.day, el.dataset.day);
ACT.unblock = el => { const i = S().blocked.findIndex(b => b.id === el.dataset.id); const old = S().blocked[i]; S().blocked.splice(i, 1); refresh(); toast('Unblocked', { label: 'Undo', run: () => { S().blocked.push(old); refresh(); } }); };
function addBlock(from, to) {
  blockMode = false; blockStart = '';
  const jobs = active().filter(b => b.date >= from && b.date <= to);
  const s = sheet('Block ' + (from === to ? dShort(from) : dShort(from) + ' – ' + dShort(to)), `
    ${jobs.length ? `<div class="alert warn">You already have ${jobs.length} booking${jobs.length > 1 ? 's' : ''} on ${from === to ? 'this day' : 'these days'}. They stay as they are.</div>` : ''}
    <div class="field"><label for="bn">Note (only you see it)</label><input id="bn" placeholder="Holiday, family event, class…" maxlength="40"></div>
    <p class="small muted">Blocked days show as not available on your booking page.</p>`,
    { foot: '<button class="btn quiet" data-close>Cancel</button><button class="btn primary" id="bok">Block</button>', onClose: render });
  $('#bok', s.el).onclick = () => { S().blocked.push({ id: uid(), from, to, note: $('#bn', s.el).value.trim() }); save(); s.close(); toast('Blocked. Update your booking page to show it.'); };
  setTimeout(() => $('#bn', s.el).focus(), 50);
}
ACT.freeDates = () => {
  const s = S(), list = [];
  const busy = busyList();
  for (let i = 0; i < 31 && list.length < 14; i++) {
    const iso = RK.addDays(calMonth + '-01' < today() ? today() : calMonth + '-01', i);
    if (iso.slice(0, 7) !== calMonth && list.length) break;
    if (RK.dayInfo(s, busy, iso).open) list.push(iso);
  }
  const link = D.meta.siteUrl;
  const text = `Halo Kak! Ini tanggal yang masih kosong di ${RK.MONTHS.id[+calMonth.slice(5) - 1]}:\n${list.map(d => '• ' + RK.fmtDate(d, 'id', { year: false })).join('\n') || '(belum ada tanggal kosong)'}\n\nPilih tanggal dan jam yang cocok, nanti aku konfirmasi ya 🤍${link ? '\nBooking & harga: ' + link : ''}`;
  shareText('Share free dates', text);
};
function shareText(title, text) {
  const s = sheet(title, `<div class="field"><textarea id="st" rows="10">${esc(text)}</textarea><span class="hint">Edit it if you like, then copy or send.</span></div>`,
    { foot: `<button class="btn" id="stc">${ic('copy')} Copy</button>${navigator.share ? `<button class="btn" id="sts">${ic('share')} Share</button>` : ''}<button class="btn wa" id="stw">${ic('wa')} WhatsApp</button>` });
  const val = () => $('#st', s.el).value;
  $('#stc', s.el).onclick = () => copyText(val());
  if (navigator.share) $('#sts', s.el).onclick = () => navigator.share({ text: val() }).catch(() => {});
  $('#stw', s.el).onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(val()), '_blank', 'noopener');
}

/* ---------- Bookings ---------- */
let bkTab = 'upcoming', bkQuery = '';
Screens.bookings = () => {
  const t0 = today();
  const groups = {
    upcoming: D.bookings.filter(b => b.status !== 'cancelled' && (!b.date || b.date >= t0)),
    waiting: D.bookings.filter(b => stateOf(b) === 'pending'),
    collect: D.bookings.filter(b => b.status !== 'cancelled' && totalsOf(b).balance > 0 && b.date <= RK.addDays(t0, 7)),
    past: D.bookings.filter(b => stateOf(b) === 'done'),
    cancelled: D.bookings.filter(b => b.status === 'cancelled'),
    all: D.bookings.slice()
  };
  const labels = { upcoming: 'Upcoming', waiting: 'Waiting for DP', collect: 'To collect', past: 'Past', cancelled: 'Cancelled', all: 'All' };
  const q = bkQuery.toLowerCase();
  let list = groups[bkTab].filter(b => !q || [nameOf(b), b.occasion, b.venue, b.names, (clientOf(b.clientId) || {}).phone].join(' ').toLowerCase().includes(q));
  list.sort((a, b) => ['past', 'cancelled', 'all'].includes(bkTab) ? (b.date || '').localeCompare(a.date || '') : (a.date || '9').localeCompare(b.date || '9') || (a.start || '').localeCompare(b.start || ''));
  let html = '', lastMonth = '';
  list.forEach(b => { const m = (b.date || '').slice(0, 7); if (m !== lastMonth) { lastMonth = m; html += `<div class="sec-title">${m ? RK.MONTHS.en[+m.slice(5) - 1] + ' ' + m.slice(0, 4) : 'No date'}</div>`; } html += bookingRow(b); });
  return `
  <div class="page-head"><div class="grow"><h1>Bookings</h1><p class="muted">Every job in one list. Open one to see all its details.</p></div><button class="btn primary desk" data-act="newBooking">${ic('plus')} New booking</button></div>
  <div class="search">${ic('search')}<input id="bkq" placeholder="Search name, occasion or venue" value="${esc(bkQuery)}"></div>
  <div class="seg">${Object.keys(labels).map(k => `<button class="${bkTab === k ? 'on' : ''}" data-act="bkTab" data-k="${k}">${labels[k]}<span class="n">${groups[k].length}</span></button>`).join('')}</div>
  <div class="card" style="padding-top:4px">${list.length ? `<div class="list">${html}</div>` : `<div class="empty"><b>${bkQuery ? 'Nothing matches' : 'Nothing here yet'}</b>${bkTab === 'upcoming' && !bkQuery ? 'Add a booking yourself, or paste a request from your booking page.' : ''}${bkTab === 'upcoming' ? `<br><button class="btn primary" data-act="newBooking">${ic('plus')} New booking</button>` : ''}</div>`}</div>`;
};
Screens.bookings.after = el => { const i = $('#bkq', el); i.addEventListener('input', () => { bkQuery = i.value; const pos = i.selectionStart; render(); const n = $('#bkq'); n.focus(); n.setSelectionRange(pos, pos); }); };
ACT.bkTab = el => { bkTab = el.dataset.k; render(); };

function openBookingDetail(id) {
  const b = bookingOf(id); if (!b) return;
  const c = clientOf(b.clientId) || {};
  const t = totalsOf(b), st = stateOf(b), pays = paymentsOf(b);
  const pct = t.total ? Math.min(100, Math.round(t.net / t.total * 100)) : 0;
  const ph = b.photos || {};
  const photoGroup = (k, label) => `<div><div class="small muted" style="margin:8px 0 6px">${label}</div><div class="photos">${(ph[k] || []).map((p, i) => `<div class="ph"><img src="${p}" alt="" data-zoom="${i}" data-g="${k}"><button class="del" data-delph="${k}:${i}" aria-label="Remove">✕</button></div>`).join('')}<button class="add" data-addph="${k}">+ Add</button></div></div>`;
  const s = sheet(c.name || 'Booking', `
    <div class="row" style="margin-bottom:12px">${badgeOf(b)}${b.via === 'link' ? '<span class="badge info">From booking link</span>' : ''}${clashesOf(b).hard.length ? '<span class="badge bad">Overlaps another job</span>' : ''}</div>
    <h2 style="font-size:22px">${b.date ? dLong(b.date) : 'No date yet'}</h2>
    <p class="muted" style="margin:4px 0 14px">${b.start ? `${tm(b.start)}–${tm(endOf(b))} · arrive ${tm(arriveOf(b))}${leaveOf(b) ? ' · leave by ' + tm(leaveOf(b)) : ''}` : 'No start time yet'}${b.readyBy ? ` · ready by ${tm(b.readyBy)}` : ''}</p>
    <div class="row" style="margin-bottom:16px">
      ${c.phone ? `<button class="btn wa" data-x="wa">${ic('wa')} WhatsApp</button>` : ''}
      ${mapsUrl(b) ? `<a class="btn" href="${esc(mapsUrl(b))}" target="_blank" rel="noopener">${ic('pin')} Directions</a>` : ''}
      <button class="btn" data-x="quote">${ic('doc')} Quote</button><button class="btn" data-x="receipt">${ic('doc')} Receipt</button>
      ${b.status !== 'cancelled' ? `<button class="btn" data-x="edit">${ic('edit')} Edit</button>` : ''}
    </div>
    <div class="card" style="background:var(--surface)">
      <div class="row between"><b>Money</b><span class="num">${rp(t.net)} of ${rp(t.total)}</span></div>
      <div class="bar" style="margin:8px 0 10px"><i style="width:${pct}%"></i></div>
      <div class="row between small"><span class="muted">${t.deposit ? `DP ${rp(t.deposit)} ${t.depositPaid ? '✓ paid' : '· not paid yet'}` : 'No DP asked'}</span><span>${b.status === 'cancelled' ? '' : t.balance ? `<b>Balance ${rp(t.balance)}</b>` : '<b style="color:var(--ok)">Paid in full</b>'}</span></div>
      ${t.over ? '<div class="alert warn" style="margin:10px 0 0">Paid more than the total. Check the amounts or add a refund.</div>' : ''}
      <div style="margin-top:10px">${pays.map(p => `<div class="pay-li">${p.proof ? `<button class="thumb" data-proof="${p.id}" aria-label="View proof">${p.proof.startsWith('data:application/pdf') ? 'PDF' : `<img class="thumb" src="${p.proof}" alt="">`}</button>` : `<span class="thumb" style="display:grid;place-items:center">${p.kind === 'refund' ? '↩' : '✓'}</span>`}
        <div class="body"><b>${p.kind === 'refund' ? '−' : ''}${rp(p.amount)}</b> <span class="muted">· ${esc(p.kind === 'deposit' ? 'DP' : p.kind === 'balance' ? 'Balance' : p.kind === 'refund' ? 'Refund' : 'Payment')} · ${esc(p.method || '')}</span><div class="small muted">${dShort(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></div>
        <button class="icon-btn" data-editpay="${p.id}" aria-label="Edit payment">${ic('edit')}</button></div>`).join('')}</div>
      ${b.status !== 'cancelled' ? `<div class="row" style="margin-top:10px"><button class="btn primary sm" data-x="pay">${ic('plus')} Record payment</button>${t.deposit && !t.depositPaid ? `<button class="btn sm wa" data-x="askDp">${ic('wa')} Ask for DP</button>` : t.balance ? `<button class="btn sm wa" data-x="remind">${ic('wa')} Remind balance</button>` : ''}</div>` : ''}
    </div>
    <div class="sec-title">Details</div>
    <dl class="kv">
      <dt>Client</dt><dd><a href="#" data-x="client">${esc(c.name || '—')}</a>${c.phone ? ' · ' + esc(c.phone) : ''}${c.ig ? ' · @' + esc(c.ig.replace('@', '')) : ''}</dd>
      <dt>Occasion</dt><dd>${esc(b.occasion || '—')}</dd>
      <dt>Services</dt><dd>${(b.lines || []).map(l => `${esc(l.label)} × ${l.qty} <span class="muted">${rp(l.price * l.qty)}</span>`).join('<br>') || '—'}</dd>
      ${(b.fees || []).filter(f => !f.hidden && +f.amount).length ? `<dt>Fees</dt><dd>${b.fees.filter(f => !f.hidden && +f.amount).map(f => `${esc(f.label)} <span class="muted">${rp(f.amount)}</span>`).join('<br>')}</dd>` : ''}
      ${+b.discount ? `<dt>Discount</dt><dd>−${rp(b.discount)}</dd>` : ''}
      ${b.names ? `<dt>Who's getting ready</dt><dd>${esc(b.names)}</dd>` : ''}
      <dt>Venue</dt><dd>${esc(b.venue || '—')}${b.maps ? ` · <a href="${esc(b.maps)}" target="_blank" rel="noopener">Maps pin</a>` : ''}</dd>
      ${+b.travelMin ? `<dt>Travel</dt><dd>${b.travelMin} min each way</dd>` : ''}
      ${b.source || c.source ? `<dt>Found you via</dt><dd>${esc(b.source || c.source)}</dd>` : ''}
      ${b.notes ? `<dt>Private notes</dt><dd style="white-space:pre-line">${esc(b.notes)}</dd>` : ''}
      ${b.status === 'cancelled' ? `<dt>Cancelled</dt><dd>${dShort(b.cancel && b.cancel.at)}${b.cancel && b.cancel.note ? ' · ' + esc(b.cancel.note) : ''}${b.cancel && b.cancel.keep ? ' · DP kept' : ''}</dd>` : ''}
    </dl>
    <div class="sec-title">Photos <span style="text-transform:none;letter-spacing:0">· private, ready for next time</span></div>
    ${photoGroup('before', 'Her skin, before')}${photoGroup('look', 'The look she wants')}${photoGroup('after', 'Finished look')}`,
  { wide: true, foot: `<button class="btn quiet" data-x="more">${ic('more')} More</button><span style="flex:1"></span>${st === 'pending' ? '<button class="btn" data-x="booked">Mark as booked</button>' : ''}<button class="btn dark" data-close>Done</button>`, onClose: () => render() });

  s.el.addEventListener('click', async e => {
    const x = e.target.closest('[data-x]'), z = e.target.closest('[data-zoom]'), pr = e.target.closest('[data-proof]'), ep = e.target.closest('[data-editpay]'), ap = e.target.closest('[data-addph]'), dp = e.target.closest('[data-delph]');
    if (z) { lightbox(b.photos[z.dataset.g][+z.dataset.zoom]); return; }
    if (pr) { lightbox(D.payments.find(p => p.id === pr.dataset.proof).proof); return; }
    if (ep) { s.close(); openPaymentForm(b.id, null, ep.dataset.editpay); return; }
    if (ap) {
      const files = await pickFiles('image/*', true);
      b.photos = b.photos || {}; b.photos[ap.dataset.addph] = b.photos[ap.dataset.addph] || [];
      for (const f of files) { try { b.photos[ap.dataset.addph].push(await readImage(f, 1200)); } catch (err) { toast(err.message); } }
      save(); s.close(); openBookingDetail(b.id); return;
    }
    if (dp) { const [k, i] = dp.dataset.delph.split(':'); const old = b.photos[k].splice(+i, 1)[0]; save(); s.close(); openBookingDetail(b.id); toast('Photo removed', { label: 'Undo', run: () => { b.photos[k].splice(+i, 0, old); save(); openBookingDetail(b.id); } }); return; }
    if (!x) return;
    e.preventDefault();
    const a = x.dataset.x;
    if (a === 'wa') openWa(c.phone, '');
    if (a === 'askDp') openWa(c.phone, MSG.askDp(b));
    if (a === 'remind') openWa(c.phone, MSG.balance(b));
    if (a === 'quote' || a === 'receipt') openDoc(b.id, a);
    if (a === 'edit') { s.close(); openBookingForm(b.id); }
    if (a === 'pay') { s.close(); openPaymentForm(b.id, t.depositPaid ? 'balance' : 'deposit'); }
    if (a === 'client') { s.close(); openClientDetail(c.id); }
    if (a === 'booked') { b.status = 'booked'; save(); s.close(); openBookingDetail(b.id); toast('Booked. The date is held.'); }
    if (a === 'more') bookingMore(b, s);
  });
}

function bookingMore(b, parent) {
  const st = stateOf(b);
  const s = sheet('More', `<div class="list">
    <a class="li" href="#" data-m="ics">${ic('calendar')}<div class="body"><div class="t">Add to phone calendar</div><div class="s">Downloads a calendar file, without prices or phone numbers</div></div></a>
    <a class="li" href="#" data-m="dup">${ic('copy')}<div class="body"><div class="t">Book again</div><div class="s">A new booking with the same client and services</div></div></a>
    ${b.status === 'booked' && st !== 'done' ? `<a class="li" href="#" data-m="pending">${ic('today')}<div class="body"><div class="t">Mark as waiting for DP</div><div class="s">The date is not held</div></div></a>` : ''}
    ${b.status !== 'cancelled' ? `<a class="li" href="#" data-m="cancel">${ic('close')}<div class="body"><div class="t" style="color:var(--bad)">Cancel booking</div><div class="s">Frees the date. Keeps the record for your books.</div></div></a>`
      : `<a class="li" href="#" data-m="restore">${ic('today')}<div class="body"><div class="t">Restore booking</div><div class="s">Undo the cancellation</div></div></a>`}
    <a class="li" href="#" data-m="delete">${ic('close')}<div class="body"><div class="t" style="color:var(--bad)">Delete for good</div><div class="s">Removes the booking and its payments</div></div></a></div>`);
  s.el.addEventListener('click', async e => {
    const m = e.target.closest('[data-m]'); if (!m) return; e.preventDefault();
    const k = m.dataset.m;
    if (k === 'ics') { download('booking-' + (b.date || 'nodate') + '.ics', icsFor([b]), 'text/calendar'); s.close(); }
    if (k === 'dup') { s.close(); parent.close(); openBookingForm(null, { clientId: b.clientId, lines: clone(b.lines), occasion: b.occasion, venue: b.venue, zoneId: b.zoneId }); }
    if (k === 'pending') { b.status = 'pending'; save(); s.close(); parent.close(); openBookingDetail(b.id); }
    if (k === 'cancel') { s.close(); parent.close(); openCancelForm(b.id); }
    if (k === 'restore') { b.status = totalsOf(b).depositPaid ? 'booked' : 'pending'; delete b.cancel; save(); s.close(); parent.close(); openBookingDetail(b.id); toast('Booking restored'); }
    if (k === 'delete') {
      s.close();
      if (!await ask('Delete this booking for good?', `${esc(nameOf(b))} · ${dShort(b.date)}. Its ${paymentsOf(b).length} payment record(s) are deleted too. To keep the record for your books, cancel it instead.`, 'Delete', true)) return;
      const snap = { b, pays: paymentsOf(b) };
      D.bookings = D.bookings.filter(x => x.id !== b.id); D.payments = D.payments.filter(p => p.bookingId !== b.id);
      parent.close(); refresh();
      toast('Booking deleted', { label: 'Undo', run: () => { D.bookings.push(snap.b); D.payments.push(...snap.pays); refresh(); } });
    }
  });
}

/* ---------- Clients ---------- */
let clQuery = '', clSort = 'recent';
Screens.clients = () => {
  const q = clQuery.toLowerCase();
  const last = c => D.bookings.filter(b => b.clientId === c.id).reduce((m, b) => (b.date || '') > m ? b.date : m, c.createdAt || '');
  const spent = c => D.bookings.filter(b => b.clientId === c.id && b.status !== 'cancelled').reduce((s, b) => s + totalsOf(b).net, 0);
  let list = D.clients.filter(c => !q || [c.name, c.phone, c.ig, c.notes].join(' ').toLowerCase().includes(q));
  list.sort(clSort === 'name' ? (a, b) => a.name.localeCompare(b.name) : clSort === 'spent' ? (a, b) => spent(b) - spent(a) : (a, b) => last(b).localeCompare(last(a)));
  return `
  <div class="page-head"><div class="grow"><h1>Clients</h1><p class="muted">${D.clients.length} client${D.clients.length === 1 ? '' : 's'}. Only you see them.</p></div><button class="btn" data-act="newClient">${ic('plus')} Add client</button></div>
  <div class="search">${ic('search')}<input id="clq" placeholder="Search name, phone or Instagram" value="${esc(clQuery)}"></div>
  <div class="seg">${[['recent', 'Recent'], ['name', 'A–Z'], ['spent', 'Spent most']].map(([k, l]) => `<button class="${clSort === k ? 'on' : ''}" data-act="clSort" data-k="${k}">${l}</button>`).join('')}</div>
  <div class="card" style="padding-top:4px">${list.length ? `<div class="list">${list.map(clientRow).join('')}</div>` : `<div class="empty"><b>${clQuery ? 'Nothing matches' : 'No clients yet'}</b>${clQuery ? '' : 'Clients are added when you save a booking.'}</div>`}</div>`;
};
Screens.clients.after = el => { const i = $('#clq', el); i.addEventListener('input', () => { clQuery = i.value; const pos = i.selectionStart; render(); const n = $('#clq'); n.focus(); n.setSelectionRange(pos, pos); }); };
ACT.clSort = el => { clSort = el.dataset.k; render(); };
ACT.newClient = () => openClientForm(null);

const EMOJIS = ['🌸', '🌷', '🌹', '💐', '🌺', '🌼', '✨', '💄', '💋', '👑', '🎀', '🦋', '🤍', '💗', '🍓', '🍑', '☁️', '🌙', '⭐', '🐰'];
const SOURCES = ['Instagram', 'TikTok', 'Friends / family', 'Booked before', 'Google', 'WhatsApp group', 'Wedding organiser', 'Other'];

function openClientDetail(id) {
  const c = clientOf(id); if (!c) return;
  const bs = D.bookings.filter(b => b.clientId === c.id).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const spent = bs.filter(b => b.status !== 'cancelled').reduce((s, b) => s + totalsOf(b).net, 0);
  const owed = bs.reduce((s, b) => s + totalsOf(b).balance, 0);
  const photos = bs.flatMap(b => ['after', 'look', 'before'].flatMap(k => ((b.photos || {})[k] || [])));
  const s = sheet(c.name, `
    <div class="row" style="gap:14px;margin-bottom:14px"><button class="avatar lg" data-x="emoji" aria-label="Change the emoji">${esc(c.emoji || '🌸')}</button>
      <div style="flex:1;min-width:0"><h2>${esc(c.name)}</h2><div class="muted small">${esc([c.phone, c.ig && '@' + c.ig.replace('@', ''), c.source].filter(Boolean).join(' · '))}</div>
      ${bs.length > 1 ? '<span class="badge rose">Returning client</span>' : ''}</div></div>
    <div class="row" style="margin-bottom:14px">${c.phone ? `<button class="btn wa" data-x="wa">${ic('wa')} WhatsApp</button>` : ''}${c.ig ? `<a class="btn" href="https://instagram.com/${esc(c.ig.replace('@', ''))}" target="_blank" rel="noopener">Instagram</a>` : ''}<button class="btn primary" data-x="book">${ic('plus')} New booking</button><button class="btn" data-x="edit">${ic('edit')} Edit</button></div>
    <div class="stats"><div class="stat"><span>Bookings</span><b>${bs.filter(b => b.status !== 'cancelled').length}</b></div><div class="stat"><span>Paid you</span><b>${rp(spent)}</b></div><div class="stat"><span>Owes</span><b>${rp(owed)}</b></div></div>
    ${c.notes ? `<div class="card" style="background:var(--soft-2);border:0"><div class="small muted">Notes: skin, preferences</div><div style="white-space:pre-line">${esc(c.notes)}</div></div>` : ''}
    <div class="sec-title">Bookings</div>${bs.length ? `<div class="list">${bs.map(bookingRow).join('')}</div>` : '<p class="muted">No bookings yet.</p>'}
    ${photos.length ? `<div class="sec-title">Photos</div><div class="photos">${photos.map((p, i) => `<button class="ph" data-ph="${i}"><img src="${p}" alt=""></button>`).join('')}</div>` : ''}`,
  { foot: `${bs.length ? '' : '<button class="btn quiet danger" data-x="del">Delete client</button><span style="flex:1"></span>'}<button class="btn dark" data-close>Done</button>`, onClose: () => render() });
  s.el.addEventListener('click', async e => {
    const ph = e.target.closest('[data-ph]'); if (ph) { lightbox(photos[+ph.dataset.ph]); return; }
    if (e.target.closest('[data-act="openBooking"]')) { s.close(); return; }
    const x = e.target.closest('[data-x]'); if (!x) return;
    const a = x.dataset.x;
    if (a === 'wa') openWa(c.phone, `Halo Kak ${firstName(c.name)} 🤍`);
    if (a === 'book') { s.close(); openBookingForm(null, { clientId: c.id }); }
    if (a === 'edit') { s.close(); openClientForm(c.id); }
    if (a === 'emoji') { c.emoji = EMOJIS[(EMOJIS.indexOf(c.emoji) + 1) % EMOJIS.length]; x.textContent = c.emoji; save(); }
    if (a === 'del') { if (!await ask('Delete this client?', esc(c.name) + ' has no bookings. This cannot be undone.', 'Delete', true)) return; D.clients = D.clients.filter(x => x.id !== c.id); s.close(); refresh(); toast('Client deleted'); }
  });
}

function openClientForm(id) {
  const c = id ? clone(clientOf(id)) : { id: uid(), name: '', phone: '', ig: '', source: '', notes: '', emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], createdAt: today() };
  const s = sheet(id ? 'Edit client' : 'Add client', `
    <div class="field"><label for="cn">Name</label><input id="cn" value="${esc(c.name)}" autocomplete="off"></div>
    <div class="fx"><div class="field"><label for="cp">WhatsApp number</label><input id="cp" inputmode="tel" value="${esc(c.phone)}" placeholder="0812-3456-7890"></div>
    <div class="field"><label for="ci">Instagram</label><input id="ci" value="${esc(c.ig)}" placeholder="username"></div></div>
    <div class="field"><span class="lbl">How did she find you?</span><div class="chips" id="csrc">${SOURCES.map(x => `<button type="button" class="${c.source === x ? 'on' : ''}" data-v="${x}">${x}</button>`).join('')}</div></div>
    <div class="field"><label for="cno">Notes: skin, preferences</label><textarea id="cno" placeholder="Oily T-zone, prefers soft glam, sensitive to lash glue (latex-free)…">${esc(c.notes)}</textarea><span class="hint">Write health details like allergies only if your client agrees.</span></div>`,
  { foot: '<button class="btn quiet" data-close>Cancel</button><button class="btn primary" id="csave">Save</button>' });
  $('#csrc', s.el).onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; c.source = c.source === b.dataset.v ? '' : b.dataset.v; $$('#csrc button', s.el).forEach(x => x.classList.toggle('on', x.dataset.v === c.source)); };
  $('#csave', s.el).onclick = () => {
    c.name = $('#cn', s.el).value.trim(); c.phone = $('#cp', s.el).value.trim(); c.ig = $('#ci', s.el).value.trim().replace(/^@/, ''); c.notes = $('#cno', s.el).value.trim();
    if (!c.name) { toast("Add the client's name to save."); return; }
    const i = D.clients.findIndex(x => x.id === c.id);
    if (i >= 0) D.clients[i] = c; else D.clients.push(c);
    s.close(); refresh(); openClientDetail(c.id);
  };
  setTimeout(() => $('#cn', s.el).focus(), 50);
}

/* ---------- Money ---------- */
let moneyMonth = today().slice(0, 7), moneyTab = 'month';
const EXP_CATS = ['Products & restock', 'Transport', 'Tools & equipment', 'Training & classes', 'Content & ads', 'Phone & apps', 'Assistant', 'Other'];
function monthSums(m) {
  const pays = D.payments.filter(p => (p.date || '').startsWith(m));
  const moneyIn = pays.reduce((s, p) => s + (p.kind === 'refund' ? -1 : 1) * (+p.amount || 0), 0);
  const exps = D.expenses.filter(x => (x.date || '').startsWith(m));
  const costs = exps.reduce((s, x) => s + (+x.amount || 0), 0);
  return { pays, exps, moneyIn, costs, left: moneyIn - costs };
}
Screens.money = () => {
  const head = `<div class="page-head"><div class="grow"><h1>Money</h1><p class="muted">Money in, costs and what is left. Clients pay you directly; record each payment here.</p></div><button class="btn" data-act="newExpense">${ic('plus')} Add cost</button></div>
    <div class="seg">${[['month', 'Month'], ['collect', 'To collect'], ['year', 'Your year in numbers'], ['export', 'Reports & export']].map(([k, l]) => `<button class="${moneyTab === k ? 'on' : ''}" data-act="moneyTab" data-k="${k}">${l}</button>`).join('')}</div>`;
  if (moneyTab === 'collect') {
    const list = active().filter(b => totalsOf(b).balance > 0).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
    const sum = list.reduce((s, b) => s + totalsOf(b).balance, 0);
    return head + `<div class="stats"><div class="stat hl"><span>Still to collect</span><b>${rp(sum)}</b></div><div class="stat"><span>Bookings</span><b>${list.length}</b></div><div class="stat"><span>Overdue</span><b>${rp(list.filter(b => b.date < today()).reduce((s, b) => s + totalsOf(b).balance, 0))}</b></div></div>
      <div class="card" style="padding-top:4px">${list.length ? `<div class="list">${list.map(b => { const t = totalsOf(b); return `<div class="li" data-act="openBooking" data-id="${b.id}"><div class="date-chip"><b>${RK.parse(b.date).getDate()}</b><span>${RK.MONTHS.en[RK.parse(b.date).getMonth()].slice(0, 3)}</span></div><div class="body"><div class="t">${esc(nameOf(b))}</div><div class="s">${t.depositPaid ? 'DP paid' : 'DP not paid'} · paid ${rp(t.net)} of ${rp(t.total)}</div></div><div class="r"><b class="num">${rp(t.balance)}</b><div><button class="btn sm wa" data-act="wa" data-id="${b.id}" data-msg="${t.depositPaid ? 'balance' : 'askDp'}">Remind</button></div></div></div>`; }).join('')}</div>` : '<div class="empty"><b>Nobody owes you anything</b>Every booking is paid so far.</div>'}</div>`;
  }
  if (moneyTab === 'year') return head + yearView();
  if (moneyTab === 'export') return head + exportView();
  const m = monthSums(moneyMonth);
  const [y, mo] = moneyMonth.split('-').map(Number);
  const prev = monthSums(RK.addMonths(moneyMonth + '-01', -1).slice(0, 7));
  const rows = [...m.pays.map(p => ({ type: 'in', date: p.date, p })), ...m.exps.map(x => ({ type: 'out', date: x.date, x }))].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return head + `
  <div class="cal-head"><button class="icon-btn" data-act="moneyNav" data-n="-1" aria-label="Previous month">${ic('left')}</button><h2>${RK.MONTHS.en[mo - 1]} ${y}</h2><button class="icon-btn" data-act="moneyNav" data-n="1" aria-label="Next month">${ic('right')}</button></div>
  <div class="stats"><div class="stat"><span>Money in</span><b>${rp(m.moneyIn)}</b></div><div class="stat"><span>Costs</span><b>${rp(m.costs)}</b></div><div class="stat hl"><span>What is left</span><b>${rp(m.left)}</b></div></div>
  ${prev.moneyIn || prev.costs ? `<p class="small muted" style="margin:-4px 0 12px">Last month: in ${rp(prev.moneyIn)}, left ${rp(prev.left)}.</p>` : ''}
  <div class="card" style="padding-top:6px"><div class="card-head" style="margin:8px 0 0"><h3>Payments and costs</h3><button class="btn sm" data-act="newExpense">${ic('plus')} Cost</button></div>
    ${rows.length ? `<div class="list">${rows.map(r => r.type === 'in' ? (() => { const b = bookingOf(r.p.bookingId); return `<div class="li" ${b ? `data-act="openBooking" data-id="${b.id}"` : ''}><span class="avatar" style="background:${r.p.kind === 'refund' ? 'var(--bad-bg)' : 'var(--ok-bg)'}">${r.p.kind === 'refund' ? '↩' : '＋'}</span><div class="body"><div class="t">${esc(b ? nameOf(b) : 'Payment')}</div><div class="s">${dShort(r.p.date)} · ${esc({ deposit: 'DP', balance: 'Balance', refund: 'Refund', other: 'Payment' }[r.p.kind] || 'Payment')} · ${esc(r.p.method || '')}</div></div><div class="r num" style="color:${r.p.kind === 'refund' ? 'var(--bad)' : 'var(--ok)'}">${r.p.kind === 'refund' ? '−' : '+'}${rp(r.p.amount)}</div></div>`; })()
      : `<div class="li" data-act="editExpense" data-id="${r.x.id}"><span class="avatar">${r.x.proof ? '🧾' : '−'}</span><div class="body"><div class="t">${esc(r.x.label || r.x.category)}</div><div class="s">${dShort(r.x.date)} · ${esc(r.x.category)}</div></div><div class="r num">−${rp(r.x.amount)}</div></div>`).join('')}</div>`
      : '<div class="empty"><b>Nothing this month</b>Payments show here when you record them on a booking.</div>'}</div>`;
};
ACT.moneyTab = el => { moneyTab = el.dataset.k; render(); };
ACT.moneyNav = el => { moneyMonth = RK.addMonths(moneyMonth + '-01', +el.dataset.n).slice(0, 7); render(); };
ACT.newExpense = () => openExpenseForm(null);
ACT.editExpense = el => openExpenseForm(el.dataset.id);

let yearSel = +today().slice(0, 4);
function yearView() {
  const y = String(yearSel);
  const months = Array.from({ length: 12 }, (_, i) => y + '-' + RK.pad(i + 1));
  const inc = months.map(m => monthSums(m).moneyIn);
  const jobs = months.map(m => active().filter(b => (b.date || '').startsWith(m)).length);
  const maxI = Math.max(1, ...inc), maxJ = Math.max(1, ...jobs);
  const yb = active().filter(b => (b.date || '').startsWith(y));
  const totalIn = inc.reduce((a, b) => a + b, 0);
  const costs = D.expenses.filter(x => (x.date || '').startsWith(y)).reduce((s, x) => s + (+x.amount || 0), 0);
  const svc = {}; yb.forEach(b => (b.lines || []).forEach(l => { if (!RK.isAddon(S(), l.itemId)) svc[l.label] = (svc[l.label] || 0) + (+l.qty || 0); }));
  const src = {}; yb.forEach(b => { const k = b.source || (clientOf(b.clientId) || {}).source || 'Not noted'; src[k] = (src[k] || 0) + 1; });
  const occ = {}; yb.forEach(b => { const k = b.occasion || 'Other'; occ[k] = (occ[k] || 0) + 1; });
  const hb = obj => { const e = Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, 6); const mx = Math.max(1, ...e.map(x => x[1])); return e.length ? `<div class="hbars">${e.map(([k, v]) => `<div class="hb"><span title="${esc(k)}">${esc(k)}</span><div><i style="width:${v / mx * 100}%"></i></div><span>${v}</span></div>`).join('')}</div>` : '<p class="muted small">No bookings yet this year.</p>'; };
  const busiest = jobs.indexOf(Math.max(...jobs));
  const faces = yb.reduce((s, b) => s + (b.lines || []).filter(l => !RK.isAddon(S(), l.itemId)).reduce((a, l) => a + (+l.qty || 0), 0), 0);
  const bar = (vals, mx, fmt) => `<div class="chart">${vals.map((v, i) => `<div class="col"><div class="${v === Math.max(...vals) && v > 0 ? 'top' : ''}" style="height:${v / mx * 100}%">${v ? `<em>${fmt(v)}</em>` : ''}</div><span>${RK.MONTHS.en[i].slice(0, 1)}</span></div>`).join('')}</div>`;
  return `<div class="cal-head"><button class="icon-btn" data-act="yearNav" data-n="-1" aria-label="Previous year">${ic('left')}</button><h2>${y} in numbers</h2><button class="icon-btn" data-act="yearNav" data-n="1" aria-label="Next year">${ic('right')}</button></div>
  <div class="stats"><div class="stat"><span>Money in</span><b>${rp(totalIn)}</b></div><div class="stat"><span>What is left after costs</span><b>${rp(totalIn - costs)}</b></div><div class="stat hl"><span>Faces done</span><b>${faces}</b></div></div>
  <div class="stats"><div class="stat"><span>Bookings</span><b>${yb.length}</b></div><div class="stat"><span>Average per booking</span><b>${rp(yb.length ? yb.reduce((s, b) => s + totalsOf(b).total, 0) / yb.length : 0)}</b></div><div class="stat"><span>Busiest month</span><b>${jobs[busiest] ? RK.MONTHS.en[busiest] : '—'}</b></div></div>
  <div class="card"><h3>Money in each month</h3>${bar(inc, maxI, v => RK.rpShort(v).replace('Rp ', ''))}</div>
  <div class="card"><h3>Bookings each month</h3>${bar(jobs, maxJ, v => v)}</div>
  <div class="grid2" style="margin-top:12px"><div class="card" style="margin:0"><h3 style="margin-bottom:10px">Top services (faces)</h3>${hb(svc)}</div><div class="card" style="margin:0"><h3 style="margin-bottom:10px">Where clients came from</h3>${hb(src)}</div></div>
  <div class="card"><h3 style="margin-bottom:10px">Occasions</h3>${hb(occ)}</div>`;
}
ACT.yearNav = el => { yearSel += +el.dataset.n; render(); };

function exportView() {
  return `<div class="card"><h3>Monthly report</h3><p class="muted small">Money in, costs and what is left, with every payment and cost. Save it as a PDF for your records or your accountant.</p>
    <div class="row"><select class="inp" id="rep-m" style="width:auto">${Array.from({ length: 18 }, (_, i) => RK.addMonths(today().slice(0, 7) + '-01', -i).slice(0, 7)).map(m => `<option value="${m}" ${m === moneyMonth ? 'selected' : ''}>${RK.MONTHS.en[+m.slice(5) - 1]} ${m.slice(0, 4)}</option>`).join('')}</select><button class="btn primary" data-act="report">${ic('print')} Open report</button></div></div>
  <div class="card"><h3>Download as spreadsheets</h3><p class="muted small">CSV files open in Excel, Google Sheets or Numbers. Your MUA-Client-Tracker workbook can use them too.</p>
    <div class="row"><button class="btn" data-act="csv" data-k="bookings">${ic('download')} Bookings</button><button class="btn" data-act="csv" data-k="clients">${ic('download')} Clients</button><button class="btn" data-act="csv" data-k="payments">${ic('download')} Payments</button><button class="btn" data-act="csv" data-k="expenses">${ic('download')} Costs</button></div></div>
  <div class="card"><h3>Full backup</h3><p class="muted small">One file with everything, photos included. Keep it in Google Drive or send it to yourself.${D.meta.lastBackup ? ' Last backup: ' + dShort(D.meta.lastBackup.slice(0, 10)) + '.' : ' No backup yet.'}</p>
    <div class="row"><button class="btn primary" data-act="backup">${ic('download')} Download backup</button><button class="btn" data-act="restore">Restore from backup</button></div></div>`;
}
ACT.report = () => openReport($('#rep-m').value);
