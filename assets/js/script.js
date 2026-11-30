'use strict';
const select = s => document.querySelector(s), selectAll = s => [...document.querySelectorAll(s)];
const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));
const getClaimById = id => CLAIMS.find(c => c.id === id), claimUrl = c => 'hasil-verifikasi.html?id=' + encodeURIComponent(c.id);
const formatDate = c => c.date ? new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
}).format(new Date(c.date)) : 'Tanggal belum tersedia';
const statusBadge = c => `<span class="tag ${c.status === 'VALID' ? 'valid' : c.status === 'TIDAK VALID' ? 'invalid' : 'uncertain'}">${c.status === 'VALID' ? '✓' : c.status === 'TIDAK VALID' ? '⚠' : 'ⓘ'} ${escapeHtml(c.status)}</span>`;
const claimMeta = c => `<div class="claim-meta">${statusBadge(c)}<span class="category-tag">${escapeHtml(c.category)}</span></div>`;
const categories = ['Semua Kategori', 'Kesehatan', 'Teknologi & AI', 'Sosial & Kebijakan', 'Lingkungan & Sains', 'Pendidikan'];
const normalizeText = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

function matchScore(claim, query) {
    const terms = normalizeText(query).split(' ').filter(Boolean);
    const searchableText = normalizeText(claim.title + ' ' + claim.keywords + ' ' + claim.category);
    const title = normalizeText(claim.title);

    if (!terms.length) return 1;

    let score = 0;
    let matched = 0;
    for (const term of terms) {
        if (searchableText.includes(term)) {
            matched++;
            score += title.includes(term) ? 3 : 1;
        }
    }

    if (matched < Math.max(1, Math.ceil(terms.length * 0.6))) return 0;
    return score + (title.includes(normalizeText(query)) ? 5 : 0);
}

function searchClaims(query, category, sort) {
    const results = CLAIMS.filter(claim => {
        const matchesCategory = category === categories[0] || claim.group === category;
        return matchesCategory && matchScore(claim, query) > 0;
    });

    return results.sort((a, b) => {
        if (sort === 'az') return a.title.localeCompare(b.title, 'id');
        if (sort === 'old') return (a.date || '9999').localeCompare(b.date || '9999');
        if (sort === 'new') return (b.date || '').localeCompare(a.date || '');
        return matchScore(b, query) - matchScore(a, query) || (b.date || '').localeCompare(a.date || '');
    });
}

function renderFilters(container, selected, onSelect) {
    container.innerHTML = categories.map(category => `<button type="button" class="filter ${selected === category ? 'active' : ''}" aria-pressed="${selected === category}" data-category="${escapeHtml(category)}">${escapeHtml(category)}</button>`).join('');
    container.querySelectorAll('button').forEach(button => button.onclick = () => onSelect(button.dataset.category));
}

function emptyResults() {
    return '<div class="empty"><h3>Belum ada klaim yang cocok</h3><p>Coba kata kunci lain atau pilih Semua Kategori. Anda juga dapat mengajukan klaim baru.</p><button class="btn btn-primary" data-dialog="report">Laporkan Klaim</button></div>';
}
let timer;

function notify(s) {
    const el = select('#notice');
    el.textContent = s;
    el.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => el.hidden = true, 4000);
}

function saveLocal(key, val) {
    try {
        localStorage.setItem(key, JSON.stringify(val));
        return true;
    }
    catch {
        return false;
    }
}

function readLocal(key, def) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? def;
    }
    catch {
        return def;
    }
}

function initHome() {
    if (!select('#homeClaims')) return;
    select('#homeClaims').innerHTML = ['sirsak', 'ktp', 'gula', 'meteor'].map(getClaimById).map(c => `<div class="col-md-6"><article class="white-panel home-card h-100">${claimMeta(c)}<h3>${escapeHtml(c.title)}</h3><a class="wide-link" href="${claimUrl(c)}">Lihat Peta Bukti Lengkap <span>→</span></a></article></div>`).join('');
    const saved = readLocal('cekyuk-checklist', []);
    const boxes = selectAll('[data-check]');
    function update() {
        const selected = boxes.filter(b => b.checked).map(b => b.dataset.check);
        select('#checkProgress').textContent = `${selected.length} dari 4 langkah selesai`;
        saveLocal('cekyuk-checklist', selected);
    }
    boxes.forEach(b => {
        b.checked = saved.includes(b.dataset.check);
        b.addEventListener('change', update);
    });
    update();
}

