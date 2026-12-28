import type { Service } from './types';

export const services: Service[] = [
	{
		slug: 'custom-web-applications',
		num: '01',
		title: 'Aplikasi Web Kustom & Sistem Internal',
		tagline:
			'Platform web yang dibangun di sekitar operasional bisnis Anda — dari skema database hingga rilis produksi.',
		blurb:
			'Gantikan spreadsheet yang tercecer dan rekap order WhatsApp manual dengan satu aplikasi web terpusat. Dibangun bertahap tiap minggu, diawali discovery call 30 menit.',
		tags: ['Fullstack', 'SaaS', 'Dashboard'],
		intro: [
			'Software siap pakai sering memaksa tim Anda menyesuaikan diri dengan alur yang kaku. Saat operasional harian masih bergantung pada salin-tempel antara chat WhatsApp dan Excel, kesalahan catat akan terus menumpuk seiring naiknya jumlah transaksi.',
			'Saya merancang dan membangun aplikasi web kustom sesuai logika bisnis Anda — dashboard internal, portal klien, sistem booking, hingga produk SaaS — agar seluruh tim bekerja dari satu sumber data yang akurat.',
			'Setiap kerja sama dimulai dengan discovery call gratis selama 30 menit, bukan daftar harga kaku. Bersama-sama kita memetakan hambatan operasional, menetapkan target hasil yang terukur, lalu mengunci proposal ruang lingkup tetap (fixed-scope) sebelum penulisan kode dimulai.',
			'Stack teknisnya sengaja dipilih yang teruji dan mudah dirawat (TypeScript, Next.js atau SvelteKit, Node.js atau Bun, serta PostgreSQL dengan Prisma). Anda mendapatkan 100% kepemilikan repositori kode, dokumentasi rapi, dan pengujian otomatis pada alur kritis.'
		],
		features: [
			{
				value: '01',
				label:
					'Pemetaan alur bisnis & arsitektur database PostgreSQL selesai pada Minggu 1 pasca discovery call'
			},
			{
				value: '02',
				label:
					'Autentikasi aman & kontrol hak akses berbasis peran (admin, staf, manajer) sejak hari pertama'
			},
			{
				value: '03',
				label:
					'Dashboard operasional dengan filter instan serta fitur ekspor/impor CSV/Excel agar transisi tim mulus'
			},
			{
				value: '04',
				label:
					'Integrasi payment gateway (Midtrans/Stripe) dan notifikasi otomatis via webhook email/WhatsApp'
			},
			{
				value: '05',
				label:
					'Pengujian otomatis alur transaksi kritis & pipeline CI/CD agar rilis tidak merusak data produksi'
			},
			{
				value: '06',
				label:
					'Demo progres mingguan di staging URL untuk validasi langsung bersama tim Anda hingga serah terima'
			}
		],
		deliverables: [
			'Dokumen Spesifikasi & ERD (Minggu 1)',
			'Staging Build Mingguan (Minggu 2–5)',
			'Aplikasi Produksi & Repo Git (Minggu 4–6)',
			'Panduan Admin & Video Walkthrough',
			'30 Hari Garansi Bug Pasca-Launch'
		],
		stack: ['typescript', 'nextjs', 'svelte', 'nodejs', 'bun', 'postgresql', 'prisma', 'midtrans'],
		outcomes: [
			{
				value: 'Rekap manual -70%',
				label: 'Menggantikan input berulang di spreadsheet & chat dalam 1 siklus rilis pertama'
			},
			{
				value: 'MVP dalam 4–6 minggu',
				label: 'Alur kerja inti teruji siap dipakai tim tanpa menunggu proyek berbulan-bulan'
			},
			{
				value: 'Respons API < 200ms',
				label: 'Query terindeks dan arsitektur server ramping untuk pemakaian multi-admin harian'
			},
			{
				value: '100% kepemilikan kode',
				label: 'Seluruh repositori, skema database, dan kendali deployment diserahkan penuh'
			}
		],
		related: ['code-rescue-refactoring', 'performance-cloud-maintenance']
	},
	{
		slug: 'business-websites-landing-pages',
		num: '02',
		title: 'Website Bisnis & Landing Page Konversi',
		tagline:
			'Website cepat dan terstruktur yang mengubah trafik Google maupun iklan menjadi konsultasi nyata.',
		blurb:
			'Website brosur yang lambat membuang anggaran iklan dan trafik organik. Saya membangun website bisnis & landing page mobile-first dengan waktu muat < 2 detik dan SEO teknis lengkap.',
		tags: ['Landing Page', 'Company Profile', 'SEO'],
		intro: [
			'Banyak website bisnis tampak rapi di layar laptop desainer, namun kehilangan calon klien di ponsel: penawaran utama kabur, gambar hero berat, dan tombol kontak sulit dijangkau.',
			'Saya merekayasa website bisnis dan landing page berbasis intensi pembeli — mengarahkan pengunjung secara mulus dari memahami masalah hingga menghubungi WhatsApp, mengisi formulir, atau menjadwalkan discovery call.',
			'Proyek dimulai dengan discovery call gratis 20 menit untuk menyepakati target audiens, penawaran inti, dan metrik konversi. Anda melihat wireframe dan jadwal rilis yang jelas sebelum tahap desain dan coding berjalan.',
			'Di balik layar, SEO teknis dan kesiapan Answer Engine (AI Overviews) sudah tertanam sejak hari pertama: HTML semantik, sitemap XML, metadata OpenGraph, serta Schema JSON-LD.'
		],
		features: [
			{
				value: '01',
				label:
					'Struktur halaman berorientasi konversi dengan headline tajam di layar pertama dan CTA tanpa gesekan'
			},
			{
				value: '02',
				label:
					'Desain UI custom responsif yang diuji dari layar mobile 360px hingga desktop 1440px+'
			},
			{
				value: '03',
				label:
					'Panel CMS ringan agar tim Anda bisa memperbarui teks, layanan, dan artikel blog secara mandiri'
			},
			{
				value: '04',
				label:
					'Technical SEO & Schema JSON-LD (Service, Article, FAQPage) agar siap terindeks Google & AI search'
			},
			{
				value: '05',
				label:
					'Optimasi gambar WebP otomatis dan edge caching header agar hemat kuota & cepat di jaringan 4G'
			},
			{
				value: '06',
				label:
					'Pemasangan pelacakan klik CTA & pengiriman form agar efektivitas iklan maupun SEO terukur'
			}
		],
		deliverables: [
			'Wireframe & Struktur Copy (Hari 3–5)',
			'Website Live + SSL & Domain (Minggu 2–3)',
			'Setup Google Search Console & Sitemap',
			'Panduan Pengelolaan Konten CMS',
			'30 Hari Dukungan Penyesuaian Minor'
		],
		stack: ['svelte', 'nextjs', 'typescript', 'tailwind', 'postgresql', 'cloudflare'],
		outcomes: [
			{
				value: 'Waktu muat < 2 detik',
				label: 'Tampilan utama muncul instan di koneksi mobile 4G untuk menekan bounce rate'
			},
			{
				value: 'Skor Lighthouse 95+',
				label:
					'Terverifikasi pada Performance, Accessibility, Best Practices, dan SEO saat serah terima'
			},
			{
				value: '100% siap indeks Google',
				label: 'Sitemap dinamis, tag kanonikal, dan structured schema aktif sejak hari peluncuran'
			},
			{
				value: 'Rilis dalam 2–3 minggu',
				label: 'Sprint terstruktur dari discovery call hingga domain produksi terpasang aman'
			}
		],
		related: ['frontend-engineering', 'performance-cloud-maintenance']
	},
	{
		slug: 'web-coding-tutoring-mentoring',
		num: '03',
		title: 'Tutor & Mentoring Coding Web (Pelajar & Mahasiswa)',
		tagline:
			'Belajar web development 1-on-1 berbasis proyek nyata — khusus pelajar dan mahasiswa hingga siap portofolio.',
		blurb:
			'Pendampingan privat terstruktur untuk siswa SMA/SMK dan mahasiswa: kuasai fundamental web, bedah error tugas atau skripsi, dan rilis proyek nyata ke internet.',
		tags: ['Pelajar & Mahasiswa', 'Mentor 1-on-1', 'Project-Based'],
		intro: [
			'Sekadar menghafal sintaks tidak lagi cukup menghadapi dunia rekayasa web — sementara menyalin kode AI mentah-mentah justru membuat pelajar dan mahasiswa kesulitan saat ujian praktik, sidang tugas akhir, atau tes teknis.',
			'Program mentoring 1-on-1 ini dirancang khusus untuk pelajar (SMA/SMK) dan mahasiswa (jurusan IT maupun non-IT yang belajar web) agar benar-benar paham cara kerja aplikasi web lewat proyek nyata yang terdeploy.',
			'Setiap bimbingan diawali discovery call gratis 20 menit untuk memetakan kemampuan awal, tujuan belajar (tugas kuliah, lomba, proyek skripsi, atau portofolio magang), dan menyusun silabus belajar yang realistis.',
			'Sesi menggabungkan live pair programming, debugging terstruktur, serta Controlled Vibe Coding — melatih murid memakai AI coding sebagai asisten produktivitas tanpa kehilangan pemahaman fundamental HTTP, Git, database, dan arsitektur.'
		],
		features: [
			{
				value: '01',
				label:
					'Silabus belajar personal menyesuaikan target siswa SMA/SMK, mahasiswa baru, atau pejuang skripsi'
			},
			{
				value: '02',
				label:
					'Sesi live online 1-on-1 (60–90 menit) via screen sharing & pair programming langsung di editor murid'
			},
			{
				value: '03',
				label:
					'Jalur fundamental terstruktur: HTML semantik, Tailwind CSS responsif, TypeScript/JS, dan alur Git'
			},
			{
				value: '04',
				label:
					'Jalur fullstack modern: React/Next.js atau SvelteKit, REST API, autentikasi, dan PostgreSQL/Prisma'
			},
			{
				value: '05',
				label:
					'Pendampingan bedah error & arsitektur untuk tugas mata kuliah, proyek lomba, atau web tugas akhir'
			},
			{
				value: '06',
				label:
					'Latihan Controlled AI Coding: menulis spesifikasi jelas, memverifikasi kode AI, dan cegah bug dasar'
			}
		],
		deliverables: [
			'Roadmap & Silabus Personal (Pasca Discovery Call)',
			'Catatan Materi & Latihan Setiap Pertemuan',
			'Review Kode GitHub (< 24 Jam)',
			'1+ Proyek Portofolio Live di Internet',
			'Sesi Simulasi Demo / Persiapan Sidang Teknis'
		],
		stack: ['typescript', 'react', 'nextjs', 'svelte', 'tailwind', 'nodejs', 'postgresql', 'git'],
		outcomes: [
			{
				value: '1 web live / 4–8 sesi',
				label: 'Setiap blok belajar menghasilkan 1 proyek terdeploy dengan repositori GitHub rapi'
			},
			{
				value: 'Code review < 24 jam',
				label: 'Umpan balik tertulis pada commit dan pull request murid di antara jadwal sesi live'
			},
			{
				value: 'Mandiri saat debugging',
				label:
					'Mampu membaca stack trace, cek tab Network, dan melacak bug logika tanpa tebak-tebakan'
			},
			{
				value: 'Pakai AI secara aman',
				label:
					'Memanfaatkan AI coding lebih cepat tanpa mengorbankan konsep inti maupun keamanan kode'
			}
		],
		related: ['custom-web-applications', 'frontend-engineering']
	},
	{
		slug: 'code-rescue-refactoring',
		num: '04',
		title: 'Audit Kode, Code Rescue & Refactoring',
		tagline:
			'Menyelamatkan aplikasi web yang macet, lambat, atau hasil vibe coding agar aman di produksi.',
		blurb:
			'Sudah membuat MVP dengan bantuan AI atau mewarisi codebase rapuh yang sering error? Saya mengaudit celah keamanan, merapikan arsitektur, dan mengirim perbaikan teruji.',
		tags: ['Code Audit', 'Refactor', 'Security'],
		intro: [
			'Alat bantu AI dan prototipe kilat mempercepat peluncuran awal — sampai kebocoran API key, validasi hak akses yang jebol, query database lambat, dan kode berantakan membuat penambahan fitur baru macet total.',
			'Menulis ulang dari nol hampir selalu membuang waktu berbulan-bulan dan memunculkan bug baru. Saya menyelamatkan aplikasi web yang sudah berjalan secara bertahap agar pengguna tetap terlayani selagi fondasi kode dibenahi.',
			'Proses dimulai dengan discovery call 30 menit dan akses read-only ke repositori untuk memetakan risiko terbesar, dilanjutkan laporan audit diagnostik dalam 5 hari kerja.',
			'Setiap perbaikan dikirim dalam potongan vertikal yang teruji dengan TypeScript ketat, validasi input di sisi server, serta smoke test otomatis Playwright pada alur kritis bisnis Anda.'
		],
		features: [
			{
				value: '01',
				label:
					'Audit keamanan & dependensi: cek API key terbuka, celah autentikasi/otorisasi, injeksi, dan CVE paket'
			},
			{
				value: '02',
				label:
					'Pembersihan arsitektur pada kode buatan AI (vibe coding) atau legacy repo yang penuh duplikasi logika'
			},
			{
				value: '03',
				label:
					'Penuntasan akar masalah crash produksi, race condition transaksi, dan query database yang lambat'
			},
			{
				value: '04',
				label:
					'Penegakan type safety TypeScript serta validasi schema di setiap batas API dan input formulir'
			},
			{
				value: '05',
				label:
					'Pemasangan smoke test otomatis Playwright untuk alur login, form order, checkout, dan CRUD inti'
			},
			{
				value: '06',
				label:
					'Penyiapan pipeline CI bersih agar pengecekan tipe, linting, dan tes otomatis berjalan sebelum deploy'
			}
		],
		deliverables: [
			'Laporan Audit Prioritas (Hari ke-5)',
			'Pull Request Terdokumentasi per Modul',
			'Suite Tes Alur Kritis (Playwright)',
			'Checklist Keamanan & Serah Terima Tim'
		],
		stack: [
			'typescript',
			'react',
			'nextjs',
			'svelte',
			'nodejs',
			'postgresql',
			'prisma',
			'playwright'
		],
		outcomes: [
			{
				value: 'Audit dalam 5 hari kerja',
				label:
					'Roadmap temuan berperingkat (Kritis / Tinggi / Menengah) lengkap dengan estimasi kerja'
			},
			{
				value: '0 kredensial terbuka',
				label:
					'Pemisahan rahasia env yang aman, validasi server, dan kontrol akses per peran yang ketat'
			},
			{
				value: 'Zero feature freeze',
				label: 'Refactoring bertahap per fitur menjaga aplikasi produksi tetap aktif tanpa henti'
			},
			{
				value: '100% build & tes lolos',
				label: 'Membersihkan error TypeScript menumpuk dan mengawal jalur kritis dengan tes regresi'
			}
		],
		related: ['custom-web-applications', 'performance-cloud-maintenance']
	},
	{
		slug: 'frontend-engineering',
		num: '05',
		title: 'Frontend Engineering & Design System',
		tagline:
			'Antarmuka aksesibel, presisi, dan component library reusable yang mempercepat rilis tim produk.',
		blurb:
			'UI yang tidak konsisten memperlambat sprint dan menurunkan kepercayaan pengguna. Saya membangun design system, komponen standar WCAG, dan interaksi mulus 60fps.',
		tags: ['Design System', 'UI/UX', 'Aksesibilitas'],
		intro: [
			'Seiring produk berkembang, tampilan antarmuka mudah melenceng — gaya tombol ganda, pesan error tidak seragam, dan tambalan CSS darurat memperlambat setiap pengembangan fitur baru.',
			'Saya merekayasa arsitektur frontend dan component library yang mengembalikan keteraturan visual, sehingga halaman baru selesai jauh lebih cepat dan terasa kokoh.',
			'Setelah discovery call 30 menit bersama tim produk atau desainer Anda, saya mengaudit pola UI yang ada lalu menyusun design token serta kontrak komponen yang menyatu dengan alur repository tim.',
			'Setiap komponen dikirim lengkap dengan 4 state wajib (loading, empty, error, success) serta dukungan keyboard penuh — tanpa komponen setengah jadi.'
		],
		features: [
			{
				value: '01',
				label:
					'Audit UI & design token untuk menghapus duplikasi tombol, inkonsistensi jarak, dan variasi warna liar'
			},
			{
				value: '02',
				label:
					'Component library reusable (form, tabel, modal, navigasi) lengkap dengan 4-state UI yang konsisten'
			},
			{
				value: '03',
				label:
					'Implementasi presisi dari desain Figma di seluruh breakpoint mobile, tablet, hingga layar lebar'
			},
			{
				value: '04',
				label:
					'Kepatuhan aksesibilitas WCAG: HTML semantik, fokus keyboard modal terjaga, dan rasio kontras tinggi'
			},
			{
				value: '05',
				label:
					'Optimasi ukuran bundle JavaScript klien, lazy loading aset, serta tuning hidrasi SSR'
			},
			{
				value: '06',
				label:
					'Dokumentasi komponen interaktif (Storybook / katalog internal) agar tim langsung produktif'
			}
		],
		deliverables: [
			'Spesifikasi Audit UI & Token (Minggu 1)',
			'Component Library + Dokumentasi',
			'Pass Optimasi SSR & Bundle',
			'Laporan Uji Aksesibilitas & Lintas Browser'
		],
		stack: ['react', 'nextjs', 'svelte', 'typescript', 'tailwind', 'framer-motion', 'storybook'],
		outcomes: [
			{
				value: 'Rilis UI +40% lebih cepat',
				label: 'Komponen teruji memangkas waktu pengerjaan halaman pada setiap sprint berikutnya'
			},
			{
				value: 'Aksesibilitas 95–100',
				label: 'Navigasi keyboard lengkap dan markup semantik terverifikasi di alur pengguna inti'
			},
			{
				value: 'Interaksi mulus 60fps',
				label:
					'Transisi terarah dengan CLS < 0.1 tanpa pergeseran tata letak di ponsel kelas menengah'
			},
			{
				value: 'Menyatu dengan tim Anda',
				label: 'PR rapi mengikuti konvensi kode yang ada agar tim internal nyaman merawatnya'
			}
		],
		related: ['business-websites-landing-pages', 'web-coding-tutoring-mentoring']
	},
	{
		slug: 'performance-cloud-maintenance',
		num: '06',
		title: 'Optimasi Performa, Cloud & Web Care',
		tagline:
			'Core Web Vitals 95+, infrastruktur VPS/cloud hemat biaya, dan pemeliharaan proaktif tanpa drama.',
		blurb:
			'Setiap detik keterlambatan memangkas konversi dan efektivitas iklan. Saya membereskan bottleneck database maupun server, mengamankan Docker/VPS, serta merawat sistem rutin.',
		tags: ['Performa', 'Cloud', 'Web Care'],
		intro: [
			'Website jarang melambat dalam semalam — milidetik bocor perlahan lewat gambar berukuran raksasa, script pihak ketiga pemblokir render, query database tanpa index, dan konfigurasi server yang boros.',
			'Alih-alih memasang plugin sementara, saya mengukur telemetri pengguna nyata (CrUX, LCP, INP, TTFB, rencana eksekusi query) dan merapikan jalur kritis agar kecepatan menjadi sifat permanen sistem.',
			'Setiap kerja sama optimasi atau perawatan diawali discovery call 20 menit dan pengecekan metrik awal untuk menyusun prioritas perbaikan berdasarkan dampak bisnis tertinggi.',
			'Selain sprint percepatan, layanan Web Care memastikan stack Docker/VPS atau cloud Anda tetap aman, ter-backup otomatis, terpantau 24/7, dan diperbarui rutin tanpa mengganggu fokus tim Anda.'
		],
		features: [
			{
				value: '01',
				label:
					'Audit kecepatan menyeluruh: aset gambar, font, script pihak ketiga pemblokir, hingga slow query DB'
			},
			{
				value: '02',
				label:
					'Setup & pengamanan server produksi menggunakan Docker, Nginx reverse proxy, dan SSL otomatis'
			},
			{
				value: '03',
				label:
					'Strategi caching berlapis memakai Cloudflare Edge CDN dan Redis untuk endpoint padat trafik'
			},
			{
				value: '04',
				label:
					'Pemantauan uptime 24/7, ambang peringatan otomatis, dan performance budget di CI cegah regresi'
			},
			{
				value: '05',
				label:
					'Web Care terjadwal: pembaruan keamanan dependensi, pantau disk/memori, dan perbaikan bug ringan'
			},
			{
				value: '06',
				label:
					'Laporan kesehatan bulanan ringkas berisi tren kecepatan, catatan insiden, dan saran kapasitas'
			}
		],
		deliverables: [
			'Laporan Audit Performa & Bottleneck (Hari 3–5)',
			'Implementasi Caching & Indexing Database',
			'Konfigurasi Docker/VPS + Monitoring 24/7',
			'Runbook Pemulihan & Ringkasan Bulanan'
		],
		stack: ['bun', 'postgresql', 'redis', 'docker', 'cloudflare', 'nginx', 'grafana', 'aws'],
		outcomes: [
			{
				value: 'Core Web Vitals 95+',
				label: 'LCP < 2,5 detik, INP < 200ms, dan CLS < 0,1 terukur di perangkat pengguna nyata'
			},
			{
				value: 'Latensi p95 turun 40–70%',
				label: 'Penurunan waktu respons server setelah indexing database dan rollout caching'
			},
			{
				value: 'Target uptime 99,9%',
				label: 'Peringatan otomatis mendeteksi penurunan layanan sebelum pelanggan mengeluh'
			},
			{
				value: 'Backup teruji rutin',
				label: 'Snapshot database dan media terjadwal dengan uji pemulihan berkala anti hilang data'
			}
		],
		related: ['custom-web-applications', 'code-rescue-refactoring']
	}
];
