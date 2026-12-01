const CLAIMS = [
  {
    "id": "sirsak",
    "title": "Minum Air Rebusan Daun Sirsak Menyembuhkan Kanker Stadium 4",
    "status": "TIDAK VALID",
    "category": "Kesehatan & Farmasi",
    "group": "Kesehatan",
    "date": "2024-10-12",
    "image": "sirsak.jpeg",
    "keywords": "kanker sirsak obat kesehatan"
  },
  {
    "id": "ktp",
    "title": "KTP Digital Wajib Diganti dengan Biaya Administrasi Rp150.000 Mulai Bulan Depan",
    "status": "TIDAK VALID",
    "category": "Sosial & Kebijakan",
    "group": "Sosial & Kebijakan",
    "date": "2024-10-09",
    "image": "ktp.jpeg",
    "keywords": "ktp ikd dukcapil biaya 150000"
  },
  {
    "id": "gula",
    "title": "Studi Klinis Menunjukkan Konsumsi Gula Berlebih Picu Resistensi Insulin",
    "status": "VALID",
    "category": "Sains & Gizi",
    "group": "Kesehatan",
    "date": "2024-10-05",
    "image": "gula.jpeg",
    "keywords": "gula tambahan insulin diabetes sains gizi"
  },
  {
    "id": "hibah",
    "title": "Video Menampilkan Pidato Pejabat Mengumumkan Pembagian Dana Hibah",
    "status": "TIDAK VALID",
    "category": "Teknologi & AI",
    "group": "Teknologi & AI",
    "date": "2024-10-02",
    "image": "hibah.jpeg",
    "keywords": "video ai deepfake pejabat dana hibah"
  },
  {
    "id": "panas",
    "title": "Gelombang Panas Ekstrem 50°C Akan Menerpa Seluruh Wilayah Indonesia",
    "status": "TIDAK VALID",
    "category": "Lingkungan & Sains",
    "group": "Lingkungan & Sains",
    "date": "2024-09-28",
    "image": "panas.jpeg",
    "keywords": "cuaca suhu bmkg gelombang panas"
  },
  {
    "id": "nikel",
    "title": "Pengembangan Katalis Nikel Lokal Mampu Tingkatkan Efisiensi Baterai EV",
    "status": "BELUM DAPAT DIPASTIKAN",
    "category": "Sains & Energi",
    "group": "Lingkungan & Sains",
    "date": "2024-09-20",
    "image": "nikel.jpeg",
    "keywords": "nikel baterai energi kendaraan listrik"
  },
  {
    "id": "garam",
    "title": "Garam Himalaya menyembuhkan hipertensi dan menggantikan obat dokter",
    "status": "TIDAK VALID",
    "category": "Kesehatan & Pangan",
    "group": "Kesehatan",
    "date": "2024-10-14",
    "image": "garamhimalaya.jpg",
    "keywords": "garam himalaya darah tinggi hipertensi natrium perki kemenkes",
  },
  {
    "id": "meteor",
    "title": "Video Viral Mengklaim Meteor Jatuh di Pesisir Jawa Timur",
    "status": "TIDAK VALID",
    "category": "Teknologi / Media",
    "group": "Teknologi & AI",
    "date": "2024-11-1    ",
    "image": "meteor.jpg",
    "keywords": "meteor video viral jawa timur pesisir"
  }
]


