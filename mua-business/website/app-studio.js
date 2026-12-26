/* by.reikaa studio app — Studio settings, publishing, quotes and receipts, reports, exports, backup, sample data. */

const SETTINGS = [
  ['profile', 'Profile page', 'Name, words, photos, reviews and look'],
  ['services', 'Services and prices', 'What clients can book, with add-ons'],
  ['fees', 'Travel and extra fees', 'Zones, early call and busy dates'],
  ['hours', 'Working hours and days off', 'The days and times clients can pick'],
  ['bookingpage', 'Booking page rules', 'Full price or price guide, DP and terms'],
  ['payment', 'Getting paid', 'Bank, QRIS and e-wallet, shown on quotes'],
  ['docs', 'Quotes and receipts', 'Look, numbering and footer'],
  ['publish', 'Publish and share', 'Update your booking page and copy the link'],
  ['calendar', 'Phone calendar', 'Put your jobs in Google or Apple Calendar'],
  ['data', 'Your data', 'Backup, restore and spreadsheets'],
  ['guide', 'How to use', 'A short guide to every part']
];

Screens.studio = arg => {
  if (arg) setTimeout(() => { openSetting(arg); go('studio'); }, 0);
  const p = S().profile;
  return `<div class="page-head"><div class="grow"><h1>Studio</h1><p class="muted">Your prices, hours, booking page and data.</p></div><button class="btn" data-act="openPage">${ic('eye')} Preview my page</button></div>
  <div class="card" style="display:flex;gap:14px;align-items:center;margin-bottom:14px"><img src="assets/monogram-dark.png" alt="" style="width:54px;height:54px;object-fit:contain">
    <div style="flex:1;min-width:0"><b>${esc(p.name)}</b><div class="small muted">${esc(p.role)} · ${esc(p.city)}${p.whatsapp ? ' · ' + esc(p.whatsapp) : ' · no WhatsApp number yet'}</div>
    <div class="small muted">${D.meta.publishedAt ? 'Booking page updated ' + dShort(D.meta.publishedAt.slice(0, 10)) : 'Booking page not published yet'}</div></div>
    <button class="btn primary" data-act="setting" data-k="publish">${ic('share')} Publish</button></div>
  <div class="set-nav">${SETTINGS.map(([k, t, d]) => `<button data-act="setting" data-k="${k}"><b>${t}</b><span>${d}</span></button>`).join('')}</div>`;
};
ACT.setting = el => openSetting(el.dataset.k);
ACT.shareLink = () => {
  if (!D.meta.siteUrl) { openSetting('publish'); toast('Publish your page first, then add its link here.'); return; }
  shareText('Share my booking link', `Halo Kak! Cek harga dan tanggal yang masih kosong di sini, lalu pilih tanggal dan jam yang cocok ya 🤍\n${D.meta.siteUrl}`);
};

