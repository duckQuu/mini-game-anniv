/* by.reikaa — shared logic for the public booking page (index.html) and the studio app (app.html).
   Prices, free dates and the WhatsApp request message are worked out here, so both pages always agree. */
(function () {
  const RK = {};

  /* ---------- Default studio (example values: change them in the app → Studio) ---------- */
  RK.DEFAULT_STUDIO = {
    profile: {
      name: 'by.reikaa',
      role: 'Makeup Artist',
      city: 'Surabaya',
      tagline: { id: 'Makeup yang tetap terlihat seperti kamu', en: 'Makeup that still looks like you' },
      bio: {
        id: 'Aku melayani makeup wisuda, lamaran, akad, kondangan dan photoshoot di Surabaya dan sekitarnya. Aku datang tepat waktu dengan alat yang bersih, dan tampilan yang direncanakan untuk wajah, baju dan acaramu.',
        en: 'I do makeup for graduations, engagements, weddings, parties and photoshoots around Surabaya. I arrive on time with clean tools, and a look planned around your face, your outfit and your day.'
      },
      comesToYou: true,
      studio: false,
      studioAddress: '',
      whatsapp: '',
      instagram: 'by.reikaa',
      tiktok: '',
      cover: '',
      gallery: [],
      theme: 'rose'
    },
    services: [
      { id: 's-wisuda', name: 'Wisuda / Graduation', desc: 'Natural atau soft glam, tahan seharian.', price: 350000, minutes: 90, show: true },
      { id: 's-party', name: 'Kondangan / Party', desc: 'Glam untuk tamu undangan dan acara malam.', price: 400000, minutes: 90, show: true },
      { id: 's-shoot', name: 'Photoshoot / Content', desc: 'Makeup kamera-ready untuk foto dan video.', price: 450000, minutes: 90, show: true },
      { id: 's-lamaran', name: 'Lamaran / Engagement', desc: 'Termasuk konsultasi look sebelum hari H.', price: 750000, minutes: 120, show: true },
      { id: 's-akad', name: 'Bridal Akad', desc: 'Makeup pengantin untuk akad nikah.', price: 1500000, minutes: 150, show: true },
      { id: 's-akad-resepsi', name: 'Bridal Akad + Resepsi', desc: 'Termasuk retouch dan standby antar acara.', price: 2500000, minutes: 240, show: true },
      { id: 's-family', name: 'Keluarga / Bridesmaid', desc: 'Per wajah, minimal 3 wajah di satu lokasi.', price: 300000, minutes: 60, show: true },
      { id: 's-lesson', name: 'Private Makeup Class', desc: 'Belajar makeup harian 1-on-1, 2,5 jam.', price: 600000, minutes: 150, show: true }
    ],
    addons: [
      { id: 'a-hijab', name: 'Hijab styling', price: 75000, minutes: 20 },
      { id: 'a-hair', name: 'Hairdo', price: 100000, minutes: 30 },
      { id: 'a-lash', name: 'Bulu mata premium', price: 35000, minutes: 0 }
    ],
    zones: [
      { id: 'z1', name: 'Zona 1 · sampai 10 km', fee: 0 },
      { id: 'z2', name: 'Zona 2 · 10–25 km', fee: 50000 },
      { id: 'z3', name: 'Zona 3 · lebih dari 25 km', fee: 100000 },
      { id: 'z4', name: 'Luar kota', fee: null }
    ],
    extras: {
      earlyBefore: '05:00',
      earlyPerFace: 100000,
      peak: [] // { id, from:'YYYY-MM-DD', to:'YYYY-MM-DD', label, pct }
    },
    hours: {
      days: [0, 1, 2, 3, 4, 5, 6], // 0 = Sunday
      start: '04:00',
      end: '20:00',
      step: 30,
      maxJobs: 3,
      bufferMin: 60,
      prepMin: 30,
      minNoticeDays: 1,
      maxMonths: 12
    },
    blocked: [], // { id, from, to, note }
    booking: {
      priceMode: 'full', // 'full' = clients see the full total · 'guide' = clients see "from" prices only
      depositPct: 50,
      balanceDue: 'sebelum makeup dimulai',
      terms: 'Tanggal baru terkunci setelah DP diterima.\nDP 50% dari total biaya, tidak dapat dikembalikan.\nPelunasan paling lambat sebelum makeup dimulai.\n1x reschedule jika diajukan minimal 14 hari sebelum acara.\nEarly call (mulai sebelum 05.00) dikenakan biaya tambahan per wajah.\nParkir dan tol ditanggung klien.\nMohon informasikan alergi atau kondisi kulit sebelum hari H.'
    },
    payment: [
      { id: 'p1', type: 'Transfer bank', provider: 'BCA', account: '', holder: '', qr: '' }
    ],
    reviews: [],
    docs: { look: 'clean', quotePrefix: 'Q', receiptPrefix: 'R', footer: 'Terima kasih sudah memilih by.reikaa 🤍' }
  };

  /* ---------- Small helpers ---------- */
  RK.uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  RK.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  RK.rp = n => (n == null || isNaN(n)) ? '—' : 'Rp ' + Math.round(n).toLocaleString('id-ID');
  RK.rpShort = n => {
    if (n == null) return '—';
    if (n >= 1e6) return 'Rp ' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' jt';
    if (n >= 1e3) return 'Rp ' + Math.round(n / 1e3) + 'rb';
    return 'Rp ' + n;
  };
  RK.round1000 = n => Math.round((n || 0) / 1000) * 1000;
  RK.pad = n => String(n).padStart(2, '0');
  RK.iso = d => d.getFullYear() + '-' + RK.pad(d.getMonth() + 1) + '-' + RK.pad(d.getDate());
  RK.parse = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  RK.today = () => RK.iso(new Date());
  RK.addDays = (iso, n) => { const d = RK.parse(iso); d.setDate(d.getDate() + n); return RK.iso(d); };
  RK.addMonths = (iso, n) => { const d = RK.parse(iso); d.setMonth(d.getMonth() + n); return RK.iso(d); };
  RK.daysBetween = (a, b) => Math.round((RK.parse(b) - RK.parse(a)) / 864e5);
  RK.t2m = t => { if (!t) return null; const [h, m] = String(t).split(':').map(Number); return h * 60 + (m || 0); };
  RK.m2t = m => { m = ((m % 1440) + 1440) % 1440; return RK.pad(Math.floor(m / 60)) + ':' + RK.pad(m % 60); };
  RK.fmtTime = t => t ? t.replace(':', '.') : '';

  RK.DAYS = {
    id: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
    en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
  };
  RK.MONTHS = {
    id: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
  };
  RK.fmtDate = (iso, lang = 'id', o = {}) => {
    if (!iso) return '';
    const d = RK.parse(iso);
    const mon = RK.MONTHS[lang][d.getMonth()];
    let s = d.getDate() + ' ' + (o.short ? mon.slice(0, 3) : mon);
    if (o.year !== false) s += ' ' + d.getFullYear();
    if (o.weekday !== false) s = (o.short ? RK.DAYS[lang][d.getDay()].slice(0, 3) : RK.DAYS[lang][d.getDay()]) + ', ' + s;
    return s;
  };

  RK.findItem = (studio, id) => studio.services.find(s => s.id === id) || studio.addons.find(a => a.id === id) || null;
  RK.isAddon = (studio, id) => studio.addons.some(a => a.id === id);

  /* ---------- Price ----------
     req = { date, start, items:[{ id, qty }], zoneId }
     Returns rows, auto extras (travel, early call, busy-day), total, deposit, faces and minutes. */
  RK.calc = (studio, req) => {
    const rows = [];
    let services = 0, faces = 0, minutes = 0, toConfirm = false;
    (req.items || []).forEach(it => {
      const item = RK.findItem(studio, it.id);
      const qty = Math.max(0, +it.qty || 0);
      if (!item || !qty) return;
      const addon = RK.isAddon(studio, it.id);
      const unit = item.price == null || item.price === '' ? null : +item.price;
      if (unit == null) toConfirm = true;
      const amount = unit == null ? null : unit * qty;
      rows.push({ id: item.id, label: item.name, qty, unit, amount, addon });
      services += amount || 0;
      if (!addon) faces += qty;
      minutes += (+item.minutes || 0) * qty;
    });
    const extras = [];
    const zone = studio.zones.find(z => z.id === req.zoneId);
    if (zone) {
      if (zone.fee == null || zone.fee === '') { toConfirm = true; extras.push({ kind: 'travel', label: 'Transport · ' + zone.name, amount: null }); }
      else if (+zone.fee > 0) extras.push({ kind: 'travel', label: 'Transport · ' + zone.name, amount: +zone.fee });
    }
    const ex = studio.extras || {};
    if (req.start && ex.earlyBefore && +ex.earlyPerFace > 0 && faces > 0 && RK.t2m(req.start) < RK.t2m(ex.earlyBefore)) {
      extras.push({ kind: 'early', label: 'Early call (sebelum ' + RK.fmtTime(ex.earlyBefore) + ') × ' + faces, amount: +ex.earlyPerFace * faces });
    }
    const peak = req.date && RK.peakOn(studio, req.date);
    if (peak && +peak.pct > 0 && services > 0) {
      extras.push({ kind: 'peak', label: (peak.label || 'Tanggal ramai') + ' +' + peak.pct + '%', amount: RK.round1000(services * peak.pct / 100) });
    }
    const total = services + extras.reduce((s, e) => s + (e.amount || 0), 0);
    const pct = +(studio.booking && studio.booking.depositPct) || 0;
    return { rows, extras, services, total, toConfirm, faces, minutes, deposit: RK.round1000(total * pct / 100), depositPct: pct };
  };

  RK.fromPrice = svc => svc.price == null || svc.price === '' ? null : +svc.price;

  /* ---------- Dates and times ---------- */
  RK.peakOn = (studio, iso) => ((studio.extras && studio.extras.peak) || []).find(p => p.from && iso >= p.from && iso <= (p.to || p.from)) || null;
  RK.blockedOn = (studio, iso) => (studio.blocked || []).find(b => b.from && iso >= b.from && iso <= (b.to || b.from)) || null;

  /* busy = [{ date, start, end }] (no client details). Returns the status of one day. */
  RK.dayInfo = (studio, busy, iso, todayIso = RK.today()) => {
    const h = studio.hours;
    const peak = RK.peakOn(studio, iso);
    const jobs = (busy || []).filter(b => b.date === iso);
    let status = 'free';
    if (iso < todayIso) status = 'past';
    else if (RK.daysBetween(todayIso, iso) < (+h.minNoticeDays || 0)) status = 'soon';
    else if (iso > RK.addMonths(todayIso, +h.maxMonths || 12)) status = 'far';
    else if (RK.blockedOn(studio, iso)) status = 'blocked';
    else if (!h.days.includes(RK.parse(iso).getDay())) status = 'off';
    else if (jobs.length >= (+h.maxJobs || 99) || jobs.some(j => j.allDay)) status = 'full';
    return { status, peak, jobs: jobs.length, open: status === 'free' };
  };

  /* Start times that fit `minutes` without touching another job (with the buffer between jobs). */
  RK.slots = (studio, busy, iso, minutes) => {
    const h = studio.hours;
    const step = +h.step || 30, buf = +h.bufferMin || 0;
    const from = RK.t2m(h.start), to = RK.t2m(h.end);
    const dur = Math.max(30, minutes || 60);
    const jobs = (busy || []).filter(b => b.date === iso && b.start);
    const out = [];
    for (let s = from; s + dur <= to; s += step) {
      const e = s + dur;
      const ok = jobs.every(j => { const js = RK.t2m(j.start), je = RK.t2m(j.end) || js + 90; return e + buf <= js || s >= je + buf; });
      if (ok) out.push(RK.m2t(s));
    }
    return out;
  };

  /* ---------- WhatsApp ---------- */
  RK.normPhone = p => {
    let d = String(p || '').replace(/[^\d+]/g, '');
    if (d.startsWith('+')) d = d.slice(1);
    if (d.startsWith('0')) d = '62' + d.slice(1);
    if (d.startsWith('8')) d = '62' + d;
    return d;
  };
  RK.wa = (phone, text) => 'https://wa.me/' + RK.normPhone(phone) + (text ? '?text=' + encodeURIComponent(text) : '');

  /* The labels in the booking request. The studio app reads these back to fill a booking. */
  RK.REQ_LABELS = {
    id: { title: 'Permintaan Booking', name: 'Nama', contact: 'Kontak', occasion: 'Acara', date: 'Tanggal', start: 'Jam mulai', ready: 'Siap jam', services: 'Layanan', location: 'Lokasi', address: 'Alamat', maps: 'Maps', source: 'Tahu dari', notes: 'Catatan', total: 'Estimasi total', deposit: 'DP', ref: 'Ref', hello: 'Halo Kak! Aku mau booking makeup 🤍', ask: 'Mohon konfirmasi ketersediaan dan info pembayaran DP ya. Terima kasih!', toConfirm: 'dikonfirmasi MUA', photos: 'Foto referensi aku kirim di chat ini ya.' },
    en: { title: 'Booking Request', name: 'Name', contact: 'Contact', occasion: 'Occasion', date: 'Date', start: 'Start time', ready: 'Ready by', services: 'Services', location: 'Location', address: 'Address', maps: 'Maps', source: 'Found via', notes: 'Notes', total: 'Estimated total', deposit: 'Deposit', ref: 'Ref', hello: 'Hi! I would like to book a makeup session 🤍', ask: 'Please confirm if you are available and share the deposit payment details. Thank you!', toConfirm: 'to be confirmed', photos: 'I will send my reference photos in this chat.' }
  };

  RK.requestMessage = (studio, f, c, lang = 'id') => {
    const L = RK.REQ_LABELS[lang];
    const zone = studio.zones.find(z => z.id === f.zoneId);
    const lines = [L.hello, '', '— ' + studio.profile.name + ' · ' + L.title + ' —'];
    lines.push(L.name + ': ' + f.name);
    lines.push(L.contact + ': ' + f.contact);
    if (f.occasion) lines.push(L.occasion + ': ' + f.occasion);
    lines.push(L.date + ': ' + RK.fmtDate(f.date, lang));
    if (f.start) lines.push(L.start + ': ' + RK.fmtTime(f.start));
    if (f.ready) lines.push(L.ready + ': ' + RK.fmtTime(f.ready));
    lines.push(L.services + ':');
    c.rows.forEach(r => lines.push('• ' + r.label + ' × ' + r.qty + (studio.booking.priceMode === 'full' ? ' — ' + (r.amount == null ? L.toConfirm : RK.rp(r.amount)) : '')));
    if (studio.booking.priceMode === 'full') c.extras.forEach(e => lines.push('• ' + e.label + ' — ' + (e.amount == null ? L.toConfirm : RK.rp(e.amount))));
    if (zone) lines.push(L.location + ': ' + zone.name);
    if (f.address) lines.push(L.address + ': ' + f.address);
    if (f.maps) lines.push(L.maps + ': ' + f.maps);
    if (f.source) lines.push(L.source + ': ' + f.source);
    if (f.notes) lines.push(L.notes + ': ' + f.notes.replace(/\n+/g, ' '));
    if (studio.booking.priceMode === 'full') {
      lines.push(L.total + ': ' + RK.rp(c.total) + (c.toConfirm ? ' + ' + L.toConfirm : ''));
      if (c.depositPct) lines.push(L.deposit + ' ' + c.depositPct + '%: ' + RK.rp(c.deposit));
    }
    if (f.photos) lines.push('', L.photos);
    lines.push('', L.ask);
    const code = [f.date.replace(/-/g, ''), (f.start || '').replace(':', ''), (f.ready || '').replace(':', ''), f.zoneId || '', c.rows.map(r => r.id + '*' + r.qty).join('.')].join('/');
    lines.push(L.ref + ': RK/' + code);
    return lines.join('\n');
  };

  /* ---------- Published data (studio.json) ---------- */
  RK.loadPublished = async () => {
    const q = new URLSearchParams(location.search);
    if (q.has('preview')) {
      try { const p = JSON.parse(localStorage.getItem('rk.preview') || 'null'); if (p) return Object.assign(p, { preview: true }); } catch (e) { /* ignore */ }
    }
    try {
      const r = await fetch('studio.json?v=' + Date.now(), { cache: 'no-store' });
      if (r.ok) return await r.json();
    } catch (e) { /* opened as a file, or offline */ }
    return { studio: JSON.parse(JSON.stringify(RK.DEFAULT_STUDIO)), busy: [], sample: true };
  };

  window.RK = RK;
})();
