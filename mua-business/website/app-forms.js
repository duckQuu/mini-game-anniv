/* by.reikaa studio app — forms: booking (with fill from chat), payment, cancel, cost. */

const OCCASIONS = ['Wisuda', 'Lamaran', 'Akad', 'Akad + Resepsi', 'Resepsi', 'Kondangan', 'Photoshoot', 'Prewedding', 'Bridal trial', 'Makeup class', 'Event'];
const METHODS = () => [...new Set([...(S().payment || []).map(p => [p.type, p.provider].filter(Boolean).join(' ')), 'QRIS', 'Cash', 'Transfer bank', 'E-wallet'])];

function newBooking(pre = {}) {
  const s = S();
  return Object.assign({
    id: uid(), clientId: '', occasion: '', date: '', readyBy: '', start: '', durationMin: 0, durationManual: false,
    lines: [], fees: [], discount: 0, zoneId: '', venue: '', maps: '', travelMin: 0, names: '',
    depositMode: +s.booking.depositPct ? 'pct' : 'none', depositPct: +s.booking.depositPct || 50, depositAmount: 0,
    status: 'pending', source: '', notes: '', photos: { before: [], look: [], after: [] }, createdAt: new Date().toISOString(), via: 'manual'
  }, pre);
}

/* Auto fees (travel, early call, busy date) follow the services, time, date and area,
   unless you typed your own amount for one of them. */
function autoFees(f) {
  const c = RK.calc(S(), { date: f.date, start: f.start, items: f.lines.filter(l => l.itemId).map(l => ({ id: l.itemId, qty: l.qty })), zoneId: f.zoneId });
  // Busy-date % is worked out from the prices on this booking, which you may have changed.
  const peak = f.date && RK.peakOn(S(), f.date);
  const sub = f.lines.reduce((s, l) => s + (+l.price || 0) * (+l.qty || 0), 0);
  const keep = f.fees.filter(x => !x.kind || x.manual);
  const kinds = new Set(keep.map(x => x.kind).filter(Boolean));
  c.extras.forEach(e => {
    if (kinds.has(e.kind)) return;
    let amount = e.amount;
    if (e.kind === 'peak' && peak) amount = RK.round1000(sub * peak.pct / 100);
    keep.push({ id: uid(), kind: e.kind, label: e.label, amount: amount == null ? 0 : amount, manual: false, toConfirm: e.amount == null });
  });
  f.fees = keep.sort((a, b) => (a.kind ? 0 : 1) - (b.kind ? 0 : 1));
  if (!f.durationManual) f.durationMin = c.minutes || f.durationMin || 60;
}