/* Small form helpers */
const fIn = (label, id, val, o = {}) => `<div class="field"${o.style ? ` style="${o.style}"` : ''}><label for="${id}">${label}</label><input id="${id}" type="${o.type || 'text'}" value="${esc(val == null ? '' : val)}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}${o.num ? ' inputmode="numeric" min="0"' : ''}${o.step ? ` step="${o.step}"` : ''}${o.max ? ` maxlength="${o.max}"` : ''}>${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
const fTa = (label, id, val, o = {}) => `<div class="field"><label for="${id}">${label}</label><textarea id="${id}" rows="${o.rows || 4}"${o.ph ? ` placeholder="${esc(o.ph)}"` : ''}>${esc(val || '')}</textarea>${o.hint ? `<span class="hint">${o.hint}</span>` : ''}</div>`;
const v = (E, id) => { const el = $('#' + id, E); return el ? el.value.trim() : ''; };
const num = (E, id) => { const s = v(E, id); return s === '' ? null : +s; };

function openSetting(k) {
  const fn = { profile: editProfile, services: editServices, fees: editFees, hours: editHours, bookingpage: editBookingPage, payment: editPayment, docs: editDocs, publish: editPublish, calendar: editCalendar, data: editData, guide: showGuide }[k];
  if (fn) fn();
}
function settingSheet(title, html, onSave, opts = {}) {
  const s = sheet(title, html, Object.assign({ wide: true, foot: onSave ? '<button class="btn quiet" data-close>Cancel</button><button class="btn primary" data-save>Save</button>' : '<button class="btn dark" data-close>Done</button>', onClose: () => render() }, opts));
  if (onSave) s.el.querySelector('[data-save]').onclick = () => { if (onSave(s.el) !== false) { s.close(); refresh(); toast('Saved. Publish again to update your booking page.', { label: 'Publish', run: () => openSetting('publish') }); } };
  return s;
}

/* ---------- Profile ---------- */
const BIO_IDEAS = [
  { id: 'Aku melayani makeup wisuda, lamaran, akad dan kondangan di {city}. Datang tepat waktu dengan alat bersih, dan look yang tetap terlihat seperti kamu.', en: 'I do makeup for graduations, engagements, weddings and parties in {city}. On time, clean tools, and a look that still looks like you.' },
  { id: 'Soft glam dan natural look untuk hari spesialmu. Aku datang ke lokasimu di {city} dan sekitarnya, jadi kamu bisa santai bersiap.', en: 'Soft glam and natural looks for your special day. I come to you around {city}, so you can get ready calmly.' },
  { id: 'Makeup flawless yang tahan seharian, untuk kulit dan acara apa pun. Konsultasi look gratis sebelum hari H.', en: 'Flawless makeup that lasts all day, for any skin and any event. A free look consultation before the day.' }
];
const TAGLINES = [
  { id: 'Makeup yang tetap terlihat seperti kamu', en: 'Makeup that still looks like you' },
  { id: 'Cantik, tenang, dan tepat waktu', en: 'Beautiful, calm and on time' },
  { id: 'Dibuat untuk wajah dan harimu', en: 'Made to suit your face and your day' }
];
const THEMES = [['rose', 'Cream & rose', '#FBF5F1', '#C2697F', '#3A2A2D'], ['blush', 'Soft blush', '#F6E2E7', '#B0566E', '#FFF9FA'], ['cocoa', 'Cocoa night', '#2A1E20', '#E59AAD', '#FBF5F1'], ['minimal', 'White minimal', '#FFFFFF', '#C2697F', '#1E1A1B']];

function editProfile() {
  const p = clone(S().profile);
  const reviews = clone(S().reviews || []);
  const draw = () => `
    <div class="sec-title" style="margin-top:0">Say who you are</div>
    <div class="fx">${fIn('Business name', 'p-name', p.name)}${fIn('What you do', 'p-role', p.role, { ph: 'Makeup Artist' })}</div>
    <div class="fx">${fIn('City or area', 'p-city', p.city)}${fIn('WhatsApp number', 'p-wa', p.whatsapp, { ph: '0812-3456-7890', hint: 'Booking requests are sent here.' })}</div>
    <div class="fx">${fIn('Instagram', 'p-ig', p.instagram, { ph: 'by.reikaa' })}${fIn('TikTok', 'p-tt', p.tiktok, { ph: 'optional' })}</div>
    <div class="field"><span class="lbl">Where do you do makeup?</span><label class="toggle"><input type="checkbox" id="p-come" ${p.comesToYou ? 'checked' : ''}> I come to the client</label><label class="toggle"><input type="checkbox" id="p-studio" ${p.studio ? 'checked' : ''}> Clients can come to my studio</label></div>
    ${fIn('Studio address (optional)', 'p-saddr', p.studioAddress)}
    <div class="sec-title">One line under your name</div>
    <div class="chips" style="margin-bottom:10px">${TAGLINES.map((t, i) => `<button type="button" data-tag="${i}">${esc(t.id)}</button>`).join('')}</div>
    <div class="fx">${fIn('Bahasa Indonesia', 'p-tag-id', p.tagline.id)}${fIn('English', 'p-tag-en', p.tagline.en)}</div>
    <div class="sec-title">About you</div>
    <div class="chips" style="margin-bottom:10px">${BIO_IDEAS.map((t, i) => `<button type="button" data-bio="${i}">Idea ${i + 1}</button>`).join('')}<span class="small muted" style="align-self:center">Tap an idea, then make it yours.</span></div>
    ${fTa('Bahasa Indonesia', 'p-bio-id', p.bio.id)}${fTa('English', 'p-bio-en', p.bio.en)}
    <div class="sec-title">Your page's look</div>
    <div class="themes">${THEMES.map(([k, n, bg, ac, ink]) => `<button type="button" data-theme="${k}" class="${p.theme === k ? 'on' : ''}"><div class="sw" style="background:${bg}"><i style="background:${ac}"></i><i style="background:${ink}"></i></div><span>${n}</span></button>`).join('')}</div>
    <div class="sec-title">Your best photos</div>
    <p class="small muted" style="margin-top:-4px">Bright, sharp, face clearly seen. Ask your client before you show her photo.</p>
    <div class="field"><span class="lbl">Cover photo</span><div class="photos" style="grid-template-columns:repeat(auto-fill,minmax(120px,1fr))">${p.cover ? `<div class="ph"><img src="${p.cover}" alt=""><button class="del" type="button" data-delcover aria-label="Remove">✕</button></div>` : '<button class="add" type="button" data-addcover>+ Cover photo</button>'}</div></div>
    <div class="field"><span class="lbl">Portfolio (${p.gallery.length}/12)</span><div class="photos">${p.gallery.map((g, i) => `<div class="ph"><img src="${g}" alt=""><button class="del" type="button" data-delg="${i}" aria-label="Remove">✕</button></div>`).join('')}${p.gallery.length < 12 ? '<button class="add" type="button" data-addg>+ Add photos</button>' : ''}</div></div>
    <div class="sec-title">Kind words from clients</div>
    <p class="small muted" style="margin-top:-4px">Copy real messages from happy clients, and ask before you use their name.</p>
    <div id="revs">${reviews.map((r, i) => `<div class="card" style="padding:12px"><div class="fx"><input class="inp" data-rv="${i}" data-rk="name" value="${esc(r.name)}" placeholder="Name"><input class="inp" data-rv="${i}" data-rk="occasion" value="${esc(r.occasion)}" placeholder="Occasion"></div><textarea class="inp" data-rv="${i}" data-rk="text" rows="2" style="margin-top:8px" placeholder="What she said">${esc(r.text)}</textarea><button class="btn sm quiet danger" type="button" data-delrv="${i}">Remove</button></div>`).join('')}</div>
    <button class="btn sm" type="button" data-addrv>${ic('plus')} Add a review</button>`;
  const s = settingSheet('Profile page', draw(), E => {
    readP(E);
    if (!p.name) { toast('Add your business name.'); return false; }
    S().profile = p; S().reviews = reviews.filter(r => r.text.trim());
  });
  const E = s.el;
  function readP(E) {
    p.name = v(E, 'p-name'); p.role = v(E, 'p-role'); p.city = v(E, 'p-city'); p.whatsapp = v(E, 'p-wa'); p.instagram = v(E, 'p-ig').replace(/^@/, ''); p.tiktok = v(E, 'p-tt').replace(/^@/, '');
    p.comesToYou = $('#p-come', E).checked; p.studio = $('#p-studio', E).checked; p.studioAddress = v(E, 'p-saddr');
    p.tagline = { id: v(E, 'p-tag-id'), en: v(E, 'p-tag-en') }; p.bio = { id: v(E, 'p-bio-id'), en: v(E, 'p-bio-en') };
  }
  const redraw = () => { readP(E); const pos = s.body.scrollTop; s.setBody(draw()); s.body.scrollTop = pos; };
  E.addEventListener('input', e => { const r = e.target.dataset.rv; if (r !== undefined) reviews[+r][e.target.dataset.rk] = e.target.value; });
  E.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
    if (d.tag !== undefined) { $('#p-tag-id', E).value = TAGLINES[+d.tag].id; $('#p-tag-en', E).value = TAGLINES[+d.tag].en; }
    if (d.bio !== undefined) { const c = v(E, 'p-city') || 'Surabaya'; $('#p-bio-id', E).value = BIO_IDEAS[+d.bio].id.replace('{city}', c); $('#p-bio-en', E).value = BIO_IDEAS[+d.bio].en.replace('{city}', c); }
    if (d.theme) { p.theme = d.theme; $$('[data-theme]', E).forEach(b => b.classList.toggle('on', b.dataset.theme === p.theme)); }
    if (d.addcover !== undefined) { const [f] = await pickFiles(); if (f) { try { p.cover = await readImage(f, 1400, 0.8); } catch (err) { toast(err.message); } redraw(); } }
    if (d.delcover !== undefined) { p.cover = ''; redraw(); }
    if (d.addg !== undefined) { const fs = await pickFiles('image/*', true); for (const f of fs.slice(0, 12 - p.gallery.length)) { try { p.gallery.push(await readImage(f, 1200, 0.8)); } catch (err) { toast(err.message); } } redraw(); }
    if (d.delg !== undefined) { p.gallery.splice(+d.delg, 1); redraw(); }
    if (d.addrv !== undefined) { reviews.push({ name: '', occasion: '', text: '' }); redraw(); }
    if (d.delrv !== undefined) { reviews.splice(+d.delrv, 1); redraw(); }
  });
}

/* ---------- Services ---------- */
function editServices() {
  const sv = clone(S().services), ad = clone(S().addons);
  const draw = () => `
    <p class="muted small" style="margin-top:0">Price is per face. Leave the price empty to show "To confirm". Minutes per face set how long each job blocks your calendar.</p>
    <div class="sec-title">Services</div>
    ${sv.map((x, i) => `<div class="edit-row" data-i="${i}"><div><input class="inp" data-s="name" value="${esc(x.name)}" placeholder="Service name"><input class="inp" data-s="desc" value="${esc(x.desc || '')}" placeholder="Short description (optional)" style="margin-top:6px;font-size:14px"><label class="toggle small" style="margin-top:6px"><input type="checkbox" data-s="show" ${x.show !== false ? 'checked' : ''}> Show on my booking page</label></div>
      <input class="inp" type="number" step="5000" min="0" inputmode="numeric" data-s="price" value="${x.price == null ? '' : x.price}" placeholder="Price (Rp)" aria-label="Price">
      <input class="inp" type="number" step="15" min="0" inputmode="numeric" data-s="minutes" value="${x.minutes || ''}" placeholder="Min" aria-label="Minutes per face">
      <div style="display:grid;gap:4px"><button class="x-btn" type="button" data-del="s${i}" aria-label="Remove">✕</button>${i ? `<button class="x-btn" type="button" data-up="s${i}" aria-label="Move up">↑</button>` : ''}</div></div>`).join('')}
    <button class="btn sm" type="button" data-add="s" style="margin-top:10px">${ic('plus')} Add service</button>
    <div class="sec-title">Add-ons</div>
    ${ad.map((x, i) => `<div class="edit-row" data-a="${i}"><input class="inp" data-s="name" value="${esc(x.name)}" placeholder="Add-on name"><input class="inp" type="number" step="5000" min="0" inputmode="numeric" data-s="price" value="${x.price == null ? '' : x.price}" placeholder="Price (Rp)"><input class="inp" type="number" step="5" min="0" inputmode="numeric" data-s="minutes" value="${x.minutes || ''}" placeholder="Min"><button class="x-btn" type="button" data-del="a${i}" aria-label="Remove">✕</button></div>`).join('')}
    <button class="btn sm" type="button" data-add="a" style="margin-top:10px">${ic('plus')} Add add-on</button>
    <p class="small muted" style="margin-top:16px">Your MUA-Rate-Calculator.xlsx shows the minimum and recommended price for each service. Never quote below the minimum.</p>`;
  const s = settingSheet('Services and prices', draw(), () => {
    if (!sv.length) { toast('Keep at least one service.'); return false; }
    sv.forEach(x => { if (!x.name) x.name = 'Service'; }); ad.forEach(x => { if (!x.name) x.name = 'Add-on'; });
    S().services = sv; S().addons = ad.filter(x => x.name); D.meta.checklist.prices = true;
  });
  const E = s.el;
  const redraw = () => { const pos = s.body.scrollTop; s.setBody(draw()); s.body.scrollTop = pos; };
  E.addEventListener('input', e => {
    const k = e.target.dataset.s; if (!k) return;
    const row = e.target.closest('[data-i],[data-a]'); const arr = row.dataset.i !== undefined ? sv : ad; const x = arr[+(row.dataset.i ?? row.dataset.a)];
    x[k] = k === 'show' ? e.target.checked : (k === 'price' ? (e.target.value === '' ? null : +e.target.value) : k === 'minutes' ? +e.target.value || 0 : e.target.value);
  });
  E.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.add === 's') { sv.push({ id: 's-' + uid(), name: '', desc: '', price: null, minutes: 90, show: true }); redraw(); }
    if (t.dataset.add === 'a') { ad.push({ id: 'a-' + uid(), name: '', price: null, minutes: 0 }); redraw(); }
    if (t.dataset.del) { const arr = t.dataset.del[0] === 's' ? sv : ad; arr.splice(+t.dataset.del.slice(1), 1); redraw(); }
    if (t.dataset.up) { const i = +t.dataset.up.slice(1); [sv[i - 1], sv[i]] = [sv[i], sv[i - 1]]; redraw(); }
  });
}

/* ---------- Travel and extra fees ---------- */
function editFees() {
  const zones = clone(S().zones), ex = clone(S().extras);
  const draw = () => `
    <div class="sec-title" style="margin-top:0">Travel zones</div>
    <p class="small muted" style="margin-top:-4px">Clients pick their area on your booking page. Type 0 if travel is included. Leave empty to confirm it yourself (for example out of town).</p>
    ${zones.map((z, i) => `<div class="edit-row z" data-z="${i}"><input class="inp" data-zk="name" value="${esc(z.name)}" placeholder="Zona 1 · sampai 10 km"><input class="inp" type="number" step="5000" min="0" inputmode="numeric" data-zk="fee" value="${z.fee == null ? '' : z.fee}" placeholder="To confirm"><button class="x-btn" type="button" data-delz="${i}" aria-label="Remove">✕</button></div>`).join('')}
    <button class="btn sm" type="button" data-addz style="margin-top:10px">${ic('plus')} Add zone</button>
    <div class="sec-title">Early call</div>
    <div class="fx">${fIn('Starts before', 'e-before', ex.earlyBefore, { type: 'time' })}${fIn('Extra per face (Rp)', 'e-fee', ex.earlyPerFace, { type: 'number', num: true, step: 5000, hint: 'Type 0 for no early-call fee.' })}</div>
    <div class="sec-title">Busy or festive dates</div>
    <p class="small muted" style="margin-top:-4px">A percentage added to the services on these dates (for example wedding season, Lebaran, graduation week).</p>
    ${ex.peak.map((p, i) => `<div class="card" style="padding:12px" data-pk="${i}"><div class="fx"><input class="inp" data-pf="label" value="${esc(p.label)}" placeholder="Name, e.g. Musim nikah"><input class="inp" type="number" min="0" max="200" data-pf="pct" value="${p.pct}" placeholder="% extra"></div><div class="fx" style="margin-top:8px"><input class="inp" type="date" data-pf="from" value="${p.from}" aria-label="From"><input class="inp" type="date" data-pf="to" value="${p.to}" aria-label="To"></div><button class="btn sm quiet danger" type="button" data-delp="${i}">Remove</button></div>`).join('')}
    <button class="btn sm" type="button" data-addp>${ic('plus')} Add busy dates</button>`;
  const s = settingSheet('Travel and extra fees', draw(), E => {
    ex.earlyBefore = v(E, 'e-before') || '05:00'; ex.earlyPerFace = num(E, 'e-fee') || 0;
    ex.peak = ex.peak.filter(p => p.from && +p.pct > 0).map(p => Object.assign(p, { to: p.to && p.to >= p.from ? p.to : p.from }));
    S().zones = zones.filter(z => z.name); S().extras = ex;
  });
  const E = s.el;
  const redraw = () => { ex.earlyBefore = v(E, 'e-before'); ex.earlyPerFace = num(E, 'e-fee'); const pos = s.body.scrollTop; s.setBody(draw()); s.body.scrollTop = pos; };
  E.addEventListener('input', e => {
    const zr = e.target.closest('[data-z]'); if (zr && e.target.dataset.zk) { const z = zones[+zr.dataset.z]; z[e.target.dataset.zk] = e.target.dataset.zk === 'fee' ? (e.target.value === '' ? null : +e.target.value) : e.target.value; }
    const pr = e.target.closest('[data-pk]'); if (pr && e.target.dataset.pf) { const p = ex.peak[+pr.dataset.pk]; p[e.target.dataset.pf] = e.target.dataset.pf === 'pct' ? +e.target.value || 0 : e.target.value; }
  });
  E.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.addz !== undefined) { zones.push({ id: 'z' + uid(), name: '', fee: 0 }); redraw(); }
    if (t.dataset.delz !== undefined) { zones.splice(+t.dataset.delz, 1); redraw(); }
    if (t.dataset.addp !== undefined) { ex.peak.push({ id: uid(), label: '', from: today(), to: today(), pct: 20 }); redraw(); }
    if (t.dataset.delp !== undefined) { ex.peak.splice(+t.dataset.delp, 1); redraw(); }
  });
}

/* ---------- Hours ---------- */
function editHours() {
  const h = clone(S().hours);
  const blocked = clone(S().blocked).sort((a, b) => a.from.localeCompare(b.from));
  const html = `
    <div class="field"><span class="lbl">Working days</span><div class="chips" id="h-days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button type="button" data-d="${d}" class="${h.days.includes(d) ? 'on' : ''}">${RK.DAYS.en[d].slice(0, 3)}</button>`).join('')}</div></div>
    <div class="fx">${fIn('Earliest start', 'h-start', h.start, { type: 'time', hint: 'Akad clients often need 03:00–05:00.' })}${fIn('Latest finish', 'h-end', h.end, { type: 'time' })}</div>
    <div class="fx3">${fIn('Max jobs a day', 'h-max', h.maxJobs, { type: 'number', num: true })}${fIn('Gap between jobs (min)', 'h-buf', h.bufferMin, { type: 'number', num: true, step: 15, hint: 'For travel and packing.' })}${fIn('Arrive early (min)', 'h-prep', h.prepMin, { type: 'number', num: true, step: 5, hint: 'Before the start time.' })}</div>
    <div class="fx3">${fIn('Book at least (days ahead)', 'h-notice', h.minNoticeDays, { type: 'number', num: true })}${fIn('Book up to (months ahead)', 'h-months', h.maxMonths, { type: 'number', num: true })}${fIn('Time steps (min)', 'h-step', h.step, { type: 'number', num: true, step: 15 })}</div>
    <div class="sec-title">Days off and holidays</div>
    ${blocked.length ? `<div class="list">${blocked.map(b => `<div class="li" style="cursor:default"><div class="body"><div class="t">${b.from === b.to ? dLong(b.from) : dShort(b.from) + ' – ' + dShort(b.to)}</div><div class="s">${esc(b.note || 'Day off')}</div></div><button class="btn sm quiet danger" type="button" data-unb="${b.id}">Remove</button></div>`).join('')}</div>` : '<p class="muted small">No days blocked. Block days in Calendar → Block days off.</p>'}
    <div class="row" style="margin-top:8px"><button class="btn sm" type="button" data-cal>Block days in the calendar</button></div>`;
  const s = settingSheet('Working hours and days off', html, E => {
    if (!h.days.length) { toast('Pick at least one working day.'); return false; }
    Object.assign(h, { start: v(E, 'h-start') || '04:00', end: v(E, 'h-end') || '20:00', maxJobs: Math.max(1, num(E, 'h-max') || 1), bufferMin: num(E, 'h-buf') || 0, prepMin: num(E, 'h-prep') || 0, minNoticeDays: num(E, 'h-notice') || 0, maxMonths: Math.max(1, num(E, 'h-months') || 12), step: Math.max(15, num(E, 'h-step') || 30) });
    S().hours = h; S().blocked = S().blocked.filter(b => blocked.some(x => x.id === b.id)); D.meta.checklist.hours = true;
  });
  s.el.addEventListener('click', e => {
    const d = e.target.closest('[data-d]'); if (d) { const n = +d.dataset.d; h.days = h.days.includes(n) ? h.days.filter(x => x !== n) : [...h.days, n]; d.classList.toggle('on'); }
    const u = e.target.closest('[data-unb]'); if (u) { const i = blocked.findIndex(b => b.id === u.dataset.unb); blocked.splice(i, 1); u.closest('.li').remove(); }
    if (e.target.closest('[data-cal]')) { s.close(); go('calendar'); blockMode = true; blockStart = ''; render(); }
  });
}

/* ---------- Booking page rules ---------- */
function editBookingPage() {
  const b = clone(S().booking);
  const s = settingSheet('Booking page rules', `
    <div class="field"><span class="lbl">Prices on your booking page</span>
      <label class="toggle" style="margin:4px 0"><input type="radio" name="pm" value="full" ${b.priceMode === 'full' ? 'checked' : ''}> Full price: clients see the total, with travel, early call and busy dates added</label>
      <label class="toggle" style="margin:4px 0"><input type="radio" name="pm" value="guide" ${b.priceMode === 'guide' ? 'checked' : ''}> Price guide only: clients see "from" prices, you confirm the total</label></div>
    <div class="fx">${fIn('DP to hold the date (%)', 'b-dep', b.depositPct, { type: 'number', num: true, step: 5, hint: '0 = no DP asked.' })}${fIn('Balance is due', 'b-due', b.balanceDue, { ph: 'H-1 / sebelum makeup dimulai' })}</div>
    ${fTa('Booking terms (shown before the client sends)', 'b-terms', b.terms, { rows: 9, hint: 'One rule per line. Keep it in line with your Kebijakan-Booking document.' })}`,
  E => { b.priceMode = ($('input[name=pm]:checked', E) || {}).value || 'full'; b.depositPct = Math.min(100, num(E, 'b-dep') || 0); b.balanceDue = v(E, 'b-due'); b.terms = $('#b-terms', E).value.trim(); S().booking = b; });
  return s;
}

/* ---------- Getting paid ---------- */
function editPayment() {
  const pays = clone(S().payment || []);
  const draw = () => `<p class="small muted" style="margin-top:0">Up to 3 ways to pay. They show on your quotes, receipts and after a client sends a booking request. Clients pay you directly; this app never holds money.</p>
    ${pays.map((p, i) => `<div class="card" data-pi="${i}"><div class="fx"><div class="field"><label>Type</label><select class="inp" data-pk="type">${['Transfer bank', 'QRIS', 'E-wallet'].map(t => `<option ${p.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="field"><label>Bank or app</label><input class="inp" data-pk="provider" value="${esc(p.provider)}" placeholder="BCA, Mandiri, GoPay, DANA…"></div></div>
      <div class="fx"><div class="field"><label>Account or phone number</label><input class="inp" data-pk="account" value="${esc(p.account)}" inputmode="numeric"></div><div class="field"><label>Account name (a.n.)</label><input class="inp" data-pk="holder" value="${esc(p.holder)}"></div></div>
      <div class="field"><span class="lbl">QR code (optional)</span><div class="row">${p.qr ? `<img src="${p.qr}" alt="QR" style="width:90px;border-radius:8px;background:#fff;padding:4px"><button class="btn sm quiet danger" type="button" data-delqr="${i}">Remove QR</button>` : `<button class="btn sm" type="button" data-addqr="${i}">${ic('image')} Add QR picture</button><span class="small muted">Save your QRIS or DuitNow-style QR as a picture first.</span>`}</div></div>
      <button class="btn sm quiet danger" type="button" data-delp="${i}">Remove this method</button></div>`).join('')}
    ${pays.length < 3 ? `<button class="btn" type="button" data-addp>${ic('plus')} Add a way to pay</button>` : ''}`;
  const s = settingSheet('Getting paid', draw(), () => { S().payment = pays.filter(p => p.account || p.qr || p.provider); });
  const E = s.el;
  const redraw = () => { const pos = s.body.scrollTop; s.setBody(draw()); s.body.scrollTop = pos; };
  E.addEventListener('input', e => { const c = e.target.closest('[data-pi]'); if (c && e.target.dataset.pk) pays[+c.dataset.pi][e.target.dataset.pk] = e.target.value; });
  E.addEventListener('click', async e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.addp !== undefined) { pays.push({ id: uid(), type: 'Transfer bank', provider: '', account: '', holder: '', qr: '' }); redraw(); }
    if (t.dataset.delp !== undefined) { pays.splice(+t.dataset.delp, 1); redraw(); }
    if (t.dataset.addqr !== undefined) { const [f] = await pickFiles(); if (f) { try { pays[+t.dataset.addqr].qr = await readImage(f, 700, 0.92); } catch (err) { toast(err.message); } redraw(); } }
    if (t.dataset.delqr !== undefined) { pays[+t.dataset.delqr].qr = ''; redraw(); }
  });
}