function initCatalog() {
    if (!select('#catalogGrid')) return;
    let category = categories[0], page = 1;
    const queryInput = select('#catalogQuery'), sort = select('#sortCatalog');
    sort.value = 'new';
    // Enam klaim per halaman.
    function render() {
        renderFilters(select('#catalogFilters'), category, claim => {
            category = claim;
            page = 1;
            render();
        });
        const results = searchClaims(queryInput.value, category, sort.value), totalPages = Math.max(1, Math.ceil(results.length / 6));
        page = Math.min(page, totalPages);
        const start = (page - 1) * 6, visibleClaims = results.slice(start, start + 6);
        select('#catalogCount').textContent = `Menampilkan ${visibleClaims.length} dari ${results.length} entri yang cocok · Bebas akses tanpa registrasi · Data prototipe`;
        select('#catalogGrid').innerHTML = visibleClaims.length ? visibleClaims.map(claim => `<div class="col-sm-6 col-lg-4"><article class="white-panel catalog-card h-100">${claimMeta(claim)}${claim.image ? `<img src="assets/images/${escapeHtml(claim.image)}" alt="Ilustrasi topik ${escapeHtml(claim.category)}">` : '<div class="image-placeholder" aria-hidden="true">⌕</div>'}<h3>“${escapeHtml(claim.title)}”</h3><div class="bottom"><span>${formatDate(claim)}</span><a class="btn btn-soft btn-sm" href="${claimUrl(claim)}">Buka Telaah →</a></div></article></div>`).join('') : `<div class="col-12">${emptyResults()}</div>`;
        select('#pageInfo').textContent = `Menampilkan ${visibleClaims.length ? start + 1 : 0}–${start + visibleClaims.length} dari ${results.length} klaim · Halaman ${page} dari ${totalPages}`;
        select('#pagination').innerHTML = `<button class="btn btn-soft" data-page-no="${page - 1}" ${page === 1 ? 'disabled' : ''} aria-label="Sebelumnya">‹</button>` + Array.from({ length: totalPages }, (_, i) => `<button class="btn ${page === i + 1 ? 'btn-primary' : 'btn-soft'}" data-page-no="${i + 1}" ${page === i + 1 ? 'aria-current="page"' : ''}>${i + 1}</button>`).join('') + `<button class="btn btn-soft" data-page-no="${page + 1}" ${page === totalPages ? 'disabled' : ''} aria-label="Berikutnya">›</button>`;
        select('#pagination').querySelectorAll('button:not(:disabled)').forEach(button => button.onclick = () => {
            page = Number(button.dataset.pageNo);
            render();
            select('#catalogCount').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
    queryInput.addEventListener('input', () => {
        page = 1;
        render();
    });
    sort.onchange = () => {
        page = 1;
        render();
    };
    select('#resetCatalog').onclick = () => {
        queryInput.value = '';
        category = categories[0];
        sort.value = 'new';
        page = 1;
        render();
    };
    render();
}

function initSearch() {
    if (!select('#searchResults')) return;
    let category = categories[0];
    const input = select('#resultQuery'), sort = select('#sortSearch');
    input.value = new URLSearchParams(location.search).get('q') || '';
    function render() {
        renderFilters(select('#searchFilters'), category, claim => {
            category = claim;
            render();
        });
        const results = searchClaims(input.value, category, sort.value);
        select('#searchCount').textContent = `${results.length} Hasil Verifikasi Ditemukan`;
        select('#searchResults').innerHTML = results.length ? results.map(claim => `<article class="white-panel result-card"><div class="claim-meta">${statusBadge(claim)}<small>Diperiksa: ${formatDate(claim)} · ${escapeHtml(claim.category)}</small></div><h2>“${escapeHtml(claim.title)}”</h2><div class="summary"><h3>Ringkasan Bukti</h3><p>${escapeHtml(claim.summary || 'Klaim tercantum dalam rancangan CekYuk. Rincian bukti dan tautan sumber belum disertakan.')}</p></div><div class="bottom"><small>${claim.id === 'garam' ? '<span class="source-bubbles"><span>P</span><span>K</span><span>W</span></span> 4 contoh sumber pada rancangan' : 'Rincian sumber belum tersedia'}</small><a class="btn btn-primary" href="${claimUrl(claim)}">Lihat analisis &amp; peta bukti →</a></div></article>`).join('') : emptyResults();
    }
    select('#resultSearch').onsubmit = e => {
        e.preventDefault();
        category = categories[0];
        try {
            history.replaceState(null, '', '?q=' + encodeURIComponent(input.value));
        }
        catch { }
        render();
    };
    sort.onchange = render;
    input.addEventListener('search', render);
    render();
}
const sources = {
    perki: {
        label: 'Sanggahan Medis',
        title: 'Perhimpunan Dokter Spesialis Kardiovaskular Indonesia (PERKI)',
        score: '98%',
        sub: 'Otoritas Medis Spesialis · Ref #PKI-24',
        detail: 'PDF menampilkan PERKI sebagai sumber sanggahan. Dokumen spesifik dan tautan rujukan tidak disertakan. Angka 98% pada peta dan 96/100 pada analisis adalah contoh yang tidak memiliki metodologi terlampir.'
    },
    journal: {
        label: 'Jurnal Peer-Reviewed',
        title: 'Publikasi Klinis PubMed (2022)',
        score: '95%',
        sub: 'DOI: 10.1016/j.jnutr (belum lengkap)',
        detail: 'Rancangan menyebut publikasi klinis tahun 2022, tetapi tidak memberikan judul, penulis atau DOI lengkap. Tidak dapat ditelusuri sebagai artikel tertentu.'
    },
    origin: {
        label: 'Narasi Asal / Pseudosains',
        title: 'Video Pendek Media Sosial (142K Shares)',
        score: '12%',
        sub: 'Afiliasi Toko Suplemen · TikTok/FB',
        detail: 'Contoh narasi asal dari frame PDF. Identitas akun, tautan video dan jumlah pembagian tidak didukung data yang bisa diperiksa.'
    },
    gov: {
        label: 'Regulasi Pemerintah',
        title: 'Pedoman Gizi Nasional Kemenkes RI',
        score: '99%',
        sub: 'Permenkes No. 30/2013',
        detail: 'Rancangan menyebut Permenkes No. 30/2013. Tautan dokumen serta kaitannya dengan klaim belum disertakan. Skor pada rancangan bukan hasil pengukuran.'
    }
};
let currentClaim;

function evidenceNode(id) {
    const s = sources[id];
    return `<button class="node" data-dialog="source:${id}"><div class="d-flex justify-content-between gap-1"><span class="tag-source ${id === 'origin' ? 'text-warning-dark' : id === 'gov' ? 'teal' : 'blue'}">${s.label}</span><small>Kredibilitas: ${s.score}*</small></div><h3>${s.title}</h3><small>${s.sub} ↗</small></button>`;
}

function initVerification() {
    if (!select('#verifyContent')) return;
    const id = new URLSearchParams(location.search).get('id') || 'garam';
    currentClaim = getClaimById(id);
    if (!currentClaim) {
        select('#verifyContent').innerHTML = `<section class="section band"><div class="wrap">${emptyResults()}<a href="jelajahi-klaim.html" class="btn btn-soft mt-3">Kembali ke Katalog</a></div></section>`;
    }
    else {
        const claim = currentClaim, isSalt = claim.id === 'garam';
        select('#verifyID').textContent = isSalt ? 'ID Verifikasi: #CY-2024-089' : 'ID Demo: ' + claim.id.toUpperCase();
        document.title = 'CekYuk — ' + claim.title;
        select('#verifyContent').innerHTML = `<section class="verify-section band"><div class="wrap"><article class="white-panel"><div class="claim-meta mb-3"><span class="category-tag">${escapeHtml(claim.category)}</span>${statusBadge(claim)}</div><div class="claim-heading"><div class="claim-left"><span class="eyebrow">Pernyataan Klaim Yang Dianalisis:</span><h1>“${escapeHtml(claim.title)}”</h1></div>${isSalt ? '<div class="certainty"><div class="d-flex justify-content-between"><span>Tingkat Kepastian Konsensus*</span><strong class="blue">98%</strong></div><div class="progress mt-2" role="progressbar" aria-label="Contoh skor rancangan" aria-valuenow="98" aria-valuemin="0" aria-valuemax="100"><div class="progress-bar" style="width:98%"></div></div></div>' : ''}</div><p class="demo-note">Status mengikuti contoh pada PDF. ${isSalt ? '*Angka kepastian dan kredibilitas adalah ilustrasi, bukan hasil pengukuran yang terverifikasi.' : 'Bukti lengkap belum tersedia untuk klaim ini.'}</p></article></div></section>${isSalt ? `<section class="verify-section band">
            <div class="wrap">
            <div class="white-panel">
            <h2>▣ Yang perlu Anda ketahui</h2>
            <div class="point"><span class="point-num">1</span>
            <div>
            <h3>97–98% kandungannya tetap natrium klorida</h3>
            <p>Angka komposisi ini diambil dari rancangan PDF dan belum disertai referensi lengkap.</p>
            </div>
            </div>
            <div class="point"><span class="point-num">2</span>
            <div>
            <h3>Mineral tambahan tidak menggantikan terapi</h3>
            <p>Jangan menggunakan garam sebagai pengganti pengobatan hipertensi.</p>
            </div>
            </div>
            <div class="point"><span class="point-num warning">!</span>
            <div>
            <h3 class="text-danger">Jangan hentikan obat tanpa konsultasi dokter</h3>
            <p>Penghentian obat secara mandiri dapat berisiko bagi kesehatan.</p>
            </div>
            </div>
            </div>
            </div>
            </section>
            <section class="verify-section band">
            <div class="wrap">
            <div class="white-panel mb-3">
            <div class="section-heading mb-0">
            <div>
            <h2 class="mb-1">Peta Jaringan Bukti (Evidence Mapping)</h2>
            <p class="mb-0 small">Visualisasi relasi klaim dan contoh bukti pada rancangan.</p>
            </div>
            <div class="action-row"><span class="tag invalid">● Bukti Penyanggah (2)</span><span class="tag uncertain">● Narasi Asal (1)</span><span class="tag valid">● Regulasi Resmi (1)</span><button class="btn btn-soft btn-sm" id="expandMap" aria-label="Perbesar peta bukti">⛶</button>
            </div>
            </div>
            </div>
            <div class="evidence-board" id="evidenceBoard">
            <div class="evidence-side">${evidenceNode('perki')}${evidenceNode('journal')}</div>
            <div class="central-node"><span class="central-icon">✣</span>
            <p class="mb-1">PUSAT TELAAH ANALISIS</p>
            <h3>Terapi Garam Himalaya &amp; Hipertensi</h3>
            <p>Titik temu verifikasi 4 cabang jaringan informasi digital Indonesia</p><small>2 Sanggahan · 1 Distorsi · 1 Regulasi</small>
            </div>
            <div class="evidence-side">${evidenceNode('origin')}${evidenceNode('gov')}</div>
            </div>
            <p class="demo-note">Klik kartu sumber untuk melihat catatan kelengkapan referensi.</p>
            </div>
            </section>
            <section class="section wrap"><span class="eyebrow">TRANSPARANSI PENILAIAN NON-ALGORITMIK</span>
            <h2>Analisis Kredibilitas Sumber</h2>
            <div class="row g-4 mt-2">${[['Asosiasi Medis Profesi', '96', 'PERKI (Spesialis Jantung & Pembuluh Darah)', 'Organisasi resmi dokter spesialis kardiovaskular Indonesia.', 'perki'], ['Otoritas Kesehatan Negara', '99', 'Kementerian Kesehatan Republik Indonesia', 'Direktorat Pencegahan dan Pengendalian Penyakit Tidak Menular.', 'gov'], ['Kreator Pseudosains Komersial', '12', 'Akun Komersial & Afiliasi Penjualan', 'Contoh akun media sosial dalam rancangan.', 'origin']].map(a => `<div class="col-md-4"><div class="claim-meta"><span class="category-tag">${a[0]}</span><span class="score">${a[1]}<small>/100*</small></span></div><h3>${a[2]}</h3><p>${a[3]}</p><button data-dialog="source:${a[4]}" class="link-btn">Lihat catatan sumber →</button></div>`).join('')}</div>
            <p class="demo-note">*Nilai contoh dari PDF; skor PERKI 98% dan 96/100 berbeda pada rancangan dan belum memiliki metode penilaian yang dijelaskan.</p>
            </section>` : `<section class="section band">
            <div class="wrap">
            <div class="white-panel">
            <h2>Yang perlu Anda ketahui</h2>
            <p>Judul dan label klaim ini berasal dari mockup CekYuk. Analisis, dokumen primer, dan jaringan bukti belum tersedia dalam berkas rancangan.</p>
            <h3>Peta Jaringan Bukti</h3>
            <div class="gray-panel mb-3">Belum ada sumber yang dapat ditampilkan. Jangan gunakan label contoh ini sebagai dasar kesimpulan faktual.</div><a href="tentang.html#metodologi" class="btn btn-soft">Pelajari metodologi</a>
            </div>
            </div>
            </section>`}<section class="section band"><div class="wrap"><div class="white-panel verify-actions"><div><h3>Bantu Cegah Bahaya Misinformasi${isSalt ? ' Medis' : ''}</h3>
            <p>Bagikan informasi secara bijak dan sertakan sumber yang dapat diperiksa.</p>
            </div>
            <div class="action-row"><button class="btn btn-primary" id="shareWa">↗ Bagikan ke WhatsApp</button><a class="btn btn-soft" href="assets/documents/${escapeHtml(claim.id)}.pdf" download>⇩ Unduh Infografik PDF</a><a class="btn btn-soft" href="cek-fakta.html">⌕ Periksa Klaim Lain</a><button class="link-btn text-danger" data-dialog="report">⚑ Laporkan Hoaks Serupa</button>
            </div>
            </div>
            </div>
            </section>`;
        if (select('#expandMap'))
            select('#expandMap').onclick = () => showModal('Peta Jaringan Bukti', `<div class="d-grid gap-2">${Object.keys(sources).map(evidenceNode).join('')}</div><p class="demo-note">Klik sumber untuk membaca detail.</p>`, true);
        select('#shareWa').onclick = () => {
            const base = location.protocol === 'file:' ? '' : `\n${location.href}`;
            const msg = `CekYuk — Contoh klaim: “${claim.title}”. Label rancangan: ${claim.status}. Ini prototipe; bukti belum diverifikasi secara independen.${base}`;
            window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer');
        };
    }
}

function initQuiz() {
    if (!select('#quiz')) return;
    selectAll('[data-answer]').forEach(b => b.onclick = () => {
        selectAll('[data-answer]').forEach(x => {
            x.classList.remove('chosen', 'right', 'wrong');
            x.setAttribute('aria-pressed', 'false');
        });
        b.classList.add('chosen', b.dataset.answer === 'b' ? 'right' : 'wrong');
        b.setAttribute('aria-pressed', 'true');
        select('#quizFeedback').textContent = b.dataset.answer === 'b' ? 'Benar! Klaim yang besar membutuhkan bukti yang kuat, bukan sekadar pesan yang banyak dibagikan.' : 'Belum tepat. Coba pilih langkah yang membantu memeriksa bukti sebelum membagikan pesan.';
    });
}

function showModal(title, body, wide = false) {
    select('#modalTitle').textContent = title;
    select('#modalBody').innerHTML = body;
    select('#infoModal .modal-dialog').classList.toggle('modal-lg', wide);
    bootstrap.Modal.getOrCreateInstance(select('#infoModal')).show();
}
const guides = { guide1: ['Kenali ciri informasi yang patut dicurigai', 'Perhatikan judul sensasional, ajakan menyebarkan segera, dan klaim tanpa sumber. Baca isi sampai tuntas, cari penulis dan tanggal terbit, lalu bandingkan dengan sumber lain yang kredibel. Jangan langsung menyebarkan pesan yang memancing emosi.'], guide2: ['Foto asli, konteks bisa berbeda', 'Perhatikan tanggal, lokasi, dan konteks foto atau video. Telusuri unggahan asli melalui pencarian gambar terbalik. Bandingkan keterangan dengan sumber lain; foto asli tidak selalu membuktikan narasi yang menyertainya.'], guide3: ['Bedakan opini, klaim, dan fakta', 'Opini adalah penilaian, klaim adalah pernyataan yang dapat diuji, sedangkan fakta perlu bukti yang mendukung. Periksa sumber primer, data asli, serta konteksnya. Nyatakan ketidakpastian bila bukti belum cukup.'] };

function openReportForm(kind) {
    const report = kind === 'report';
    showModal(report ? 'Laporkan Hoaks' : 'Kontak Tim & Koreksi', `<p>Formulir prototipe. Data tersimpan di browser perangkat ini, tidak dikirim ke tim. Anda dapat mengunduh salinannya.</p>
            <form id="localForm">
            <label class="form-label" for="fTitle">Judul atau klaim</label><input class="form-control mb-3" id="fTitle" name="judul" required value="${escapeHtml(currentClaim?.title || '')}">
            <label class="form-label" for="fLink">Tautan sumber (opsional)</label><input class="form-control mb-3" id="fLink" type="url" name="tautan" placeholder="https://...">
            <label class="form-label" for="fNote">${report ? 'Alasan mencurigai klaim' : 'Bagian yang perlu dikoreksi / pesan'}</label>
            <textarea class="form-control mb-3" rows="4" id="fNote" name="pesan" required>
            </textarea>
            <div class="d-flex gap-2 flex-wrap"><button class="btn btn-primary" type="submit">Simpan &amp; Unduh Laporan</button><button class="btn btn-soft" type="button" id="savedReports">Lihat laporan tersimpan</button>
            </div>
            </form>`);
    select('#localForm').onsubmit = e => {
        e.preventDefault();
        const data = { jenis: kind, ...Object.fromEntries(new FormData(e.target)), waktu: new Date().toISOString() };
        const all = readLocal('cekyuk-reports', []);
        all.push(data);
        const saved = saveLocal('cekyuk-reports', all);
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'cekyuk-laporan.json';
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 1000);
        notify(saved ? 'Laporan tersimpan lokal dan salinan diunduh.' : 'Penyimpanan lokal tidak tersedia; salinan tetap diunduh.');
        bootstrap.Modal.getInstance(select('#infoModal')).hide();
    };
    select('#savedReports').onclick = () => {
        const all = readLocal('cekyuk-reports', []);
        showModal('Laporan tersimpan', all.length ? all.map(a => `<div class="gray-panel mb-2"><strong>${escapeHtml(a.judul)}</strong><p>${escapeHtml(a.pesan)}</p><small>${escapeHtml(a.jenis)} · ${escapeHtml(a.waktu)}</small></div>`).join('') : '<p>Belum ada laporan yang tersimpan di browser ini.</p>');
    };
}
document.addEventListener('click', e => {
    const b = e.target.closest('[data-dialog]');
    if (!b)
        return;
    const id = b.dataset.dialog;
    if (id === 'contact' || id === 'report') {
        openReportForm(id);
        return;
    }
    if (id.startsWith('source:')) {
        const s = sources[id.split(':')[1]];
        if (s)
            showModal(s.title, `<p>${escapeHtml(s.detail)}</p><p class="demo-note">Rujukan belum lengkap; tidak ada tautan artikel yang dapat dipastikan dari PDF.</p>`);
        return;
    }
    if (guides[id]) {
        showModal(guides[id][0], `<p>${guides[id][1]}</p><p class="demo-note">Panduan ringkas yang dikembangkan dari topik di frame Edukasi.</p>`);
        return;
    }
    if (id === 'method') {
        showModal('Metodologi verifikasi', '<p>Identifikasi klaim, telusuri sumber primer, bandingkan bukti, lalu jelaskan kesimpulan beserta ketidakpastiannya.</p><h3>Status klaim</h3><p><strong>Valid:</strong> bukti yang cukup mendukung klaim.<br><strong>Tidak valid:</strong> bukti yang cukup bertentangan dengan klaim.<br><strong>Belum dapat dipastikan:</strong> bukti belum memadai.</p><p>Prototipe ini tidak menghitung skor kredibilitas atau memeriksa fakta baru secara otomatis.</p>');
        return;
    }
    if (id === 'faq') {
        showModal('Pertanyaan yang sering diajukan', '<div class="accordion" id="faqList">' + [['Apa itu CekYuk?', 'Prototipe pencarian klaim dan edukasi literasi digital.'], ['Apakah CekYuk memverifikasi klaim secara otomatis?', 'Tidak. Pencarian hanya menelusuri data contoh yang sudah disertakan.'], ['Bagaimana jika klaim tidak ditemukan?', 'Coba kata kunci berbeda atau gunakan formulir lapor klaim.'], ['Bagaimana mengoreksi hasil?', 'Gunakan Kontak Tim & Koreksi. Formulir prototipe menyimpan laporan secara lokal.']].map((a, i) => `<div class="accordion-item"><h3 class="accordion-header"><button class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#faq${i}" aria-expanded="false">${a[0]}</button></h3><div id="faq${i}" class="accordion-collapse collapse" data-bs-parent="#faqList"><div class="accordion-body">${a[1]}</div></div></div>`).join('') + '</div>');
    }
});
// Jalankan fitur sesuai halaman yang dibuka.
initHome();
initCatalog();
initSearch();
initVerification();
initQuiz();
