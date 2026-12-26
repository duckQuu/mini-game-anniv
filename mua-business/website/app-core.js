/* by.reikaa studio app — core: storage, helpers, booking maths, navigation. */
const { esc, rp, uid } = RK;
const clone = o => JSON.parse(JSON.stringify(o));
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const today = () => RK.today();
const dShort = iso => iso ? RK.fmtDate(iso, 'en', { short: true, year: false }) : 'No date';
const dLong = iso => iso ? RK.fmtDate(iso, 'en') : 'No date';
const tm = t => t ? RK.fmtTime(t) : '';

/* ---------- Storage (IndexedDB, with localStorage as a fallback) ---------- */
const Store = {
  db: null,
  open() {
    return new Promise(res => {
      try {
        const r = indexedDB.open('byreikaa-studio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('kv');
        r.onsuccess = () => { this.db = r.result; res(); };
        r.onerror = () => res();
      } catch (e) { res(); }
    });
  },
  async get(k) {
    if (this.db) return new Promise(res => { const q = this.db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
    try { return JSON.parse(localStorage.getItem('rk.' + k)); } catch (e) { return null; }
  },
  async set(k, v) {
    if (this.db) return new Promise((res, rej) => { const tx = this.db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = res; tx.onerror = () => rej(tx.error); });
    localStorage.setItem('rk.' + k, JSON.stringify(v));
  }
};

let D = null;
function blankData() {
  return { v: 1, studio: clone(RK.DEFAULT_STUDIO), clients: [], bookings: [], payments: [], expenses: [], seq: { quote: 0, receipt: 0 }, meta: { started: false, sample: false, siteUrl: '', publishedAt: '', checklist: {}, hideChecklist: false, lastBackup: '' } };
}
/* Fill in settings added in later versions, so older data keeps working. */
function upgrade(d) {
  const b = blankData();
  d.studio = Object.assign(clone(RK.DEFAULT_STUDIO), d.studio || {});
  ['profile', 'extras', 'hours', 'booking', 'docs'].forEach(k => { d.studio[k] = Object.assign(clone(RK.DEFAULT_STUDIO[k]), d.studio[k] || {}); });
  ['clients', 'bookings', 'payments', 'expenses'].forEach(k => { if (!Array.isArray(d[k])) d[k] = []; });
  d.seq = Object.assign(b.seq, d.seq || {});
  d.meta = Object.assign(b.meta, d.meta || {});
  return d;
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 250);
}
async function flush() {
  clearTimeout(saveTimer);
  try { await Store.set('data', D); } catch (e) { toast('Could not save on this device. Free some space, then try again.'); }
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
addEventListener('pagehide', flush);

/* ---------- Small UI helpers ---------- */
const ICONS = {
  today: '<path d="M4 8h16M8 3v3M16 3v3"/><rect x="4" y="5" width="16" height="16" rx="3"/><circle cx="12" cy="14" r="2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>',
  bookings: '<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z"/><path d="M14.5 3.5V8H19M9 12h7M9 16h5"/>',
  clients: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 5.2a3.3 3.3 0 0 1 0 6.6M18 14.8c2 .7 3.2 2.4 3.6 5.2"/>',
  money: '<rect x="2.5" y="6" width="19" height="12.5" rx="2.5"/><circle cx="12" cy="12.2" r="2.8"/><path d="M6 9.5v5.5M18 9.5v5.5"/>',
  studio: '<path d="M12 3.2l1.9 4.6 5 .4-3.8 3.3 1.2 4.9L12 13.8l-4.3 2.6 1.2-4.9L5.1 8.2l5-.4z"/><path d="M5 21h14"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  wa: '<path d="M4 20l1.2-4.2A8 8 0 1 1 8.4 19z"/><path d="M9 9.2c0 3 2.6 5.8 5.8 5.8l1.1-1.4-1.9-.9-.8.8a4.4 4.4 0 0 1-2.7-2.7l.8-.8-.9-1.9z"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  doc: '<path d="M6 3.5h9l4 4V20a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 20z"/><path d="M14.5 3.5V8H19"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  car: '<path d="M5 16.5V12l2-5h10l2 5v4.5M3.5 12h17M6.5 16.5v2M17.5 16.5v2"/><circle cx="8" cy="14.5" r=".8"/><circle cx="16" cy="14.5" r=".8"/>',
  share: '<path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12v7.5h14V12"/>',
  print: '<path d="M7 9V3.5h10V9M7 17H4.5V10a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v7H17"/><rect x="7" y="14" width="10" height="6.5"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-8.5 8.5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  download: '<path d="M12 4v11.5M7.5 11L12 15.5 16.5 11"/><path d="M5 19.5h14"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'
};
const ic = (name, size) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${size ? ` style="width:${size}px;height:${size}px"` : ''}>${ICONS[name] || ''}</svg>`;

let toastTimer = null;
function toast(msg, action) {
  $$('.toast').forEach(t => t.remove());
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(msg)}</span>${action ? `<button>${esc(action.label)}</button>` : ''}`;
  if (action) el.querySelector('button').onclick = () => { el.remove(); action.run(); };
  document.body.appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.remove(), action ? 6000 : 2600);
}

/* Bottom sheet / dialog. Returns { el, body, close, setBody, setFoot }. */
function sheet(title, bodyHtml, opts = {}) {
  const scrim = document.createElement('div');
  scrim.className = 'scrim';
  scrim.innerHTML = `<div class="sheet ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}">
    <div class="sheet-head"><h2>${esc(title)}</h2>${opts.headExtra || ''}<button class="icon-btn" data-close aria-label="Close">${ic('close')}</button></div>
    <div class="sheet-body">${bodyHtml}</div>${opts.foot ? `<div class="sheet-foot">${opts.foot}</div>` : ''}</div>`;
  $('#layer').appendChild(scrim);
  document.body.style.overflow = 'hidden';
  const api = {
    el: scrim.firstElementChild,
    body: scrim.querySelector('.sheet-body'),
    close() { scrim.remove(); if (!$('#layer .scrim')) document.body.style.overflow = ''; if (opts.onClose) opts.onClose(); },
    setBody(h) { api.body.innerHTML = h; },
    setFoot(h) { let f = scrim.querySelector('.sheet-foot'); if (!f) { f = document.createElement('div'); f.className = 'sheet-foot'; api.el.appendChild(f); } f.innerHTML = h; }
  };
  scrim.addEventListener('mousedown', e => { if (e.target === scrim && !opts.sticky) api.close(); });
  scrim.addEventListener('click', e => { if (e.target.closest('[data-close]')) api.close(); });
  return api;
}
addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const lb = $('.lb'); if (lb) { lb.remove(); return; }
  const s = $$('#layer .scrim').pop(); if (s) s.querySelector('[data-close]').click();
});