/* ---------- Quotes and receipts ---------- */
const LOOKS = [['clean', 'Clean', 'White paper with one pink box'], ['invite', 'Invitation', 'A soft pink arch, lovely for brides'], ['bold', 'Amount first', 'The total in big letters on cocoa']];
function editDocs() {
  const d = clone(S().docs);
  settingSheet('Quotes and receipts', `
    <div class="field"><span class="lbl">Look</span>${LOOKS.map(([k, n, t]) => `<label class="toggle" style="margin:4px 0"><input type="radio" name="lk" value="${k}" ${d.look === k ? 'checked' : ''}> <span><b>${n}</b> <span class="muted small">· ${t}</span></span></label>`).join('')}</div>
    <div class="fx">${fIn('Quote number starts with', 'd-q', d.quotePrefix, { max: 6 })}${fIn('Receipt number starts with', 'd-r', d.receiptPrefix, { max: 6 })}</div>
    <p class="small muted" style="margin-top:-6px">Numbers look like ${esc(d.quotePrefix)}-${today().slice(0, 4)}-001. Next quote: ${D.seq.quote + 1}, next receipt: ${D.seq.receipt + 1}.</p>
    ${fIn('Footer note', 'd-f', d.footer)}
    <p class="small muted">Your logo, payment methods and booking terms are added for you.</p>`,
  E => { d.look = ($('input[name=lk]:checked', E) || {}).value || 'clean'; d.quotePrefix = v(E, 'd-q') || 'Q'; d.receiptPrefix = v(E, 'd-r') || 'R'; d.footer = v(E, 'd-f'); S().docs = d; });
}