function openBookingForm(id, pre = {}) {
  const editing = !!id;
  const orig = id ? bookingOf(id) : null;
  const f = orig ? clone(orig) : newBooking(pre);
  f.photos = f.photos || { before: [], look: [], after: [] };
  let nc = { name: '', phone: '', ig: '', source: '' };        // new client fields
  let dep = { paid: false, amount: 0, date: today(), method: METHODS()[0], proof: '' };
  const filled = new Set();                                      // fields filled from a chat, shown in amber until checked
  if (!editing && !f.lines.length && !pre.lines) { /* start with one empty service row */ f.lines.push({ id: uid(), itemId: '', label: '', qty: 1, price: 0 }); }
  if (!editing) autoFees(f);

  const svcOpts = sel => `<option value="">Choose…</option><optgroup label="Services">${S().services.map(x => `<option value="${x.id}" ${sel === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>${S().addons.length ? `<optgroup label="Add-ons">${S().addons.map(x => `<option value="${x.id}" ${sel === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : ''}<option value="_custom" ${sel === '_custom' ? 'selected' : ''}>Something else…</option>`;
  const ck = k => filled.has(k) ? 'check-me' : '';

  const body = `
    ${!editing ? `<div class="card" style="background:var(--soft-2);border:0;margin-bottom:16px" id="chat-box">
      <div class="row between"><div><b>Fill from chat</b><div class="small muted">Paste a request from your booking page, or any WhatsApp chat.</div></div><button class="btn sm" type="button" id="chat-toggle">Paste the chat</button></div>
      <div id="chat-area" class="hide" style="margin-top:12px"><div class="field" style="margin-bottom:8px"><textarea id="chat-text" rows="6" placeholder="Paste the WhatsApp message here"></textarea></div>
      <div class="row"><button class="btn primary sm" type="button" id="chat-go">Fill the booking</button><span class="small muted">Nothing is saved until you tap Save.</span></div></div></div>` : ''}
    <div id="bf-alerts"></div>
    <div class="sec-title" style="margin-top:0">Client</div><div id="bf-client"></div>
    <div class="sec-title">When</div>
    <div class="field ${ck('occasion')}"><span class="lbl">Occasion</span><div class="chips" id="occ">${OCCASIONS.map(o => `<button type="button" class="${f.occasion === o ? 'on' : ''}" data-v="${o}">${o}</button>`).join('')}</div>
      <input data-k="occasion" value="${esc(f.occasion)}" placeholder="Or type the occasion" style="margin-top:6px" aria-label="Occasion"></div>
    <div class="fx3">
      <div class="field ${ck('date')}"><label for="bf-date">Date</label><input id="bf-date" type="date" data-k="date" value="${esc(f.date)}"></div>
      <div class="field ${ck('readyBy')}"><label for="bf-ready">Must be ready by</label><input id="bf-ready" type="time" data-k="readyBy" value="${esc(f.readyBy)}" step="300"></div>
      <div class="field ${ck('start')}"><label for="bf-start">Start time</label><input id="bf-start" type="time" data-k="start" value="${esc(f.start)}" step="300"></div>
    </div>
    <div id="bf-time-hint" class="small muted" style="margin:-6px 0 12px"></div>
    <div class="sec-title">Who's getting ready</div>
    <div class="lines" id="bf-lines"></div>
    <button class="btn sm" type="button" id="add-line" style="margin-top:8px">${ic('plus')} Add a service or add-on</button>
    <div class="field" style="margin-top:12px"><label for="bf-names">Names (optional)</label><input id="bf-names" data-k="names" value="${esc(f.names)}" placeholder="Bride, mother, 2 sisters…"></div>
    <div class="fx"><div class="field"><label for="bf-dur">Time in the chair (minutes)</label><input id="bf-dur" type="number" min="15" step="15" inputmode="numeric" value="${f.durationMin || ''}"><span class="hint" id="bf-dur-hint"></span></div>
      <div class="field"><label for="bf-travel">Travel time (minutes, one way)</label><input id="bf-travel" type="number" min="0" step="5" inputmode="numeric" data-k="travelMin" value="${+f.travelMin || ''}" placeholder="0"><span class="hint">Used to tell you when to leave.</span></div></div>
    <div class="sec-title">Where</div>
    <div class="field ${ck('zoneId')}"><label for="bf-zone">Area</label><select id="bf-zone" data-k="zoneId"><option value="">${S().profile.studio ? 'At my studio / no travel' : 'Choose…'}</option>${S().zones.map(z => `<option value="${z.id}" ${f.zoneId === z.id ? 'selected' : ''}>${esc(z.name)}${z.fee == null || z.fee === '' ? ' · to confirm' : +z.fee ? ' · +' + rp(z.fee) : ''}</option>`).join('')}</select></div>
    <div class="field ${ck('venue')}"><label for="bf-venue">Venue or address</label><input id="bf-venue" data-k="venue" value="${esc(f.venue)}" placeholder="Hotel, hall, home address"></div>
    <div class="field ${ck('maps')}"><label for="bf-maps">Google Maps link</label><input id="bf-maps" data-k="maps" inputmode="url" value="${esc(f.maps)}" placeholder="https://maps.app.goo.gl/…"><span class="hint">Tip: paste the pin the client sends, for exact directions.</span></div>
    <div class="sec-title">Price</div>
    <div class="lines" id="bf-fees"></div>
    <div class="row" style="margin-top:8px"><button class="btn sm" type="button" id="add-fee">${ic('plus')} Add another fee</button></div>
    <div class="fx" style="margin-top:12px"><div class="field"><label for="bf-disc">Discount (Rp)</label><input id="bf-disc" type="number" min="0" step="1000" inputmode="numeric" data-k="discount" value="${+f.discount || ''}" placeholder="0"></div><div></div></div>
    <div class="total-box" id="bf-total"></div>
    <div class="sec-title">Deposit (DP)</div>
    <div class="seg" id="dep-mode">${[['none', 'No DP'], ['pct', 'Percentage'], ['amount', 'Amount']].map(([k, l]) => `<button type="button" class="${f.depositMode === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
    <div id="dep-body"></div>
    <div class="sec-title">Notes</div>
    <div class="field ${ck('notes')}"><label for="bf-notes">Private notes</label><textarea id="bf-notes" data-k="notes" placeholder="Her skin, the look she wants, hijab style, allergies (with her OK)…">${esc(f.notes)}</textarea><span class="hint">Only you see these.</span></div>
    <div class="field"><span class="lbl">Found you via</span><div class="chips" id="bsrc">${SOURCES.map(x => `<button type="button" class="${f.source === x ? 'on' : ''}" data-v="${x}">${x}</button>`).join('')}</div></div>`;

  const s = sheet(editing ? 'Edit booking' : 'New booking', body, { wide: true, sticky: true, foot: `<button class="btn quiet" data-close>Cancel</button><button class="btn primary lg" id="bf-save">Save booking</button>` });
  const E = s.el;

  /* --- Client --- */
  function renderClient() {
    const c = clientOf(f.clientId);
    const box = $('#bf-client', E);
    if (c) {
      const n = D.bookings.filter(b => b.clientId === c.id && b.id !== f.id).length;
      box.innerHTML = `<div class="li" style="cursor:default;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin-bottom:12px"><span class="avatar">${esc(c.emoji || '🌸')}</span><div class="body"><div class="t">${esc(c.name)} ${n ? '<span class="badge rose">Returning client</span>' : ''}</div><div class="s">${esc([c.phone, c.ig && '@' + c.ig].filter(Boolean).join(' · ') || 'No contact saved')}${c.notes ? ' · ' + esc(c.notes) : ''}</div></div><button class="btn sm" type="button" id="cl-change">Change</button></div>`;
      $('#cl-change', E).onclick = () => { f.clientId = ''; renderClient(); };
      return;
    }
    box.innerHTML = `<div class="fx"><div class="field ${ck('name')}" style="position:relative"><label for="nc-name">Name</label><input id="nc-name" value="${esc(nc.name)}" autocomplete="off" placeholder="Type to find or add"><div id="nc-sugg"></div></div>
      <div class="field ${ck('phone')}"><label for="nc-phone">WhatsApp</label><input id="nc-phone" inputmode="tel" value="${esc(nc.phone)}" placeholder="0812-3456-7890"></div></div>
      <div class="field ${ck('ig')}"><label for="nc-ig">Instagram (optional)</label><input id="nc-ig" value="${esc(nc.ig)}" placeholder="username"></div>`;
    const sug = () => {
      const q = (nc.name + ' ' + nc.phone).trim().toLowerCase();
      const digits = nc.phone.replace(/\D/g, '');
      const m = q.length < 2 ? [] : D.clients.filter(c => (nc.name.length >= 2 && c.name.toLowerCase().includes(nc.name.toLowerCase())) || (digits.length >= 6 && (c.phone || '').replace(/\D/g, '').includes(digits.slice(-8)))).slice(0, 4);
      $('#nc-sugg', E).innerHTML = m.length ? `<div class="card" style="padding:4px 10px;margin-top:4px">${m.map(c => `<a class="li" href="#" data-pick="${c.id}"><span class="avatar" style="width:30px;height:30px;font-size:15px">${esc(c.emoji || '🌸')}</span><div class="body"><div class="t">${esc(c.name)}</div><div class="s">${esc(c.phone || c.ig || '')}</div></div><span class="small muted">Use</span></a>`).join('')}</div>` : '';
    };
    ['name', 'phone', 'ig'].forEach(k => { $('#nc-' + k, E).addEventListener('input', e => { nc[k] = e.target.value; filled.delete(k); e.target.closest('.field').classList.remove('check-me'); if (k !== 'ig') sug(); }); });
    $('#nc-sugg', E).onclick = e => { const p = e.target.closest('[data-pick]'); if (!p) return; e.preventDefault(); f.clientId = p.dataset.pick; const c = clientOf(f.clientId); if (!f.source && c.source) f.source = c.source; renderClient(); renderAlerts(); };
    sug();
  }

  /* --- Service lines --- */
  function renderLines() {
    $('#bf-lines', E).innerHTML = f.lines.map(l => `<div class="line ${ck('lines')}" data-line="${l.id}">
      ${l.itemId === '_custom' ? `<input class="inp" data-lf="label" value="${esc(l.label)}" placeholder="What is it?" aria-label="Service">` : `<select class="inp" data-lf="itemId" aria-label="Service">${svcOpts(l.itemId)}</select>`}
      <input class="inp" type="number" min="1" max="50" inputmode="numeric" data-lf="qty" value="${l.qty}" aria-label="Faces" title="Faces">
      <input class="inp" type="number" min="0" step="1000" inputmode="numeric" data-lf="price" value="${l.price || ''}" placeholder="Price each" aria-label="Price each">
      <button class="x-btn" type="button" data-del-line="${l.id}" aria-label="Remove">✕</button></div>`).join('') + (f.lines.length ? '<div class="small muted">Service · faces · price each</div>' : '');
  }
  function renderFees() {
    $('#bf-fees', E).innerHTML = f.fees.filter(x => !x.hidden).map(x => `<div class="line fee" data-fee="${x.id}">
      <input class="inp" data-ff="label" value="${esc(x.label)}" placeholder="What is this fee for" aria-label="Fee">
      <input class="inp" type="number" min="0" step="1000" inputmode="numeric" data-ff="amount" value="${x.amount || ''}" placeholder="${x.toConfirm ? 'To confirm' : '0'}" aria-label="Amount">
      <button class="x-btn" type="button" data-del-fee="${x.id}" aria-label="Remove">✕</button></div>`).join('') || '<div class="small muted">No extra fees. Travel, early call and busy-date fees are added for you from your settings.</div>';
  }
  function bookingTotals() {
    const sub = f.lines.reduce((a, l) => a + (+l.price || 0) * (+l.qty || 0), 0);
    const fees = f.fees.reduce((a, x) => a + (+x.amount || 0), 0);
    const total = Math.max(0, sub + fees - (+f.discount || 0));
    const deposit = f.depositMode === 'none' ? 0 : f.depositMode === 'amount' ? (+f.depositAmount || 0) : RK.round1000(total * (+f.depositPct || 0) / 100);
    return { sub, fees, total, deposit };
  }
  function renderTotals() {
    const t = bookingTotals();
    const paid = editing ? totalsOf(orig).net : 0;
    $('#bf-total', E).innerHTML = `<div class="row"><span>Services</span><span class="num">${rp(t.sub)}</span></div>${t.fees ? `<div class="row"><span>Fees</span><span class="num">${rp(t.fees)}</span></div>` : ''}${+f.discount ? `<div class="row"><span>Discount</span><span class="num">−${rp(f.discount)}</span></div>` : ''}
      <div class="row"><b>Total</b><b class="big num">${rp(t.total)}</b></div>${t.deposit ? `<div class="row"><span>DP</span><span class="num">${rp(t.deposit)}</span></div>` : ''}${paid ? `<div class="row"><span>Already paid</span><span class="num">${rp(paid)}</span></div>` : ''}`;
    $('#bf-dur-hint', E).textContent = f.durationManual ? 'Set by you' : 'From your services';
    if (!f.durationManual) $('#bf-dur', E).value = f.durationMin || '';
  }
  function renderDeposit() {
    const t = bookingTotals();
    const box = $('#dep-body', E);
    if (f.depositMode === 'none') { box.innerHTML = '<p class="small muted" style="margin:0 0 12px">The client pays the full amount on the day.</p>'; return; }
    box.innerHTML = `${f.depositMode === 'pct' ? `<div class="range-row"><input type="range" min="10" max="100" step="5" id="dep-pct" value="${f.depositPct}" aria-label="DP percentage"><b style="width:44px">${f.depositPct}%</b></div>
      <div class="chips" style="margin:8px 0 6px">${[30, 50, 100].map(p => `<button type="button" data-pct="${p}" class="${+f.depositPct === p ? 'on' : ''}">${p}%</button>`).join('')}</div>`
      : `<div class="field"><label for="dep-amt">DP amount (Rp)</label><input id="dep-amt" type="number" min="0" step="1000" inputmode="numeric" value="${f.depositAmount || ''}"></div>`}
      <p class="small" style="margin:4px 0 12px">DP: <b>${rp(t.deposit)}</b>${t.total ? '' : ' · add the price first, so the DP amount is known'}</p>
      ${!editing ? `<label class="toggle"><input type="checkbox" id="dep-paid" ${dep.paid ? 'checked' : ''}> Has the client paid the DP already?</label>
      <div id="dep-paid-box" class="${dep.paid ? '' : 'hide'}" style="margin-top:12px"><div class="fx3"><div class="field"><label for="dp-amt">Amount received</label><input id="dp-amt" type="number" inputmode="numeric" step="1000" value="${dep.amount || t.deposit || ''}"></div>
        <div class="field"><label for="dp-date">Date received</label><input id="dp-date" type="date" value="${dep.date}"></div>
        <div class="field"><label for="dp-m">Method</label><select id="dp-m">${METHODS().map(m => `<option ${dep.method === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div></div>
        <div class="drop" id="dp-proof">${dep.proof ? 'Proof added ✓ · tap to change' : 'Add the transfer screenshot or receipt · tap, drop or paste'}</div></div>` : ''}`;
    const r = $('#dep-pct', E);
    if (r) r.oninput = () => { f.depositPct = +r.value; r.nextElementSibling.textContent = f.depositPct + '%'; $$('[data-pct]', E).forEach(b => b.classList.toggle('on', +b.dataset.pct === f.depositPct)); renderTotals(); box.querySelector('p.small b').textContent = rp(bookingTotals().deposit); };
    const a = $('#dep-amt', E); if (a) a.oninput = () => { f.depositAmount = +a.value; renderTotals(); };
    const pd = $('#dep-paid', E); if (pd) pd.onchange = () => { dep.paid = pd.checked; $('#dep-paid-box', E).classList.toggle('hide', !dep.paid); };
    const pr = $('#dp-proof', E); if (pr) { pr.onclick = async () => { const [file] = await pickFiles('image/*,application/pdf'); if (file) setProof(file); }; dropZone(pr, setProof); }
  }
  async function setProof(file) { try { dep.proof = await readImage(file, 1400); $('#dp-proof', E).textContent = 'Proof added ✓ · tap to change'; } catch (e) { toast(e.message); } }

  function renderAlerts() {
    const box = $('#bf-alerts', E);
    const out = [];
    if (filled.size) out.push(`<div class="alert warn">We filled ${filled.size} field${filled.size > 1 ? 's' : ''} from the chat. Check each box marked in amber before saving.</div>`);
    if (f.date) {
      const c = clashesOf(f);
      if (c.hard.length) out.push(`<div class="alert bad">Clashes with ${c.hard.map(o => `${esc(nameOf(o))} ${tm(o.start)}–${tm(endOf(o))}`).join(', ')}. Move the time or shorten it to save.</div>`);
      else if (c.tight.length) out.push(`<div class="alert warn">Tight gap: less than ${S().hours.bufferMin} minutes from ${c.tight.map(o => `${esc(nameOf(o))} (${tm(o.start)}–${tm(endOf(o))})`).join(', ')}. Check the travel time.</div>`);
      const noTime = active().filter(o => o.id !== f.id && o.date === f.date && !o.start);
      if (noTime.length) out.push(`<div class="alert info">${noTime.map(o => esc(nameOf(o))).join(', ')} also booked this day with no start time yet. Add the times so they can't overlap.</div>`);
      if (c.count >= (+S().hours.maxJobs || 99)) out.push(`<div class="alert warn">You already have ${c.count} job${c.count > 1 ? 's' : ''} on this day (your limit is ${S().hours.maxJobs}).</div>`);
      const blk = RK.blockedOn(S(), f.date); if (blk) out.push(`<div class="alert warn">This day is blocked${blk.note ? ' (' + esc(blk.note) + ')' : ''}.</div>`);
      if (!S().hours.days.includes(RK.parse(f.date).getDay())) out.push('<div class="alert info">This is not one of your working days.</div>');
      if (f.date < today() && !editing) out.push('<div class="alert info">This date has passed. Saving records it as a done job.</div>');
    }
    box.innerHTML = out.join('');
    const hint = $('#bf-time-hint', E);
    if (f.readyBy && f.durationMin) {
      const sug = RK.m2t(RK.t2m(f.readyBy) - f.durationMin);
      hint.innerHTML = `To be ready by ${tm(f.readyBy)}, start at <b>${tm(sug)}</b>${f.start !== sug ? ` <button class="btn sm" type="button" id="use-sug">Use ${tm(sug)}</button>` : ' ✓'}`;
      const u = $('#use-sug', E); if (u) u.onclick = () => { f.start = sug; $('#bf-start', E).value = sug; changed('start'); };
    } else hint.textContent = f.start && f.durationMin ? `Finishes around ${tm(RK.m2t(RK.t2m(f.start) + f.durationMin))}.` : '';
  }

  function changed(k) {
    if (['date', 'start', 'zoneId', 'lines'].includes(k)) { autoFees(f); renderFees(); }
    renderTotals(); renderAlerts();
    if (k === 'lines' || k === 'date' || k === 'start' || k === 'zoneId') renderDeposit();
  }

  /* --- Events --- */
  E.addEventListener('input', e => {
    const el = e.target;
    const fieldWrap = el.closest('.field, .line'); if (fieldWrap) fieldWrap.classList.remove('check-me');
    if (el.dataset.k) {
      const k = el.dataset.k; filled.delete(k);
      f[k] = ['travelMin', 'discount'].includes(k) ? +el.value || 0 : el.value;
      if (k === 'occasion') $$('#occ button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.occasion));
      changed(k);
    }
    const ln = el.closest('[data-line]');
    if (ln && el.dataset.lf) {
      const l = f.lines.find(x => x.id === ln.dataset.line);
      const k = el.dataset.lf; filled.delete('lines');
      if (k === 'itemId') {
        l.itemId = el.value;
        if (el.value === '_custom') { l.label = ''; l.price = 0; renderLines(); $('[data-line="' + l.id + '"] input', E).focus(); }
        else { const it = RK.findItem(S(), el.value); if (it) { l.label = it.name; l.price = +it.price || 0; } renderLines(); }
        changed('lines');
      } else { l[k] = k === 'label' ? el.value : +el.value || 0; changed(k === 'qty' ? 'lines' : 'price'); }
    }
    const fe = el.closest('[data-fee]');
    if (fe && el.dataset.ff) { const x = f.fees.find(y => y.id === fe.dataset.fee); x[el.dataset.ff] = el.dataset.ff === 'amount' ? +el.value || 0 : el.value; x.manual = true; x.toConfirm = false; renderTotals(); }
    if (el.id === 'dp-amt') dep.amount = +el.value || 0;
    if (el.id === 'dp-date') dep.date = el.value;
    if (el.id === 'dp-m') dep.method = el.value;
    if (el.id === 'bf-dur') { f.durationMin = +el.value || 0; f.durationManual = true; renderTotals(); renderAlerts(); }
  });
  E.addEventListener('click', e => {
    const occ = e.target.closest('#occ [data-v]'); if (occ) { f.occasion = f.occasion === occ.dataset.v ? '' : occ.dataset.v; $('[data-k="occasion"]', E).value = f.occasion; $$('#occ button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.occasion)); filled.delete('occasion'); occ.closest('.field').classList.remove('check-me'); autoPickService(); return; }
    const src = e.target.closest('#bsrc [data-v]'); if (src) { f.source = f.source === src.dataset.v ? '' : src.dataset.v; $$('#bsrc button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.source)); return; }
    const dm = e.target.closest('#dep-mode [data-v]'); if (dm) { f.depositMode = dm.dataset.v; $$('#dep-mode button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.depositMode)); renderDeposit(); renderTotals(); return; }
    const pc = e.target.closest('[data-pct]'); if (pc) { f.depositPct = +pc.dataset.pct; renderDeposit(); renderTotals(); return; }
    const dl = e.target.closest('[data-del-line]'); if (dl) { f.lines = f.lines.filter(l => l.id !== dl.dataset.delLine); renderLines(); changed('lines'); return; }
    const df = e.target.closest('[data-del-fee]'); if (df) { const x = f.fees.find(y => y.id === df.dataset.delFee); f.fees = f.fees.filter(y => y !== x); if (x.kind) f.fees.push({ id: uid(), kind: x.kind, label: x.label, amount: 0, manual: true, hidden: true }); renderFees(); renderTotals(); return; }
  });
  $('#add-line', E).onclick = () => { f.lines.push({ id: uid(), itemId: '', label: '', qty: 1, price: 0 }); renderLines(); };
  $('#add-fee', E).onclick = () => { f.fees.push({ id: uid(), kind: '', label: '', amount: 0, manual: true }); renderFees(); $$('[data-fee] input', E).slice(-2)[0].focus(); };

  /* If the occasion matches a service and no service is chosen yet, pick it. */
  function autoPickService() {
    if (f.lines.some(l => l.itemId)) return;
    const o = f.occasion.toLowerCase(); if (!o) return;
    const hit = S().services.find(x => x.name.toLowerCase().split(/[\s/+]+/).some(w => w.length >= 4 && o.includes(w))) ;
    if (!hit) return;
    const l = f.lines[0] || (f.lines.push({ id: uid(), qty: 1 }), f.lines[0]);
    l.itemId = hit.id; l.label = hit.name; l.price = +hit.price || 0;
    renderLines(); changed('lines');
  }

  /* Fill from chat */
  if (!editing) {
    $('#chat-toggle', E).onclick = () => { $('#chat-area', E).classList.toggle('hide'); $('#chat-text', E).focus(); };
    $('#chat-go', E).onclick = () => {
      const r = parseChat($('#chat-text', E).value);
      if (!r.keys.length) { toast('No booking details found. Try the part with the date, place or services.'); return; }
      filled.clear();
      if (r.name) { nc.name = r.name; filled.add('name'); }
      if (r.phone) { nc.phone = r.phone; filled.add('phone'); }
      if (r.ig) { nc.ig = r.ig; filled.add('ig'); }
      ['occasion', 'date', 'start', 'readyBy', 'zoneId', 'venue', 'maps', 'notes'].forEach(k => { if (r[k]) { f[k] = r[k]; filled.add(k); } });
      if (r.source) f.source = r.source;
      if (r.lines && r.lines.length) { f.lines = r.lines; filled.add('lines'); }
      if (r.fromLink) f.via = 'link';
      const match = D.clients.find(c => (r.phone && c.phone && c.phone.replace(/\D/g, '').slice(-9) === r.phone.replace(/\D/g, '').slice(-9)) || (r.ig && c.ig && c.ig.toLowerCase() === r.ig.toLowerCase()));
      if (match) f.clientId = match.id;
      f.durationManual = false; autoFees(f);
      $('#chat-area', E).classList.add('hide');
      redrawAll();
      toast(match ? 'Filled. Returning client: ' + match.name : 'Filled from the chat. Please check it.');
    };
  }

  function redrawAll() {
    const pos = s.body.scrollTop;
    // Re-render the static inputs with new values
    ['occasion', 'date', 'readyBy', 'start', 'venue', 'maps', 'notes', 'names'].forEach(k => { const el = $(`[data-k="${k}"]`, E); if (el) { el.value = f[k] || ''; const w = el.closest('.field'); if (w) w.classList.toggle('check-me', filled.has(k)); } });
    $('#bf-zone', E).value = f.zoneId || ''; $('#bf-zone', E).closest('.field').classList.toggle('check-me', filled.has('zoneId'));
    $$('#occ button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.occasion));
    $('#occ', E).closest('.field').classList.toggle('check-me', filled.has('occasion'));
    $$('#bsrc button', E).forEach(b => b.classList.toggle('on', b.dataset.v === f.source));
    renderClient(); renderLines(); renderFees(); renderTotals(); renderDeposit(); renderAlerts();
    s.body.scrollTop = pos;
  }

  /* Paste a screenshot anywhere in the form = payment proof */
  E.addEventListener('paste', e => {
    const item = [...(e.clipboardData || {}).items || []].find(i => i.type.startsWith('image/'));
    if (item && !editing) { dep.paid = true; renderDeposit(); setProof(item.getAsFile()); toast('Screenshot added as DP proof'); e.preventDefault(); }
  });

  /* --- Save --- */
  $('#bf-save', E).onclick = async () => {
    // Client
    if (!f.clientId) {
      if (!nc.name.trim()) { toast("Add the client's name to save."); $('#nc-name', E).focus(); return; }
      const c = { id: uid(), name: nc.name.trim(), phone: nc.phone.trim(), ig: nc.ig.trim().replace(/^@/, ''), source: f.source, notes: '', emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)], createdAt: today() };
      D.clients.push(c); f.clientId = c.id;
    }
    f.lines = f.lines.filter(l => l.itemId || l.label);
    f.lines.forEach(l => { if (l.itemId === '_custom') l.itemId = ''; if (!l.label) { const it = RK.findItem(S(), l.itemId); l.label = it ? it.name : 'Service'; } });
    f.fees = f.fees.filter(x => x.hidden || x.label || +x.amount);
    if (!f.durationMin) f.durationMin = 60;
    const c = clashesOf(f);
    if (c.hard.length && !await ask('These jobs overlap', `${c.hard.map(o => esc(nameOf(o)) + ' ' + tm(o.start) + '–' + tm(endOf(o))).join(', ')}. Save anyway?`, 'Save anyway', true)) return;
    const isNew = !editing;
    if (isNew && dep.paid) {
      const amt = dep.amount || bookingTotals().deposit;
      D.payments.push({ id: uid(), bookingId: f.id, kind: 'deposit', amount: amt, date: dep.date || today(), method: dep.method || '', proof: dep.proof, note: '' });
    }
    if (isNew) {
      const t = bookingTotals();
      f.status = (f.depositMode === 'none' || t.deposit === 0 || dep.paid) ? 'booked' : 'pending';
      D.bookings.push(f);
    } else {
      const i = D.bookings.findIndex(b => b.id === f.id); D.bookings[i] = f;
      const t = totalsOf(f); if (f.status === 'pending' && t.deposit > 0 && t.net >= t.deposit) f.status = 'booked';
    }
    if (f.source) { const cl = clientOf(f.clientId); if (cl && !cl.source) cl.source = f.source; }
    s.close(); refresh();
    toast(isNew ? (f.status === 'booked' ? 'Booking saved. The date is held.' : 'Booking saved. Waiting for DP.') : 'Booking updated', { label: 'Open', run: () => openBookingDetail(f.id) });
  };

  renderClient(); renderLines(); renderFees(); renderTotals(); renderDeposit(); renderAlerts();
}

function dropZone(el, onFile) {
  el.addEventListener('dragover', e => { e.preventDefault(); el.classList.add('over'); });
  el.addEventListener('dragleave', () => el.classList.remove('over'));
  el.addEventListener('drop', e => { e.preventDefault(); el.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) onFile(f); });
}

/* ---------- Read a WhatsApp chat ---------- */
const MONTH_WORDS = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
function parseChat(text) {
  const r = { keys: [] };
  const set = (k, v) => { if (v != null && v !== '' && !r[k]) { r[k] = v; r.keys.push(k); } };
  if (!text || !text.trim()) return r;
  const s = S();

  // 1) A request sent from the booking page: read the reference code and the labelled lines.
  const ref = text.match(/RK\/(\d{8})\/(\d{4})?\/(\d{4})?\/([^/\s]*)\/(\S*)/);
  if (ref) {
    r.fromLink = true;
    set('date', ref[1].replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3'));
    if (ref[2]) set('start', ref[2].replace(/(\d{2})(\d{2})/, '$1:$2'));
    if (ref[3]) set('readyBy', ref[3].replace(/(\d{2})(\d{2})/, '$1:$2'));
    if (ref[4] && s.zones.some(z => z.id === ref[4])) set('zoneId', ref[4]);
    const lines = (ref[5] || '').split('.').filter(Boolean).map(p => { const [id, q] = p.split('*'); const it = RK.findItem(s, id); return it ? { id: uid(), itemId: id, label: it.name, qty: +q || 1, price: +it.price || 0 } : null; }).filter(Boolean);
    if (lines.length) { r.lines = lines; r.keys.push('lines'); }
  }
  const label = keys => { for (const k of keys) { const m = text.match(new RegExp('^\\s*' + k + '\\s*:\\s*(.+)$', 'mi')); if (m) return m[1].trim(); } return ''; };
  const L = RK.REQ_LABELS;
  set('name', label([L.id.name, L.en.name]));
  const contact = label([L.id.contact, L.en.contact]);
  if (contact) { if (/\d{8,}/.test(contact.replace(/\D/g, '')) && /^[+\d\s()-]+$/.test(contact)) set('phone', contact); else set('ig', contact.replace(/^@/, '').replace(/^.*instagram\.com\//, '').replace(/\/.*$/, '')); }
  set('occasion', label([L.id.occasion, L.en.occasion]));
  set('venue', label([L.id.address, L.en.address, 'Lokasi acara', 'Venue', 'Tempat']));
  set('maps', label([L.id.maps, L.en.maps]));
  const src = label([L.id.source, L.en.source]); if (src) r.source = SOURCES.find(x => x.toLowerCase().startsWith(src.toLowerCase().slice(0, 4))) || src;
  set('notes', label([L.id.notes, L.en.notes]));
  if (ref) return r;

  // 2) Any chat: look for phone, Instagram, maps link, date, time, occasion and faces.
  const t = text.replace(/ /g, ' ');
  const low = t.toLowerCase();
  const phone = t.match(/(?:\+?62|0)8\d[\d\s.-]{6,13}\d/); if (phone) set('phone', phone[0].replace(/[\s.]/g, ''));
  const ig = t.match(/(?:^|\s)@([a-z0-9._]{3,30})/i); if (ig) set('ig', ig[1]);
  const maps = t.match(/https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps|(?:www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+)\S*/i); if (maps) set('maps', maps[0]);
  const nm = t.match(/(?:[Nn]ama(?:\s+saya|\s+aku)?|[Mm]y name is|[Nn]ame)\s*[:\-]?\s*([A-Z][a-zA-Z']+(?:\s+[A-Z][a-zA-Z']+)?)/) || t.match(/(?:\b[Aa]ku|\b[Ss]aya|I'm|I am|[Kk]ak)\s+([A-Z][a-zA-Z']+(?:\s+[A-Z][a-zA-Z']+)?)/);
  if (nm && !/^(Mau|Ingin|Pengen|Booking|Kak|Mua)$/i.test(nm[1])) set('name', nm[1]);
  const t0 = today(), y0 = +t0.slice(0, 4);
  const fixYear = (y, m, d) => { let yy = y ? (y < 100 ? 2000 + y : y) : y0; let iso = yy + '-' + RK.pad(m) + '-' + RK.pad(d); if (!y && iso < t0) iso = (yy + 1) + '-' + RK.pad(m) + '-' + RK.pad(d); return iso; };
  let rest = t;
  const dm = t.match(/\b(\d{1,2})([/-])(\d{1,2})(?:\2(\d{2,4}))?\b/) || t.match(/\b(\d{1,2})(\.)(\d{1,2})\.(\d{2,4})\b/);
  if (dm && +dm[3] >= 1 && +dm[3] <= 12 && +dm[1] >= 1 && +dm[1] <= 31) { set('date', fixYear(dm[4] ? +dm[4] : 0, +dm[3], +dm[1])); rest = t.replace(dm[0], ' '); }
  if (!r.date) { const mw = low.match(/\b(\d{1,2})\s+(jan|feb|mar|apr|mei|may|jun|jul|agu|agt|aug|sep|okt|oct|nov|des|dec)[a-z]*\.?(?:\s+(\d{4}))?/); if (mw) set('date', fixYear(mw[3] ? +mw[3] : 0, MONTH_WORDS[mw[2]], +mw[1])); }
  const tmRe = /\b(\d{1,2})[.:](\d{2})\b\s*(wib|pagi|subuh|siang|sore|malam|am|pm)?/gi;
  let m;
  while ((m = tmRe.exec(rest))) {
    let h = +m[1]; const mi = +m[2]; const suf = (m[3] || '').toLowerCase();
    if (h > 23 || mi > 59) continue;
    if ((suf === 'sore' || suf === 'malam' || suf === 'pm') && h < 12) h += 12;
    const val = RK.pad(h) + ':' + RK.pad(mi);
    const before = rest.slice(Math.max(0, m.index - 18), m.index).toLowerCase();
    if (/siap|ready|selesai|akad|acara mulai/.test(before)) set('readyBy', val); else set('start', val);
  }
  const OCC = [['akad', 'Akad'], ['resepsi', 'Resepsi'], ['nikah', 'Akad'], ['wedding', 'Akad'], ['wisuda', 'Wisuda'], ['graduation', 'Wisuda'], ['lamaran', 'Lamaran'], ['engagement', 'Lamaran'], ['tunangan', 'Lamaran'], ['kondangan', 'Kondangan'], ['party', 'Kondangan'], ['prewed', 'Prewedding'], ['photoshoot', 'Photoshoot'], ['foto', 'Photoshoot'], ['trial', 'Bridal trial'], ['kelas', 'Makeup class'], ['class', 'Makeup class']];
  const occ = OCC.find(([k]) => low.includes(k));
  if (occ) set('occasion', low.includes('akad') && low.includes('resepsi') ? 'Akad + Resepsi' : occ[1]);
  const faces = low.match(/(\d{1,2})\s*(orang|wajah|face|faces|org|pax|muka)/);
  const qty = faces ? +faces[1] : 1;
  const svc = s.services.map(x => ({ x, score: x.name.toLowerCase().split(/[\s/+]+/).filter(w => w.length >= 4 && low.includes(w)).length })).filter(o => o.score).sort((a, b) => b.score - a.score)[0];
  const lines = [];
  if (svc) lines.push({ id: uid(), itemId: svc.x.id, label: svc.x.name, qty, price: +svc.x.price || 0 });
  s.addons.forEach(a => { const w = a.name.toLowerCase().split(/\s+/)[0]; if (w.length >= 4 && low.includes(w)) lines.push({ id: uid(), itemId: a.id, label: a.name, qty: low.includes('hijab') && a.id === 'a-hijab' ? qty : 1, price: +a.price || 0 }); });
  if (lines.length) { r.lines = lines; r.keys.push('lines'); }
  const loc = t.match(/(?:lokasi|alamat|tempat|venue|gedung|hotel)\s*[:\-]?\s*([^\n]{4,80})/i); if (loc && !/https?:/.test(loc[1])) set('venue', loc[1].split(/\.\s|\s(?:\+?62|0)8\d/)[0].replace(/[.,\s]+$/, '').trim());
  return r;
}

/* ---------- Payment ---------- */
function openPaymentForm(bookingId, kind, payId) {
  const b = bookingOf(bookingId); if (!b) return;
  const t = totalsOf(b);
  const p = payId ? clone(D.payments.find(x => x.id === payId)) : { id: uid(), bookingId, kind: kind || (t.depositPaid ? 'balance' : 'deposit'), amount: 0, date: today(), method: METHODS()[0], proof: '', note: '' };
  const suggest = k => k === 'deposit' ? Math.max(0, t.deposit - t.net) : k === 'balance' ? t.balance : k === 'refund' ? Math.max(0, t.net - (b.status === 'cancelled' ? 0 : t.total)) : 0;
  if (!payId) p.amount = suggest(p.kind);
  const s = sheet(payId ? 'Edit payment' : 'Record payment', `
    <p class="muted" style="margin:0 0 14px">${esc(nameOf(b))} · ${dShort(b.date)} · total ${rp(t.total)} · paid ${rp(t.net)}</p>
    <div class="seg" id="pk">${[['deposit', 'DP'], ['balance', 'Balance'], ['other', 'Other'], ['refund', 'Refund']].map(([k, l]) => `<button type="button" class="${p.kind === k ? 'on' : ''}" data-v="${k}">${l}</button>`).join('')}</div>
    <div class="fx"><div class="field"><label for="pa">Amount (Rp)</label><input id="pa" type="number" min="0" step="1000" inputmode="numeric" value="${p.amount || ''}"></div>
      <div class="field"><label for="pd">Date received</label><input id="pd" type="date" value="${p.date}"></div></div>
    <div class="field"><label for="pm">Method</label><select id="pm">${METHODS().map(m => `<option ${p.method === m ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></div>
    <div class="field"><span class="lbl">Payment proof (optional)</span><div class="drop" id="pp">${p.proof ? 'Proof added ✓ · tap to change' : 'Add the transfer screenshot or receipt<br><span class="small">Tap, drag it here, or paste a copied screenshot · photo or PDF</span>'}</div>${p.proof ? '<button class="btn sm quiet" type="button" id="pp-x" style="justify-self:start">Remove proof</button>' : ''}<span class="hint">Not needed for cash.</span></div>
    <div class="field"><label for="pn">Note</label><input id="pn" value="${esc(p.note)}" placeholder="Optional"></div>`,
  { foot: `${payId ? '<button class="btn quiet danger" id="pdel">Remove</button><span style="flex:1"></span>' : ''}<button class="btn quiet" data-close>Cancel</button><button class="btn primary" id="psave">Save</button>`, onClose: () => render() });
  const E = s.el;
  $('#pk', E).onclick = e => { const v = e.target.closest('[data-v]'); if (!v) return; p.kind = v.dataset.v; $$('#pk button', E).forEach(x => x.classList.toggle('on', x.dataset.v === p.kind)); if (!payId) $('#pa', E).value = suggest(p.kind) || ''; };
  const setP = async file => { try { p.proof = await readImage(file); $('#pp', E).textContent = 'Proof added ✓ · tap to change'; } catch (err) { toast(err.message); } };
  $('#pp', E).onclick = async () => { const [file] = await pickFiles('image/*,application/pdf'); if (file) setP(file); };
  dropZone($('#pp', E), setP);
  E.addEventListener('paste', e => { const it = [...(e.clipboardData || {}).items || []].find(i => i.type.startsWith('image/')); if (it) { setP(it.getAsFile()); e.preventDefault(); } });
  if ($('#pp-x', E)) $('#pp-x', E).onclick = () => { p.proof = ''; $('#pp', E).textContent = 'Add the transfer screenshot or receipt'; $('#pp-x', E).remove(); };
  if (payId) $('#pdel', E).onclick = () => { const old = D.payments.find(x => x.id === payId); D.payments = D.payments.filter(x => x.id !== payId); s.close(); refresh(); toast('Payment removed', { label: 'Undo', run: () => { D.payments.push(old); refresh(); } }); };
  $('#psave', E).onclick = () => {
    p.amount = +$('#pa', E).value || 0; p.date = $('#pd', E).value || today(); p.method = $('#pm', E).value; p.note = $('#pn', E).value.trim();
    if (!p.amount) { toast('Add the amount.'); return; }
    if (p.kind === 'refund' && p.amount > totalsOf(b).net + (payId ? +D.payments.find(x => x.id === payId).amount : 0)) { toast('A refund cannot be more than what was paid.'); return; }
    const i = D.payments.findIndex(x => x.id === p.id);
    if (i >= 0) D.payments[i] = p; else D.payments.push(p);
    const after = totalsOf(b);
    let msg = 'Payment saved';
    if (b.status === 'pending' && after.deposit > 0 && after.net >= after.deposit) { b.status = 'booked'; msg = 'DP received. The date is now held.'; }
    if (after.balance === 0 && after.total > 0 && b.status !== 'cancelled') msg = 'All paid, thank you!';
    s.close(); refresh();
    const c = clientOf(b.clientId);
    toast(msg, c && c.phone && p.kind !== 'refund' ? { label: 'Send receipt', run: () => p.kind === 'deposit' ? openWa(c.phone, MSG.dpReceived(b, p.amount)) : openDoc(b.id, 'receipt') } : null);
  };
}

/* ---------- Cancel ---------- */
function openCancelForm(id) {
  const b = bookingOf(id), t = totalsOf(b);
  const s = sheet('Cancel booking', `
    <p class="muted" style="margin:0 0 14px">${esc(nameOf(b))} · ${dLong(b.date)}. The date becomes free again, and the record stays for your books.</p>
    ${t.net > 0 ? `<div class="field"><span class="lbl">She has paid ${rp(t.net)}. What happens to it?</span>
      <label class="toggle" style="margin:6px 0"><input type="radio" name="cx" value="keep" checked> Keep it (DP is non-refundable)</label>
      <label class="toggle" style="margin:6px 0"><input type="radio" name="cx" value="refund"> Give money back</label>
      <div id="cx-amt" class="hide"><div class="field" style="margin-top:8px"><label for="cxa">Refund amount</label><input id="cxa" type="number" min="0" step="1000" inputmode="numeric" max="${t.net}" value="${t.net}"></div></div></div>` : ''}
    <div class="field"><label for="cxn">Reason (only you see it)</label><input id="cxn" placeholder="Event moved, client moved city…"></div>`,
  { foot: '<button class="btn quiet" data-close>Keep booking</button><button class="btn dark" id="cxs">Cancel booking</button>', onClose: () => render() });
  const E = s.el;
  E.addEventListener('change', e => { if (e.target.name === 'cx') $('#cx-amt', E).classList.toggle('hide', e.target.value !== 'refund'); });
  $('#cxs', E).onclick = () => {
    const mode = ($('input[name=cx]:checked', E) || {}).value || 'keep';
    const refund = mode === 'refund' ? Math.min(t.net, +$('#cxa', E).value || 0) : 0;
    if (refund) D.payments.push({ id: uid(), bookingId: b.id, kind: 'refund', amount: refund, date: today(), method: METHODS()[0], proof: '', note: 'Cancelled booking' });
    b.status = 'cancelled'; b.cancel = { at: today(), keep: mode === 'keep' && t.net > 0, note: $('#cxn', E).value.trim() };
    s.close(); refresh();
    const c = clientOf(b.clientId);
    toast('Booking cancelled. The date is free again.', c && c.phone ? { label: 'Tell her', run: () => openWa(c.phone, MSG.cancelled(b, b.cancel.keep, refund)) } : null);
  };
}

/* ---------- Cost ---------- */
function openExpenseForm(id) {
  const x = id ? clone(D.expenses.find(e => e.id === id)) : { id: uid(), date: today(), category: EXP_CATS[0], label: '', amount: 0, proof: '', bookingId: '' };
  const recent = D.bookings.filter(b => b.date && b.date >= RK.addDays(today(), -30) && b.date <= RK.addDays(today(), 7)).sort((a, b) => b.date.localeCompare(a.date));
  const s = sheet(id ? 'Edit cost' : 'Add cost', `
    <div class="field"><span class="lbl">Category</span><div class="chips" id="xc">${EXP_CATS.map(c => `<button type="button" class="${x.category === c ? 'on' : ''}" data-v="${c}">${c}</button>`).join('')}</div></div>
    <div class="field"><label for="xl">What was it?</label><input id="xl" value="${esc(x.label)}" placeholder="Foundation restock, Grab to the venue…"></div>
    <div class="fx"><div class="field"><label for="xa">Amount (Rp)</label><input id="xa" type="number" min="0" step="500" inputmode="numeric" value="${x.amount || ''}"></div><div class="field"><label for="xd">Date</label><input id="xd" type="date" value="${x.date}"></div></div>
    ${recent.length ? `<div class="field"><label for="xb">For a booking? (optional)</label><select id="xb"><option value="">No</option>${recent.map(b => `<option value="${b.id}" ${x.bookingId === b.id ? 'selected' : ''}>${dShort(b.date)} · ${esc(nameOf(b))}</option>`).join('')}</select></div>` : ''}
    <div class="field"><span class="lbl">Receipt (optional)</span><div class="drop" id="xp">${x.proof ? 'Receipt added ✓ · tap to change' : 'Add a photo of the receipt'}</div></div>`,
  { foot: `${id ? '<button class="btn quiet danger" id="xdel">Remove</button><span style="flex:1"></span>' : ''}<button class="btn quiet" data-close>Cancel</button><button class="btn primary" id="xs">Save</button>` });
  const E = s.el;
  $('#xc', E).onclick = e => { const v = e.target.closest('[data-v]'); if (!v) return; x.category = v.dataset.v; $$('#xc button', E).forEach(b => b.classList.toggle('on', b.dataset.v === x.category)); };
  const setP = async f => { try { x.proof = await readImage(f); $('#xp', E).textContent = 'Receipt added ✓ · tap to change'; } catch (err) { toast(err.message); } };
  $('#xp', E).onclick = async () => { const [f] = await pickFiles('image/*,application/pdf'); if (f) setP(f); };
  dropZone($('#xp', E), setP);
  if (id) $('#xdel', E).onclick = () => { const old = D.expenses.find(e => e.id === id); D.expenses = D.expenses.filter(e => e.id !== id); s.close(); refresh(); toast('Cost removed', { label: 'Undo', run: () => { D.expenses.push(old); refresh(); } }); };
  $('#xs', E).onclick = () => {
    x.label = $('#xl', E).value.trim(); x.amount = +$('#xa', E).value || 0; x.date = $('#xd', E).value || today(); x.bookingId = ($('#xb', E) || {}).value || '';
    if (!x.amount) { toast('Add the amount.'); return; }
    const i = D.expenses.findIndex(e => e.id === x.id);
    if (i >= 0) D.expenses[i] = x; else D.expenses.push(x);
    s.close(); refresh(); toast(id ? 'Cost updated' : 'Cost added');
  };
}