function ask(title, msg, okLabel = 'OK', danger = false) {
  return new Promise(res => {
    let done = false;
    const s = sheet(title, `<p style="margin:0 0 4px">${msg}</p>`, {
      foot: `<button class="btn quiet" data-close>Cancel</button><button class="btn ${danger ? 'dark' : 'primary'}" data-ok>${esc(okLabel)}</button>`,
      onClose: () => { if (!done) res(false); }
    });
    s.el.querySelector('[data-ok]').onclick = () => { done = true; s.close(); res(true); };
  });
}

function lightbox(src) {
  const el = document.createElement('div');
  el.className = 'lb';
  el.innerHTML = src.startsWith('data:application/pdf') ? `<iframe src="${src}" title="Proof"></iframe>` : `<img src="${src}" alt="">`;
  el.onclick = () => el.remove();
  document.body.appendChild(el);
}

/* Read a photo, shrink it, return a data URL. PDFs are kept as they are (up to 3 MB). */
function readImage(file, max = 1400, q = 0.82) {
  return new Promise((res, rej) => {
    if (!file) return rej(new Error('No file'));
    if (file.type === 'application/pdf') {
      if (file.size > 3e6) return rej(new Error('PDF is larger than 3 MB'));
      const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(file); return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
      const g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('That photo could not be read. Try another one.')); };
    img.src = url;
  });
}
function pickFiles(accept = 'image/*', multiple = false) {
  return new Promise(res => {
    const i = document.createElement('input');
    i.type = 'file'; i.accept = accept; i.multiple = multiple;
    i.onchange = () => res([...i.files]);
    i.click();
  });
}
function download(name, content, type = 'text/plain') {
  const blob = content instanceof Blob ? content : new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function copyText(text, msg = 'Copied') {
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => toast(msg), () => fallbackCopy(text, msg));
  else fallbackCopy(text, msg);
}
function fallbackCopy(text, msg) {
  const t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
  document.body.appendChild(t); t.select();
  try { document.execCommand('copy'); toast(msg); } catch (e) { toast('Could not copy. Hold the text to select it.'); }
  t.remove();
}
function openWa(phone, text) {
  if (!phone) { copyText(text, 'No phone number saved, so the message was copied'); return; }
  window.open(RK.wa(phone, text), '_blank', 'noopener');
}
const mapsUrl = b => b.maps || (b.venue ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.venue) : '');