const DOC_T = {
  id: { quote: 'Penawaran Harga', receipt: 'Kwitansi', no: 'No.', date: 'Tanggal', to: 'Untuk', event: 'Acara', item: 'Layanan', qty: 'Jml', price: 'Harga', amount: 'Jumlah', sub: 'Subtotal', disc: 'Diskon', total: 'Total', paid: 'Sudah dibayar', balance: 'Sisa pembayaran', dp: 'DP untuk kunci tanggal', payTo: 'Pembayaran ke', terms: 'Ketentuan', valid: 'Berlaku sampai', paidFull: 'Lunas', history: 'Riwayat pembayaran', time: 'Jam', venue: 'Lokasi', thanks: 'Terima kasih!', faces: 'wajah', an: 'a.n.' },
  en: { quote: 'Quotation', receipt: 'Receipt', no: 'No.', date: 'Date', to: 'Bill to', event: 'Event', item: 'Service', qty: 'Qty', price: 'Price', amount: 'Amount', sub: 'Subtotal', disc: 'Discount', total: 'Total', paid: 'Paid so far', balance: 'Balance due', dp: 'Deposit to hold the date', payTo: 'Pay to', terms: 'Terms', valid: 'Valid until', paidFull: 'Paid in full', history: 'Payments', time: 'Time', venue: 'Venue', thanks: 'Thank you!', faces: 'faces', an: 'name:' }
};
function docNumber(b, kind) {
  const key = kind + 'No';
  if (!b[key]) { D.seq[kind] = (D.seq[kind] || 0) + 1; b[key] = (kind === 'quote' ? S().docs.quotePrefix : S().docs.receiptPrefix) + '-' + today().slice(0, 4) + '-' + String(D.seq[kind]).padStart(3, '0'); save(); }
  return b[key];
}
function docHtml(b, kind, lang, look) {
  const L = DOC_T[lang], s = S(), c = clientOf(b.clientId) || {}, t = totalsOf(b), p = s.profile;
  const no = docNumber(b, kind);
  const dateIssued = kind === 'quote' ? (b.quoteDate || (b.quoteDate = today())) : today();
  const pays = paymentsOf(b);
  const fees = (b.fees || []).filter(f => !f.hidden && +f.amount);
  const payMethods = (s.payment || []).filter(x => x.account || x.qr);
  const fmt = iso => RK.fmtDate(iso, lang);
  const amountBig = kind === 'receipt' ? t.net : t.total;
  return `<div class="doc ${look}">
    <div class="top"><div><img src="assets/wordmark-dark.png" alt="${esc(p.name)}" ${look === 'bold' ? 'style="filter:invert(1) brightness(2)"' : ''}><div class="small" style="margin-top:6px;opacity:.8">${esc(p.role)} · ${esc(p.city)}${p.whatsapp ? ' · WA ' + esc(p.whatsapp) : ''}${p.instagram ? ' · @' + esc(p.instagram) : ''}</div></div>
      <div class="meta"><h1>${kind === 'quote' ? L.quote : L.receipt}</h1><b>${L.no} ${esc(no)}</b><br>${L.date}: ${fmt(dateIssued)}${kind === 'quote' ? `<br>${L.valid}: ${fmt(RK.addDays(dateIssued, 7) < b.date || !b.date ? RK.addDays(dateIssued, 7) : b.date)}` : ''}${look === 'bold' ? `<div class="hero-amt">${rp(amountBig)}</div>` : ''}</div></div>
    <div class="parties"><div><h4>${L.to}</h4><b>${esc(c.name || '')}</b>${c.phone ? '<br>' + esc(c.phone) : ''}${c.ig ? '<br>@' + esc(c.ig) : ''}</div>
      <div><h4>${L.event}</h4>${esc(b.occasion || '')}<br>${b.date ? fmt(b.date) : ''}${b.start ? ` · ${L.time} ${tm(b.start)}` : ''}${b.venue ? '<br>' + esc(b.venue) : ''}</div></div>
    <table><thead><tr><th>${L.item}</th><th>${L.qty}</th><th>${L.price}</th><th>${L.amount}</th></tr></thead><tbody>
      ${(b.lines || []).map(l => `<tr><td>${esc(l.label)}</td><td>${l.qty}</td><td>${rp(l.price)}</td><td>${rp(l.price * l.qty)}</td></tr>`).join('')}
      ${fees.map(f => `<tr><td>${esc(f.label)}</td><td>1</td><td>${rp(f.amount)}</td><td>${rp(f.amount)}</td></tr>`).join('')}</tbody></table>
    <div class="totals"><div><span>${L.sub}</span><span>${rp(t.sub + t.fees)}</span></div>${+b.discount ? `<div><span>${L.disc}</span><span>−${rp(b.discount)}</span></div>` : ''}
      <div class="grand"><span>${L.total}</span><span>${rp(t.total)}</span></div>
      ${t.net ? `<div><span>${L.paid}</span><span>${rp(t.net)}</span></div>` : ''}
      ${kind === 'quote' && t.deposit && !t.depositPaid ? `<div><span>${L.dp}</span><b>${rp(t.deposit - Math.max(0, t.net))}</b></div>` : ''}
      ${t.balance && t.net ? `<div><b>${L.balance}</b><b>${rp(t.balance)}</b></div>` : ''}</div>
    ${kind === 'receipt' && pays.length ? `<div style="margin-top:16px"><h4 style="margin:0 0 6px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#C2697F;font-weight:500">${L.history}</h4>${pays.map(x => `<div style="display:flex;justify-content:space-between;font-size:12.5px;padding:3px 0"><span>${fmt(x.date)} · ${esc(x.method || '')}</span><span>${x.kind === 'refund' ? '−' : ''}${rp(x.amount)}</span></div>`).join('')}</div>` : ''}
    ${kind === 'receipt' && t.balance === 0 && t.total > 0 ? `<div style="text-align:right;margin-top:14px"><span class="stamp">${L.paidFull}</span></div>` : ''}
    ${(kind === 'quote' || t.balance) && payMethods.length ? `<div class="box"><b>${L.payTo}</b><div class="pays">${payMethods.map(x => `<div><div>${esc(x.type)}${x.provider ? ' · ' + esc(x.provider) : ''}</div>${x.account ? `<b>${esc(x.account)}</b>` : ''}${x.holder ? `<div class="small">${L.an} ${esc(x.holder)}</div>` : ''}${x.qr ? `<img src="${x.qr}" alt="QR">` : ''}</div>`).join('')}</div></div>` : ''}
    ${kind === 'quote' && s.booking.terms ? `<div class="terms"><b>${L.terms}</b>\n${esc(s.booking.terms)}</div>` : ''}
    <div class="foot">${esc(s.docs.footer || L.thanks)}</div></div>`;
}
function openDoc(bookingId, kind) {
  const b = bookingOf(bookingId); if (!b) return;
  let lang = 'id', look = S().docs.look || 'clean';
  const c = clientOf(b.clientId) || {};
  const s = sheet(kind === 'quote' ? 'Quote' : 'Receipt', '', { wide: true, foot: `<button class="btn" data-d="print">${ic('print')} Print / PDF</button><button class="btn" data-d="img">${ic('image')} Save picture</button>${navigator.share ? `<button class="btn" data-d="share">${ic('share')} Share</button>` : ''}<button class="btn wa" data-d="wa">${ic('wa')} WhatsApp</button>` });
  const draw = () => {
    s.setBody(`<div class="row between" style="margin-bottom:12px"><div class="seg" style="margin:0">${[['id', 'Bahasa'], ['en', 'English']].map(([k, l]) => `<button class="${lang === k ? 'on' : ''}" data-lang="${k}">${l}</button>`).join('')}</div>
      <div class="seg" style="margin:0">${LOOKS.map(([k, n]) => `<button class="${look === k ? 'on' : ''}" data-look="${k}">${n}</button>`).join('')}</div></div>
      <div class="doc-wrap" id="doc-area">${docHtml(b, kind, lang, look)}</div>
      <p class="small muted">On a phone, Save picture or Share sends it straight to WhatsApp. Print / PDF makes a PDF on a computer.</p>`);
  };
  draw();
  s.el.addEventListener('click', async e => {
    const l = e.target.closest('[data-lang]'); if (l) { lang = l.dataset.lang; draw(); return; }
    const k = e.target.closest('[data-look]'); if (k) { look = k.dataset.look; draw(); return; }
    const d = e.target.closest('[data-d]'); if (!d) return;
    const name = (kind === 'quote' ? b.quoteNo : b.receiptNo) + '-' + firstName(c.name || 'client');
    if (d.dataset.d === 'print') printDoc($('#doc-area .doc', s.el));
    if (d.dataset.d === 'img' || d.dataset.d === 'share') {
      const blob = await docImage($('#doc-area .doc', s.el)); if (!blob) return;
      const file = new File([blob], name + '.png', { type: 'image/png' });
      if (d.dataset.d === 'share' && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: name }).catch(() => {});
      else download(name + '.png', blob);
    }
    if (d.dataset.d === 'wa') {
      const t = totalsOf(b), L = DOC_T[lang];
      const text = kind === 'quote'
        ? `Halo Kak ${firstName(c.name)} 🤍\nBerikut ${L.quote.toLowerCase()} untuk ${b.occasion || 'makeup'} tanggal ${RK.fmtDate(b.date, 'id')}:\n${(b.lines || []).map(x => `• ${x.label} × ${x.qty}: ${rp(x.price * x.qty)}`).join('\n')}${(b.fees || []).filter(f => !f.hidden && +f.amount).map(f => `\n• ${f.label}: ${rp(f.amount)}`).join('')}\nTotal: ${rp(t.total)}${t.deposit ? `\nDP untuk kunci tanggal: ${rp(t.deposit)}` : ''}\n\nPembayaran ke:\n${payLines()}\n\nDokumen lengkap aku lampirkan ya.`
        : `Halo Kak ${firstName(c.name)} 🤍\nTerima kasih! Pembayaran ${rp(t.net)} sudah aku terima.${t.balance ? ` Sisa: ${rp(t.balance)}.` : ' Sudah lunas.'}\nKwitansi aku lampirkan ya.`;
      openWa(c.phone, text);
    }
  });
}
function printDoc(docEl) {
  const root = $('#print-root');
  root.innerHTML = docEl.outerHTML;
  const done = () => { root.innerHTML = ''; removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  setTimeout(() => window.print(), 60);
}
let h2cLoading = null;
async function docImage(el) {
  try {
    if (!window.html2canvas) {
      h2cLoading = h2cLoading || new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc); });
      toast('Making the picture…');
      await h2cLoading;
    }
    const canvas = await window.html2canvas(el, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
    return await new Promise(res => canvas.toBlob(res, 'image/png'));
  } catch (e) {
    h2cLoading = null;
    toast(location.protocol === 'file:' ? 'Pictures need the app opened from a web address. Use Print / PDF here.' : 'Could not make the picture. Check the internet, or use Print / PDF.');
    return null;
  }
}

