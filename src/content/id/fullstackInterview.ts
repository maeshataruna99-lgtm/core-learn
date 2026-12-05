import type { CardTranslation } from '../../core/localize.ts';

export const fullstackInterview: Record<string, CardTranslation> = {
  // ==================== EASY (12) ====================
  'security/http-status/fs-http-401-vs-403': {
    question: 'Kapan API mengembalikan HTTP 401 alih-alih HTTP 403?',
    options: [
      'Saat klien tidak mengirim kredensial atau token yang valid',
      'Saat pengguna terautentikasi tidak memiliki izin atas resource itu',
      'Saat body request gagal melewati validasi skema',
      'Saat rute yang diminta tidak ada di server',
    ],
    explanation: 'HTTP 401 berarti server gagal memverifikasi identitas. HTTP 403 berarti server mengenali pengguna, tetapi menolak akses.',
  },
  'cs-basics/http-methods/fs-get-vs-post': {
    question: 'Mengapa klien memakai GET alih-alih POST untuk mengambil daftar terfilter?',
    options: [
      'GET bersifat aman, idempoten, dan bisa masuk cache browser serta proxy',
      'GET mengenkripsi parameter query otomatis pada HTTP biasa',
      'POST tidak dapat mengirim data JSON ke server backend',
      'GET menghapus keharusan status 200 OK pada respons',
    ],
    explanation: 'Request GET tidak mengubah state server. Browser dan CDN dapat menyimpan respons GET di cache dengan aman.',
  },
  'security/auth-storage/fs-httponly-cookie-vs-localstorage': {
    question: 'Mengapa tim menyimpan refresh token di cookie HttpOnly alih-alih localStorage?',
    options: [
      'JavaScript tidak bisa membaca cookie HttpOnly sehingga risiko pencurian token XSS turun',
      'Cookie HttpOnly menampung hingga 50 MB data sesi',
      'localStorage menghapus semua key setiap halaman dimuat ulang',
      'Browser tidak pernah mengirim cookie pada request API same-origin',
    ],
    explanation: 'Skrip XSS bisa membaca `localStorage` langsung. Flag `HttpOnly` memblokir akses `document.cookie` dari JavaScript.',
  },
  'security/cors/fs-cors-purpose': {
    question: 'Apa yang dikontrol header CORS pada respons API?',
    options: [
      'Origin browser mana yang boleh membaca respons lewat JavaScript',
      'Pengguna database mana yang boleh menjalankan query tabel produksi',
      'Apakah curl atau Postman boleh mengirim request ke server',
      'Bagaimana sertifikat TLS mengenkripsi paket TCP saat transit',
    ],
    explanation: 'Browser menegakkan Same-Origin Policy. Header CORS memberi tahu browser origin frontend eksternal mana yang boleh membaca respons.',
  },
  'cs-basics/rest-api/fs-http-201-created': {
    question: 'Kode status mana yang paling tepat saat POST berhasil membuat pengguna baru?',
    options: [
      '201 Created',
      '204 No Content',
      '304 Not Modified',
      '409 Conflict',
    ],
    explanation: 'Status `201 Created` memberi tahu klien bahwa server berhasil membuat resource baru.',
  },
  'sql-db/relational-keys/fs-primary-vs-foreign-key': {
    question: 'Apa jaminan constraint FOREIGN KEY pada tabel relasional?',
    options: [
      'Setiap nilai non-null cocok dengan baris yang ada di tabel rujukan',
      'Setiap baris di tabel mendapat ID integer auto-increment',
      'Kolom menyimpan nilai terenkripsi tanpa indeks',
      'Query pada tabel melewati full table scan otomatis',
    ],
    explanation: 'Foreign key menjaga integritas referensial antara baris anak dan baris induk.',
  },
  'security/passwords/fs-hashing-vs-encryption': {
    question: 'Mengapa backend melakukan hash pada password alih-alih mengenkripsinya?',
    options: [
      'Hash bersifat satu arah sehingga tidak ada yang bisa mendekripsi digest password bocor',
      'Hash memadatkan password agar muat di query string URL',
      'Algoritma enkripsi hanya bekerja pada PIN angka',
      'Hash memungkinkan server mengirim password asli saat reset',
    ],
    explanation: 'Hash satu arah seperti `bcrypt` atau `Argon2` melindungi pengguna walau penyerang mencuri isi database.',
  },
  'typescript-node/configuration/fs-env-variables': {
    question: 'Mengapa API key harus berada di environment variable, bukan di file kode sumber?',
    options: [
      'Rahasia keluar dari riwayat git dan berubah per lingkungan tanpa edit kode',
      'Environment variable mengenkripsi semua lalu lintas HTTP otomatis',
      'Browser membaca file `.env` server langsung untuk mempercepat render',
      'Node.js tidak dapat memuat konstanta string dari modul TypeScript',
    ],
    explanation: 'Memisahkan konfigurasi dari kode mencegah kebocoran rahasia di git dan mendukung nilai berbeda di staging serta produksi.',
  },
  'vue3/rendering/fs-spa-vs-ssr': {
    question: 'Apa beda Server-Side Rendering (SSR) dengan Single-Page App (SPA) murni saat muat awal?',
    options: [
      'Server mengirim HTML jadi lebih dulu sebelum JavaScript klien melakukan hidrasi',
      'Browser mengompilasi file TypeScript lokal tanpa langkah build',
      'SSR menghapus semua request jaringan setelah halaman awal terbuka',
      'SPA menjalankan query SQL langsung di dalam DOM browser',
    ],
    explanation: 'SSR mengirim HTML siap pakai dari server agar tampilan awal cepat dan SEO baik, lalu JavaScript memasang event handler.',
  },
  'typescript-node/javascript-basics/fs-strict-equality': {
    question: 'Mengapa kode JavaScript dan TypeScript memilih `===` daripada `==`?',
    options: [
      '`===` memeriksa nilai dan tipe tanpa koersi tipe implisit',
      '`===` membandingkan dua objek berdasarkan kesamaan properti mendalam',
      '`==` melempar SyntaxError saat runtime untuk perbandingan string',
      '`===` berjalan asinkron pada event loop',
    ],
    explanation: 'Kesetaraan longgar `==` mengubah tipe secara diam-diam (seperti `0 == ""`), sedangkan `===` mewajibkan tipe dan nilai cocok.',
  },
  'cs-basics/data-formats/fs-json-serialization': {
    question: 'Mengapa backend menserialisasi objek ke JSON sebelum mengirim respons HTTP?',
    options: [
      'HTTP mengirim aliran teks atau byte, bukan objek memori bahasa pemrograman',
      'JSON memadatkan gambar biner menjadi string kecil otomatis',
      'Database hanya menerima query SQL dalam sintaks JSON',
      'JSON mencegah serangan cross-site scripting di setiap browser',
    ],
    explanation: 'Serialisasi mengubah objek memori menjadi format teks standar yang bisa dibaca bahasa klien mana pun.',
  },
  'cs-basics/git-workflow/fs-git-merge-vs-rebase': {
    question: 'Apa efek perintah `git rebase main` pada commit branch fitur kamu?',
    options: [
      'Memutar ulang commit branch kamu di atas commit terbaru `main`',
      'Menghapus branch remote `main` setelah menggabungkan riwayat',
      'Membuat merge commit kosong tanpa memindahkan riwayat branch',
      'Membuang file lokal yang belum di-commit pada working tree',
    ],
    explanation: 'Rebase menulis ulang commit fitur di atas ujung branch target agar riwayat tetap linear.',
  },

  // ==================== MEDIUM (12) ====================
  'security/jwt-sessions/fs-jwt-revocation': {
    question: 'Apa kompromi utama JWT access token stateless dibanding sesi server?',
    options: [
      'Server tidak bisa mencabut JWT aktif sebelum kedaluwarsa tanpa state tambahan',
      'JWT stateless mewajibkan pencarian database pada setiap request',
      'Signature JWT membuka kunci rahasia penandatangan ke semua klien',
      'Browser memblokir header `Authorization: Bearer` pada koneksi HTTPS',
    ],
    explanation: 'JWT valid tetap diterima hingga `exp` kecuali kamu menyimpan denylist atau memakai access token berumur pendek dengan refresh token.',
  },
  'sql-db/joins/fs-inner-vs-left-join': {
    question: 'Apa beda `LEFT JOIN` dan `INNER JOIN` antara tabel `users` dan `orders`?',
    options: [
      '`LEFT JOIN` mempertahankan semua baris pengguna walau pengguna punya nol pesanan',
      '`LEFT JOIN` membuang pengguna yang memiliki lebih dari satu pesanan',
      '`INNER JOIN` mengembalikan nilai NULL untuk semua baris kiri tanpa pasangan',
      '`LEFT JOIN` mengurutkan hasil berdasarkan primary key otomatis',
    ],
    explanation: '`LEFT JOIN` menjaga semua baris dari tabel kiri dan mengisi kolom kanan yang tidak cocok dengan `NULL`.',
  },
  'sql-db/query-performance/fs-n-plus-one': {
    question: 'Bagaimana cara mengatasi masalah query N+1 saat memuat 50 post beserta penulisnya?',
    options: [
      'Ambil penulis dalam satu query batch (`WHERE id IN (...)` atau join)',
      'Pindahkan setiap query penulis ke dalam loop `Promise.all` berisi 50 panggilan',
      'Tambahkan klausa `LIMIT 50` pada tiap query penulis tunggal',
      'Matikan indeks database pada foreign key `author_id`',
    ],
    explanation: 'Batching atau eager loading mengganti 1 + N perjalanan jaringan menjadi 1 atau 2 query saja.',
  },
  'sql-db/indexing/fs-btree-index-tradeoff': {
    question: 'Biaya apa yang muncul saat menambah banyak indeks B-tree pada tabel yang sering ditulis?',
    options: [
      'Setiap `INSERT`, `UPDATE`, dan `DELETE` harus memperbarui tiap indeks serta memakai lebih banyak ruang',
      'Indeks memperlambat query `SELECT` yang memfilter kolom terindeks',
      'PostgreSQL menghapus constraint foreign key saat tabel punya tiga indeks',
      'Indeks mengunci seluruh server database selama query baca',
    ],
    explanation: 'Indeks mempercepat pembacaan, tetapi setiap operasi tulis harus merawat setiap pohon indeks terkait.',
  },
  'nestjs-prisma/pagination/fs-cursor-vs-offset-pagination': {
    question: 'Mengapa paginasi cursor lebih unggul daripada paginasi `OFFSET` pada halaman dalam?',
    options: [
      'Cursor langsung melompat ke kunci lewat indeks tanpa memindai baris yang dilewati',
      'Paginasi cursor mengembalikan seluruh baris tabel dalam satu respons',
      '`OFFSET` tidak bisa mengurutkan baris berdasarkan kolom waktu atau ID',
      'Paginasi cursor melewati serialisasi jaringan untuk array JSON',
    ],
    explanation: 'Nilai `OFFSET` besar memindai lalu membuang ribuan baris. Paginasi cursor juga mencegah duplikasi item saat baris baru masuk.',
  },
  'cs-basics/caching/fs-cache-aside-pattern': {
    question: 'Pada pola Cache-Aside, apa langkah aplikasi saat terjadi cache miss?',
    options: [
      'Baca dari database, tulis hasilnya ke cache, lalu kembalikan ke pemanggil',
      'Kembalikan HTTP 404 langsung tanpa memeriksa database',
      'Hapus seluruh kluster cache sebelum mengulang pencarian kunci',
      'Tunggu trigger database mendorong baris ke Redis',
    ],
    explanation: 'Aplikasi memeriksa cache lebih dulu. Saat miss, aplikasi memuat dari database lalu mengisi cache dengan TTL.',
  },
  'security/rate-limiting/fs-rate-limiting': {
    question: 'Kode status HTTP mana yang harus API kembalikan saat klien melewati batas rate limit?',
    options: [
      '429 Too Many Requests beserta header `Retry-After`',
      '500 Internal Server Error',
      '404 Not Found',
      '202 Accepted',
    ],
    explanation: 'Status `429 Too Many Requests` meminta klien menunggu, dan `Retry-After` memberi tahu waktu coba ulang.',
  },
  'nestjs-prisma/api-reliability/fs-idempotency-key': {
    question: 'Bagaimana idempotency key melindungi endpoint `POST /payments` saat klien mengulang request?',
    options: [
      'Server menyimpan kunci dan mengembalikan hasil pertama tanpa menagih dua kali',
      'Klien melewati pemeriksaan handshake TLS pada request kedua',
      'Database menghapus semua baris duplikat setelah pembayaran selesai',
      'Load balancer mengubah percobaan ulang `POST` menjadi request `GET`',
    ],
    explanation: 'Idempotency key mengikat pengulangan request klien ke satu operasi logis pada server.',
  },
  'security/web-security/fs-xss-vs-csrf': {
    question: 'Bagaimana serangan CSRF berbeda dari serangan XSS?',
    options: [
      'CSRF menyalahgunakan cookie sesi dari situs lain; XSS menjalankan skrip sisipan di origin kamu',
      'CSRF hanya menyerang aplikasi mobile native; XSS hanya menyerang database SQL',
      'XSS membutuhkan token CSRF valid pada header request',
      'CSRF mencuri password langsung dari hash `bcrypt` di PostgreSQL',
    ],
    explanation: 'XSS mengeksekusi skrip penyerang di dalam situs tepercaya. CSRF menipu browser yang sedang login agar mengirim request tak diinginkan.',
  },
  'sql-db/transactions/fs-acid-atomicity': {
    question: 'Apa jaminan sifat Atomicity dalam transaksi database ACID?',
    options: [
      'Semua operasi dalam transaksi commit bersama atau rollback seluruhnya',
      'Setiap query baca melihat data tanpa mengambil kunci database apa pun',
      'Database mereplikasi setiap penulisan ke tiga wilayah dalam 1 ms',
      'Tiap pernyataan SQL berjalan di thread CPU terpisah sendiri',
    ],
    explanation: 'Jika satu langkah transaksi gagal, database membatalkan semua perubahan sebelumnya dalam transaksi itu.',
  },
  'cs-basics/realtime/fs-websocket-vs-sse': {
    question: 'Kapan Server-Sent Events (SSE) menjadi pilihan lebih sederhana daripada WebSockets?',
    options: [
      'Saat hanya server yang mendorong pembaruan langsung lewat HTTP standar ke klien',
      'Saat dua klien mengirim frame audio biner peer-to-peer',
      'Saat browser butuh komunikasi dua arah penuh lewat UDP',
      'Saat server harus mengirim pembaruan ketika tab browser tertutup',
    ],
    explanation: 'SSE memakai streaming HTTP satu arah dengan fitur sambung ulang bawaan browser. WebSockets lebih cocok untuk trafik dua arah.',
  },
  'nestjs-prisma/database-scaling/fs-connection-pooling': {
    question: 'Mengapa layanan backend memakai connection pool database alih-alih membuka koneksi per request?',
    options: [
      'Membuka handshake TCP dan TLS per request menambah latensi dan menghabiskan batas koneksi DB',
      'Connection pool melewati pemeriksaan autentikasi SQL agar query lebih cepat',
      'PostgreSQL menolak query yang datang lewat soket TCP yang dipakai ulang',
      'Connection pooling mengubah tabel relasional menjadi key Redis di memori',
    ],
    explanation: 'Tiap koneksi database memakan memori server dan waktu handshake. Pool memakai ulang koneksi hangat dengan aman.',
  },

  // ==================== HARD (12) ====================
  'messaging/distributed-transactions/fs-transactional-outbox': {
    question: 'Masalah apa yang dipecahkan pola Transactional Outbox saat menulis ke DB dan mengirim event?',
    options: [
      'Mencegah kegagalan parsial saat DB sudah commit tetapi pengiriman ke broker gagal',
      'Menghapus kebutuhan indeks database pada tabel event',
      'Menjamin pengiriman tepat satu kali tanpa idempotency di sisi consumer',
      'Mengganti message broker dengan polling HTTP sinkron',
    ],
    explanation: 'Kamu menulis baris domain dan event outbox dalam satu transaksi DB lokal. Relay lalu menerbitkan event itu dengan andal.',
  },
  'sql-db/concurrency/fs-optimistic-vs-pessimistic-locking': {
    question: 'Kapan kamu memilih optimistic locking (kolom versi) dibanding `SELECT ... FOR UPDATE`?',
    options: [
      'Saat konflik tulis jarang dan menahan lock baris lintas request menurunkan throughput',
      'Saat setiap request bersamaan mengubah baris penghitung yang sama persis',
      'Saat mesin database tidak mendukung klausa `WHERE`',
      'Saat kamu ingin transaksi memblokir tanpa batas hingga lock bebas',
    ],
    explanation: 'Optimistic locking menghindari antrean lock pada konflik rendah dan mendeteksi penulisan usang lewat pemeriksaan versi saat update.',
  },
  'nestjs-prisma/zero-downtime/fs-expand-contract-migration': {
    question: 'Bagaimana Expand-and-Contract memungkinkan ubah nama kolom tanpa downtime saat rolling deploy?',
    options: [
      'Tambah kolom baru, tulis ganda dan backfill, deploy pembaca baru, lalu hapus kolom lama',
      'Kunci tabel, ubah nama kolom, lalu mulai ulang semua kontainer bersamaan',
      'Hapus kolom lama lebih dulu agar kontainer baru cepat gagal pada query lama',
      'Simpan kolom baru hanya di `localStorage` browser selama proses deploy',
    ],
    explanation: 'Versi aplikasi lama dan baru berjalan bersama saat rolling deploy sehingga kedua skema harus tetap kompatibel hingga selesai.',
  },
  'cs-basics/caching-at-scale/fs-cache-stampede': {
    question: 'Bagaimana cara mencegah cache stampede saat key populer kedaluwarsa di bawah trafik tinggi?',
    options: [
      'Gabungkan miss bersamaan dengan lock singleflight atau perbarui sebelum TTL habis',
      'Atur TTL cache menjadi 0 detik pada semua key populer',
      'Arahkan setiap cache miss ke full table scan pada database utama',
      'Matikan eviksi Redis dan mulai ulang semua pod API',
    ],
    explanation: 'Singleflight atau pembaruan dini memastikan hanya satu worker menghitung ulang nilai sementara lainnya menunggu atau memakai data lama.',
  },
  'sql-db/replication/fs-replication-lag-read-your-writes': {
    question: 'Pengguna memperbarui profil lalu langsung memuat ulang, tetapi melihat data lama dari read replica. Apa solusinya?',
    options: [
      'Arahkan pembacaan pengguna itu ke DB utama sesaat setelah penulisan',
      'Perpanjang jeda replikasi menjadi 30 detik',
      'Hapus database utama dan tulis langsung ke semua replika',
      'Simpan profil lama di `sessionStorage` selama 24 jam',
    ],
    explanation: 'Read replica asinkron tertinggal dari DB utama. Rute read-your-writes mengirim pembacaan pasca-tulis ke DB utama atau menunggu LSN.',
  },
  'cs-basics/distributed-systems/fs-cap-theorem': {
    question: 'Menurut teorema CAP, apa yang harus dipilih sistem terdistribusi saat partisi jaringan terjadi?',
    options: [
      'Tolak tulis/baca agar tetap konsisten (CP) atau layani data yang mungkin usang (AP)',
      'Jamin konsistensi linearizable dan ketersediaan 100% secara bersamaan',
      'Ubah semua tabel relasional menjadi koleksi dokumen otomatis',
      'Matikan semua node hingga manusia memperbaiki cache DNS',
    ],
    explanation: 'Partisi jaringan pasti terjadi di sistem nyata. Saat partisi, sistem menukar Consistency (CP) dengan Availability (AP).',
  },
  'messaging/reliability/fs-dlq-idempotent-consumer': {
    question: 'Mengapa memasangkan Dead-Letter Queue (DLQ) dengan consumer idempoten pada pemrosesan job asinkron?',
    options: [
      'Idempotency menangani retry aman, dan DLQ mengisolasi pesan racun setelah batas retry',
      'DLQ menghapus job gagal diam-diam agar worker tidak pernah mencatat error',
      'Consumer idempoten mencegah pesan masuk ke broker sama sekali',
      'DLQ menjamin nol latensi jaringan antara producer dan consumer',
    ],
    explanation: 'Pengiriman at-least-once bisa mengirim duplikat sehingga consumer wajib idempoten. Pesan bermasalah pindah ke DLQ agar antrean tidak macet.',
  },
  'cs-basics/scaling/fs-stateless-horizontal-scaling': {
    question: 'Mengapa sesi pengguna di memori gagal saat API diskalakan di belakang load balancer round-robin?',
    options: [
      'Request berikutnya bisa menuju instans lain yang tidak memiliki sesi memori lokal itu',
      'Load balancer round-robin membuang semua cookie pada koneksi HTTPS',
      'Proses Node.js dan Java tidak dapat berbagi host PostgreSQL yang sama',
      'Penskalaan horizontal mematikan header HTTP keep-alive',
    ],
    explanation: 'Simpan state sesi bersama di Redis atau pakai token bertanda tangan agar instans API mana pun dapat melayani request.',
  },
  'messaging/resilience/fs-circuit-breaker': {
    question: 'Apa tindakan Circuit Breaker saat masuk ke state Open setelah kegagalan layanan hilir berulang?',
    options: [
      'Gagal cepat secara lokal tanpa memanggil dependensi bermasalah hingga masa jeda berakhir',
      'Mengulang panggilan ke endpoint gagal dalam loop ketat tanpa henti',
      'Menghapus connection pool database lokal secara permanen',
      'Menggandakan batas waktu tunggu pada setiap request HTTP masuk',
    ],
    explanation: 'Gagal cepat menghentikan habisnya thread/soket berantai dan memberi waktu layanan hilir pulih sebelum uji coba Half-Open.',
  },
  'security/oauth2/fs-oauth-pkce': {
    question: 'Mengapa SPA publik memakai alur OAuth 2.0 Authorization Code dengan PKCE alih-alih client secret?',
    options: [
      'Bundle browser tidak bisa menyembunyikan rahasia, dan PKCE mengikat penukaran kode ke verifier sekali pakai',
      'PKCE menyimpan password pengguna di dalam fragmen hash URL',
      'PKCE melewati validasi sertifikat HTTPS pada jaringan seluler',
      'Authorization Code dengan PKCE mengirim access token di query string biasa',
    ],
    explanation: 'PKCE (`code_verifier` dan `code_challenge`) mencegah serangan penyadapan kode otorisasi pada klien publik.',
  },
  'sql-db/multi-tenancy/fs-multi-tenant-rls': {
    question: 'Bagaimana PostgreSQL Row-Level Security (RLS) memperkuat isolasi data multi-tenant?',
    options: [
      'Database menegakkan filter `tenant_id` pada setiap query walau kode aplikasi lupa klausa `WHERE`',
      'RLS membuat instans server fisik terpisah untuk setiap akun pengguna',
      'RLS mengenkripsi setiap kolom tabel dengan kunci browser klien',
      'RLS mematikan semua foreign key lintas tabel skema bersama',
    ],
    explanation: 'Menegakkan kebijakan tenant di lapisan database mencegah kebocoran lintas tenant akibat filter ORM yang terlewat.',
  },
  'vue3/ssr-performance/fs-hydration-mismatch-cwv': {
    question: 'Apa penyebab SSR hydration mismatch pada framework frontend?',
    options: [
      'Render awal klien menghasilkan pohon DOM yang berbeda dari HTML kiriman server',
      'Backend mengembalikan HTTP 200 OK dengan kompresi gzip aktif',
      'Browser menyimpan file CSS statis dengan `Cache-Control: immutable`',
      'API mengembalikan array JSON terurut menurun berdasarkan `created_at`',
    ],
    explanation: 'Nilai non-deterministik seperti `Date.now()` atau pengecekan `window` saat render awal membuat pohon DOM server dan klien berbeda.',
  },

  // ==================== 1. FUNDAMENTAL & CORE CONCEPTS (ADDITIONS) ====================
  'cs-basics/architecture/fs-fe-be-fullstack-roles': {
    question: 'Bagaimana perbedaan tanggung jawab Frontend dan Backend dalam aplikasi web?',
    options: [
      'Frontend merender UI di klien; Backend menjalankan logika bisnis, auth, dan akses database di server',
      'Frontend menulis tabel SQL langsung; Backend menggambar layout CSS di browser',
      'Frontend menyimpan password database dengan aman di dalam tag meta HTML',
      'Backend mengompilasi komponen React atau Vue di dalam PostgreSQL',
    ],
    explanation: 'Fullstack developer menghubungkan UI klien, kontrak API, logika server, dan penyimpanan database secara menyeluruh.',
  },
  'cs-basics/rest-api/fs-rest-vs-graphql': {
    question: 'Masalah apa yang dipecahkan GraphQL dibanding endpoint REST yang bentuknya tetap?',
    options: [
      'Klien meminta hanya field yang dibutuhkan sehingga menghindari over-fetching dan under-fetching',
      'GraphQL menghapus kebutuhan autentikasi atau otorisasi di server',
      'GraphQL menyimpan seluruh tabel relasional di dalam localStorage browser',
      'GraphQL meniadakan kode status HTTP dan query database sepenuhnya',
    ],
    explanation: 'REST mengembalikan payload tetap per URL. GraphQL memungkinkan klien meminta field bersarang yang tepat dalam satu request.',
  },
  'cs-basics/http-methods/fs-put-vs-patch': {
    question: 'Apa perbedaan `PUT` dan `PATCH` pada resource REST?',
    options: [
      '`PUT` mengganti seluruh representasi resource; `PATCH` memperbarui sebagian field saja',
      '`PUT` hanya membuat baris baru; `PATCH` menghapus baris lama',
      '`PATCH` menyimpan respons di cache DNS; `PUT` melewati enkripsi TLS',
      '`PUT` mengirim data di parameter query; `PATCH` hanya memakai header HTTP',
    ],
    explanation: 'Kirim seluruh field resource dengan `PUT`. Kirim hanya field yang berubah dengan `PATCH`.',
  },
  'security/auth/fs-authn-vs-authz': {
    question: 'Apa perbedaan Authentication dan Authorization?',
    options: [
      'Authentication memverifikasi siapa pengguna; Authorization memeriksa apa yang boleh pengguna akses',
      'Authentication mengenkripsi kolom SQL; Authorization memadatkan payload JSON',
      'Authorization berjalan sebelum login; Authentication hanya berjalan pada rute admin',
      'Authentication memberi kelas CSS; Authorization memvalidasi formulir HTML',
    ],
    explanation: 'Login membuktikan identitas (Authentication). Pemeriksaan peran atau kepemilikan menentukan izin akses (Authorization).',
  },

  // ==================== 2. FRONTEND (ADDITIONS) ====================
  'vue3/reactivity/fs-virtual-dom-reactivity': {
    question: 'Mengapa framework modern memakai Virtual DOM atau reaktivitas terarah alih-alih menulis ulang `innerHTML`?',
    options: [
      'Keduanya menghitung pembaruan DOM minimal sehingga menghindari render ulang lambat dan menjaga fokus input',
      'Keduanya melewati DOM browser dan menggambar piksel langsung lewat soket TCP',
      'Keduanya menyimpan setiap state komponen di dalam SQLite pada server',
      'Keduanya memblokir semua event listener JavaScript saat halaman digulir',
    ],
    explanation: 'Diffing DOM minimal atau binding reaktif hanya memperbarui node yang berubah agar UI tetap cepat.',
  },
  'vue3/hooks/fs-state-vs-effect-memo': {
    question: 'Kapan kamu memakai `useMemo` atau `computed` alih-alih menyimpan state turunan di `useState` + `useEffect`?',
    options: [
      'Setiap nilai berasal murni dari state atau props yang ada tanpa efek samping',
      'Setiap kamu mengirim request HTTP `POST` ke gateway pembayaran',
      'Setiap kamu memasang listener ukuran `window` saat mount',
      'Setiap kamu perlu mengubah prop induk secara langsung',
    ],
    explanation: 'Nilai turunan tidak butuh state atau effect tambahan. Menghitungnya langsung mencegah bug sinkronisasi usang dan render ganda.',
  },
  'vue3/performance/fs-frontend-code-splitting': {
    question: 'Bagaimana code splitting per rute meningkatkan kecepatan muat awal aplikasi web?',
    options: [
      'Browser hanya mengunduh chunk JavaScript untuk rute aktif alih-alih satu bundle raksasa',
      'Server mengompilasi semua gambar PNG menjadi string JavaScript inline',
      'Browser mematikan cache HTTP untuk stylesheet CSS',
      'Code splitting menjalankan migrasi database di dalam Web Worker',
    ],
    explanation: 'Lazy-loading rute mengecilkan ukuran JS awal sehingga Time to Interactive lebih cepat.',
  },
  'vue3/forms/fs-controlled-vs-uncontrolled': {
    question: 'Apa beda komponen input Controlled dan Uncontrolled?',
    options: [
      'State framework memegang nilai Controlled; elemen DOM sendiri memegang nilai Uncontrolled',
      'Input Uncontrolled tidak bisa mengirim data di dalam form HTML',
      'Input Controlled melewati semua event keyboard di browser',
      'Input Uncontrolled memvalidasi email otomatis ke PostgreSQL',
    ],
    explanation: 'Input Controlled mengikat `value` ke state untuk validasi instan. Input Uncontrolled membaca ref DOM saat submit.',
  },
  'vue3/state/fs-state-management-scale': {
    question: 'Kapan aplikasi frontend besar perlu memindahkan state ke store (Pinia, Redux, Zustand) dibanding state lokal?',
    options: [
      'Saat banyak komponen berjauhan berbagi dan mengubah state klien yang sama, seperti auth atau keranjang',
      'Saat satu modal butuh flag boolean buka/tutup',
      'Saat kamu memformat string tanggal statis di dalam satu komponen',
      'Saat kamu menyimpan semua respons API server manual tanpa invalidasi',
    ],
    explanation: 'Biarkan state UI lokal tetap lokal. Pakai store global untuk state lintas pohon, dan pakai query library untuk cache server.',
  },
  'vue3/css/fs-css-specificity': {
    question: 'Selektor CSS mana yang menang saat beberapa aturan menargetkan elemen yang sama?',
    options: [
      'Aturan dengan spesifisitas lebih tinggi (inline > ID > kelas/atribut > tag), atau aturan terakhir jika seri',
      'Aturan yang muncul lebih dulu menurut urutan abjad di stylesheet',
      'Aturan dengan nama properti paling pendek',
      'Aturan yang dimuat dari CDN eksternal sebelum gaya lokal',
    ],
    explanation: 'Spesifisitas menentukan prioritas. Tim menghindari selektor ID dan `!important` dengan memakai utility class atau scoped CSS.',
  },
  'vue3/rendering/fs-ssr-ssg-isr': {
    question: 'Apa beda Incremental Static Regeneration (ISR) dari SSG murni dan SSR?',
    options: [
      'ISR menyajikan halaman statis dari cache lalu membangun ulang halaman usang di latar belakang sesuai interval',
      'ISR menjalankan query SQL di service worker browser pada setiap klik',
      'SSG merender ulang setiap request di server tanpa cache',
      'SSR membuat HTML sekali saat build dan tidak pernah memperbaruinya',
    ],
    explanation: 'SSG membangun sekali saat deploy, SSR merender per request, dan ISR menyegarkan halaman statis berkala di latar belakang.',
  },

  // ==================== 3. BACKEND (ADDITIONS) ====================
  'sql-db/architecture/fs-sql-vs-nosql': {
    question: 'Kapan database relasional SQL lebih cocok daripada NoSQL document store?',
    options: [
      'Saat data memiliki skema ketat, join kompleks, dan transaksi ACID multi-baris',
      'Saat kamu menyimpan log tidak terstruktur yang tidak pernah punya relasi',
      'Saat kamu ingin nol validasi skema pada saldo buku besar keuangan',
      'Saat aplikasi berjalan sepenuhnya offline di localStorage browser',
    ],
    explanation: 'SQL unggul pada relasi terstruktur dan konsistensi kuat. NoSQL cocok untuk dokumen fleksibel atau beban key-value bervolume tinggi.',
  },
  'security/uploads/fs-safe-file-upload': {
    question: 'Praktik mana yang mengamankan upload file pengguna di server backend?',
    options: [
      'Periksa magic bytes dan ukuran file, ganti nama ke UUID, lalu simpan di luar web root atau di object storage',
      'Percayai header `Content-Type` dan simpan nama file asli di folder `public/`',
      'Eksekusi file `.js` unggahan sebentar untuk mengecek error sintaks',
      'Simpan file video berukuran megabyte di dalam cookie JWT',
    ],
    explanation: 'Penyerang bisa memalsukan ekstensi dan `Content-Type`. Selalu verifikasi signature file, batasi ukuran, dan pisahkan lokasi simpan.',
  },
  'nestjs-prisma/middleware/fs-middleware-concept': {
    question: 'Apa peran middleware dalam framework HTTP backend?',
    options: [
      'Berjalan sebelum atau sesudah handler rute untuk menangani logging, parsing auth, CORS, atau error di satu tempat',
      'Mengompilasi template frontend Vue menjadi gambar PNG statis',
      'Mengganti primary key database dengan angka pecahan acak',
      'Membangun sambungan serat optik fisik antar pusat data',
    ],
    explanation: 'Middleware memusatkan urusan lintas rute agar handler fokus pada logika bisnis.',
  },

  // ==================== 4. DATABASE & QUERY (ADDITIONS) ====================
  'sql-db/queries/fs-where-vs-having': {
    question: 'Pada query SQL dengan `GROUP BY`, apa beda `HAVING` dengan `WHERE`?',
    options: [
      '`WHERE` menyaring baris sebelum pengelompokan; `HAVING` menyaring kelompok setelah agregasi (`COUNT`, `SUM`)',
      '`HAVING` berjalan sebelum `FROM`; `WHERE` berjalan setelah `ORDER BY`',
      '`WHERE` menyaring hasil agregat; `HAVING` hanya menyaring kolom string',
      '`HAVING` menghapus baris duplikat permanen dari tabel',
    ],
    explanation: 'Pakai `WHERE` untuk mempersempit baris lebih awal (memakai indeks). Pakai `HAVING` untuk menyaring hasil grup agregat.',
  },
  'sql-db/performance/fs-optimize-slow-query': {
    question: 'Apa langkah awal terbaik saat mendiagnosis query SQL yang lambat di produksi?',
    options: [
      'Jalankan `EXPLAIN ANALYZE` untuk memeriksa sequential scan, strategi join, dan jumlah baris aktual',
      'Tambahkan `SELECT *` dan hapus semua klausa `WHERE` dari query',
      'Mulai ulang server database setiap sepuluh menit',
      'Ubah semua foreign key integer menjadi kolom `TEXT`',
    ],
    explanation: '`EXPLAIN ANALYZE` membuka rencana eksekusi nyata serta menyorot indeks yang hilang atau pemindaian mahal.',
  },
  'sql-db/indexing/fs-composite-index-order': {
    question: 'Kamu punya indeks komposit pada `(tenant_id, created_at)`. Query mana yang memakainya paling efektif?',
    options: [
      '`WHERE tenant_id = 5 AND created_at > \'2026-01-01\'`',
      '`WHERE created_at > \'2026-01-01\'` tanpa `tenant_id`',
      '`WHERE LOWER(email) = \'a@b.com\'`',
      '`WHERE status != \'DONE\'` untuk seluruh tenant',
    ],
    explanation: 'Indeks komposit B-tree mengikuti aturan prefiks paling kiri: saring kolom kesetaraan terdepan (`tenant_id`) lebih dulu.',
  },
  'sql-db/transactions/fs-isolation-levels': {
    question: 'Mengapa sistem konkuren tinggi menaikkan level isolasi dari `READ COMMITTED` ke `SERIALIZABLE` atau memakai lock selektif?',
    options: [
      'Isolasi lebih kuat mencegah anomali seperti non-repeatable read dan write skew dengan biaya retry atau antrean lock',
      '`READ COMMITTED` mengizinkan dirty read atas baris yang belum commit di PostgreSQL',
      '`SERIALIZABLE` mematikan semua rollback transaksi saat error constraint',
      'Isolasi lebih tinggi menghapus kebutuhan primary key pada tabel',
    ],
    explanation: 'Isolasi lebih ketat mencegah anomali race halus, tetapi memicu retry serialisasi saat terjadi persaingan tulis.',
  },

  // ==================== 5. SYSTEM DESIGN / ARCHITECTURE (ADDITIONS) ====================
  'cs-basics/system-design/fs-url-shortener': {
    question: 'Arsitektur mana yang cocok untuk pemendek URL bertrafik tinggi (banyak baca, kode pendek)?',
    options: [
      'Buat kunci Base62 unik, simpan pemetaan di DB, dan cache redirect populer di Redis/CDN',
      'Simpan semua URL pendek di dalam array JavaScript memori pada satu server API',
      'Jalankan pemindaian `LIKE \'%code%\'` pada kolom teks tanpa indeks tiap redirect',
      'Sematkan seluruh URL target ke dalam sertifikat RSA 4096-bit tiap klik',
    ],
    explanation: 'Pemendek URL sangat berat di pembacaan. Menyimpan lookup populer di Redis menjaga latensi redirect tetap rendah.',
  },
  'cs-basics/system-design/fs-monolith-vs-microservices': {
    question: 'Mengapa tim kecil sering memulai dengan monolith modular alih-alih microservices?',
    options: [
      'Monolith modular menghindari latensi jaringan terdistribusi, deploy rumit, dan beban transaksi lintas layanan',
      'Microservices tidak bisa terhubung ke database PostgreSQL atau Redis',
      'Monolith tidak bisa berjalan di belakang load balancer di produksi',
      'Microservices melarang pemakaian TypeScript atau Java di backend',
    ],
    explanation: 'Microservices membantu tim besar independen menskalakan terpisah, tetapi menambah kerumitan jaringan, observabilitas, dan deploy.',
  },
  'cs-basics/system-design/fs-load-balancer-vs-reverse-proxy': {
    question: 'Apa beda Load Balancer dari Reverse Proxy dasar?',
    options: [
      'Reverse Proxy meneruskan request ke server backend; Load Balancer membagi trafik ke beberapa instans sehat',
      'Reverse Proxy berjalan di dalam browser pengguna; Load Balancer berjalan di dalam SQLite',
      'Load Balancer mengompilasi file TypeScript; Reverse Proxy mengecilkan CSS',
      'Reverse Proxy memblokir trafik HTTPS pada port 443',
    ],
    explanation: 'Nginx bisa berperan sebagai keduanya: menghentikan TLS sebagai reverse proxy sekaligus membagi trafik ke node API.',
  },

  // ==================== 6. DEVOPS & TOOLS (ADDITIONS) ====================
  'cs-basics/git-workflow/fs-resolve-git-conflict': {
    question: 'Apa langkahmu setelah menyunting penanda konflik (`<<<<<<<`, `=======`, `>>>>>>>`) saat merge Git?',
    options: [
      'Jalankan tes, stage file hasil perbaikan dengan `git add`, lalu selesaikan merge atau rebase',
      'Jalankan `git push --force` langsung tanpa stage file',
      'Hapus direktori `.git` dan clone ulang repositori',
      'Commit penanda mentah `<<<<<<< HEAD` agar CI memperbaikinya nanti',
    ],
    explanation: 'Selalu verifikasi perilaku dengan tes setelah menyelesaikan konflik manual sebelum melakukan commit.',
  },
  'cs-basics/devops/fs-cicd-pipeline': {
    question: 'Apa tujuan utama pipeline CI/CD otomatis?',
    options: [
      'Menjalankan lint, typecheck, tes, build, dan deploy aman secara konsisten pada tiap push atau pull request',
      'Melewati code review dan mendorong kode belum teruji langsung ke produksi',
      'Mengganti kontrol versi Git dengan unggah file ZIP manual',
      'Mematikan pengecekan kompiler TypeScript agar build lebih cepat',
    ],
    explanation: 'CI menangkap regresi lebih awal lewat pengecekan otomatis, dan CD mengirim build terverifikasi secara konsisten.',
  },
  'cs-basics/devops/fs-docker-containers': {
    question: 'Mengapa tim mengemas aplikasi backend ke dalam kontainer Docker?',
    options: [
      'Kontainer membungkus runtime, pustaka OS, dan kode sehingga berjalan identik di dev, CI, dan produksi',
      'Docker mengganti kernel Linux dengan mesin JavaScript browser',
      'Kontainer menghapus kebutuhan cadangan database atau pemantauan',
      'Docker mengubah query SQL lambat menjadi indeks cepat otomatis',
    ],
    explanation: 'Image kontainer menghilangkan perbedaan lingkungan ("jalan di mesin saya") di seluruh target deploy.',
  },

  // ==================== 7. BEHAVIORAL / SOFT SKILL (ADDITIONS) ====================
  'cs-basics/behavioral/fs-star-challenging-project': {
    question: 'Bagaimana cara menyusun jawaban tentang proyek paling menantang saat wawancara perilaku?',
    options: [
      'Pakai STAR: jelaskan Situation, Task, Action spesifikmu, dan Result terukur',
      'Sebutkan semua versi paket npm tanpa menjelaskan masalah atau hasil apa pun',
      'Salahkan rekan tim atas tiap keterlambatan dan lewati bagian yang kamu bangun',
      'Ucapkan definisi buku teks umum tanpa menyebut kompromi nyata',
    ],
    explanation: 'Pewawancara mencari rasa tanggung jawab, kompromi teknis yang kamu pilih, dan dampak nyatanya.',
  },
  'cs-basics/behavioral/fs-debug-production-issue': {
    question: 'Apa pendekatan terbaik saat melacak bug produksi yang sulit direproduksi di lokal?',
    options: [
      'Periksa log terstruktur, correlation ID, metrik, dan deploy terbaru, lalu isolasi reproduksi minimal',
      'Push tebakan `console.log` acak langsung ke produksi tanpa memeriksa log',
      'Tutup tiket bug langsung jika bug tidak muncul di localhost',
      'Kosongkan database produksi untuk mengatur ulang state pengguna',
    ],
    explanation: 'Data observabilitas mempersempit jalur kegagalan dengan cepat. Tes minimal mencegah bug kembali muncul.',
  },
  'cs-basics/behavioral/fs-tight-deadline-tradeoffs': {
    question: 'Bagaimana cara menangani tenggat waktu ketat tanpa merilis fitur inti yang rusak?',
    options: [
      'Komunikasi lebih awal, pangkas ruang lingkup non-inti ke MVP, jaga tes jalur kritis, dan catat tech debt',
      'Lewati semua validasi, cek auth, dan penanganan error diam-diam',
      'Bekerja diam sampai tenggat lewat baru memberi tahu pemangku kepentingan',
      'Tulis ulang seluruh backend memakai framework baru dua hari sebelum rilis',
    ],
    explanation: 'Engineer andal menjaga kebenaran sistem dan mengomunikasikan kompromi ruang lingkup sejak dini alih-alih menyembunyikan risiko.',
  },
  'cs-basics/behavioral/fs-remote-communication': {
    question: 'Kebiasaan mana yang membuat tim engineering remote bekerja efektif?',
    options: [
      'Tulis pembaruan asinkron jelas, deskripsi PR ringkas, serta hambatan eksplisit beserta opsi solusi',
      'Kirim pesan samar "halo" lalu tunggu berjam-jam tanpa konteks',
      'Ubah kontrak API tanpa dokumentasi dan tanpa memberi tahu tim frontend',
      'Hindari code review dan merge setiap branch langsung ke `main`',
    ],
    explanation: 'Tulisan asinkron berkonteks lengkap membantu rekan lintas zona waktu tanpa rapat terus-menerus.',
  },
};