/* ---------- Domain ---------- */
const S = () => D.studio;
const clientOf = id => D.clients.find(c => c.id === id) || null;
const bookingOf = id => D.bookings.find(b => b.id === id) || null;
const nameOf = b => (clientOf(b.clientId) || {}).name || 'No name';
const firstName = n => String(n || '').split(' ')[0];
const paymentsOf = b => D.payments.filter(p => p.bookingId === b.id).sort((a, c) => (a.date || '').localeCompare(c.date || ''));
const durationOf = b => +b.durationMin || 60;
const endOf = b => b.start ? RK.m2t(RK.t2m(b.start) + durationOf(b)) : '';
const arriveOf = b => b.start ? RK.m2t(RK.t2m(b.start) - (+S().hours.prepMin || 0)) : '';
const leaveOf = b => b.start && +b.travelMin ? RK.m2t(RK.t2m(arriveOf(b)) - b.travelMin) : '';

function totalsOf(b) {
  const sub = (b.lines || []).reduce((s, l) => s + (+l.price || 0) * (+l.qty || 0), 0);
  const fees = (b.fees || []).reduce((s, f) => s + (+f.amount || 0), 0);
  const total = Math.max(0, sub + fees - (+b.discount || 0));
  let paid = 0, refunded = 0;
  D.payments.forEach(p => { if (p.bookingId !== b.id) return; if (p.kind === 'refund') refunded += +p.amount || 0; else paid += +p.amount || 0; });
  const net = paid - refunded;
  const deposit = b.depositMode === 'none' ? 0 : b.depositMode === 'amount' ? (+b.depositAmount || 0) : RK.round1000(total * (+b.depositPct || 0) / 100);
  const balance = b.status === 'cancelled' ? 0 : Math.max(0, total - net);
  return { sub, fees, total, paid, refunded, net, deposit, balance, depositPaid: deposit === 0 || net >= deposit, over: net > total };
}
/* pending = waiting for DP · booked = date held · done = the day has passed · cancelled */
function stateOf(b) {
  if (b.status === 'cancelled') return 'cancelled';
  if (b.date && b.date < today()) return 'done';
  return b.status === 'booked' ? 'booked' : 'pending';
}
function badgeOf(b) {
  const st = stateOf(b), t = totalsOf(b);
  if (st === 'cancelled') return '<span class="badge">Cancelled</span>';
  if (st === 'done') return t.balance > 0 ? `<span class="badge bad">Owes ${RK.rpShort(t.balance)}</span>` : '<span class="badge ok">Done · paid</span>';
  if (st === 'pending') return t.deposit > 0 ? '<span class="badge warn">Waiting for DP</span>' : '<span class="badge warn">To confirm</span>';
  return t.balance > 0 ? '<span class="badge rose">Booked</span>' : '<span class="badge ok">Booked · paid</span>';
}
const active = () => D.bookings.filter(b => b.status !== 'cancelled');
const onDate = iso => active().filter(b => b.date === iso).sort((a, c) => (a.start || '99').localeCompare(c.start || '99'));

/* Overlaps with other jobs on the same day. hard = times overlap, tight = gap smaller than the buffer. */
function clashesOf(b) {
  const out = { hard: [], tight: [], count: 0 };
  if (!b.date) return out;
  const others = active().filter(o => o.id !== b.id && o.date === b.date);
  out.count = others.length;
  if (!b.start) return out;
  const s = RK.t2m(b.start), e = s + durationOf(b), buf = +S().hours.bufferMin || 0;
  others.forEach(o => {
    if (!o.start) return;
    const os = RK.t2m(o.start), oe = os + durationOf(o);
    if (s < oe && os < e) out.hard.push(o);
    else if ((s >= oe ? s - oe : os - e) < buf) out.tight.push(o);
  });
  return out;
}

/* Busy times for the public page: dates and times only, never names or prices. */
function busyList() {
  return active().filter(b => b.date && b.date >= today()).map(b => b.start ? { date: b.date, start: b.start, end: endOf(b) } : { date: b.date });
}
function publishedData() {
  return { studio: clone(S()), busy: busyList(), publishedAt: new Date().toISOString() };
}