/* ---------- Monthly report ---------- */
function openReport(month) {
  const m = monthSums(month), [y, mo] = month.split('-').map(Number);
  const byCat = {}; m.exps.forEach(x => { byCat[x.category] = (byCat[x.category] || 0) + (+x.amount || 0); });
  const jobs = active().filter(b => (b.date || '').startsWith(month));
  const html = `<div class="doc clean"><div class="top"><div><img src="assets/wordmark-dark.png" alt=""><div class="small" style="margin-top:6px;color:#806A6D">${esc(S().profile.role)} · ${esc(S().profile.city)}</div></div><div class="meta"><h1>Monthly report</h1><b>${RK.MONTHS.en[mo - 1]} ${y}</b><br>Made ${dLong(today())}</div></div>
    <div class="parties"><div><h4>Money in</h4><b style="font-size:18px">${rp(m.moneyIn)}</b></div><div><h4>Costs</h4><b style="font-size:18px">${rp(m.costs)}</b></div></div>
    <div class="box" style="margin-top:0;margin-bottom:18px;display:flex;justify-content:space-between"><b>What is left</b><b>${rp(m.left)}</b></div>
    <p style="margin:0 0 14px">${jobs.length} job${jobs.length === 1 ? '' : 's'} this month · ${jobs.reduce((s, b) => s + (b.lines || []).filter(l => !RK.isAddon(S(), l.itemId)).reduce((a, l) => a + (+l.qty || 0), 0), 0)} faces</p>
    <table><thead><tr><th>Payments received</th><th>Method</th><th>Amount</th></tr></thead><tbody>${m.pays.sort((a, b) => a.date.localeCompare(b.date)).map(p => { const b = bookingOf(p.bookingId); return `<tr><td>${dShort(p.date)} · ${esc(b ? nameOf(b) : '')} · ${p.kind === 'deposit' ? 'DP' : p.kind === 'refund' ? 'Refund' : p.kind === 'balance' ? 'Balance' : 'Payment'}</td><td>${esc(p.method || '')}</td><td>${p.kind === 'refund' ? '−' : ''}${rp(p.amount)}</td></tr>`; }).join('') || '<tr><td colspan="3">None</td></tr>'}</tbody></table>
    <table><thead><tr><th>Costs</th><th>Category</th><th>Amount</th></tr></thead><tbody>${m.exps.sort((a, b) => a.date.localeCompare(b.date)).map(x => `<tr><td>${dShort(x.date)} · ${esc(x.label || '')}</td><td>${esc(x.category)}</td><td>${rp(x.amount)}</td></tr>`).join('') || '<tr><td colspan="3">None</td></tr>'}</tbody></table>
    ${Object.keys(byCat).length ? `<table><thead><tr><th>Costs by category</th><th></th><th>Amount</th></tr></thead><tbody>${Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, a]) => `<tr><td>${esc(k)}</td><td></td><td>${rp(a)}</td></tr>`).join('')}</tbody></table>` : ''}
    <div class="terms">This report is a record of what you entered in the app. It is not a tax filing.</div></div>`;
  const s = sheet('Monthly report', `<div class="doc-wrap" id="doc-area">${html}</div>`, { wide: true, foot: `<button class="btn" data-csvm>${ic('download')} CSV</button><button class="btn primary" data-pr>${ic('print')} Print / PDF</button>` });
  s.el.querySelector('[data-pr]').onclick = () => printDoc($('#doc-area .doc', s.el));
  s.el.querySelector('[data-csvm]').onclick = () => download(`report-${month}.csv`, '\ufeff' + toCsv([['Date', 'Type', 'Who / what', 'Category or method', 'Amount'], ...m.pays.map(p => [p.date, p.kind, bookingOf(p.bookingId) ? nameOf(bookingOf(p.bookingId)) : '', p.method, (p.kind === 'refund' ? -1 : 1) * p.amount]), ...m.exps.map(x => [x.date, 'cost', x.label, x.category, -x.amount])]), 'text/csv');
}

