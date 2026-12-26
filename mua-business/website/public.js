/* by.reikaa public page: profile, prices, portfolio and the booking request. */
(async function () {
  const { esc, rp } = RK;
  const T = {
    id: {
      navServices: 'Layanan', navPortfolio: 'Portfolio', navFaq: 'FAQ', book: 'Booking',
      comesToYou: 'Datang ke lokasimu', atStudio: 'Bisa di studio', replies: 'Balas via WhatsApp', area: 'Area',
      checkDates: 'Cek tanggal kosong', chat: 'Chat WhatsApp', about: 'Tentang', whatIDo: 'Yang aku kerjakan',
      perFace: '/ wajah', from: 'mulai', toConfirm: 'Dikonfirmasi', minutes: 'menit', hours: 'jam',
      addons: 'Tambahan', travel: 'Transport', included: 'Termasuk', priceNoteFull: 'Total lengkap (dengan transport, early call dan tanggal ramai) langsung terlihat saat kamu booking.',
      priceNoteGuide: 'Harga akhir tergantung gaya makeup, jumlah orang dan lokasi. Aku konfirmasi harganya sebelum kamu bayar apa pun.',
      portfolio: 'Portfolio', portfolioSub: 'Hasil makeup dari klien yang sudah setuju fotonya ditampilkan.', photoSoon: 'Foto segera hadir',
      how: 'Cara booking', step1: 'Pilih tanggal kosong', step1p: 'Lihat tanggal dan jam yang masih tersedia, lalu kirim permintaan.',
      step2: 'Dapatkan harga', step2p: 'Totalnya terlihat sebelum kamu kirim. Aku balas dan konfirmasi via WhatsApp.',
      step3: 'Bayar DP', step3p: 'Tanggalmu terkunci setelah DP diterima.',
      reviews: 'Kata klien', bookTitle: 'Booking', bookSub: 'Pilih layanan, tanggal dan jam. Permintaanmu terkirim lewat WhatsApp.',
      tab1: 'Layanan', tab2: 'Tanggal & jam', tab3: 'Detail', tab4: 'Kirim',
      s1h: 'Siapa yang di-makeup?', s1p: 'Pilih layanan dan jumlah wajah.', face: 'wajah', addonsH: 'Tambahan (opsional)',
      s2h: 'Pilih tanggal', s2p: 'Tanggal yang dicoret sudah penuh atau tidak tersedia.', prevMonth: 'Bulan sebelumnya', nextMonth: 'Bulan berikutnya',
      lFree: 'Tersedia', lSel: 'Dipilih', lNo: 'Tidak tersedia', lPeak: 'Tanggal ramai',
      readyBy: 'Harus siap jam (opsional)', readyHint: 'Misalnya jam akad atau jam foto. Aku sarankan jam mulai.', startTime: 'Jam mulai',
      noSlots: 'Tidak ada jam kosong yang cukup untuk layanan ini di tanggal ini. Coba tanggal lain atau kurangi jumlah wajah.',
      pickDateFirst: 'Pilih tanggal dulu untuk melihat jam yang tersedia.', earlyNote: 'Jam bergaris putus-putus = early call (ada biaya tambahan).', bestStart: 'Disarankan untuk siap jam',
      s3h: 'Detail kamu', name: 'Nama', contact: 'Nomor WhatsApp atau Instagram', contactHint: 'Contoh: 0812-3456-7890',
      occasion: 'Acara', occasionOther: 'Tulis acaranya', location: 'Lokasi', zone: 'Area / jarak', zonePick: 'Pilih area',
      address: 'Alamat atau nama venue', maps: 'Link Google Maps (opsional)', mapsHint: 'Bagikan lokasi dari Google Maps supaya aku tidak nyasar.',
      source: 'Tahu by.reikaa dari mana?', notes: 'Catatan (opsional)', notesHint: 'Jenis kulit, look yang diinginkan, hijab atau tidak, alergi…',
      hasPhotos: 'Aku punya foto referensi (dikirim di chat WhatsApp)',
      s4h: 'Cek dan kirim', s4p: 'Pastikan semua benar. Permintaan dikirim lewat WhatsApp.', terms: 'Kebijakan booking',
      agree: 'Aku sudah membaca dan setuju dengan kebijakan booking.', send: 'Kirim permintaan via WhatsApp',
      next: 'Lanjut', back: 'Kembali', summary: 'Ringkasan', nothing: 'Belum ada layanan yang dipilih.',
      total: 'Estimasi total', deposit: 'DP untuk kunci tanggal', plusConfirm: '+ biaya yang dikonfirmasi MUA', guideTotal: 'Mulai dari',
      date: 'Tanggal', time: 'Jam', services: 'Layanan',
      errService: 'Pilih minimal satu layanan.', errDate: 'Pilih tanggal dan jam mulai.', errName: 'Isi nama dan nomor WhatsApp/Instagram kamu.', errZone: 'Pilih area lokasi.', errAgree: 'Centang persetujuan sebelum mengirim.', errPhone: 'Nomor WhatsApp MUA belum diisi di app, jadi permintaan belum bisa dikirim.',
      sentH: 'Permintaan siap dikirim', sentP: 'WhatsApp sudah terbuka dengan pesanmu. Tekan kirim di WhatsApp ya. Tanggalmu terkunci setelah aku konfirmasi dan DP diterima.',
      notOpened: 'WhatsApp tidak terbuka?', openAgain: 'Buka WhatsApp lagi', copyMsg: 'Salin pesan', payH: 'Pembayaran DP (setelah dikonfirmasi)', copy: 'Salin', copied: 'Tersalin', newReq: 'Buat permintaan baru',
      faq: 'Pertanyaan', privacy: 'Privasi klien', termsLink: 'Kebijakan booking', made: 'Dibuat dengan cinta di Surabaya',
      sample: 'Ini contoh halaman. Ganti isi, harga dan foto di app studio, lalu terbitkan.', preview: 'Pratinjau dari app studio. Belum diterbitkan.',
      occasions: ['Wisuda', 'Lamaran', 'Akad', 'Resepsi', 'Kondangan', 'Photoshoot', 'Prewedding', 'Lainnya'],
      sources: ['Instagram', 'TikTok', 'Teman / keluarga', 'Pernah booking', 'Google', 'Lainnya'],
      faqs: [
        ['Area mana saja yang dilayani?', 'Surabaya dan sekitarnya. Biaya transport mengikuti zona jarak. Luar kota bisa, transport dan akomodasi ditanggung klien.'],
        ['Kapan tanggalku terkunci?', 'Setelah aku konfirmasi ketersediaan dan DP diterima. Sebelum DP masuk, tanggal masih bisa diambil klien lain.'],
        ['Bisa reschedule?', 'Bisa 1x jika diajukan minimal 14 hari sebelum acara dan tanggal baru masih tersedia.'],
        ['Apa yang perlu disiapkan?', 'Wajah bersih tanpa makeup (pakai pelembap seperti biasa), tempat dengan cahaya terang, kursi, meja kecil dan stopkontak. Pakai baju berkancing depan.'],
        ['Kalau punya alergi atau kulit sensitif?', 'Beri tahu aku sebelum hari H. Patch test bisa dilakukan atas permintaan.']
      ],
      privacyBody: '<p>Data yang kamu kirim (nama, kontak, tanggal, lokasi dan catatan) hanya dipakai oleh by.reikaa untuk mengurus booking-mu.</p><ul><li>Tidak dijual dan tidak dibagikan ke pihak lain.</li><li>Halaman ini tidak menyimpan datamu. Pesan dikirim langsung lewat WhatsApp-mu sendiri.</li><li>Tidak pernah meminta nomor KTP. Info kesehatan seperti alergi dicatat hanya jika kamu setuju.</li><li>Foto hasil makeup hanya ditampilkan di portfolio jika kamu setuju.</li><li>Kamu bisa minta datamu dilihat, diperbaiki atau dihapus kapan saja via WhatsApp.</li></ul>',
      close: 'Tutup'
    },
    en: {
      navServices: 'Services', navPortfolio: 'Portfolio', navFaq: 'FAQ', book: 'Book',
      comesToYou: 'Comes to you', atStudio: 'Studio available', replies: 'Replies on WhatsApp', area: 'Area',
      checkDates: 'Check my dates', chat: 'Chat on WhatsApp', about: 'About', whatIDo: 'What I do',
      perFace: '/ face', from: 'from', toConfirm: 'To confirm', minutes: 'min', hours: 'hrs',
      addons: 'Add-ons', travel: 'Travel', included: 'Included', priceNoteFull: 'Your full total (with travel, early call and busy dates) shows when you book.',
      priceNoteGuide: 'The final price depends on the makeup style, number of people and location. I confirm it before you pay anything.',
      portfolio: 'Portfolio', portfolioSub: 'Work from clients who agreed to have their photos shown.', photoSoon: 'Photos coming soon',
      how: 'How booking works', step1: 'Pick a free day', step1p: 'See the dates and times still open, then send a request.',
      step2: 'Get your price', step2p: 'You see the total before you send. I reply and confirm on WhatsApp.',
      step3: 'Pay the deposit', step3p: 'Your date is held once the deposit is received.',
      reviews: 'Kind words', bookTitle: 'Book', bookSub: 'Pick your services, date and time. Your request goes out on WhatsApp.',
      tab1: 'Services', tab2: 'Date & time', tab3: 'Details', tab4: 'Send',
      s1h: 'Who is getting ready?', s1p: 'Choose the services and the number of faces.', face: 'face(s)', addonsH: 'Add-ons (optional)',
      s2h: 'Pick a date', s2p: 'Crossed-out dates are full or not available.', prevMonth: 'Previous month', nextMonth: 'Next month',
      lFree: 'Available', lSel: 'Selected', lNo: 'Not available', lPeak: 'Busy date',
      readyBy: 'Must be ready by (optional)', readyHint: 'For example the akad or photo time. I suggest a start time.', startTime: 'Start time',
      noSlots: 'No free time on this date is long enough for these services. Try another date or fewer faces.',
      pickDateFirst: 'Pick a date first to see the open times.', earlyNote: 'Dashed times are early call (extra fee).', bestStart: 'Suggested to be ready by',
      s3h: 'Your details', name: 'Name', contact: 'WhatsApp number or Instagram', contactHint: 'For example: 0812-3456-7890',
      occasion: 'Occasion', occasionOther: 'Type the occasion', location: 'Location', zone: 'Area / distance', zonePick: 'Choose an area',
      address: 'Address or venue name', maps: 'Google Maps link (optional)', mapsHint: 'Share the pin from Google Maps so I find the exact spot.',
      source: 'How did you find by.reikaa?', notes: 'Notes (optional)', notesHint: 'Skin type, the look you want, hijab or not, allergies…',
      hasPhotos: 'I have reference photos (I will send them on WhatsApp)',
      s4h: 'Check and send', s4p: 'Make sure everything is right. The request goes out on WhatsApp.', terms: 'Booking terms',
      agree: 'I have read and agree to the booking terms.', send: 'Send request on WhatsApp',
      next: 'Next', back: 'Back', summary: 'Summary', nothing: 'No services chosen yet.',
      total: 'Estimated total', deposit: 'Deposit to hold the date', plusConfirm: '+ fees the artist confirms', guideTotal: 'From',
      date: 'Date', time: 'Time', services: 'Services',
      errService: 'Choose at least one service.', errDate: 'Choose a date and a start time.', errName: 'Add your name and WhatsApp/Instagram.', errZone: 'Choose the location area.', errAgree: 'Tick the box to agree before sending.', errPhone: 'The artist has not added a WhatsApp number yet, so the request cannot be sent.',
      sentH: 'Your request is ready', sentP: 'WhatsApp is open with your message. Tap send in WhatsApp. Your date is held once I confirm and the deposit is received.',
      notOpened: 'WhatsApp did not open?', openAgain: 'Open WhatsApp again', copyMsg: 'Copy message', payH: 'Deposit payment (after confirmation)', copy: 'Copy', copied: 'Copied', newReq: 'Start a new request',
      faq: 'Questions', privacy: 'Client privacy', termsLink: 'Booking terms', made: 'Made with love in Surabaya',
      sample: 'This is a sample page. Change the text, prices and photos in the studio app, then publish.', preview: 'Preview from the studio app. Not published yet.',
      occasions: ['Graduation', 'Engagement', 'Akad', 'Reception', 'Party', 'Photoshoot', 'Prewedding', 'Other'],
      sources: ['Instagram', 'TikTok', 'Friends / family', 'Booked before', 'Google', 'Other'],
      faqs: [
        ['Which areas do you cover?', 'Surabaya and nearby. Travel fees follow distance zones. Out of town is possible, with travel and stay paid by the client.'],
        ['When is my date held?', 'Once I confirm I am free and the deposit is received. Until then, another client can still take the date.'],
        ['Can I reschedule?', 'Once, if you ask at least 14 days before the event and the new date is free.'],
        ['What should I prepare?', 'A clean face with no makeup (moisturiser as usual), a bright spot, a chair, a small table and a power socket. Wear a front-button top.'],
        ['What if I have allergies or sensitive skin?', 'Tell me before the day. A patch test is possible on request.']
      ],
      privacyBody: '<p>What you send (name, contact, date, location and notes) is used only by by.reikaa to handle your booking.</p><ul><li>Never sold or shared with anyone else.</li><li>This page does not store your details. The message goes straight from your own WhatsApp.</li><li>No ID card numbers, ever. Health details such as allergies are noted only if you agree.</li><li>Photos of your makeup are shown in the portfolio only if you agree.</li><li>Ask on WhatsApp at any time to see, correct or delete your details.</li></ul>',
      close: 'Close'
    }
  };

  const ICON = {
    ig: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>',
    tt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-1.8-2.5V9.8a5.7 5.7 0 1 0 4.9 5.6V9.1a7.3 7.3 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6z"/></svg>',
    wa: document.querySelector('#fab svg').outerHTML,
    pin: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>'
  };

  const data = await RK.loadPublished();
  const S = data.studio;
  const busy = data.busy || [];
  const P = S.profile;
  let lang = 'id';
  try { lang = localStorage.getItem('rk.lang') || 'id'; } catch (e) { /* ignore */ }
  if (new URLSearchParams(location.search).get('lang') === 'en') lang = 'en';
  const t = k => T[lang][k];
  const loc = v => v && typeof v === 'object' ? (v[lang] || v.id || v.en || '') : (v || '');
  const fullPrice = S.booking.priceMode === 'full';

  document.documentElement.dataset.theme = P.theme || 'rose';
  document.getElementById('logo').src = P.theme === 'cocoa' ? 'assets/wordmark-white.png' : 'assets/wordmark-dark.png';
  if (P.name && P.name !== 'by.reikaa') document.querySelector('.logo').innerHTML = '<span class="logo-text">' + esc(P.name) + '</span>';
  document.title = P.name + ' · ' + P.role + ' ' + P.city;

  /* Booking state (draft kept on this device only) */
  const blank = () => ({ step: 1, items: {}, date: '', start: '', ready: '', zoneId: '', name: '', contact: '', occasion: '', occasionOther: '', address: '', maps: '', source: '', notes: '', photos: false, agree: false, month: '', sent: '' });
  let B = blank();
  try { const d = JSON.parse(localStorage.getItem('rk.draft') || 'null'); if (d) B = Object.assign(blank(), d, { agree: false, sent: '' }); } catch (e) { /* ignore */ }
  const saveDraft = () => { try { localStorage.setItem('rk.draft', JSON.stringify(B)); } catch (e) { /* ignore */ } };
  const items = () => Object.entries(B.items).filter(([, q]) => q > 0).map(([id, qty]) => ({ id, qty }));
  const calc = () => RK.calc(S, { date: B.date, start: B.start, items: items(), zoneId: B.zoneId });

  const gallery = (P.gallery || []).filter(Boolean);
  const lbList = [P.cover, ...gallery].filter(Boolean);

  function priceLabel(s) {
    const p = RK.fromPrice(s);
    if (p == null) return '<span class="price">' + t('toConfirm') + '</span>';
    return '<span class="price">' + (fullPrice ? '' : '<small>' + t('from') + ' </small>') + rp(p) + ' <small>' + t('perFace') + '</small></span>';
  }
  const dur = m => m >= 60 ? (Math.round(m / 6) / 10).toString().replace('.', lang === 'id' ? ',' : '.') + ' ' + t('hours') : m + ' ' + t('minutes');

  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = t(el.dataset.t); });
    document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    const banner = document.getElementById('banner');
    banner.innerHTML = data.preview ? '<div class="banner">' + t('preview') + '</div>' : data.sample ? '<div class="banner">' + t('sample') + '</div>' : '';

    const shown = S.services.filter(s => s.show !== false);
    const chips = [
      P.comesToYou && '<li>' + ICON.pin + t('comesToYou') + '</li>',
      P.studio && '<li>' + t('atStudio') + '</li>',
      P.whatsapp && '<li>' + t('replies') + '</li>',
      '<li>' + t('area') + ': ' + esc(P.city) + '</li>'
    ].filter(Boolean).join('');
    const coverInner = P.cover ? '<img src="' + esc(P.cover) + '" alt="' + esc(P.name) + '">' : '<div class="placeholder-art"><img src="assets/monogram-dark.png" alt=""><span>' + t('photoSoon') + '</span></div>';

    document.getElementById('main').innerHTML = `
    <section class="hero"><div class="wrap">
      <div>
        <div class="eyebrow">${esc(P.role)} · ${esc(P.city)}</div>
        <h1>${esc(loc(P.tagline))}<span class="dot">.</span></h1>
        <p class="lead">${esc(loc(P.bio)).split('. ')[0]}.</p>
        <ul class="chips">${chips}</ul>
        <div class="cta">
          <a class="btn primary" href="#booking">${t('checkDates')}</a>
          ${P.whatsapp ? `<a class="btn ghost" href="${RK.wa(P.whatsapp)}" target="_blank" rel="noopener">${t('chat')}</a>` : ''}
        </div>
      </div>
      <button class="cover" data-lb="0" ${P.cover ? '' : 'disabled'} aria-label="${esc(P.name)}">${coverInner}</button>
    </div></section>

    <section class="about reveal"><div class="wrap">
      <img class="mono" src="${P.theme === 'cocoa' ? 'assets/monogram-white.png' : 'assets/monogram-dark.png'}" alt="">
      <div><div class="eyebrow">${t('about')}</div><p>${esc(loc(P.bio))}</p></div>
    </div></section>

    <section id="services" class="reveal"><div class="wrap">
      <div class="sec-head"><div class="eyebrow">${t('navServices')}</div><h2>${t('whatIDo')}</h2></div>
      <div class="svc-grid">${shown.map(s => `
        <article class="svc"><h3>${esc(s.name)}</h3>${s.desc ? `<p>${esc(s.desc)}</p>` : ''}${priceLabel(s)}<span class="dur">± ${dur(+s.minutes || 60)} ${t('perFace')}</span></article>`).join('')}
      </div>
      <div class="extras">
        ${S.addons.length ? `<div class="box"><h3>${t('addons')}</h3><ul>${S.addons.map(a => `<li><span>${esc(a.name)}</span><span>${a.price == null || a.price === '' ? t('toConfirm') : '+' + rp(a.price)}</span></li>`).join('')}</ul></div>` : ''}
        ${S.zones.length ? `<div class="box"><h3>${t('travel')}</h3><ul>${S.zones.map(z => `<li><span>${esc(z.name)}</span><span>${z.fee == null || z.fee === '' ? t('toConfirm') : +z.fee === 0 ? t('included') : '+' + rp(z.fee)}</span></li>`).join('')}
          ${+S.extras.earlyPerFace ? `<li><span>Early call &lt; ${RK.fmtTime(S.extras.earlyBefore)}</span><span>+${rp(S.extras.earlyPerFace)} ${t('perFace')}</span></li>` : ''}</ul></div>` : ''}
      </div>
      <p class="note">${fullPrice ? t('priceNoteFull') : t('priceNoteGuide')}</p>
    </div></section>

    <section id="portfolio" class="reveal" ${!gallery.length && !data.sample && !data.preview ? 'hidden' : ''}><div class="wrap">
      <div class="sec-head"><div class="eyebrow">${t('portfolio')}</div><h2>${t('portfolio')}</h2><p class="muted">${t('portfolioSub')}</p></div>
      <div class="gallery">${gallery.length ? gallery.map((g, i) => `<button data-lb="${lbList.indexOf(g)}"><img src="${esc(g)}" alt="${t('portfolio')} ${i + 1}" loading="lazy"></button>`).join('')
        : Array.from({ length: 6 }, () => `<button disabled><div class="ph">${t('photoSoon')}</div></button>`).join('')}</div>
    </div></section>

    <section class="reveal"><div class="wrap">
      <div class="sec-head"><div class="eyebrow">${t('book')}</div><h2>${t('how')}</h2></div>
      <ul class="steps"><li><h3>${t('step1')}</h3><p>${t('step1p')}</p></li><li><h3>${t('step2')}</h3><p>${t('step2p')}</p></li><li><h3>${t('step3')}</h3><p>${t('step3p')}</p></li></ul>
    </div></section>

    ${S.reviews.length ? `<section class="reveal"><div class="wrap">
      <div class="sec-head"><div class="eyebrow">${t('reviews')}</div><h2>${t('reviews')}</h2></div>
      <div class="reviews">${S.reviews.map(r => `<figure class="review"><blockquote>“${esc(r.text)}”</blockquote><cite>${esc(r.name)}${r.occasion ? ' · ' + esc(r.occasion) : ''}</cite></figure>`).join('')}</div>
    </div></section>` : ''}

    <section id="booking" class="booking"><div class="wrap">
      <div class="sec-head"><div class="eyebrow">${t('bookTitle')}</div><h2>${t('checkDates')}</h2><p class="muted">${t('bookSub')}</p></div>
      <div class="bk"><div id="bk-main"></div><aside class="summary" id="bk-sum"></aside></div>
    </div></section>

    <section id="faq" class="faq reveal"><div class="wrap">
      <div class="sec-head"><div class="eyebrow">FAQ</div><h2>${t('faq')}</h2></div>
      ${t('faqs').map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}
      <details><summary>${t('termsLink')}</summary><p>${esc(S.booking.terms)}</p></details>
    </div></section>`;

    document.getElementById('footer').innerHTML = `
      <div><img src="${P.theme === 'cocoa' ? 'assets/wordmark-white.png' : 'assets/wordmark-dark.png'}" alt="${esc(P.name)}" style="height:26px;width:auto;margin-bottom:8px"><small>${esc(P.role)} · ${esc(P.city)} · ${t('made')}</small></div>
      <div class="social">
        ${P.instagram ? `<a href="https://instagram.com/${esc(P.instagram.replace('@', ''))}" target="_blank" rel="noopener" aria-label="Instagram">${ICON.ig}</a>` : ''}
        ${P.tiktok ? `<a href="https://tiktok.com/@${esc(P.tiktok.replace('@', ''))}" target="_blank" rel="noopener" aria-label="TikTok">${ICON.tt}</a>` : ''}
        ${P.whatsapp ? `<a href="${RK.wa(P.whatsapp)}" target="_blank" rel="noopener" aria-label="WhatsApp">${ICON.wa}</a>` : ''}
      </div>
      <div style="display:flex;gap:16px"><button class="linkish" data-modal="privacy">${t('privacy')}</button><button class="linkish" data-modal="terms">${t('termsLink')}</button></div>`;

    const fab = document.getElementById('fab');
    fab.hidden = !P.whatsapp;
    if (P.whatsapp) fab.href = RK.wa(P.whatsapp);
    renderBooking();
    observeReveal();
  }

  /* ---------- Booking wizard ---------- */
  function stepper(id, q) {
    return `<div class="stepper"><button data-dec="${id}" ${q ? '' : 'disabled'} aria-label="−">−</button><output>${q}</output><button data-inc="${id}" aria-label="+">+</button></div>`;
  }

  function renderBooking() {
    const main = document.getElementById('bk-main');
    if (!main) return;
    if (B.sent) { main.innerHTML = sentView(); renderSummary(); return; }
    const tabs = [1, 2, 3, 4].map(n => `<button data-go="${n}" class="${B.step === n ? 'on' : ''} ${n < B.step ? 'done' : ''}">${n}. ${t('tab' + n)}</button>`).join('');
    let body = '';
    if (B.step === 1) body = step1();
    if (B.step === 2) body = step2();
    if (B.step === 3) body = step3();
    if (B.step === 4) body = step4();
    main.innerHTML = `<div class="bk-tabs">${tabs}</div><div class="panel">${body}<div class="err" id="bk-err" role="alert"></div>
      <div class="nav-row">${B.step > 1 ? `<button class="btn ghost" data-go="${B.step - 1}">${t('back')}</button>` : '<span></span>'}
      ${B.step < 4 ? `<button class="btn dark" data-next>${t('next')}</button>` : `<button class="btn primary" data-send>${t('send')}</button>`}</div></div>`;
    renderSummary();
  }

  function step1() {
    const shown = S.services.filter(s => s.show !== false);
    return `<h3>${t('s1h')}</h3><p class="muted">${t('s1p')}</p>
      ${shown.map(s => `<div class="item-row"><div class="info"><b>${esc(s.name)}</b><span>${RK.fromPrice(s) == null ? t('toConfirm') : (fullPrice ? '' : t('from') + ' ') + rp(s.price) + ' ' + t('perFace')}</span></div>${stepper(s.id, B.items[s.id] || 0)}</div>`).join('')}
      ${S.addons.length ? `<div class="sub-h">${t('addonsH')}</div>` + S.addons.map(a => `<div class="item-row"><div class="info"><b>${esc(a.name)}</b><span>${a.price == null || a.price === '' ? t('toConfirm') : '+' + rp(a.price) + ' ' + t('perFace')}</span></div>${stepper(a.id, B.items[a.id] || 0)}</div>`).join('') : ''}`;
  }

  function monthGrid() {
    const today = RK.today();
    const m = B.month || (B.date ? B.date.slice(0, 7) : today.slice(0, 7));
    const first = RK.parse(m + '-01');
    const minMonth = today.slice(0, 7), maxMonth = RK.addMonths(today, +S.hours.maxMonths || 12).slice(0, 7);
    const daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
    let cells = RK.DAYS[lang].map(d => `<div class="dow">${d.slice(0, lang === 'id' ? 3 : 2)}</div>`).join('');
    for (let i = 0; i < first.getDay(); i++) cells += '<span></span>';
    const mins = calc().minutes || 60;
    for (let d = 1; d <= daysIn; d++) {
      const iso = m + '-' + RK.pad(d);
      const info = RK.dayInfo(S, busy, iso, today);
      let open = info.open && RK.slots(S, busy, iso, mins).length > 0;
      const cls = info.status === 'past' ? 'past' : open ? 'free' : 'no';
      cells += `<button class="${cls} ${info.peak && open ? 'peak' : ''} ${B.date === iso ? 'sel' : ''}" ${open ? `data-date="${iso}"` : 'disabled'} aria-label="${RK.fmtDate(iso, lang)}${open ? '' : ' · ' + t('lNo')}">${d}</button>`;
    }
    return `<div class="cal-head"><button class="icon-btn" data-month="${RK.addMonths(m + '-01', -1).slice(0, 7)}" ${m <= minMonth ? 'disabled' : ''} aria-label="${t('prevMonth')}">‹</button>
      <b>${RK.MONTHS[lang][first.getMonth()]} ${first.getFullYear()}</b>
      <button class="icon-btn" data-month="${RK.addMonths(m + '-01', 1).slice(0, 7)}" ${m >= maxMonth ? 'disabled' : ''} aria-label="${t('nextMonth')}">›</button></div>
      <div class="cal">${cells}</div>
      <div class="legend"><span><i></i>${t('lFree')}</span><span><i class="l-sel"></i>${t('lSel')}</span><span><i class="l-no"></i>${t('lNo')}</span>${(S.extras.peak || []).length ? `<span><i class="l-peak"></i>${t('lPeak')}</span>` : ''}</div>`;
  }

  function bestStart(slots, mins) {
    if (!B.ready) return null;
    const target = RK.t2m(B.ready) - mins;
    const fit = slots.filter(s => RK.t2m(s) <= target);
    return fit.length ? fit[fit.length - 1] : null;
  }

  function step2() {
    const mins = calc().minutes || 60;
    let times = `<p class="muted small">${t('pickDateFirst')}</p>`;
    if (B.date) {
      const slots = RK.slots(S, busy, B.date, mins);
      const best = bestStart(slots, mins);
      const early = RK.t2m(S.extras.earlyBefore);
      times = slots.length ? `<div class="slots">${slots.map(s => `<button data-start="${s}" class="${B.start === s ? 'sel' : ''} ${+S.extras.earlyPerFace && RK.t2m(s) < early ? 'early' : ''} ${best === s ? 'best' : ''}">${RK.fmtTime(s)}</button>`).join('')}</div>
        ${best ? `<p class="small muted">${t('bestStart')} ${RK.fmtTime(B.ready)}: <b>${RK.fmtTime(best)}</b></p>` : ''}
        ${+S.extras.earlyPerFace && RK.t2m(slots[0]) < early ? `<p class="small muted">${t('earlyNote')}</p>` : ''}`
        : `<p class="muted small">${t('noSlots')}</p>`;
    }
    return `<h3>${t('s2h')}</h3><p class="muted">${t('s2p')}</p>${monthGrid()}
      <div class="sub-h">${B.date ? RK.fmtDate(B.date, lang) : t('time')}</div>
      <div class="field" style="max-width:260px;margin-top:8px"><label for="f-ready">${t('readyBy')}</label><input id="f-ready" type="time" value="${esc(B.ready)}" step="900"><span class="hint">${t('readyHint')}</span></div>
      <div class="lbl" style="font-size:14px;font-weight:500">${t('startTime')}</div>${times}`;
  }

  function step3() {
    const occ = t('occasions');
    const known = occ.includes(B.occasion);
    return `<h3>${t('s3h')}</h3><p class="muted"></p>
      <div class="two"><div class="field"><label for="f-name">${t('name')}</label><input id="f-name" data-f="name" autocomplete="name" value="${esc(B.name)}"></div>
      <div class="field"><label for="f-contact">${t('contact')}</label><input id="f-contact" data-f="contact" inputmode="tel" autocomplete="tel" placeholder="${t('contactHint')}" value="${esc(B.contact)}"></div></div>
      <div class="field"><span class="lbl">${t('occasion')}</span><div class="choice" data-choice="occasion">${occ.map(o => `<button type="button" class="${B.occasion === o ? 'sel' : ''}" data-val="${esc(o)}">${esc(o)}</button>`).join('')}</div>
        ${B.occasion === occ[occ.length - 1] || (B.occasion && !known) ? `<input data-f="occasionOther" placeholder="${t('occasionOther')}" value="${esc(B.occasionOther)}" aria-label="${t('occasionOther')}">` : ''}</div>
      <div class="field"><label for="f-zone">${t('zone')}</label><select id="f-zone" data-f="zoneId"><option value="">${t('zonePick')}</option>${S.zones.map(z => `<option value="${z.id}" ${B.zoneId === z.id ? 'selected' : ''}>${esc(z.name)}${z.fee == null || z.fee === '' ? ' · ' + t('toConfirm') : +z.fee ? ' · +' + rp(z.fee) : ''}</option>`).join('')}</select></div>
      <div class="field"><label for="f-addr">${t('address')}</label><input id="f-addr" data-f="address" autocomplete="street-address" value="${esc(B.address)}"></div>
      <div class="field"><label for="f-maps">${t('maps')}</label><input id="f-maps" data-f="maps" inputmode="url" value="${esc(B.maps)}" placeholder="https://maps.app.goo.gl/…"><span class="hint">${t('mapsHint')}</span></div>
      <div class="field"><span class="lbl">${t('source')}</span><div class="choice" data-choice="source">${t('sources').map(o => `<button type="button" class="${B.source === o ? 'sel' : ''}" data-val="${esc(o)}">${esc(o)}</button>`).join('')}</div></div>
      <div class="field"><label for="f-notes">${t('notes')}</label><textarea id="f-notes" data-f="notes" placeholder="${t('notesHint')}">${esc(B.notes)}</textarea></div>
      <label class="check"><input type="checkbox" data-f="photos" ${B.photos ? 'checked' : ''}> ${t('hasPhotos')}</label>`;
  }

  function occasionText() {
    const occ = t('occasions');
    return B.occasion === occ[occ.length - 1] ? (B.occasionOther || B.occasion) : B.occasion;
  }

  function step4() {
    const c = calc();
    const zone = S.zones.find(z => z.id === B.zoneId);
    return `<h3>${t('s4h')}</h3><p class="muted">${t('s4p')}</p>
      <dl class="review-list">
        <dt>${t('name')}</dt><dd>${esc(B.name)} · ${esc(B.contact)}</dd>
        <dt>${t('occasion')}</dt><dd>${esc(occasionText() || '—')}</dd>
        <dt>${t('date')}</dt><dd>${RK.fmtDate(B.date, lang)} · ${RK.fmtTime(B.start)}${B.ready ? ' (' + t('readyBy').split(' (')[0].toLowerCase() + ' ' + RK.fmtTime(B.ready) + ')' : ''}</dd>
        <dt>${t('services')}</dt><dd>${c.rows.map(r => esc(r.label) + ' × ' + r.qty).join('<br>')}</dd>
        <dt>${t('location')}</dt><dd>${esc(zone ? zone.name : '')}${B.address ? '<br>' + esc(B.address) : ''}</dd>
        ${B.notes ? `<dt>${t('notes').split(' (')[0]}</dt><dd>${esc(B.notes)}</dd>` : ''}
      </dl>
      <div class="lbl" style="font-weight:500;font-size:14px">${t('terms')}</div>
      <div class="terms-box">${esc(S.booking.terms)}</div>
      <label class="check"><input type="checkbox" data-f="agree" ${B.agree ? 'checked' : ''}> ${t('agree')}</label>`;
  }

  function renderSummary() {
    const el = document.getElementById('bk-sum');
    const c = calc();
    let html = `<h3>${t('summary')}</h3>`;
    if (!c.rows.length) html += `<p class="sum-empty">${t('nothing')}</p>`;
    else {
      if (B.date) html += `<div class="small muted">${RK.fmtDate(B.date, lang)}${B.start ? ' · ' + RK.fmtTime(B.start) : ''}</div>`;
      html += '<ul class="sum-list">' + c.rows.map(r => `<li><span>${esc(r.label)} × ${r.qty}</span><span>${fullPrice ? (r.amount == null ? t('toConfirm') : rp(r.amount)) : ''}</span></li>`).join('');
      if (fullPrice) html += c.extras.map(e => `<li><span>${esc(e.label)}</span><span>${e.amount == null ? t('toConfirm') : rp(e.amount)}</span></li>`).join('');
      html += '</ul>';
      if (fullPrice) {
        html += `<div class="sum-total"><span>${t('total')}</span><b>${rp(c.total)}</b></div>`;
        if (c.toConfirm) html += `<div class="small muted">${t('plusConfirm')}</div>`;
        if (c.depositPct) html += `<div class="sum-dep"><span>${t('deposit')} (${c.depositPct}%)</span><b>${rp(c.deposit)}</b></div>`;
      } else {
        html += `<div class="sum-total"><span>${t('guideTotal')}</span><b>${rp(c.services)}</b></div><div class="small muted">${t('priceNoteGuide')}</div>`;
      }
    }
    el.innerHTML = html;
    const bar = document.getElementById('mbar');
    bar.innerHTML = `<div>${c.rows.length ? (fullPrice ? t('total') : t('guideTotal')) : t('nothing')}<b>${c.rows.length ? rp(fullPrice ? c.total : c.services) : ''}</b></div><a class="btn primary sm" href="#booking">${B.sent ? t('book') : B.step < 4 ? t('next') : t('send')}</a>`;
  }

  function sentView() {
    const pays = (S.payment || []).filter(p => p.account || p.qr);
    return `<div class="panel sent"><div class="tick">✓</div><h3>${t('sentH')}</h3><p class="muted">${t('sentP')}</p>
      <p class="small muted">${t('notOpened')}</p>
      <div class="cta" style="justify-content:center"><a class="btn primary" href="${RK.wa(P.whatsapp, B.sent)}" target="_blank" rel="noopener">${t('openAgain')}</a><button class="btn ghost" data-copy-msg>${t('copyMsg')}</button></div>
      ${pays.length ? `<div class="pay-card"><b>${t('payH')}</b>${pays.map(p => `
        <div class="row"><span>${esc(p.type)}${p.provider ? ' · ' + esc(p.provider) : ''}${p.holder ? '<br><span class="muted small">a.n. ' + esc(p.holder) + '</span>' : ''}</span>${p.account ? `<span><b>${esc(p.account)}</b> <button class="copy" data-copy="${esc(p.account)}">${t('copy')}</button></span>` : ''}</div>
        ${p.qr ? `<img class="qr" src="${esc(p.qr)}" alt="QR" data-zoom="${esc(p.qr)}">` : ''}`).join('')}</div>` : ''}
      <button class="btn ghost sm" data-reset>${t('newReq')}</button></div>`;
  }

  function validate(step) {
    const c = calc();
    if (step >= 1 && !c.rows.some(r => !r.addon)) return t('errService');
    if (step >= 2 && (!B.date || !B.start)) return t('errDate');
    if (step >= 3 && (!B.name.trim() || !B.contact.trim())) return t('errName');
    if (step >= 3 && S.zones.length && !B.zoneId) return t('errZone');
    if (step >= 4 && !B.agree) return t('errAgree');
    return '';
  }
  function showErr(msg) { const e = document.getElementById('bk-err'); if (e) e.textContent = msg; }

  function goStep(n) {
    for (let s = 1; s < n; s++) { const e = validate(s); if (e) { B.step = s; renderBooking(); showErr(e); return; } }
    B.step = n; saveDraft(); renderBooking();
    document.getElementById('booking').scrollIntoView({ block: 'start' });
  }

  function send() {
    const e = validate(4);
    if (e) return showErr(e);
    if (!P.whatsapp) return showErr(t('errPhone'));
    const c = calc();
    const msg = RK.requestMessage(S, Object.assign({}, B, { occasion: occasionText() }), c, lang);
    B.sent = msg; saveDraft();
    window.open(RK.wa(P.whatsapp, msg), '_blank', 'noopener');
    renderBooking();
  }

  /* ---------- Events ---------- */
  document.addEventListener('click', ev => {
    const el = ev.target.closest('button, a');
    if (!el) return;
    const d = el.dataset;
    if (d.lang) { lang = d.lang; try { localStorage.setItem('rk.lang', lang); } catch (e) { /* ignore */ } render(); return; }
    if (d.inc || d.dec) {
      const id = d.inc || d.dec;
      B.items[id] = Math.max(0, Math.min(20, (B.items[id] || 0) + (d.inc ? 1 : -1)));
      if (B.start && B.date && !RK.slots(S, busy, B.date, calc().minutes).includes(B.start)) B.start = '';
      saveDraft(); renderBooking(); return;
    }
    if (d.go) { const n = +d.go; if (n < B.step) { B.step = n; saveDraft(); renderBooking(); } else goStep(n); return; }
    if (d.next !== undefined) { const e = validate(B.step); if (e) showErr(e); else goStep(B.step + 1); return; }
    if (d.send !== undefined) { send(); return; }
    if (d.month) { B.month = d.month; renderBooking(); return; }
    if (d.date) { B.date = d.date; B.start = ''; saveDraft(); renderBooking(); return; }
    if (d.start) { B.start = d.start; saveDraft(); renderBooking(); return; }
    if (d.val !== undefined) { const key = el.parentElement.dataset.choice; B[key] = B[key] === d.val ? '' : d.val; saveDraft(); renderBooking(); return; }
    if (d.reset !== undefined) { B = blank(); saveDraft(); renderBooking(); return; }
    if (d.copy) { copy(d.copy); return; }
    if (d.copyMsg !== undefined) { copy(B.sent); return; }
    if (d.lb !== undefined && lbList.length) { openLb(+d.lb); return; }
    if (d.modal) { openModal(d.modal); return; }
  });
  document.addEventListener('click', ev => { const z = ev.target.closest('[data-zoom]'); if (z) { lbOverride = [z.dataset.zoom]; openLb(0); } });
  document.addEventListener('input', ev => {
    const f = ev.target.dataset.f;
    if (f) { B[f] = ev.target.type === 'checkbox' ? ev.target.checked : ev.target.value; saveDraft(); if (f === 'zoneId' || f === 'agree') renderSummary(); }
    if (ev.target.id === 'f-ready') { B.ready = ev.target.value; saveDraft(); }
  });
  document.addEventListener('change', ev => { if (ev.target.id === 'f-ready') { B.ready = ev.target.value; saveDraft(); renderBooking(); } });

  function copy(text) {
    const done = () => toast(t('copied'));
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => toast(text));
    else toast(text);
  }
  let toastTimer;
  function toast(msg) { const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2200); }

  /* Lightbox */
  const lb = document.getElementById('lb');
  let lbI = 0, lbOverride = null;
  const lbItems = () => lbOverride || lbList;
  function openLb(i) { lbI = i; lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); showLb(); }
  function showLb() { const l = lbItems(); lb.querySelector('img').src = l[lbI]; lb.querySelector('.count').textContent = l.length > 1 ? (lbI + 1) + ' / ' + l.length : ''; lb.querySelector('.prev').hidden = lb.querySelector('.next').hidden = l.length < 2; }
  function closeLb() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lbOverride = null; }
  function stepLb(n) { const l = lbItems(); lbI = (lbI + n + l.length) % l.length; showLb(); }
  lb.addEventListener('click', e => { if (e.target.classList.contains('x') || e.target === lb) closeLb(); if (e.target.classList.contains('prev')) stepLb(-1); if (e.target.classList.contains('next')) stepLb(1); });
  let tx = null;
  lb.addEventListener('touchstart', e => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) stepLb(dx < 0 ? 1 : -1); tx = null; });
  document.addEventListener('keydown', e => {
    if (lb.classList.contains('open')) { if (e.key === 'Escape') closeLb(); if (e.key === 'ArrowRight') stepLb(1); if (e.key === 'ArrowLeft') stepLb(-1); }
    if (e.key === 'Escape') modal.classList.remove('open');
  });

  /* Modal */
  const modal = document.getElementById('modal');
  function openModal(kind) {
    const body = kind === 'privacy' ? `<h3>${t('privacy')}</h3>${t('privacyBody')}` : `<h3>${t('termsLink')}</h3><p style="white-space:pre-line">${esc(S.booking.terms)}</p>`;
    modal.querySelector('.card').innerHTML = body + `<button class="btn dark" data-close style="margin-top:12px">${t('close')}</button>`;
    modal.classList.add('open');
  }
  modal.addEventListener('click', e => { if (e.target === modal || e.target.dataset.close !== undefined) modal.classList.remove('open'); });

  /* Header, mobile bar, reveal */
  addEventListener('scroll', () => document.getElementById('top').classList.toggle('scrolled', scrollY > 10), { passive: true });
  const bk = () => document.getElementById('booking');
  const io = new IntersectionObserver(es => es.forEach(e => { document.getElementById('mbar').classList.toggle('show', e.isIntersecting); document.body.classList.toggle('bar-on', e.isIntersecting); }), { threshold: 0.05 });
  function observeReveal() {
    io.disconnect(); if (bk()) io.observe(bk());
    const ro = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(el => ro.observe(el));
  }

  render();
})();