function payLines() {
  return (S().payment || []).filter(p => p.account || p.qr).map(p => `• ${p.type}${p.provider ? ' ' + p.provider : ''}${p.account ? ': ' + p.account : ''}${p.holder ? ' a.n. ' + p.holder : ''}${p.qr && !p.account ? ' (QR di gambar)' : ''}`).join('\n');
}

/* WhatsApp messages to clients, in Bahasa Indonesia */
const MSG = {
  askDp(b) {
    const t = totalsOf(b), c = clientOf(b.clientId) || {};
    return `Halo Kak ${firstName(c.name)} 🤍\nTerima kasih sudah booking ${S().profile.name} untuk ${b.occasion || 'makeup'} tanggal ${RK.fmtDate(b.date)}${b.start ? ' jam ' + tm(b.start) : ''}.\n\nTotal: ${rp(t.total)}\nDP untuk kunci tanggal: ${rp(t.deposit)}\n\nPembayaran ke:\n${payLines() || '(isi detail pembayaran di app)'}\n\nSetelah transfer, mohon kirim bukti ya Kak. Tanggal terkunci setelah DP diterima 🙏`;
  },
  dpReceived(b, amount) {
    const t = totalsOf(b), c = clientOf(b.clientId) || {};
    return `Halo Kak ${firstName(c.name)} 🤍\nDP ${rp(amount)} sudah aku terima, terima kasih! Tanggal ${RK.fmtDate(b.date)} sudah terkunci untuk Kakak.\n\nSisa pelunasan: ${rp(t.balance)}, paling lambat ${S().booking.balanceDue}.\nSampai ketemu di hari H!`;
  },
  balance(b) {
    const t = totalsOf(b), c = clientOf(b.clientId) || {};
    const past = b.date < today();
    return `Halo Kak ${firstName(c.name)} 🤍\n${past ? 'Terima kasih untuk makeup ' + (b.occasion || '') + ' tanggal ' + RK.fmtDate(b.date) + '.' : 'Pengingat untuk ' + (b.occasion || 'makeup') + ' tanggal ' + RK.fmtDate(b.date) + '.'}\nSisa pelunasan: ${rp(t.balance)}${past ? '' : ', paling lambat ' + S().booking.balanceDue}.\n\nPembayaran ke:\n${payLines() || '(isi detail pembayaran di app)'}\n\nTerima kasih Kak 🙏`;
  },
  h1(b) {
    const t = totalsOf(b), c = clientOf(b.clientId) || {};
    return `Halo Kak ${firstName(c.name)} 🤍\nSampai ketemu besok, ${RK.fmtDate(b.date)}!\n${b.start ? `Aku datang sekitar jam ${tm(arriveOf(b))} untuk mulai jam ${tm(b.start)}` : 'Mohon konfirmasi jam mulai ya'}${b.venue ? ' di ' + b.venue : ''}.\n\nMohon siapkan:\n• Wajah bersih tanpa makeup (pakai pelembap seperti biasa)\n• Tempat dengan cahaya terang, kursi, meja kecil dan stopkontak\n• Baju berkancing depan${t.balance > 0 ? `\n\nSisa pelunasan: ${rp(t.balance)}` : ''}\n\nTerima kasih!`;
  },
  h7(b) {
    const c = clientOf(b.clientId) || {};
    return `Halo Kak ${firstName(c.name)} 🤍\nSeminggu lagi acaranya (${RK.fmtDate(b.date)})! Boleh konfirmasi detail ini ya:\n• Jam harus siap\n• Alamat lengkap + share lokasi Google Maps\n• Jumlah wajah\n• Foto referensi look\n• Alergi atau kondisi kulit (kalau ada)\n\nTerima kasih Kak!`;
  },
  thanks(b) {
    const c = clientOf(b.clientId) || {};
    const ig = S().profile.instagram;
    return `Halo Kak ${firstName(c.name)} 🤍\nTerima kasih sudah mempercayakan makeup-nya ke ${S().profile.name}! Semoga acaranya lancar dan berkesan.\n\nKalau berkenan, boleh minta review singkat${ig ? ' atau tag @' + ig.replace('@', '') + ' di Instagram' : ''} ya Kak. Itu sangat membantu aku 🙏`;
  },
  cancelled(b, keep, refund) {
    const c = clientOf(b.clientId) || {};
    return `Halo Kak ${firstName(c.name)},\nBooking ${b.occasion || 'makeup'} tanggal ${RK.fmtDate(b.date)} sudah dibatalkan.${refund ? ` Pengembalian dana ${rp(refund)} akan aku proses.` : keep ? ' Sesuai kebijakan booking, DP tidak dapat dikembalikan.' : ''}\nTerima kasih atas pengertiannya 🙏`;
  }
};