/* ---------- Publish ---------- */
function previewPage() {
  try { localStorage.setItem('rk.preview', JSON.stringify(publishedData())); }
  catch (e) { toast('Too many photos to preview here. Download studio.json and open the published page instead.'); return; }
  window.open('index.html?preview=1', '_blank');
}
function busyKey() { return JSON.stringify([busyList(), S()]); }
function pageOutdated() { return D.meta.publishedAt && D.meta.publishedKey !== hashStr(busyKey()); }
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }
function editPublish() {
  const outdated = pageOutdated();
  const s = sheet('Publish and share', `
    ${outdated ? '<div class="alert warn">Your bookings or settings changed since you last published. Publish again so your free dates and prices stay right.</div>' : ''}
    <div class="card" style="background:var(--soft-2);border:0"><b>How your booking page works</b>
      <p class="small" style="margin:6px 0 0">Your booking page (index.html) reads one file, <b>studio.json</b>, with your prices, photos and the times you are busy. It never includes client names, phone numbers or prices of your bookings.</p>
      <ol class="small" style="margin:8px 0 0;padding-left:18px"><li>Tap <b>Download studio.json</b>.</li><li>Put it in your website folder, next to index.html (replace the old one).</li><li>Upload the folder to your host. With Netlify Drop, drag the whole folder onto app.netlify.com/drop.</li></ol>
      <p class="small muted" style="margin:8px 0 0">Do this again after new bookings or price changes. The page also works without studio.json: it then shows the example prices.</p></div>
    <div class="row" style="margin:14px 0"><button class="btn primary lg" data-p="dl">${ic('download')} Download studio.json</button><button class="btn lg" data-p="preview">${ic('eye')} Preview</button></div>
    <div class="sec-title">Your booking link</div>
    <div class="field"><label for="site">Web address of your page</label><input id="site" value="${esc(D.meta.siteUrl)}" placeholder="https://byreikaa.netlify.app" inputmode="url"><span class="hint">Paste it once you have published. Put it in your Instagram bio.</span></div>
    <div class="row"><button class="btn" data-p="copy">${ic('copy')} Copy link</button><button class="btn wa" data-p="share">${ic('wa')} Share with a client</button><button class="btn" data-p="free">Share free dates</button></div>
    <div class="sec-title">Reading requests</div>
    <p class="small muted" style="margin-top:-4px">When a client sends a request from your page, it arrives on your WhatsApp. Copy the message, tap <b>New booking → Paste the chat</b>, and the booking fills itself.</p>`,
  { wide: true, onClose: () => { D.meta.siteUrl = ($('#site', s.el) || {}).value ? $('#site', s.el).value.trim() : D.meta.siteUrl; save(); render(); } });
  const site = () => { const u = $('#site', s.el).value.trim(); D.meta.siteUrl = u; save(); return u; };
  s.el.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (!p) return;
    const k = p.dataset.p;
    if (k === 'dl') { download('studio.json', JSON.stringify(publishedData()), 'application/json'); D.meta.publishedAt = new Date().toISOString(); D.meta.publishedKey = hashStr(busyKey()); save(); toast('studio.json downloaded. Upload it next to index.html.'); const a = $('.alert.warn', s.el); if (a) a.remove(); }
    if (k === 'preview') previewPage();
    if (k === 'copy') { const u = site(); if (u) copyText(u, 'Link copied'); else toast('Paste your page address first.'); }
    if (k === 'share') { site(); ACT.shareLink(); }
    if (k === 'free') { site(); calMonth = today().slice(0, 7); ACT.freeDates(); }
  });
}

