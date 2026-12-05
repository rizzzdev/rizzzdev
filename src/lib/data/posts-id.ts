import type { Post } from './types';

export const posts: Post[] = [
	{
		slug: 'core-web-vitals-conversion-rate',
		category: 'performance',
		date: 'Mar 2026',
		title: 'Mengapa Core Web Vitals Masih Menentukan Tingkat Konversi Anda',
		excerpt:
			'Setiap 100ms waktu muat yang Anda hemat adalah pendapatan nyata. Cara saya mengaudit, memperbaiki, dan menjaga performa di atas 95 — permanen.',
		body: [
			'Peringkat pencarian Google memperlakukan kecepatan sebagai faktor ranking, tetapi cerita yang jauh lebih besar adalah apa yang dilakukan kecepatan pada funnel Anda sendiri. Perbaikan 100ms di Largest Contentful Paint berkorelasi dengan kenaikan konversi yang terukur — dan untuk e-commerce, itu sering kali 1–2% pendapatan. Dalam skala besar, itu membayar seluruh program performa berkali-kali lipat.',
			'## Mengapa kecepatan menentukan konversi',
			'Halaman lambat menghukum Anda dua kali. Pertama, peringkatnya turun: Core Web Vitals adalah bagian dari sinyal page experience Google, jadi situs lambat kehilangan visibilitas yang sudah diraihnya. Kedua, dan lebih mahal, konversinya rendah: pengunjung meninggalkan halaman yang butuh lebih dari beberapa detik untuk menjadi interaktif, dan mereka mengingat pengalamannya. Pengguna yang menunggu adalah pengguna yang ragu — dan keraguan adalah musuh checkout.',
			'Datanya konsisten di semua industri. Setiap 100ms waktu muat yang dihemat menaikkan konversi sekitar 0,1–1% tergantung vertikalnya, dan efeknya paling kuat justru di tempat yang paling penting: traffic mobile, pasar berkembang, dan koneksi latensi tinggi. Kecepatan bukan perbaikan kosmetik. Ini tuas pendapatan dengan kemiringan yang terukur.',
			'## Tiga metrik yang benar-benar penting',
			'Core Web Vitals ada tiga, dan masing-masing mengukur jenis rasa sakit yang berbeda:',
			'**LCP — Largest Contentful Paint.** Berapa lama hingga konten utama (biasanya gambar hero, headline, atau foto produk) tampil. Ini metrik "apakah ada yang terjadi?". Target: di bawah 2,5 detik.',
			'**INP — Interaction to Next Paint.** Seberapa cepat halaman merespons tap dan klik. Ini menggantikan FID dan menangkap kenyataan modern bahwa aplikasi terasa lambat saat interaksinya tertinggal. Target: di bawah 200ms.',
			'**CLS — Cumulative Layout Shift.** Seberapa banyak halaman melompat saat dimuat, yang membuat pengguna salah tap dan kehilangan posisi. Target: di bawah 0,1.',
			'Kebanyakan tim terkejut dengan apa yang muncul di audit sungguhan: gambar hero yang terlalu besar, script pihak ketiga di jalur kritis, font yang memblokir rendering, atau query database yang berjalan di setiap kunjungan halaman. Metriknya hanya gejala — perbaikannya selalu di hulu.',
			'## Proses, bukan plugin',
			'Perbaikannya bukan plugin atau mencentang CDN. Itu proses: ukur di perangkat nyata, temukan tiga pelanggar terburuk, kirim perbaikan sesuai prioritas, dan tegakkan budget di CI sehingga regresi tidak pernah rilis. Itulah bedanya antara tambalan sekali jalan dan kecepatan sebagai properti permanen produk Anda.',
			'Secara konkret, satu pass performa yang berhasil terlihat seperti ini:',
			'1. **Ukur di perangkat nyata.** Skor lab di Lighthouse hanya titik awal; data lapangan dari CrUX memberi tahu apa yang benar-benar dialami pengguna.',
			'2. **Temukan tiga pelanggar terburuk.** Setiap situs punya: gambar gemuk, script pemblokir, API lambat. Perbaiki tiga teratas dan Anda menyelesaikan 80% masalah.',
			'3. **Kirim sesuai prioritas.** Dampak terbesar dulu, usaha terkecil dulu — dan selalu dengan pengukuran sebelum/sesudah.',
			'4. **Tegakkan budget di CI.** Jika bundle baru mendorong LCP melewati budget, build gagal. Kecepatan menjadi kontrak, bukan harapan.',
			'## Kasus bisnisnya',
			'Kabar baiknya: sebagian besar tim hanya berjarak tiga sprint fokus dari 90+. Kabar lebih baiknya: pekerjaan yang membuat situs cepat juga membuatnya lebih murah di-hosting dan lebih mudah dirawat. Halaman lebih cepat berarti resource server lebih sedikit, payload lebih kecil, dan codebase tanpa tumpukan tambalan performa. Kecepatan itu compounding — sama seperti kelambatan.',
			'## FAQ',
			'**Apakah Google benar-benar memakai Core Web Vitals sebagai faktor ranking?**',
			'Ya — ini bagian dari sinyal page experience yang dipakai dalam ranking, bersama mobile-friendliness dan safe browsing. Kecepatan juga mendorong konversi langsung, yang efeknya lebih besar bagi kebanyakan bisnis.',
			'**Berapa lama audit dan perbaikan performa?**',
			'Kebanyakan situs mencapai 90+ di mobile dan desktop dalam tiga sprint fokus. Auditnya sendiri butuh beberapa hari; perbaikannya tergantung pelanggar yang ditemukan.',
			'**Bisakah saya tetap memakai semua script pihak ketiga dan tetap lolos?**',
			'Sering bisa, jika dimuat async atau ditunda dari jalur kritis. Audit memberi tahu persis script mana yang menyedot detik-detik Anda — tidak perlu menebak.'
		],
		related: ['hidden-cost-of-technical-debt', 'accessibility-is-a-growth-strategy'],
		faq: [
			{
				q: 'Apakah Google benar-benar memakai Core Web Vitals sebagai faktor ranking?',
				a: 'Ya — ini bagian dari sinyal page experience yang dipakai dalam ranking, bersama mobile-friendliness dan safe browsing. Kecepatan juga mendorong konversi langsung, yang efeknya lebih besar bagi kebanyakan bisnis.'
			},
			{
				q: 'Berapa lama audit dan perbaikan performa?',
				a: 'Kebanyakan situs mencapai 90+ di mobile dan desktop dalam tiga sprint fokus. Auditnya sendiri butuh beberapa hari; perbaikannya tergantung pelanggar yang ditemukan.'
			},
			{
				q: 'Bisakah saya tetap memakai semua script pihak ketiga dan tetap lolos?',
				a: 'Sering bisa, jika dimuat async atau ditunda dari jalur kritis. Audit memberi tahu persis script mana yang menyedot detik-detik Anda — tidak perlu menebak.'
			}
		]
	},
	{
		slug: 'hidden-cost-of-technical-debt',
		category: 'architecture',
		date: 'Feb 2026',
		title: 'Biaya Tersembunyi Technical Debt di Startup yang Bertumbuh',
		excerpt:
			'Kecepatan menang di tahun pertama, tapi jalan pintas berbunga. Cara refactor tanpa pernah menghentikan produk.',
		body: [
			'Setiap startup mengambil jalan pintas untuk rilis — itu rasional. Perangkapnya adalah memperlakukannya sebagai permanen. Utang berbunga: setiap fitur yang dibangun di atas fondasi rapuh butuh lebih lama, mengirim lebih banyak bug, dan melemahkan semangat tim yang merawatnya.',
			'## Mengapa jalan pintas berbunga',
			'Technical debt bukan masalah kode — ini masalah arus kas. Jalan pintas menghemat satu hari hari ini dan membebani satu hari, lalu dua hari, lalu seminggu, setiap kali kode yang disentuhnya diperluas. Bunganya dibayar dalam kecepatan, dan tagihannya selalu datang: biasanya tepat sebelum launch, saat tim paling tidak sanggup.',
			'Bunga majemuknya tak terlihat saat itu juga. Tidak ada satu fitur pun yang terasa lebih lambat. Tapi ukur trennya — cycle time per fitur, tingkat bug per rilis, waktu onboarding engineer baru — dan kurvanya tak salah lagi. Tim tidak tiba-tiba memburuk; mereka melambat karena fondasi tempat mereka berdiri semakin rapuh.',
			'Ada juga biaya manusia. Engineer yang bertarung dengan codebase rapuh setiap hari kelelahan, dan orang yang memahami bagian-bagian rapuh menjadi tak tergantikan. Konsentrasi pengetahuan itu sendiri adalah risiko: satu kepergian bisa menghentikan seluruh roadmap.',
			'## Waktu yang tepat untuk refactor',
			'Kebenaran yang kontra-intuitif: waktu terbaik untuk refactor adalah saat semuanya berjalan, bukan saat terbakar. Refactor di bawah tekanan deadline menghasilkan utang generasi kedua — Anda menulis ulang terburu-buru, memotong sudut yang Anda janjikan tidak akan dipotong, dan berakhir dengan sistem rapuh baru yang terlihat lebih berkilau dengan biaya sama.',
			'Saat produk stabil, pendapatan terprediksi, dan tim punya ruang gerak, itulah jendelanya. Tujuannya bukan codebase sempurna — itu tidak ada. Tujuannya menghapus kerapuhan spesifik yang mengenakan bunga tertinggi.',
			'## Ukur utang seperti metrik lain',
			'Pendekatan praktis: alokasikan persentase tetap dari setiap siklus untuk membayar utang, ukur seperti metrik lain, dan refactor dalam potongan vertikal agar produk terus rilis. Kemajuan, bukan kesempurnaan.',
			'Metrik yang penting sederhana:',
			'1. **Cycle time** — berapa lama dari ide ke produksi. Cycle time yang naik adalah tanda paling awal utang menumpuk.',
			'2. **Tingkat bug per rilis** — cacat per deploy. Lonjakan di sini berarti fondasi retak.',
			'3. **Waktu commit pertama engineer baru** — jika onboarding melambat, kompleksitas menang.',
			'4. **Keyakinan deploy** — seberapa gugup tim sebelum rilis. Kegugupan adalah biaya yang terukur.',
			'Tidak ada yang butuh platform mewah. Spreadsheet pun cukup. Intinya membuat utang terlihat dan menjadikan pelunasannya item tetap di roadmap, bukan keadaan darurat.',
			'## Refactor dalam potongan vertikal',
			'Kesalahan terbesar dalam refactor adalah melakukannya horizontal: tulis ulang layer database, lalu API, lalu UI — dan tidak mengirim apa pun selama tiga bulan sementara tim ketakutan. Potongan vertikal membaliknya. Ambil satu fitur — satu alur pengguna nyata — dan pindahkan ujung-ke-ujung ke fondasi baru. Rilis. Ukur. Lalu pindahkan berikutnya.',
			'Potongan vertikal menjaga produk terus rilis, menjaga setiap perubahan teruji, dan memberi tim bukti awal bahwa fondasi baru lebih baik. Momentum mengalahkan kesempurnaan, dan produk tidak pernah berhenti.',
			'## FAQ',
			'**Berapa banyak waktu yang harus dihabiskan untuk technical debt?**',
			'10–20% tetap dari setiap siklus adalah titik awal yang masuk akal. Angkanya tidak sepenting konsistensinya — utang yang dilunasi rutin tidak pernah menjadi darurat.',
			'**Haruskah kami menulis ulang seluruh sistem dari nol?**',
			'Hampir tidak pernah. Rewrite membuang bertahun-tahun pelajaran dan perbaikan bug. Refactor dalam potongan vertikal memberi hasil yang sama dengan risiko jauh lebih kecil.',
			'**Bagaimana tahu refactor berhasil?**',
			'Ukur empat metrik di atas sebelum dan sesudah. Jika cycle time turun, tingkat bug turun, dan deploy terasa aman lagi, refactor membayar dirinya sendiri.'
		],
		related: ['core-web-vitals-conversion-rate', 'accessibility-is-a-growth-strategy'],
		faq: [
			{
				q: 'Berapa banyak waktu yang harus dihabiskan untuk technical debt?',
				a: '10\u201320% tetap dari setiap siklus adalah titik awal yang masuk akal. Angkanya tidak sepenting konsistensinya \u2014 utang yang dilunasi rutin tidak pernah menjadi darurat.'
			},
			{
				q: 'Haruskah kami menulis ulang seluruh sistem dari nol?',
				a: 'Hampir tidak pernah. Rewrite membuang bertahun-tahun pelajaran dan perbaikan bug. Refactor dalam potongan vertikal memberi hasil yang sama dengan risiko jauh lebih kecil.'
			},
			{
				q: 'Bagaimana tahu refactor berhasil?',
				a: 'Ukur cycle time, tingkat bug, waktu onboarding, dan keyakinan deploy sebelum dan sesudah. Jika cycle time turun dan deploy terasa aman lagi, refactor membayar dirinya sendiri.'
			}
		]
	},
	{
		slug: 'accessibility-is-a-growth-strategy',
		category: 'frontend',
		date: 'Jan 2026',
		title: 'Aksesibilitas Bukan Checklist — Itu Strategi Pertumbuhan',
		excerpt:
			'Antarmuka yang aksesibel adalah antarmuka yang lebih baik untuk semua orang: WCAG AAA, pasar lebih besar, dan konversi lebih tinggi.',
		body: [
			'Aksesibilitas biasanya dibingkai sebagai kepatuhan — daftar centang yang harus dipenuhi sebelum launch. Pembingkaian itu meleset: teknik yang membuat situs aksesibel — hierarki jelas, target sentuh lega, kontras tinggi, dukungan keyboard — adalah teknik yang sama yang membuat situs terasa premium bagi semua orang.',
			'## Aksesibilitas adalah keputusan bisnis',
			'Kasus bisnisnya lugas. Miliaran orang memiliki disabilitas atau memakai teknologi bantu; situs aksesibel menangkap pasar yang diabaikan kompetitor. Dan setiap perbaikan aksesibilitas cenderung mengangkat SEO dan konversi untuk semua pengguna.',
			'Perhatikan tumpang tindihnya: HTML semantik yang diandalkan pembaca layar adalah markup yang sama yang diurai mesin pencari. Struktur heading yang jelas yang membantu pengguna keyboard bernavigasi adalah hierarki yang sama yang membantu Google memahami halaman Anda. Teks tautan deskriptif yang membantu pengguna pembaca layar memutuskan adalah anchor text yang sama yang memperbaiki internal linking. Aksesibilitas dan SEO bukan dua alur kerja terpisah — itu pekerjaan yang sama, diukur berbeda.',
			'## Teknik yang sama yang membuat situs premium',
			'Inilah reframe yang mengubah cara kerja tim. Kontras tinggi bukan konsesi — itu yang membuat desain terasa tajam dan percaya diri. Target tap yang lega bukan kompromi — itu yang membuat antarmuka terasa ringan. Focus state bukan pelengkap — itu yang membuat produk terasa direkayasa, bukan sekadar dihias.',
			'Situs yang paling terlihat mahal biasanya yang paling aksesibel, karena aksesibilitas memaksa disiplin: hierarki sungguhan, warna terkendali, spacing konsisten, perilaku terprediksi. Disiplin itulah yang membedakan produk yang dirancang dari halaman yang dihias.',
			'## Mulai dari mana',
			'Mulai kecil: HTML semantik, label sungguhan, focus terlihat, kontras yang lolos AAA. Lebih murah dari yang Anda kira, dan ia compounding. Satu pass pertama yang praktis butuh beberapa hari dan menghapus hambatan paling umum:',
			'1. **HTML semantik.** Pakai elemen yang bermakna sesuai fungsinya — button untuk tombol, nav untuk navigasi, heading berurutan. Menang gratis, dampak terbesar.',
			'2. **Label sungguhan.** Setiap field form butuh label yang diumumkan pembaca layar. Placeholder bukan label.',
			'3. **Focus terlihat.** Jangan pernah menghapus outline fokus tanpa menggantinya dengan sesuatu yang jelas terlihat.',
			'4. **Kontras yang lolos AAA.** Teks di atas background harus mencapai rasio kontras paling ketat — itu membuat semuanya lebih tajam.',
			'5. **Cakupan keyboard.** Setiap fitur harus bisa dijangkau dan dioperasikan tanpa mouse. Jika berfungsi dengan keyboard, ia berfungsi dengan pembaca layar, switch device, dan remote TV.',
			'## Aksesibilitas dan SEO',
			'Lift-nya terukur: situs aksesibel cenderung ranking lebih baik, konversi lebih baik, dan melayani audiens lebih besar dengan biaya traffic yang sama. Dan risiko mengabaikannya tumbuh — tuntutan hukum aksesibilitas meningkat, dan hukumannya nyata.',
			'Mulai dengan lima poin di atas dan ukur: waktu di halaman, konversi, dan pangsa pengunjung yang memakai teknologi bantu. Yang akan Anda temukan: perubahan yang membantu 15% pengguna dengan disabilitas juga mengangkat pengalaman semua orang. Itu bukan kepatuhan. Itu strategi pertumbuhan.',
			'## FAQ',
			'**Apakah WCAG AAA realistis untuk website biasa?**',
			'Ya untuk kebanyakan situs konten. AAA menuntut kontras ketat dan struktur jelas — keduanya bisa dicapai dengan design system yang disengaja. Disiplinnya terbayar dalam halusnya hasil.',
			'**Apakah aksesibilitas benar-benar memengaruhi ranking SEO?**',
			'HTML semantik, struktur heading, dan tautan deskriptif adalah milik bersama kedua disiplin. Halaman aksesibel cenderung lebih terstruktur, dan Google menghargai struktur.',
			'**Berapa lama satu pass aksesibilitas?**',
			'Satu pass pertama di situs tipikal butuh beberapa hari dan menghapus hambatan paling umum. Penegakan berkelanjutan di code review menjaganya tidak mundur.'
		],
		related: ['core-web-vitals-conversion-rate', 'hidden-cost-of-technical-debt'],
		faq: [
			{
				q: 'Apakah WCAG AAA realistis untuk website biasa?',
				a: 'Ya untuk kebanyakan situs konten. AAA menuntut kontras ketat dan struktur jelas \u2014 keduanya bisa dicapai dengan design system yang disengaja. Disiplinnya terbayar dalam halusnya hasil.'
			},
			{
				q: 'Apakah aksesibilitas benar-benar memengaruhi ranking SEO?',
				a: 'HTML semantik, struktur heading, dan tautan deskriptif adalah milik bersama kedua disiplin. Halaman aksesibel cenderung lebih terstruktur, dan Google menghargai struktur.'
			},
			{
				q: 'Berapa lama satu pass aksesibilitas?',
				a: 'Satu pass pertama di situs tipikal butuh beberapa hari dan menghapus hambatan paling umum. Penegakan berkelanjutan di code review menjaganya tidak mundur.'
			}
		]
	}
];