/* ---------- Navigation ---------- */
const TABS = [
  ['today', 'Today'], ['calendar', 'Calendar'], ['bookings', 'Bookings'], ['clients', 'Clients'], ['money', 'Money'], ['studio', 'Studio']
];
const Screens = {};
let route = 'today';
let routeArg = '';

function go(r) { location.hash = r; }
function readHash() {
  const h = location.hash.replace('#', '') || 'today';
  const [r, ...rest] = h.split('/');
  route = Screens[r] ? r : 'today';
  routeArg = rest.join('/');
}

function needsCount() { return typeof needsList === 'function' ? needsList().length : 0; }

function renderShell() {
  const n = needsCount();
  const nav = TABS.map(([k, label]) => `<a href="#${k}" class="${route === k ? 'on' : ''}">${ic(k)}<span>${label}</span>${k === 'today' && n ? `<span class="count">${n}</span>` : ''}</a>`).join('');
  $('#app').innerHTML = `
  ${D.meta.sample ? `<div style="background:#3A2A2D;color:#fff;font-size:13px;text-align:center;padding:7px 12px">Sample studio: every client here is made up. <button class="btn sm" style="margin-left:6px;padding:3px 10px;background:none;color:#fff;border-color:#806A6D" data-act="clearSample">Clear and start mine</button></div>` : ''}
  <div class="topbar"><img src="assets/wordmark-dark.png" alt="by.reikaa"><span class="grow"></span><button class="icon-btn" data-act="search" aria-label="Search">${ic('search')}</button></div>
  <div class="shell">
    <aside class="side"><div class="brand"><img src="assets/wordmark-dark.png" alt="by.reikaa"><small>Studio</small></div>
      <nav class="nav">${nav}</nav><div class="spacer"></div>
      <button class="btn primary lg block" data-act="newBooking">${ic('plus')} New booking</button>
      <button class="btn quiet block" data-act="openPage" style="margin-top:6px">${ic('eye')} My booking page</button>
    </aside>
    <main class="main" id="screen"></main>
  </div>
  <nav class="tabbar">${nav}</nav>
  <button class="fab" data-act="newBooking" aria-label="New booking">+</button>`;
}

function render() {
  readHash();
  renderShell();
  const el = $('#screen');
  try { el.innerHTML = Screens[route](routeArg); }
  catch (e) { console.error(e); el.innerHTML = `<div class="card"><b>Something went wrong on this screen.</b><p class="muted">${esc(e.message)}</p></div>`; }
  if (Screens[route].after) Screens[route].after(el, routeArg);
}
function refresh() { save(); render(); }

/* ---------- Actions (data-act="name" anywhere in the app) ---------- */
const ACT = {};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const fn = ACT[el.dataset.act];
  if (fn) { e.preventDefault(); fn(el, e); }
});

ACT.newBooking = el => openBookingForm(null, { date: el.dataset.date || '', clientId: el.dataset.client || '' });
ACT.openBooking = el => openBookingDetail(el.dataset.id);
ACT.openClient = el => openClientDetail(el.dataset.id);
ACT.go = el => go(el.dataset.to);
ACT.openPage = () => previewPage();
ACT.search = () => openSearch();
ACT.wa = el => { const b = bookingOf(el.dataset.id); const c = b ? clientOf(b.clientId) : clientOf(el.dataset.client); const m = b && MSG[el.dataset.msg] ? MSG[el.dataset.msg](b) : ''; if (b && el.dataset.msg === 'thanks') { b.thanked = true; save(); } openWa(c && c.phone, m); if (route === 'today') setTimeout(render, 300); };
ACT.pay = el => openPaymentForm(el.dataset.id, el.dataset.kind);
ACT.clearSample = async () => {
  if (!await ask('Clear the sample studio?', 'All sample clients, bookings and money are removed. Your settings go back to the starting example, ready for your own details.', 'Clear sample', true)) return;
  D = blankData(); D.meta.started = true; refresh(); toast('Sample cleared. Your studio is ready.');
};
ACT.dismissChecklist = () => { D.meta.hideChecklist = true; refresh(); };