/* ---------- Phone calendar ---------- */
function icsFor(list) {
  const p = n => String(n).padStart(2, '0');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const escI = s => String(s || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, m => '\\' + m);
  const ev = list.filter(b => b.date && b.status !== 'cancelled').map(b => {
    const d = b.date.replace(/-/g, '');
    const when = b.start
      ? `DTSTART;TZID=Asia/Jakarta:${d}T${b.start.replace(':', '')}00\r\nDTEND;TZID=Asia/Jakarta:${(RK.t2m(b.start) + durationOf(b) >= 1440 ? RK.addDays(b.date, 1).replace(/-/g, '') : d)}T${endOf(b).replace(':', '')}00`
      : `DTSTART;VALUE=DATE:${d}\r\nDTEND;VALUE=DATE:${RK.addDays(b.date, 1).replace(/-/g, '')}`;
    const desc = [(b.lines || []).map(l => l.label + ' × ' + l.qty).join(', '), b.readyBy ? 'Ready by ' + tm(b.readyBy) : '', b.start ? 'Arrive ' + tm(arriveOf(b)) : '', stateOf(b) === 'pending' ? 'Waiting for DP' : ''].filter(Boolean).join('\n');
    return `BEGIN:VEVENT\r\nUID:${b.id}@byreikaa\r\nDTSTAMP:${stamp}\r\n${when}\r\nSUMMARY:${escI('Makeup · ' + (b.occasion ? b.occasion + ' · ' : '') + firstName(nameOf(b)))}\r\n${b.venue ? 'LOCATION:' + escI(b.venue) + '\r\n' : ''}DESCRIPTION:${escI(desc)}\r\n${b.start && +b.travelMin ? `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Leave now\r\nTRIGGER:-PT${(+S().hours.prepMin || 0) + (+b.travelMin)}M\r\nEND:VALARM\r\n` : ''}END:VEVENT`;
  });
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//by.reikaa//Studio//EN\r\nCALSCALE:GREGORIAN\r\nX-WR-CALNAME:by.reikaa jobs\r\nBEGIN:VTIMEZONE\r\nTZID:Asia/Jakarta\r\nBEGIN:STANDARD\r\nDTSTART:19700101T000000\r\nTZOFFSETFROM:+0700\r\nTZOFFSETTO:+0700\r\nTZNAME:WIB\r\nEND:STANDARD\r\nEND:VTIMEZONE\r\n${ev.join('\r\n')}\r\nEND:VCALENDAR\r\n`;
}
ACT.exportIcs = () => editCalendar();
function editCalendar() {
  const up = active().filter(b => b.date >= today());
  const s = sheet('Phone calendar', `<p class="muted" style="margin-top:0">Download your ${up.length} upcoming job${up.length === 1 ? '' : 's'} as a calendar file and open it on your phone. They show in Google Calendar or Apple Calendar. Prices and phone numbers are left out.</p>
    <ul class="small muted"><li><b>iPhone:</b> open the file, then tap Add All.</li><li><b>Android / Google:</b> on a computer, Google Calendar → Settings → Import, and pick the file.</li><li>Jobs with a travel time get a "Leave now" alert.</li></ul>
    <p class="small muted">Download it again after new bookings. Importing the same file again updates the same events.</p>`,
  { foot: `<button class="btn" data-c="all">All jobs</button><button class="btn primary" data-c="up">${ic('download')} Upcoming jobs</button>` });
  s.el.addEventListener('click', e => { const c = e.target.closest('[data-c]'); if (!c) return; download('byreikaa-jobs.ics', icsFor(c.dataset.c === 'all' ? active() : up), 'text/calendar'); s.close(); });
}

/* ---------- Data: CSV, backup, restore ---------- */
function toCsv(rows) { return rows.map(r => r.map(x => { const s = x == null ? '' : String(x); return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }).join(',')).join('\r\n'); }
ACT.csv = el => {
  const k = el.dataset.k; let rows;
  if (k === 'bookings') rows = [['Date', 'Start', 'End', 'Ready by', 'Client', 'Phone', 'Occasion', 'Services', 'Faces', 'Venue', 'Status', 'Total', 'Paid', 'Balance', 'Found via', 'Quote no', 'Receipt no'],
    ...D.bookings.slice().sort((a, b) => (a.date || '').localeCompare(b.date || '')).map(b => { const t = totalsOf(b), c = clientOf(b.clientId) || {}; return [b.date, b.start, endOf(b), b.readyBy, c.name, c.phone, b.occasion, (b.lines || []).map(l => l.label + ' x' + l.qty).join('; '), (b.lines || []).filter(l => !RK.isAddon(S(), l.itemId)).reduce((s, l) => s + (+l.qty || 0), 0), b.venue, stateOf(b), t.total, t.net, t.balance, b.source || c.source, b.quoteNo, b.receiptNo]; })];
  if (k === 'clients') rows = [['Name', 'Phone', 'Instagram', 'Found via', 'Bookings', 'Paid you', 'Notes', 'Added'], ...D.clients.map(c => { const bs = D.bookings.filter(b => b.clientId === c.id && b.status !== 'cancelled'); return [c.name, c.phone, c.ig, c.source, bs.length, bs.reduce((s, b) => s + totalsOf(b).net, 0), c.notes, c.createdAt]; })];
  if (k === 'payments') rows = [['Date', 'Client', 'Booking date', 'Type', 'Method', 'Amount', 'Note'], ...D.payments.slice().sort((a, b) => a.date.localeCompare(b.date)).map(p => { const b = bookingOf(p.bookingId); return [p.date, b ? nameOf(b) : '', b ? b.date : '', p.kind, p.method, (p.kind === 'refund' ? -1 : 1) * p.amount, p.note]; })];
  if (k === 'expenses') rows = [['Date', 'Category', 'What', 'Amount', 'For booking'], ...D.expenses.slice().sort((a, b) => a.date.localeCompare(b.date)).map(x => [x.date, x.category, x.label, x.amount, x.bookingId && bookingOf(x.bookingId) ? nameOf(bookingOf(x.bookingId)) + ' ' + bookingOf(x.bookingId).date : ''])];
  download(`byreikaa-${k}-${today()}.csv`, '\ufeff' + toCsv(rows), 'text/csv');
};
ACT.backup = () => { D.meta.lastBackup = new Date().toISOString(); flush(); download(`byreikaa-backup-${today()}.json`, JSON.stringify(D), 'application/json'); toast('Backup downloaded. Keep it somewhere safe.'); render(); };
ACT.restore = () => restoreBackup();
async function restoreBackup() {
  const [f] = await pickFiles('application/json,.json');
  if (!f) return;
  let data;
  try { data = JSON.parse(await f.text()); } catch (e) { toast('That file is not a by.reikaa backup.'); return; }
  if (!data || !data.studio || !Array.isArray(data.bookings)) { toast('That file is not a by.reikaa backup.'); return; }
  const had = D && D.meta.started && (D.bookings.length || D.clients.length);
  if (had && !await ask('Replace everything with this backup?', `The backup has ${data.bookings.length} bookings and ${(data.clients || []).length} clients. What is on this device now is replaced. Download a backup of it first if you are not sure.`, 'Restore', true)) return;
  D = upgrade(data); D.meta.started = true; await flush(); go('today'); render(); toast('Backup restored');
}
function editData() {
  const size = new Blob([JSON.stringify(D)]).size;
  const s = sheet('Your data', `
    <p class="muted" style="margin-top:0">Everything is saved in this browser on this device (${(size / 1e6).toFixed(1)} MB). Clearing the browser's data deletes it, so download a backup now and then.${D.meta.lastBackup ? ' Last backup: ' + dShort(D.meta.lastBackup.slice(0, 10)) + '.' : ' <b>No backup yet.</b>'}</p>
    <div class="row" style="margin-bottom:6px"><button class="btn primary" data-act="backup">${ic('download')} Download backup</button><button class="btn" data-act="restore">Restore from backup</button></div>
    <p class="small muted">To move to a new phone: download a backup here, open the app on the new phone, and choose Restore.</p>
    <div class="sec-title">Spreadsheets</div>
    <div class="row"><button class="btn" data-act="csv" data-k="bookings">Bookings</button><button class="btn" data-act="csv" data-k="clients">Clients</button><button class="btn" data-act="csv" data-k="payments">Payments</button><button class="btn" data-act="csv" data-k="expenses">Costs</button></div>
    <div class="sec-title">Start over</div>
    <div class="row"><button class="btn" data-x="sample">Load sample clients</button><button class="btn danger" data-x="erase">Erase everything</button></div>`, { wide: true, onClose: () => render() });
  s.el.addEventListener('click', async e => {
    const x = e.target.closest('[data-x]'); if (!x) return;
    if (x.dataset.x === 'sample') { if (!await ask('Load sample clients?', 'This replaces what is on this device with a made-up studio, so you can look around. Download a backup first if you have real data.', 'Load sample', true)) return; loadSample(); D.meta.started = true; s.close(); refresh(); }
    if (x.dataset.x === 'erase') { if (!await ask('Erase everything?', `All ${D.bookings.length} bookings, ${D.clients.length} clients, payments, costs and settings are deleted from this device. This cannot be undone. Download a backup first if you might need them.`, 'Erase everything', true)) return; D = blankData(); await flush(); s.close(); renderWelcome(); }
  });
}

