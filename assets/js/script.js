
'use strict';

const select = s => document.querySelector(s);
const selectAll = s => [...document.querySelectorAll(s)];

const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
}[c]));

const getClaimById = id => CLAIMS.find(c => c.id === id);

const claimUrl = c =>
    'hasil-verifikasi.html?id=' + encodeURIComponent(c.id);

const formatDate = c => c.date
    ? new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    }).format(new Date(c.date))
    : 'Tanggal belum tersedia';

const statusBadge = c => `
    <span class="tag ${
        c.status === 'VALID'
            ? 'valid'
            : c.status === 'TIDAK VALID'
                ? 'invalid'
                : 'uncertain'
    }">
        ${
            c.status === 'VALID'
                ? '✓'
                : c.status === 'TIDAK VALID'
                    ? '⚠'
                    : 'ⓘ'
        }
        ${escapeHtml(c.status)}
    </span>
`;

const claimMeta = c => `
    <div class="claim-meta">
        ${statusBadge(c)}
        <span class="category-tag">
            ${escapeHtml(c.category)}
        </span>
    </div>
`;

const categories = [
    'Semua Kategori',
    'Kesehatan',
    'Teknologi & AI',
    'Sosial & Kebijakan',
    'Lingkungan & Sains',
    'Pendidikan'
];

const normalizeText = s => String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();


// Pencarian

function matchScore(claim, query) {
    const terms = normalizeText(query)
        .split(' ')
        .filter(Boolean);

    const searchableText = normalizeText(
        claim.title + ' ' +
        claim.keywords + ' ' +
        claim.category
    );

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

    if (matched < Math.max(1, Math.ceil(terms.length * 0.6))) {
        return 0;
    }

    return score + (
        title.includes(normalizeText(query)) ? 5 : 0
    );
}


function searchClaims(query, category, sort) {
    const results = CLAIMS.filter(claim => {
        const matchesCategory =
            category === categories[0] ||
            claim.group === category;

        return matchesCategory &&
            matchScore(claim, query) > 0;
    });

    return results.sort((a, b) => {
        if (sort === 'az') {
            return a.title.localeCompare(b.title, 'id');
        }

        if (sort === 'old') {
            return (a.date || '9999')
                .localeCompare(b.date || '9999');
        }

        if (sort === 'new') {
            return (b.date || '')
                .localeCompare(a.date || '');
        }

        return matchScore(b, query) -
            matchScore(a, query) ||
            (b.date || '').localeCompare(a.date || '');
    });
}


function renderFilters(container, selected, onSelect) {
    container.innerHTML = categories.map(category => `
        <button
            type="button"
            class="filter ${selected === category ? 'active' : ''}"
            aria-pressed="${selected === category}"
            data-category="${escapeHtml(category)}">

            ${escapeHtml(category)}

        </button>
    `).join('');

    container.querySelectorAll('button').forEach(button => {
        button.onclick = () => {
            onSelect(button.dataset.category);
        };
    });
}


function emptyResults() {
    return `
        <div class="empty">
            <h3>Belum ada klaim yang cocok</h3>

            <p>
                Coba kata kunci lain atau pilih Semua Kategori.
                Anda juga dapat mengajukan klaim baru.
            </p>

            <button class="btn btn-primary"
                    data-dialog="report">

                Laporkan Klaim

            </button>
        </div>
    `;
}


// Penyimpanan lokal

let timer;

function notify(s) {
    const el = select('#notice');

    el.textContent = s;
    el.hidden = false;

    clearTimeout(timer);

    timer = setTimeout(() => {
        el.hidden = true;
    }, 4000);
}


function saveLocal(key, val) {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(val)
        );

        return true;

    } catch {
        return false;
    }
}


function readLocal(key, def) {
    try {
        return JSON.parse(
            localStorage.getItem(key)
        ) ?? def;

    } catch {
        return def;
    }
}


// Beranda

function initHome() {
    if (!select('#homeClaims')) return;

    select('#homeClaims').innerHTML = [
        'sirsak',
        'ktp',
        'gula',
        'meteor'
    ].map(getClaimById).map(c => `

        <div class="col-md-6">

            <article class="white-panel home-card h-100">

                ${claimMeta(c)}

                <h3>${escapeHtml(c.title)}</h3>

                <a class="wide-link" href="${claimUrl(c)}">

                    Lihat Peta Bukti Lengkap
                    <span>→</span>

                </a>

            </article>

        </div>

    `).join('');

    const saved = readLocal(
        'cekyuk-checklist',
        []
    );

    const boxes = selectAll('[data-check]');

    function update() {
        const selected = boxes
            .filter(b => b.checked)
            .map(b => b.dataset.check);

        select('#checkProgress').textContent =
            `${selected.length} dari 4 langkah selesai`;

        saveLocal(
            'cekyuk-checklist',
            selected
        );
    }

    boxes.forEach(b => {
        b.checked = saved.includes(b.dataset.check);
        b.addEventListener('change', update);
    });

    update();
}


// Jelajahi klaim