const claimDetails = {
    sirsak: {
        status: 'TIDAK VALID',
        topic: 'Daun Sirsak dan Pengobatan Kanker',
        summary: 'Belum terdapat bukti klinis yang memadai bahwa rebusan daun sirsak mampu menyembuhkan kanker stadium 4.',
        points: [
            {
                title: 'Belum terbukti menyembuhkan kanker',
                text: 'Penelitian terhadap tanaman sirsak masih terbatas dan belum membuktikan efektivitasnya sebagai pengobatan kanker pada manusia.'
            },
            {
                title: 'Penelitian laboratorium berbeda dengan uji klinis',
                text: 'Aktivitas senyawa terhadap sel kanker di laboratorium tidak otomatis menunjukkan keberhasilan pengobatan pada pasien.'
            },
            {
                title: 'Jangan menggantikan pengobatan medis',
                text: 'Pasien kanker perlu berkonsultasi dengan dokter sebelum menggunakan produk herbal sebagai terapi pendamping.'
            }
        ],
        sources: [
            {
                name: 'Cancer Research UK',
                type: 'Rujukan Onkologi',
                description: 'Tidak terdapat bukti ilmiah yang andal bahwa sirsak efektif sebagai pengobatan kanker.',
                url: 'https://www.cancerresearchuk.org/about-cancer/treatment/complementary-alternative-therapies/individual-therapies/graviola'
            },
            {
                name: 'Memorial Sloan Kettering Cancer Center',
                type: 'Institusi Medis',
                description: 'Manfaat sirsak sebagai pengobatan kanker belum didukung bukti klinis yang memadai.',
                url: 'https://www.mskcc.org/cancer-care/integrative-medicine/herbs/graviola'
            }
        ]
    },

    ktp: {
        status: 'TIDAK VALID',
        topic: 'Biaya Aktivasi Identitas Kependudukan Digital',
        summary: 'Aktivasi Identitas Kependudukan Digital (IKD) tidak dikenakan biaya administrasi. Masyarakat dapat memperoleh layanan melalui kanal resmi Dukcapil.',
        points: [
            {
                title: 'Aktivasi KTP Digital tidak dipungut biaya',
                text: 'Pelayanan aktivasi Identitas Kependudukan Digital diberikan secara gratis kepada masyarakat.'
            },
            {
                title: 'Pelayanan dilindungi oleh regulasi',
                text: 'Pasal 79A Undang-Undang Nomor 24 Tahun 2013 mengatur bahwa pengurusan dan penerbitan dokumen kependudukan tidak dipungut biaya.'
            },
            {
                title: 'Waspadai penipuan administrasi',
                text: 'Hindari memberikan data pribadi, kode OTP, atau melakukan transfer uang kepada pihak yang mengatasnamakan petugas Dukcapil.'
            }
        ],
        sources: [
            {
                name: 'Dinas Kependudukan dan Pencatatan Sipil',
                type: 'Otoritas Pemerintah',
                description: 'Informasi resmi mengenai prosedur aktivasi IKD tanpa biaya.',
                url: 'https://dukcapil.hsu.go.id/tentang-ikd/'
            },
            {
                name: 'Undang-Undang Nomor 24 Tahun 2013',
                type: 'Regulasi Resmi',
                description: 'Dasar hukum pelayanan administrasi kependudukan tanpa pungutan biaya.',
                url: 'https://jdih.kemenkeu.go.id/api/download/fulltext/2013/24TAHUN2013UU.htm'
            },
            {
                name: 'Disdukcapil Kota Surabaya',
                type: 'Informasi Pelayanan Publik',
                description: 'Imbauan mengenai modus penipuan aktivasi IKD dan pelayanan administrasi kependudukan gratis.',
                url: 'https://disdukcapil.surabaya.go.id/2025/02/17/jangan-gegabah-waspadai-penipuan-berkedok-aktivasi-ikd-2/'
            }
        ]
    },

    gula: {
        status: 'VALID',
        topic: 'Konsumsi Gula dan Resistensi Insulin',
        summary: 'Penelitian menunjukkan bahwa konsumsi gula tertentu secara berlebihan, terutama dalam kondisi surplus energi, dapat berkontribusi terhadap resistensi insulin.',
        points: [
            {
                title: 'Konsumsi gula berlebih memengaruhi metabolisme',
                text: 'Asupan fruktosa berlebih dalam kondisi surplus energi dapat menurunkan sensitivitas insulin pada hati.'
            },
            {
                title: 'Risiko dipengaruhi pola konsumsi',
                text: 'Jumlah asupan, jenis makanan, aktivitas fisik, berat badan, dan kondisi metabolisme turut memengaruhi risiko resistensi insulin.'
            },
            {
                title: 'Batasi konsumsi gula bebas',
                text: 'WHO merekomendasikan konsumsi gula bebas kurang dari 10 persen total asupan energi harian untuk mendukung kesehatan.'
            }
        ],
        sources: [
            {
                name: 'American Journal of Clinical Nutrition',
                type: 'Jurnal Ilmiah',
                description: 'Meta-analisis tahun 2016 mengenai konsumsi fruktosa dan sensitivitas insulin.',
                url: 'https://pubmed.ncbi.nlm.nih.gov/27935520/'
            },
            {
                name: 'British Medical Journal',
                type: 'Jurnal Ilmiah',
                description: 'Tinjauan sistematis mengenai sumber gula yang mengandung fruktosa dan pengendalian glukosa darah.',
                url: 'https://pubmed.ncbi.nlm.nih.gov/30463844/'
            },
            {
                name: 'World Health Organization',
                type: 'Otoritas Kesehatan Internasional',
                description: 'Pedoman konsumsi gula bebas bagi orang dewasa dan anak-anak.',
                url: 'https://www.who.int/publications/i/item/9789241549028'
            }
        ]
    },

    hibah: {
        status: 'BELUM DAPAT DIPASTIKAN',
        topic: 'Video Pejabat dan Program Dana Hibah',
        summary: 'Keaslian video pengumuman dana hibah perlu diperiksa melalui rekaman asli, identitas pejabat, dan pengumuman resmi instansi terkait.',
        points: [
            {
                title: 'Video dapat mengalami manipulasi digital',
                text: 'Teknologi kecerdasan buatan dapat digunakan untuk mengubah wajah, suara, maupun narasi dalam sebuah rekaman.'
            },
            {
                title: 'Periksa pengumuman resmi pemerintah',
                text: 'Informasi program bantuan perlu dikonfirmasi melalui instansi penyelenggara, persyaratan resmi, dan mekanisme pendaftaran yang sah.'
            },
            {
                title: 'Keaslian video belum dapat dipastikan',
                text: 'Tanpa rekaman asli dan informasi mengenai asal unggahan, video tersebut belum dapat dinilai secara meyakinkan. Hindari mengirim uang atau data pribadi.'
            }
        ],
        sources: [
            {
                name: 'Kementerian Komunikasi dan Digital',
                type: 'Klarifikasi Hoaks Terkait',
                description: 'Dokumentasi kasus manipulasi video yang menawarkan program bantuan kepada masyarakat.',
                url: 'https://www.komdigi.go.id/berita/berita-hoaks/detail/hoaks-presiden-prabowo-bagi-bagi-bantuan-biaya-sekolah-modal-usaha-dan-renovasi-rumah'
            },
            {
                name: 'Kementerian Komunikasi dan Digital',
                type: 'Pemeriksaan Konten Digital',
                description: 'Klarifikasi kasus video program dana bantuan BPJS yang menggunakan audio dan narasi hasil manipulasi.',
                url: 'https://www.komdigi.go.id/berita/berita-hoaks/detail/hoaks-program-dana-bantuan-bpjs-rp25-triliun'
            }
        ]
    },

    panas: {
        status: 'TIDAK VALID',
        topic: 'Gelombang Panas Ekstrem di Indonesia',
        summary: 'Narasi yang beredar pada 2024 mengenai gelombang panas hingga 50°C di Indonesia telah dibantah melalui penjelasan BMKG.',
        points: [
            {
                title: 'Suhu panas tidak selalu berarti heatwave',
                text: 'BMKG menjelaskan bahwa peningkatan suhu udara dapat dipengaruhi perubahan musim, radiasi matahari, dan kondisi atmosfer.'
            },
            {
                title: 'Narasi suhu 50°C telah diklarifikasi',
                text: 'Pesan berantai mengenai gelombang panas antara 40 hingga 50 derajat Celsius pada 2024 tidak sesuai dengan penjelasan meteorologis BMKG saat itu.'
            },
            {
                title: 'Pantau informasi cuaca resmi',
                text: 'Masyarakat disarankan menggunakan prakiraan cuaca dan peringatan dini BMKG untuk mengetahui kondisi terkini di wilayah masing-masing.'
            }
        ],
        sources: [
            {
                name: 'BMKG',
                type: 'Otoritas Meteorologi',
                description: 'Penjelasan resmi mengenai penyebab suhu udara panas di Indonesia pada Mei 2024.',
                url: 'https://www.bmkg.go.id/siaran-pers/bmkg-peralihan-musim-jadi-penyebab-suhu-udara-gerah'
            },
            {
                name: 'Kementerian Komunikasi dan Digital',
                type: 'Klarifikasi Hoaks',
                description: 'Pemeriksaan informasi gelombang panas antara 40 hingga 50 derajat Celsius.',
                url: 'https://www.komdigi.go.id/berita/berita-hoaks/detail/hoaks-bahaya-gelombang-panas-antara-40-dan-50-c-peringatan-bagi-warga-indonesia-malaysia-dan-singapura'
            },
            {
                name: 'ANTARA',
                type: 'Pemeriksaan Fakta',
                description: 'Penelusuran pesan berantai mengenai suhu ekstrem di Indonesia.',
                url: 'https://www.antaranews.com/berita/4105641/imbauan-persiapan-suhu-indonesia-akan-sampai-di-40-hingga-50-derajat-celsius-benarkah'
            }
        ]
    },

    nikel: {
        status: 'BELUM DAPAT DIPASTIKAN',
        topic: 'Inovasi Nikel dan Efisiensi Baterai EV',
        summary: 'Material berbasis nikel memiliki potensi dalam pengembangan baterai kendaraan listrik, tetapi efektivitas katalis nikel lokal yang dimaksud masih memerlukan bukti penelitian spesifik.',
        points: [
            {
                title: 'Nikel berpotensi meningkatkan kapasitas baterai',
                text: 'Material katoda dengan kandungan nikel tinggi dikembangkan untuk menghasilkan baterai dengan kepadatan energi yang lebih besar.'
            },
            {
                title: 'Peningkatan performa memiliki tantangan',
                text: 'Stabilitas material, degradasi kapasitas, keamanan, dan umur siklus menjadi pertimbangan penting dalam pengembangan baterai berbasis nikel.'
            },
            {
                title: 'Diperlukan publikasi penelitian spesifik',
                text: 'Keberhasilan katalis nikel lokal perlu dibuktikan melalui metode eksperimen, data pengujian, dan perbandingan dengan teknologi sebelumnya. Penelitian katoda nikel saja belum membuktikan klaim katalis tersebut.'
            }
        ],
        sources: [
            {
                name: 'Royal Society of Chemistry',
                type: 'Jurnal Ilmiah',
                description: 'Kajian mengenai peluang dan tantangan penggunaan katoda berbasis nikel pada baterai lithium-ion.',
                url: 'https://pubs.rsc.org/en/content/articlehtml/2024/ya/d3ya00631j'
            },
            {
                name: 'Journal of Energy Storage',
                type: 'Publikasi Penelitian',
                description: 'Kajian pengembangan material katoda berkandungan nikel tinggi untuk baterai lithium-ion.',
                url: 'https://www.sciencedirect.com/science/article/pii/S2352152X2400121X'
            },
            {
                name: 'Nano Energy',
                type: 'Jurnal Ilmiah',
                description: 'Penelitian mengenai mekanisme penyimpanan energi dan degradasi material katoda berbasis nikel.',
                url: 'https://doi.org/10.1016/j.nanoen.2024.109620'
            }
        ]
    },

    meteor: {
        status: 'BELUM DAPAT DIPASTIKAN',
        topic: 'Fenomena Meteor di Pesisir Jawa Timur',
        summary: 'Video yang memperlihatkan objek bercahaya di langit belum cukup untuk membuktikan bahwa meteor jatuh di pesisir Jawa Timur.',
        points: [
            {
                title: 'Objek bercahaya memerlukan identifikasi',
                text: 'Meteor merupakan fenomena ketika benda antariksa memasuki atmosfer. Namun, tidak semua objek bercahaya di langit dapat langsung diidentifikasi sebagai meteor.'
            },
            {
                title: 'Video viral dapat kehilangan konteks',
                text: 'Rekaman peristiwa astronomi dapat diunggah kembali dengan keterangan lokasi dan waktu yang berbeda dari peristiwa aslinya.'
            },
            {
                title: 'Lokasi kejadian belum terkonfirmasi',
                text: 'Diperlukan rekaman asli, informasi lokasi, waktu kejadian, dan pengamatan astronomis untuk memastikan kebenaran klaim.'
            }
        ],
        sources: [
            {
                name: 'NASA Science',
                type: 'Otoritas Astronomi',
                description: 'Penjelasan ilmiah mengenai meteor, meteoroid, dan meteorit.',
                url: 'https://science.nasa.gov/solar-system/meteors-meteorites/'
            },
            {
                name: 'Jabar Saber Hoaks',
                type: 'Pemeriksaan Fakta Terkait',
                description: 'Dokumentasi kasus video benda menyerupai meteor yang disebarkan dengan keterangan lokasi berbeda-beda.',
                url: 'https://saberhoaks.jabarprov.go.id/v2/klarifikasi/detail/PTN000652/Social%20Media%20Da%27wah%20Literacy%20on%20the%20West%20Java%20Saber%20Hoaks%20Program'
            }
        ]
    }
};

CLAIMS.forEach(claim => {
    const detail = claimDetails[claim.id];

    if (detail) {
        Object.assign(claim, detail);
        claim.date = '2026-12-01';
    }
});
;