function showGuide() {
  sheet('How to use', `<div class="stack small" style="font-size:14.5px">
    <div><b>Today</b><br>Your jobs today with when to arrive and leave, and a list of what needs you: DPs to chase, balances to collect, H-7 and H-1 reminders, thank-you messages. Each one has a WhatsApp button with the message already written.</div>
    <div><b>New booking (+)</b><br>Pick or add the client, the date, the time she must be ready, and the services with the number of faces. Travel, early call and busy-date fees are added from your settings. If two jobs overlap, it tells you before you save. <b>Fill from chat</b>: paste a WhatsApp message and the form fills itself; boxes in amber need a check.</div>
    <div><b>Deposits</b><br>A booking waits for DP until you record the DP payment. Then the date is held. Record each payment with its transfer screenshot.</div>
    <div><b>Quotes and receipts</b><br>Open a booking → Quote or Receipt. Choose Bahasa or English and a look, then send the picture on WhatsApp or save a PDF.</div>
    <div><b>Calendar</b><br>See your free days in one look. Block holidays with <b>Block days off</b>. <b>Share free dates</b> writes the WhatsApp message for you.</div>
    <div><b>Booking page</b><br>Studio → Publish. Clients see your photos, prices and free dates, pick a time, see the full price, and send the request to your WhatsApp.</div>
    <div><b>Money</b><br>Money in, costs and what is left each month. <b>To collect</b> shows who still owes you. <b>Your year in numbers</b> shows your busiest months, top services and where clients came from.</div>
    <div><b>Save it to your home screen</b><br>iPhone: Safari → Share → Add to Home Screen. Android: Chrome → ⋮ → Add to Home screen.</div></div>`, { wide: true });
}

/* ---------- Sample studio (every person here is made up) ---------- */
function loadSample() {
  D = blankData();
  D.meta.sample = true; D.meta.hideChecklist = false;
  const s = D.studio;
  s.payment = [{ id: 'p1', type: 'Transfer bank', provider: 'BCA', account: '1234567890', holder: 'by.reikaa (contoh)', qr: '' }, { id: 'p2', type: 'E-wallet', provider: 'GoPay', account: '0800-0000-000', holder: 'by.reikaa (contoh)', qr: '' }];
  s.reviews = [{ name: 'Nadia', occasion: 'Wisuda', text: 'Makeup-nya ringan banget tapi tahan sampai malam. Fotonya cantik semua!' }, { name: 'Salsa', occasion: 'Lamaran', text: 'Datang tepat waktu, alatnya bersih, dan hasilnya persis seperti yang aku mau.' }];
  s.extras.peak = [{ id: 'pk1', label: 'Musim wisuda', from: RK.addDays(today(), 20), to: RK.addDays(today(), 34), pct: 15 }];
  const people = [['Nadia Putri', '🌸', 'Instagram', 'Kulit kering, suka soft glam.'], ['Salsa Ramadhani', '🌷', 'TikTok', 'Pakai hijab, minta look natural.'], ['Rina Wijaya', '✨', 'Friends / family', ''], ['Dewi Anggraini', '👑', 'Instagram', 'Sensitif dengan lem bulu mata: pakai yang latex-free.'], ['Putri Maharani', '🎀', 'Booked before', ''], ['Ayu Lestari', '🦋', 'Google', 'Berminyak di T-zone.'], ['Citra Kirana', '💐', 'Instagram', ''], ['Maya Sari', '🌙', 'WhatsApp group', '']];
  D.clients = people.map(([name, emoji, source, notes], i) => ({ id: 'c' + i, name, emoji, source, notes, phone: '0800-0000-' + String(100 + i), ig: name.split(' ')[0].toLowerCase() + '.sample', createdAt: RK.addDays(today(), -120 + i * 9) }));
  const svc = id => s.services.find(x => x.id === id);
  const mk = (ci, dayOff, start, svcId, qty, o = {}) => {
    const sv = svc(svcId); const date = RK.addDays(today(), dayOff);
    const lines = [{ id: uid(), itemId: svcId, label: sv.name, qty, price: sv.price }, ...(o.hijab ? [{ id: uid(), itemId: 'a-hijab', label: 'Hijab styling', qty, price: 75000 }] : [])];
    const b = newBooking({ clientId: 'c' + ci, date, start, readyBy: start ? RK.m2t(RK.t2m(start) + sv.minutes * qty + (o.hijab ? 20 * qty : 0)) : '', occasion: o.occ || sv.name.split(' / ')[0], lines, zoneId: o.zone || 'z1', venue: o.venue || '', travelMin: o.travel || 25, source: D.clients[ci].source, status: 'booked', createdAt: RK.addDays(date, -30) });
    autoFees(b);
    D.bookings.push(b);
    const t = totalsOf(b);
    if (o.pay !== 'none') D.payments.push({ id: uid(), bookingId: b.id, kind: 'deposit', amount: t.deposit, date: RK.addDays(date, -21), method: 'Transfer bank BCA', proof: '', note: '' });
    if (o.pay === 'full') D.payments.push({ id: uid(), bookingId: b.id, kind: 'balance', amount: t.total - t.deposit, date: date, method: 'QRIS', proof: '', note: '' });
    if (o.pay === 'none') b.status = 'pending';
    if (o.cancel) { b.status = 'cancelled'; b.cancel = { at: RK.addDays(today(), -3), keep: true, note: 'Acara diundur' }; }
    if (dayOff < 0 && o.pay === 'full') b.thanked = dayOff < -3;
    return b;
  };
  mk(0, -84, '06:00', 's-wisuda', 1, { pay: 'full', venue: 'Rumah, Rungkut' });
  mk(1, -70, '04:00', 's-akad', 1, { pay: 'full', hijab: true, occ: 'Akad', venue: 'Masjid Al-Akbar', zone: 'z2', travel: 35 });
  mk(2, -56, '15:00', 's-party', 2, { pay: 'full', venue: 'Hotel Majapahit' });
  mk(3, -41, '08:00', 's-lamaran', 1, { pay: 'full', venue: 'Rumah, Citraland', zone: 'z2', travel: 40 });
  mk(4, -27, '05:30', 's-wisuda', 3, { pay: 'full', occ: 'Wisuda', venue: 'Kampus ITS' });
  mk(5, -12, '13:00', 's-shoot', 1, { pay: 'full', occ: 'Photoshoot', venue: 'Studio foto, Darmo' });
  mk(6, -2, '09:00', 's-party', 1, { pay: 'dp', venue: 'Gedung serbaguna, Gubeng' });
  mk(7, 0, '10:00', 's-party', 1, { pay: 'dp', occ: 'Kondangan', venue: 'Graha Sawunggaling' });
  mk(0, 1, '05:00', 's-wisuda', 2, { pay: 'dp', hijab: true, venue: 'Kampus UNAIR', travel: 20 });
  mk(2, 7, '04:30', 's-akad-resepsi', 1, { pay: 'dp', hijab: true, occ: 'Akad + Resepsi', venue: 'Gedung Wanita, Kalibokor', zone: 'z2', travel: 30 });
  mk(3, 9, '07:00', 's-family', 4, { pay: 'none', occ: 'Akad', venue: 'Rumah, Sidoarjo', zone: 'z3', travel: 50 });
  mk(5, 16, '', 's-lamaran', 1, { pay: 'none', venue: 'Rumah, Gresik', zone: 'z3' });
  mk(6, 24, '06:00', 's-wisuda', 1, { pay: 'dp', venue: 'Kampus UNESA' });
  mk(1, 30, '08:00', 's-shoot', 1, { pay: 'none', cancel: true });
  const exp = [[-80, 'Products & restock', 'Restock foundation & concealer', 450000], [-62, 'Transport', 'Grab ke Masjid Al-Akbar', 85000], [-45, 'Tools & equipment', 'Ring light 18 inch', 400000], [-30, 'Training & classes', 'Kelas hijab styling', 350000], [-20, 'Products & restock', 'Bulu mata 10 pasang', 150000], [-12, 'Content & ads', 'Boost Instagram', 100000], [-2, 'Transport', 'Grab ke Gubeng', 45000]];
  D.expenses = exp.map(([d, category, label, amount]) => ({ id: uid(), date: RK.addDays(today(), d), category, label, amount, proof: '', bookingId: '' }));
  D.bookings.forEach(b => { if (b.date < today() && b.status !== 'cancelled' && totalsOf(b).balance === 0) b.thanked = true; });
}