function initCatalog() {
    if (!select('#catalogGrid')) return;

    let category = categories[0];
    let page = 1;

    const queryInput = select('#catalogQuery');
    const sort = select('#sortCatalog');

    sort.value = 'new';

    function render() {
        renderFilters(
            select('#catalogFilters'),
            category,
            claim => {
                category = claim;
                page = 1;
                render();
            }
        );

        const results = searchClaims(
            queryInput.value,
            category,
            sort.value
        );

        const totalPages = Math.max(
            1,
            Math.ceil(results.length / 6)
        );

        page = Math.min(page, totalPages);

        const start = (page - 1) * 6;

        const visibleClaims = results.slice(
            start,
            start + 6
        );

        select('#catalogCount').textContent =
            `Menampilkan ${visibleClaims.length} dari ${results.length} entri yang cocok · Bebas akses tanpa registrasi`;

        select('#catalogGrid').innerHTML =
            visibleClaims.length
                ? visibleClaims.map(claim => `

                    <div class="col-sm-6 col-lg-4">

                        <article class="white-panel catalog-card h-100">

                            ${claimMeta(claim)}

                            ${
                                claim.image
                                    ? `<img
                                        src="assets/images/${escapeHtml(claim.image)}"
                                        alt="Ilustrasi topik ${escapeHtml(claim.category)}">`
                                    : `<div class="image-placeholder"
                                            aria-hidden="true">
                                            ⌕
                                       </div>`
                            }

                            <h3>
                                “${escapeHtml(claim.title)}”
                            </h3>

                            <div class="bottom">

                                <span>${formatDate(claim)}</span>

                                <a class="btn btn-soft btn-sm"
                                   href="${claimUrl(claim)}">

                                    Buka Telaah →

                                </a>

                            </div>

                        </article>

                    </div>

                `).join('')
                : `<div class="col-12">${emptyResults()}</div>`;

        select('#pageInfo').textContent =
            `Menampilkan ${visibleClaims.length ? start + 1 : 0}–${start + visibleClaims.length} dari ${results.length} klaim · Halaman ${page} dari ${totalPages}`;

        select('#pagination').innerHTML = `

            <button class="btn btn-soft"
                    data-page-no="${page - 1}"
                    ${page === 1 ? 'disabled' : ''}
                    aria-label="Sebelumnya">
                ‹
            </button>

            ${Array.from({
                length: totalPages
            }, (_, i) => `

                <button
                    class="btn ${page === i + 1 ? 'btn-primary' : 'btn-soft'}"
                    data-page-no="${i + 1}"
                    ${page === i + 1 ? 'aria-current="page"' : ''}>

                    ${i + 1}

                </button>

            `).join('')}

            <button class="btn btn-soft"
                    data-page-no="${page + 1}"
                    ${page === totalPages ? 'disabled' : ''}
                    aria-label="Berikutnya">

                ›

            </button>

        `;

        select('#pagination')
            .querySelectorAll('button:not(:disabled)')
            .forEach(button => {
                button.onclick = () => {
                    page = Number(button.dataset.pageNo);

                    render();

                    select('#catalogCount').scrollIntoView({
                        behavior: 'smooth',
                        block: 'nearest'
                    });
                };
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


// Halaman pencarian

function initSearch() {
    if (!select('#searchResults')) return;

    let category = categories[0];

    const input = select('#resultQuery');
    const sort = select('#sortSearch');

    input.value = new URLSearchParams(
        location.search
    ).get('q') || '';

    function render() {
        renderFilters(
            select('#searchFilters'),
            category,
            claim => {
                category = claim;
                render();
            }
        );

        const results = searchClaims(
            input.value,
            category,
            sort.value
        );

        select('#searchCount').textContent =
            `${results.length} Hasil Verifikasi Ditemukan`;

        select('#searchResults').innerHTML =
            results.length
                ? results.map(claim => `

                    <article class="white-panel result-card">

                        <div class="claim-meta">

                            ${statusBadge(claim)}

                            <small>
                                Diperiksa: ${formatDate(claim)}
                                · ${escapeHtml(claim.category)}
                            </small>

                        </div>

                        <h2>
                            “${escapeHtml(claim.title)}”
                        </h2>

                        <div class="summary">

                            <h3>Ringkasan Bukti</h3>

                            <p>
                                ${escapeHtml(claim.summary || 'Ringkasan belum tersedia.')}
                            </p>

                        </div>

                        <div class="bottom">

                            <small>
                                ${(claim.sources || []).length}
                                Sumber Referensi
                            </small>

                            <a class="btn btn-primary"
                               href="${claimUrl(claim)}">

                                Lihat analisis &amp; peta bukti →

                            </a>

                        </div>

                    </article>

                `).join('')
                : emptyResults();
    }

    select('#resultSearch').onsubmit = e => {
        e.preventDefault();

        category = categories[0];

        try {
            history.replaceState(
                null,
                '',
                '?q=' + encodeURIComponent(input.value)
            );
        } catch {}

        render();
    };

    sort.onchange = render;
    input.addEventListener('search', render);

    render();
}


// Data analisis dan referensi

const analyses = {

    // Garam Himalaya

    garam: {
        status: 'TIDAK VALID',

        topic: 'Garam Himalaya & Hipertensi',

        summary: 'Garam Himalaya tetap mengandung natrium. Tidak ada dasar untuk menggantikan obat hipertensi dengan garam tersebut.',

        points: [
            [
                'Garam Himalaya tetap mengandung natrium',
                'Asupan natrium berlebihan dapat meningkatkan tekanan darah, termasuk ketika natrium berasal dari garam berwarna merah muda.'
            ],
            [
                'Mineral tambahan bukan pengganti terapi',
                'Pengobatan hipertensi bergantung pada kondisi pasien, perubahan gaya hidup dan obat yang diresepkan dokter.'
            ],
            [
                'Jangan menghentikan obat secara mandiri',
                'Konsultasikan perubahan terapi dengan tenaga kesehatan. WHO menyarankan orang dewasa membatasi natrium hingga kurang dari 2.000 mg per hari.'
            ]
        ],

        sources: [
            [
                'World Health Organization',
                'Pedoman kesehatan',
                'Sodium reduction',
                'Menjelaskan pengaruh natrium terhadap tekanan darah dan batas konsumsi yang disarankan.',
                'https://www.who.int/news-room/fact-sheets/detail/sodium-reduction'
            ],
            [
                'World Health Organization',
                'Rujukan medis',
                'Hypertension',
                'Menjelaskan faktor risiko, pengobatan dan pentingnya mengikuti terapi hipertensi.',
                'https://www.who.int/news-room/fact-sheets/detail/hypertension'
            ]
        ]
    },


    // Daun sirsak

    sirsak: {
        status: 'TIDAK VALID',

        topic: 'Daun Sirsak & Pengobatan Kanker',

        summary: 'Belum ada bukti klinis andal bahwa rebusan daun sirsak dapat menyembuhkan kanker stadium 4.',

        points: [
            [
                'Belum terbukti menyembuhkan kanker',
                'Penelitian sirsak belum menunjukkan manfaat pengobatan kanker yang terbukti pada manusia.'
            ],
            [
                'Penelitian laboratorium bukan bukti kesembuhan pasien',
                'Hasil penelitian terhadap sel kanker tidak otomatis berlaku pada manusia. Uji klinis diperlukan untuk menilai manfaat dan keamanan.'
            ],
            [
                'Jangan menggantikan pengobatan medis',
                'Pasien perlu berkonsultasi dengan dokter sebelum menggunakan herbal sebagai terapi pendamping.'
            ]
        ],

        sources: [
            [
                'Cancer Research UK',
                'Rujukan onkologi',
                'Graviola (soursop)',
                'Menjelaskan keterbatasan bukti ilmiah mengenai sirsak sebagai terapi kanker.',
                'https://www.cancerresearchuk.org/about-cancer/treatment/complementary-alternative-therapies/individual-therapies/graviola'
            ],
            [
                'Memorial Sloan Kettering Cancer Center',
                'Institusi medis',
                'Graviola',
                'Membahas penggunaan, keamanan dan kurangnya bukti klinis manfaat sirsak bagi pasien kanker.',
                'https://www.mskcc.org/cancer-care/integrative-medicine/herbs/graviola'
            ]
        ]
    },


    // KTP Digital

    ktp: {
        status: 'TIDAK VALID',

        topic: 'Biaya Aktivasi Identitas Kependudukan Digital',

        summary: 'Aktivasi Identitas Kependudukan Digital (IKD) tidak dipungut biaya. Klaim pungutan Rp150.000 bertentangan dengan ketentuan layanan resmi yang dirujuk.',

        points: [
            [
                'Aktivasi IKD gratis',
                'Pengunduhan dan aktivasi aplikasi IKD melalui layanan resmi Dukcapil tidak dikenakan biaya.'
            ],
            [
                'Pelayanan dilindungi regulasi',
                'Pasal 79A UU Nomor 24 Tahun 2013 mengatur pengurusan dan penerbitan dokumen kependudukan tanpa biaya.'
            ],
            [
                'Waspadai permintaan pembayaran',
                'Konfirmasikan informasi melalui kantor Dukcapil. Jangan memberikan OTP atau mentransfer uang kepada pihak yang tidak berwenang.'
            ]
        ],

        sources: [
            [
                'Dukcapil Hulu Sungai Utara',
                'Otoritas pemerintah',
                'Tentang IKD',
                'Menjelaskan prosedur aktivasi dan ketentuan layanan gratis.',
                'https://dukcapil.hsu.go.id/tentang-ikd/'
            ],
            [
                'UU Nomor 24 Tahun 2013',
                'Regulasi resmi',
                'Administrasi Kependudukan',
                'Dasar hukum layanan pengurusan dan penerbitan dokumen kependudukan tanpa biaya.',
                'https://jdih.kemenkeu.go.id/api/download/fulltext/2013/24TAHUN2013UU.htm'
            ]
        ]
    },


    // Konsumsi gula

    gula: {
        status: 'VALID',

        topic: 'Konsumsi Gula & Resistensi Insulin',

        summary: 'Konsumsi fruktosa dalam kondisi tertentu dapat berkontribusi terhadap resistensi insulin hati. Pengaruhnya bergantung pada jenis gula, asupan energi dan kondisi metabolisme.',

        points: [
            [
                'Asupan gula dan metabolisme',
                'Meta-analisis uji intervensi menemukan pengaruh fruktosa terhadap sensitivitas insulin hati, tetapi tidak semua ukuran resistensi insulin berubah.'
            ],
            [
                'Risiko dipengaruhi konteks konsumsi',
                'Jumlah energi, jenis pangan, berat badan dan aktivitas fisik turut memengaruhi kesehatan metabolik.'
            ],
            [
                'Batasi gula bebas',
                'WHO merekomendasikan asupan gula bebas di bawah 10 persen dari total energi harian.'
            ]
        ],

        sources: [
            [
                'American Journal of Clinical Nutrition',
                'Jurnal ilmiah',
                'Fructose consumption and insulin sensitivity',
                'Meta-analisis intervensi diet mengenai konsumsi fruktosa dan sensitivitas insulin.',
                'https://pubmed.ncbi.nlm.nih.gov/27935520/'
            ],
            [
                'World Health Organization',
                'Pedoman kesehatan',
                'Guideline: sugars intake for adults and children',
                'Pedoman pembatasan gula bebas untuk mendukung kesehatan.',
                'https://www.who.int/publications/i/item/9789241549028'
            ]
        ]
    },


    // Dana hibah

    hibah: {
        status: 'BELUM DAPAT DIPASTIKAN',

        topic: 'Video Pejabat & Dana Hibah',

        summary: 'Keaslian video belum dapat dipastikan tanpa rekaman asli, identitas pejabat dan konfirmasi instansi yang disebutkan.',

        points: [
            [
                'Video dapat mengalami manipulasi',
                'Rekaman asli dapat diedit dengan menambahkan audio atau narasi yang tidak sesuai konteks.'
            ],
            [
                'Periksa program melalui kanal resmi',
                'Cari pengumuman, persyaratan serta mekanisme pendaftaran dari lembaga penyelenggara.'
            ],
            [
                'Bukti kasus ini belum lengkap',
                'Klarifikasi hoaks lain menunjukkan pola serupa, tetapi tidak membuktikan bahwa video yang dimaksud adalah video yang sama.'
            ]
        ],

        sources: [
            [
                'Kementerian Komunikasi dan Digital',
                'Klarifikasi kasus terkait',
                'Hoaks Program Dana Bantuan BPJS Rp25 Triliun',
                'Contoh video bantuan yang dimanipulasi dengan audio dan narasi tambahan.',
                'https://www.komdigi.go.id/berita/berita-hoaks/detail/hoaks-program-dana-bantuan-bpjs-rp25-triliun'
            ],
            [
                'Jabar Saber Hoaks',
                'Pemeriksaan kasus terkait',
                'Program Bantuan Dana BPJS 25 Triliun',
                'Penelusuran konteks rekaman asli pada kasus video bantuan lain.',
                'https://saberhoaks.jabarprov.go.id/v2/klarifikasi/detail/PTN002744/PROGRAM-BANTUAN-DANA-BPJS-25-TRILIUN'
            ]
        ]
    },


    // Gelombang panas

    panas: {
        status: 'TIDAK VALID',

        topic: 'Gelombang Panas Ekstrem di Indonesia',

        summary: 'Narasi pesan berantai tahun 2024 tentang gelombang panas 40–50°C di Indonesia telah diklarifikasi sebagai hoaks. Kesimpulan ini berlaku pada narasi tersebut, bukan prakiraan cuaca masa depan.',

        points: [
            [
                'Suhu panas tidak selalu berarti heatwave',
                'Peningkatan suhu udara saja tidak cukup untuk memenuhi definisi meteorologis gelombang panas.'
            ],
            [
                'Narasi 40–50°C telah diklarifikasi',
                'Penjelasan BMKG yang dikutip dalam pemeriksaan fakta tahun 2024 tidak mendukung pesan berantai tersebut.'
            ],
            [
                'Pantau prakiraan cuaca resmi',
                'Gunakan informasi BMKG yang sesuai lokasi dan tanggal, bukan pesan berantai tanpa konteks.'
            ]
        ],

        sources: [
            [
                'Kementerian Komunikasi dan Digital',
                'Klarifikasi resmi',
                'Hoaks bahaya gelombang panas antara 40 dan 50°C',
                'Klarifikasi narasi yang menyasar warga Indonesia, Malaysia dan Singapura.',
                'https://www.komdigi.go.id/berita/berita-hoaks/detail/hoaks-bahaya-gelombang-panas-antara-40-dan-50-c-peringatan-bagi-warga-indonesia-malaysia-dan-singapura'
            ],
            [
                'ANTARA',
                'Pemeriksaan fakta',
                'Imbauan persiapan suhu Indonesia 40–50°C',
                'Memuat penjelasan BMKG mengenai kondisi suhu pada 2024.',
                'https://www.antaranews.com/berita/4105641/imbauan-persiapan-suhu-indonesia-akan-sampai-di-40-hingga-50-derajat-celsius-benarkah'
            ]
        ]
    },


    // Katalis nikel

    nikel: {
        status: 'BELUM DAPAT DIPASTIKAN',

        topic: 'Inovasi Nikel & Efisiensi Baterai EV',

        summary: 'Material katoda kaya nikel memiliki potensi untuk baterai kendaraan listrik, tetapi keberhasilan katalis nikel lokal yang disebutkan belum dapat disimpulkan tanpa penelitian spesifik.',

        points: [
            [
                'Nikel berpotensi meningkatkan kepadatan energi',
                'Material katoda kaya nikel dikembangkan untuk baterai lithium-ion berkapasitas tinggi.'
            ],
            [
                'Ada tantangan stabilitas dan keamanan',
                'Kandungan nikel tinggi juga dapat menimbulkan tantangan degradasi material, umur pakai dan keamanan baterai.'
            ],
            [
                'Klaim inovasi lokal perlu data eksperimen',
                'Kajian material katoda tidak otomatis membuktikan efektivitas katalis tertentu. Dibutuhkan publikasi, metode dan hasil uji pembanding.'
            ]
        ],

        sources: [
            [
                'Royal Society of Chemistry',
                'Jurnal ilmiah',
                'Challenges and opportunities using Ni-rich layered oxide cathodes',
                'Kajian peluang dan tantangan katoda NCM kaya nikel pada baterai lithium-ion.',
                'https://doi.org/10.1039/D3YA00631J'
            ],
            [
                'Chemical Society Reviews',
                'Jurnal ilmiah',
                'Microstructures of layered Ni-rich cathodes',
                'Kajian stabilitas mikrostruktur katoda kaya nikel.',
                'https://doi.org/10.1039/D3CS00741C'
            ]
        ]
    },


    // Meteor

    meteor: {
        status: 'BELUM DAPAT DIPASTIKAN',

        topic: 'Fenomena Meteor di Pesisir Jawa Timur',

        summary: 'Rekaman objek bercahaya belum cukup untuk membuktikan bahwa meteor jatuh di pesisir Jawa Timur. Video asli, waktu dan lokasi masih diperlukan.',

        points: [
            [
                'Meteor berbeda dengan meteorit',
                'Meteor adalah fenomena cahaya ketika benda antariksa memasuki atmosfer. Meteorit merupakan bagian benda yang mencapai permukaan Bumi.'
            ],
            [
                'Rekaman dapat kehilangan konteks',
                'Peristiwa astronomi dapat diunggah ulang dengan keterangan lokasi atau waktu berbeda.'
            ],
            [
                'Lokasi kejadian belum terkonfirmasi',
                'Diperlukan rekaman asli, waktu, lokasi dan pengamatan independen untuk menyimpulkan kejadian tersebut.'
            ]
        ],

        sources: [
            [
                'NASA Science',
                'Rujukan astronomi',
                'Meteors and Meteorites',
                'Menjelaskan perbedaan meteoroid, meteor dan meteorit.',
                'https://science.nasa.gov/solar-system/meteors-meteorites/'
            ],
            [
                'NASA Science',
                'Rujukan astronomi',
                '10 Things: What’s That Space Rock?',
                'Informasi pendukung tentang berbagai jenis benda antariksa; bukan konfirmasi lokasi video.',
                'https://science.nasa.gov/solar-system/10-things-whats-that-space-rock/'
            ]
        ]
    }
};


// Referensi tambahan

const extraSources = {

    garam: [
        [
            'Foods',
            'Penelitian ilmiah',
            'Mineral Composition of Pink Salt',
            'Analisis komposisi mineral garam merah muda; konsumsi berlebih tetap meningkatkan asupan natrium.',
            'https://pmc.ncbi.nlm.nih.gov/articles/PMC7603209/'
        ],
        [
            'WHO',
            'Pedoman medis',
            'Pharmacological treatment of hypertension',
            'Pedoman terapi farmakologis hipertensi pada orang dewasa.',
            'https://www.who.int/publications/i/item/9789240033986/'
        ]
    ],

    sirsak: [
        [
            'National Cancer Institute',
            'Pedoman onkologi',
            'Diets, Supplements, and Cancer',
            'Tidak ada bukti bahwa diet atau herbal tertentu dapat menyembuhkan kanker.',
            'https://www.cancer.gov/about-cancer/treatment/cam/diets-supplements'
        ],
        [
            'NCCIH',
            'Kajian medis',
            'Cancer and Complementary Health Approaches',
            'Pendekatan komplementer tidak menggantikan pengobatan kanker.',
            'https://www.nccih.nih.gov/health/cancer-and-complementary-health-approaches-what-you-need-to-know'
        ],
        [
            'WHO',
            'Konteks kesehatan',
            'Cancer',
            'Informasi faktor risiko, pencegahan dan penanganan kanker.',
            'https://www.who.int/news-room/fact-sheets/detail/cancer'
        ]
    ],

    ktp: [
        [
            'Disdukcapil Surabaya',
            'Klarifikasi resmi',
            'Waspadai penipuan aktivasi IKD',
            'Peringatan tentang penipuan aktivasi IKD dan biaya layanan.',
            'https://disdukcapil.surabaya.go.id/2025/02/17/jangan-gegabah-waspadai-penipuan-berkedok-aktivasi-ikd-2/'
        ],
        [
            'Jabar Saber Hoaks',
            'Kasus terkait',
            'Laman aktivasi IKD mengatasnamakan Dukcapil',
            'Klarifikasi situs aktivasi palsu.',
            'https://saberhoaks.jabarprov.go.id/v2/klarifikasi/detail/ADN016434/LAMAN-AKTIVASI-IKD-YANG-MENGATASNAMAKAN-DUKCAPIL'
        ]
    ],

    gula: [
        [
            'BMJ',
            'Penelitian ilmiah',
            'Food sources of fructose-containing sugars and glycaemic control',
            'Tinjauan sistematis tentang efek sumber pangan dan keseimbangan energi terhadap pengendalian glukosa.',
            'https://www.bmj.com/content/363/bmj.k4644'
        ],
        [
            'WHO',
            'Pedoman kesehatan',
            'Reducing consumption of sugar-sweetened beverages',
            'Informasi pembatasan minuman berpemanis untuk kesehatan.',
            'https://www.who.int/tools/elena/interventions/ssbs-adult-weight'
        ]
    ],

    hibah: [
        [
            'Tirto',
            'Kasus pembanding',
            'Hoaks Program Dana Bantuan BPJS Rp25 Triliun',
            'Pemeriksaan video bantuan lain; tidak mengonfirmasi video dalam klaim ini.',
            'https://tirto.id/hoaks-program-dana-bantuan-bpjs-rp25-triliun-g4o1'
        ],
        [
            'Komdigi',
            'Edukasi keamanan digital',
            'Marak penipuan dengan AI',
            'Imbauan kewaspadaan terhadap penipuan berbasis AI.',
            'https://www.komdigi.go.id/berita/siaran-pers/detail/marak-penipuan-dengan-ai-wamenkomdigi-nezar-patria-minta-masyarakat-waspada'
        ]
    ],

    panas: [
        [
            'BMKG',
            'Analisis meteorologi',
            'Peralihan musim jadi penyebab suhu udara gerah',
            'Penjelasan kondisi panas pada Mei 2024.',
            'https://www.bmkg.go.id/siaran-pers/bmkg-peralihan-musim-jadi-penyebab-suhu-udara-gerah'
        ],
        [
            'Jala Hoaks Jakarta',
            'Klarifikasi informasi',
            'Peringatan gelombang panas yang melanda Indonesia',
            'Penelusuran narasi gelombang panas yang beredar.',
            'https://jalahoaks.jakarta.go.id/detail/HOAKS-Peringatan-Gelombang-Panas-yang-Melanda-Indonesia'
        ]
    ],

    nikel: [
        [
            'Journal of Materials Chemistry A',
            'Penelitian terkait',
            'Aluminium concentration gradient profiles',
            'Penelitian modifikasi material katoda kaya nikel.',
            'https://doi.org/10.1039/D4TA00433G'
        ],
        [
            'IEA',
            'Konteks industri',
            'Global EV Outlook 2025: Electric vehicle batteries',
            'Data biaya dan perkembangan baterai kendaraan listrik.',
            'https://www.iea.org/reports/global-ev-outlook-2025/electric-vehicle-batteries'
        ]
    ],

    meteor: [
        [
            'NASA JPL',
            'Basis data astronomi',
            'CNEOS Fireball Data',
            'Basis data untuk penelusuran lokasi dan waktu fireball.',
            'https://cneos.jpl.nasa.gov/fireballs/'
        ],
        [
            'American Meteor Society',
            'Data pengamatan',
            'Fireball observations',
            'Laporan pengamatan meteor, bukan konfirmasi kejadian Jawa Timur.',
            'https://www.amsmeteors.org/fireballs/'
        ]
    ]
};


// Indeks relevansi sumber

const relevanceScores = {
    garam: [100, 50, 100, 100],
    sirsak: [100, 100, 100, 100, 25],
    ktp: [100, 100, 100, 50],
    gula: [100, 50, 100, 50],
    hibah: [50, 50, 50, 25],
    panas: [100, 100, 100, 100],
    nikel: [50, 50, 50, 25],
    meteor: [25, 25, 50, 50]
};


const supportingStats = {
    garam: 'WHO: kurang dari 2.000 mg natrium per hari untuk orang dewasa.',

    sirsak: 'Bukti klinis kesembuhan dengan sirsak belum tersedia.',

    ktp: 'Rp0 biaya aktivasi IKD melalui layanan resmi.',

    gula: 'WHO: gula bebas kurang dari 10% total energi harian.',

    hibah: 'Tidak tersedia persentase autentisitas untuk video yang dimaksud.',

    panas: '40–50°C adalah rentang suhu dalam pesan berantai yang diklarifikasi pada 2024.',

    nikel: 'IEA: LFP hampir 30% lebih murah per kWh dibanding NMC pada 2024; bukan ukuran efisiensi katalis.',

    meteor: 'Tidak tersedia angka yang mengonfirmasi lokasi video.'
};


for (const [id, analysis] of Object.entries(analyses)) {

    analysis.sources.push(
        ...extraSources[id]
    );

    analysis.sources.forEach((reference, index) => {
        reference.push(
            relevanceScores[id][index]
        );
    });

    analysis.statistic = supportingStats[id];
}


// Gabungkan data analisis dan katalog

CLAIMS.forEach(claim => {
    const analysis = analyses[claim.id];

    if (analysis) {
        Object.assign(claim, analysis);
    }
});


let currentClaim;


// Kartu sumber

function sourceCard(source) {
    const [
        name,
        type,
        title,
        description,
        url,
        relevance
    ] = source;

    return `
        <a class="node text-decoration-none"
           href="${escapeHtml(url)}"
           target="_blank"
           rel="noopener noreferrer">

            <span class="tag-source blue">

                ${escapeHtml(type)}

            </span>

            <h3>

                ${escapeHtml(name)}

            </h3>

            <small>

                ${escapeHtml(title)} ↗

            </small>

            <p class="small mb-1 mt-2">

                Relevansi: ${relevance}%

            </p>

            <div class="progress"
                 style="height:5px"
                 role="progressbar"
                 aria-label="Relevansi sumber"
                 aria-valuenow="${relevance}"
                 aria-valuemin="0"
                 aria-valuemax="100">

                <div class="progress-bar"
                     style="width:${relevance}%">

                </div>

            </div>

        </a>
    `;
}


// Detail hasil analisis

function renderClaimDetail(claim) {
    const references = claim.sources || [];
    const points = claim.points || [];

    const middle = Math.ceil(
        references.length / 2
    );

    return `

        <section class="verify-section band">

            <div class="wrap">

                <div class="white-panel">

                    <h2>▣ Yang perlu Anda ketahui</h2>

                    <p class="gray-panel">

                        ${escapeHtml(claim.statistic)}

                    </p>

                    ${points.map(([title, text], index) => `

                        <div class="point">

                            <span class="point-num">

                                ${index + 1}

                            </span>

                            <div>

                                <h3>

                                    ${escapeHtml(title)}

                                </h3>

                                <p>

                                    ${escapeHtml(text)}

                                </p>

                            </div>

                        </div>

                    `).join('')}

                </div>

            </div>

        </section>


        <section class="verify-section band">

            <div class="wrap">

                <div class="white-panel mb-3">

                    <div class="section-heading mb-0">

                        <div>

                            <h2 class="mb-1">

                                Peta Jaringan Bukti
                                (Evidence Mapping)

                            </h2>

                            <p class="mb-0 small">

                                Hubungan antara klaim dan
                                sumber informasi.

                            </p>

                        </div>

                        <div class="action-row">

                            <span class="tag valid">

                                ${references.length}
                                Sumber Referensi

                            </span>

                            <button
                                class="btn btn-soft btn-sm"
                                id="expandMap"
                                aria-label="Perbesar peta bukti">

                                ⛶

                            </button>

                        </div>

                    </div>

                </div>


                <div class="evidence-board"
                     id="evidenceBoard">

                    <div class="evidence-side">

                        ${references
                            .slice(0, middle)
                            .map(sourceCard)
                            .join('')}

                    </div>


                    <div class="central-node">

                        <span class="central-icon">

                            ✣

                        </span>

                        <p class="mb-1">

                            PUSAT TELAAH ANALISIS

                        </p>

                        <h3>

                            ${escapeHtml(claim.topic)}

                        </h3>

                        <p>

                            ${escapeHtml(claim.summary)}

                        </p>

                        <small>

                            ${references.length}
                            Sumber Informasi

                        </small>

                    </div>


                    <div class="evidence-side">

                        ${references
                            .slice(middle)
                            .map(sourceCard)
                            .join('')}

                    </div>

                </div>

                <p class="small text-muted mt-3">

                    Klik kartu untuk membaca sumber lengkap.
                    Indeks relevansi editorial:
                    100% langsung, 50% terkait, 25% konteks;
                    bukan probabilitas kebenaran atau skor
                    kredibilitas.

                </p>

            </div>

        </section>


        <section class="section wrap">

            <span class="eyebrow">

                TRANSPARANSI SUMBER INFORMASI

            </span>

            <h2>

                Analisis Kredibilitas Sumber

            </h2>

            <div class="row g-4 mt-2">

                ${references.map(([
                    name,
                    type,
                    title,
                    description,
                    url,
                    relevance
                ]) => `

                    <div class="col-md-6">

                        <div class="claim-meta">

                            <span class="category-tag">

                                ${escapeHtml(type)}

                            </span>

                            <strong class="blue">

                                ${relevance}% relevansi

                            </strong>

                        </div>

                        <h3 class="mt-3">

                            ${escapeHtml(name)}

                        </h3>

                        <p>

                            ${escapeHtml(description)}

                        </p>

                        <a class="link-btn"
                           href="${escapeHtml(url)}"
                           target="_blank"
                           rel="noopener noreferrer">

                            Lihat sumber lengkap →

                        </a>

                    </div>

                `).join('')}

            </div>

        </section>

    `;
}


// Halaman hasil verifikasi

function initVerification() {
    const container = select('#verifyContent');

    if (!container) return;

    const id = new URLSearchParams(
        location.search
    ).get('id') || 'garam';

    currentClaim = getClaimById(id);

    if (!currentClaim) {
        container.innerHTML = `

            <section class="section band">

                <div class="wrap">

                    ${emptyResults()}

                    <a href="jelajahi-klaim.html"
                       class="btn btn-soft mt-3">

                        Kembali ke Katalog

                    </a>

                </div>

            </section>

        `;

        return;
    }

    const claim = currentClaim;

    select('#verifyID').textContent =
        claim.id === 'garam'
            ? 'ID Verifikasi: #CY-2024-089'
            : 'ID Verifikasi: #CY-' + claim.id.toUpperCase();

    document.title = 'CekYuk — ' + claim.title;

    container.innerHTML = `

        <section class="verify-section band">

            <div class="wrap">

                <article class="white-panel">

                    <div class="claim-meta mb-3">

                        <span class="category-tag">

                            ${escapeHtml(claim.category)}

                        </span>

                        ${statusBadge(claim)}

                    </div>

                    <div class="claim-heading">

                        <div class="claim-left">

                            <span class="eyebrow">

                                Pernyataan Klaim Yang Dianalisis:

                            </span>

                            <h1>

                                “${escapeHtml(claim.title)}”

                            </h1>

                        </div>

                    </div>

                </article>

            </div>

        </section>


        ${renderClaimDetail(claim)}


        <section class="section band">

            <div class="wrap">

                <div class="white-panel verify-actions">

                    <div>

                        <h3>

                            Bantu Cegah Bahaya Misinformasi

                        </h3>

                        <p>

                            Bagikan informasi secara bijak dan
                            sertakan sumber yang dapat diperiksa.

                        </p>

                    </div>

                    <div class="action-row">

                        <button class="btn btn-primary"
                                id="shareWa">

                            ↗ Bagikan ke WhatsApp

                        </button>

                        <button class="btn btn-soft"
                                id="printPdf">

                            ⇩ Simpan Analisis PDF

                        </button>

                        <a class="btn btn-soft"
                           href="cek-fakta.html">

                            ⌕ Periksa Klaim Lain

                        </a>

                        <button class="link-btn text-danger"
                                data-dialog="report">

                            ⚑ Laporkan Hoaks Serupa

                        </button>

                    </div>

                </div>

            </div>

        </section>

    `;


    select('#expandMap').onclick = () => {
        showModal(
            'Peta Jaringan Bukti',

            `
                <h3>

                    ${escapeHtml(claim.topic)}

                </h3>

                <p>

                    ${escapeHtml(claim.summary)}

                </p>

                <div class="d-grid gap-2">

                    ${claim.sources.map(sourceCard).join('')}

                </div>
            `,

            true
        );
    };


    select('#printPdf').onclick = () => {
        window.print();
    };


    select('#shareWa').onclick = () => {
        const base = location.protocol === 'file:'
            ? ''
            : '\n' + location.href;

        const msg = `CekYuk — Hasil Cek Fakta

Klaim: ${claim.title}

Status: ${claim.status}

${claim.summary}

Sumber:
${claim.sources.map(source => source[4]).join('\n')}
${base}`;

        window.open(
            'https://wa.me/?text=' +
            encodeURIComponent(msg),

            '_blank',

            'noopener,noreferrer'
        );
    };
}


// Kuis edukasi

function initQuiz() {
    if (!select('#quiz')) return;

    selectAll('[data-answer]').forEach(b => {
        b.onclick = () => {

            selectAll('[data-answer]').forEach(x => {
                x.classList.remove(
                    'chosen',
                    'right',
                    'wrong'
                );

                x.setAttribute(
                    'aria-pressed',
                    'false'
                );
            });

            b.classList.add(
                'chosen',
                b.dataset.answer === 'b'
                    ? 'right'
                    : 'wrong'
            );

            b.setAttribute(
                'aria-pressed',
                'true'
            );

            select('#quizFeedback').textContent =
                b.dataset.answer === 'b'
                    ? 'Benar! Klaim yang besar membutuhkan bukti yang kuat, bukan sekadar pesan yang banyak dibagikan.'
                    : 'Belum tepat. Coba pilih langkah yang membantu memeriksa bukti sebelum membagikan pesan.';
        };
    });
}


// Modal

function showModal(title, body, wide = false) {

    select('#modalTitle').textContent = title;
    select('#modalBody').innerHTML = body;

    select('#infoModal .modal-dialog')
        .classList.toggle(
            'modal-lg',
            wide
        );

    bootstrap.Modal
        .getOrCreateInstance(
            select('#infoModal')
        )
        .show();
}


// Panduan edukasi

const guides = {

    guide1: [
        'Kenali ciri informasi yang patut dicurigai',

        'Perhatikan judul sensasional, ajakan menyebarkan segera, dan klaim tanpa sumber. Baca isi sampai tuntas, cari penulis dan tanggal terbit, lalu bandingkan dengan sumber lain yang kredibel. Jangan langsung menyebarkan pesan yang memancing emosi.'
    ],

    guide2: [
        'Foto asli, konteks bisa berbeda',

        'Perhatikan tanggal, lokasi, dan konteks foto atau video. Telusuri unggahan asli melalui pencarian gambar terbalik. Bandingkan keterangan dengan sumber lain; foto asli tidak selalu membuktikan narasi yang menyertainya.'
    ],

    guide3: [
        'Bedakan opini, klaim, dan fakta',

        'Opini adalah penilaian, klaim adalah pernyataan yang dapat diuji, sedangkan fakta perlu bukti yang mendukung. Periksa sumber primer, data asli, serta konteksnya. Nyatakan ketidakpastian bila bukti belum cukup.'
    ]
};


// Formulir laporan dan koreksi

function openReportForm(kind) {
    const report = kind === 'report';

    showModal(
        report
            ? 'Laporkan Hoaks'
            : 'Kontak Tim & Koreksi',

        `
            <p>

                Data tersimpan di browser perangkat ini,
                tidak dikirim ke tim. Anda dapat
                mengunduh salinannya.

            </p>

            <form id="localForm">

                <label class="form-label"
                       for="fTitle">

                    Judul atau klaim

                </label>

                <input
                    class="form-control mb-3"
                    id="fTitle"
                    name="judul"
                    required
                    value="${escapeHtml(currentClaim?.title || '')}">


                <label class="form-label"
                       for="fLink">

                    Tautan sumber (opsional)

                </label>

                <input
                    class="form-control mb-3"
                    id="fLink"
                    type="url"
                    name="tautan"
                    placeholder="https://...">


                <label class="form-label"
                       for="fNote">

                    ${
                        report
                            ? 'Alasan mencurigai klaim'
                            : 'Bagian yang perlu dikoreksi / pesan'
                    }

                </label>

                <textarea
                    class="form-control mb-3"
                    rows="4"
                    id="fNote"
                    name="pesan"
                    required></textarea>


                <div class="d-flex gap-2 flex-wrap">

                    <button class="btn btn-primary"
                            type="submit">

                        Simpan &amp; Unduh Laporan

                    </button>

                    <button class="btn btn-soft"
                            type="button"
                            id="savedReports">

                        Lihat laporan tersimpan

                    </button>

                </div>

            </form>

        `
    );


    select('#localForm').onsubmit = e => {
        e.preventDefault();

        const data = {
            jenis: kind,

            ...Object.fromEntries(
                new FormData(e.target)
            ),

            waktu: new Date().toISOString()
        };

        const all = readLocal(
            'cekyuk-reports',
            []
        );

        all.push(data);

        const saved = saveLocal(
            'cekyuk-reports',
            all
        );

        const blob = new Blob(
            [JSON.stringify(data, null, 2)],
            {
                type: 'application/json'
            }
        );

        const link = document.createElement('a');

        link.href = URL.createObjectURL(blob);
        link.download = 'cekyuk-laporan.json';

        link.click();

        setTimeout(() => {
            URL.revokeObjectURL(link.href);
        }, 1000);

        notify(
            saved
                ? 'Laporan tersimpan lokal dan salinan diunduh.'
                : 'Penyimpanan lokal tidak tersedia; salinan tetap diunduh.'
        );

        bootstrap.Modal
            .getInstance(select('#infoModal'))
            .hide();
    };


    select('#savedReports').onclick = () => {
        const all = readLocal(
            'cekyuk-reports',
            []
        );

        showModal(
            'Laporan tersimpan',

            all.length
                ? all.map(a => `

                    <div class="gray-panel mb-2">

                        <strong>

                            ${escapeHtml(a.judul)}

                        </strong>

                        <p>

                            ${escapeHtml(a.pesan)}

                        </p>

                        <small>

                            ${escapeHtml(a.jenis)}
                            · ${escapeHtml(a.waktu)}

                        </small>

                    </div>

                `).join('')

                : '<p>Belum ada laporan yang tersimpan di browser ini.</p>'
        );
    };
}


// Event tombol

document.addEventListener('click', e => {
    const b = e.target.closest('[data-dialog]');

    if (!b) return;

    const id = b.dataset.dialog;


    if (id === 'contact' || id === 'report') {
        openReportForm(id);
        return;
    }


    if (guides[id]) {
        showModal(
            guides[id][0],

            `<p>${guides[id][1]}</p>`
        );

        return;
    }


    if (id === 'method') {
        showModal(
            'Metodologi verifikasi',

            `
                <p>

                    Identifikasi klaim, telusuri sumber primer,
                    bandingkan bukti, lalu jelaskan kesimpulan
                    beserta ketidakpastiannya.

                </p>

                <h3>Status klaim</h3>

                <p>

                    <strong>Valid:</strong>
                    Bukti yang cukup mendukung klaim.

                </p>

                <p>

                    <strong>Tidak valid:</strong>
                    Bukti yang cukup bertentangan dengan klaim.

                </p>

                <p>

                    <strong>Belum dapat dipastikan:</strong>
                    Bukti belum memadai.

                </p>

                <p>

                    Pencarian menelusuri katalog klaim,
                    bukan memeriksa fakta baru secara otomatis.

                </p>

            `
        );

        return;
    }


    if (id === 'faq') {

        const faqItems = [
            [
                'Apa itu CekYuk?',

                'Platform pencarian klaim dan edukasi literasi digital.'
            ],
            [
                'Apakah CekYuk memverifikasi klaim secara otomatis?',

                'Tidak. Pencarian hanya menelusuri katalog klaim yang tersedia.'
            ],
            [
                'Bagaimana jika klaim tidak ditemukan?',

                'Coba kata kunci berbeda atau gunakan formulir lapor klaim.'
            ],
            [
                'Bagaimana mengoreksi hasil?',

                'Gunakan Kontak Tim & Koreksi. Formulir menyimpan laporan secara lokal.'
            ]
        ];

        showModal(
            'Pertanyaan yang sering diajukan',

            `
                <div class="accordion" id="faqList">

                    ${faqItems.map((a, i) => `

                        <div class="accordion-item">

                            <h3 class="accordion-header">

                                <button
                                    class="accordion-button collapsed"
                                    data-bs-toggle="collapse"
                                    data-bs-target="#faq${i}"
                                    aria-expanded="false">

                                    ${a[0]}

                                </button>

                            </h3>

                            <div id="faq${i}"
                                 class="accordion-collapse collapse"
                                 data-bs-parent="#faqList">

                                <div class="accordion-body">

                                    ${a[1]}

                                </div>

                            </div>

                        </div>

                    `).join('')}

                </div>
            `
        );
    }
});


// Inisialisasi halaman

initHome();
initCatalog();
initSearch();
initVerification();
initQuiz();