function openSearch() {
  const s = sheet('Search', `<div class="search">${ic('search')}<input id="q" placeholder="Name, phone, Instagram, venue or occasion" autocomplete="off"></div><div id="qr" class="list"></div>`);
  const inp = $('#q', s.el);
  const run = () => {
    const q = inp.value.trim().toLowerCase();
    if (!q) { $('#qr', s.el).innerHTML = '<p class="muted small">Type to search clients and bookings.</p>'; return; }
    const cs = D.clients.filter(c => [c.name, c.phone, c.ig].join(' ').toLowerCase().includes(q)).slice(0, 8);
    const bs = D.bookings.filter(b => [nameOf(b), b.occasion, b.venue, b.names].join(' ').toLowerCase().includes(q)).sort((a, c) => (c.date || '').localeCompare(a.date || '')).slice(0, 12);
    $('#qr', s.el).innerHTML = (cs.length ? '<div class="sec-title">Clients</div>' + cs.map(clientRow).join('') : '') + (bs.length ? '<div class="sec-title">Bookings</div>' + bs.map(bookingRow).join('') : '') || '<p class="muted">Nothing found.</p>';
  };
  inp.addEventListener('input', run); run(); setTimeout(() => inp.focus(), 50);
  s.el.addEventListener('click', e => { if (e.target.closest('[data-act]')) s.close(); });
}

function bookingRow(b) {
  const d = b.date ? RK.parse(b.date) : null;
  const t = totalsOf(b);
  return `<a class="li" data-act="openBooking" data-id="${b.id}" href="#">
    <div class="date-chip">${d ? `<b>${d.getDate()}</b><span>${RK.MONTHS.en[d.getMonth()].slice(0, 3)}</span>` : '<span>—</span>'}</div>
    <div class="body"><div class="t">${esc(nameOf(b))}${b.lines && b.lines.length > 0 && b.lines.reduce((s, l) => s + (+l.qty || 0), 0) > 1 ? ` <span class="muted small">· ${b.lines.filter(l => !RK.isAddon(S(), l.itemId)).reduce((s, l) => s + (+l.qty || 0), 0)} faces</span>` : ''}</div>
      <div class="s">${esc([b.occasion, b.start ? tm(b.start) + '–' + tm(endOf(b)) : 'No time yet', b.venue].filter(Boolean).join(' · '))}</div></div>
    <div class="r"><div class="num">${rp(t.total)}</div>${badgeOf(b)}</div></a>`;
}
function clientRow(c) {
  const bs = D.bookings.filter(b => b.clientId === c.id && b.status !== 'cancelled');
  const spent = bs.reduce((s, b) => s + totalsOf(b).net, 0);
  return `<a class="li" data-act="openClient" data-id="${c.id}" href="#"><span class="avatar">${esc(c.emoji || '🌸')}</span>
    <div class="body"><div class="t">${esc(c.name)} ${bs.length > 1 ? '<span class="badge rose">Returning</span>' : ''}</div><div class="s">${esc([c.phone, c.ig && '@' + c.ig.replace('@', '')].filter(Boolean).join(' · ') || 'No contact yet')}</div></div>
    <div class="r"><div class="num">${rp(spent)}</div><div class="small muted">${bs.length} booking${bs.length === 1 ? '' : 's'}</div></div></a>`;
}

/* ---------- Start ---------- */
const App = {
  async start() {
    await Store.open();
    const saved = await Store.get('data');
    D = saved ? upgrade(saved) : blankData();
    addEventListener('hashchange', render);
    if (!D.meta.started) { renderWelcome(); return; }
    render();
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }
};

function renderWelcome() {
  $('#app').innerHTML = `<div class="welcome">
    <img src="assets/wordmark-dark.png" alt="by.reikaa">
    <h1>Your studio, in one place</h1>
    <p>Bookings, clients, deposits, quotes, receipts and your money. It warns you before two jobs clash, and your booking page shows clients your free dates.</p>
    <p class="small">Everything is saved on this device only. Make a backup from Studio → Your data now and then.</p>
    <div class="stack">
      <button class="btn primary lg block" data-w="start">Set up my studio</button>
      <button class="btn lg block" data-w="sample">Look around with sample clients first</button>
      <button class="btn quiet block" data-w="restore">Restore from a backup file</button>
    </div></div>`;
  $('#app').onclick = async e => {
    const w = e.target.closest('[data-w]'); if (!w) return;
    $('#app').onclick = null;
    if (w.dataset.w === 'start') { D.meta.started = true; await flush(); go('today'); render(); }
    if (w.dataset.w === 'sample') { loadSample(); D.meta.started = true; await flush(); go('today'); render(); }
    if (w.dataset.w === 'restore') { $('#app').onclick = null; await restoreBackup(); if (!D.meta.started) renderWelcome(); }
  };
}
