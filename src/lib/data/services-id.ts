import type { Service } from './types';

export const services: Service[] = [
	{
		slug: 'custom-web-applications',
		num: '01',
		title: 'Custom Web Applications',
		tagline:
			'Platform web dirancang di sekitar operasional Anda — dari database hingga deployment.',
		blurb:
			'Platform web dirancang di sekitar operasional Anda — dari database hingga deployment. Produk SaaS, marketplace, dan alat internal yang mengurangi pekerjaan manual dan membuka pendapatan baru.',
		tags: ['Fullstack', 'SaaS', 'E-commerce'],
		intro: [
			'Software jadi-jadian selalu kompromi. Ia memaksa tim Anda beradaptasi dengan alat, bukan sebaliknya. Custom web application dibangun di sekitar alur kerja persis Anda — menghilangkan pekerjaan manual, solusi sementara, dan spreadsheet yang diam-diam memperlambat bisnis.',
			'Saya membawa produk dari halaman kosong hingga produksi: arsitektur, build, pengujian, dan deployment — lalu menyerahkan sistem yang benar-benar dimiliki tim Anda.',
			'Kapan sebaiknya membangun custom? Saat tim Anda bergantung pada spreadsheet, email yang bolak-balik, atau alat yang sudah tidak cocok lagi. Aplikasi web custom menggantikan proses yang rapuh itu dengan satu sistem yang pas dengan cara kerja Anda — bukan cara kerja yang diasumsikan vendor software.',
			'Setiap kerja sama dimulai dengan diskusi kebutuhan, bukan penawaran harga instan. Saya memetakan proses Anda, menemukan hambatan yang layak diotomatisasi, lalu mengusulkan solusi dengan ruang lingkup dan harga yang jelas. Bisa fixed-scope untuk satu deliverable, atau sebagai perpanjangan tim untuk pengembangan produk berkelanjutan — apa pun pilihannya, Anda yang memiliki kode dan deployment.',
			'Stack yang dipakai sengaja sederhana dan teruji: Next.js dan React di frontend, Node.js di backend, PostgreSQL untuk data. Artinya tim Anda bisa merekrut tenaga dengan keahlian ini di mana pun di dunia, ekosistemnya besar, dan Anda tidak pernah terkunci pada platform proprietary yang menaikkan harga di kemudian hari.',
			'Pengembangan aplikasi web custom adalah investasi, bukan biaya. Ketika satu proses manual menghabiskan jam kerja tim setiap minggu, ROI otomatisasinya biasanya terlihat dalam hitungan minggu — bukan tahun. Itulah kacamata yang saya pakai di setiap proyek: hambatan apa yang dihilangkan, dan seberapa cepat ia membayar kembali?',
			'Sebagian besar klien saya adalah pelaku bisnis, bukan developer — founder, kepala operasional, dan manajer yang paham betul kebutuhan bisnisnya tapi tidak ingin mengelola tim software sendiri. Saya berbicara dengan bahasa yang jelas, menunjukkan software yang berfungsi setiap minggu, dan menerjemahkan keputusan teknis ke istilah bisnis. Anda tidak perlu membaca kode untuk tahu apa yang Anda bayar.',
			'Aplikasi web adalah aset jangka panjang, jadi ia dibangun untuk bertahan: tes otomatis yang berjalan di setiap perubahan, pembaruan dependency sebagai perawatan rutin, dan penguatan keamanan sebagai standar — bukan tambahan. Saat Anda menyerahkannya ke tim sendiri nanti, dokumentasi dan arsitektur yang rapi memungkinkan mereka mengembangkannya tanpa rewrite total.'
		],
		features: [
			{
				value: '01',
				label:
					'Fullstack build — frontend Next.js/React, backend Node.js, PostgreSQL atau database yang sudah ada'
			},
			{ value: '02', label: 'Autentikasi, peran, dan izin tertanam sejak hari pertama' },
			{ value: '03', label: 'Integrasi dengan Stripe, ERP, CRM, Slack, atau API internal apa pun' },
			{
				value: '04',
				label: 'Dashboard admin yang benar-benar dipakai tim Anda, bukan sekadar ditoleransi'
			},
			{
				value: '05',
				label: 'Tes otomatis dan CI/CD, sehingga rilis tidak pernah merusak produksi'
			},
			{ value: '06', label: 'Dokumentasi jelas dan transfer pengetahuan — tanpa kotak hitam' },
			{ value: '07', label: 'Arsitektur multi-tenant dan white-label untuk produk SaaS' },
			{ value: '08', label: 'Migrasi data dari sistem lama dan spreadsheet, tanpa downtime' }
		],
		deliverables: [
			'Desain & arsitektur',
			'MVP berfungsi dalam 4–8 minggu',
			'Source code + deployment',
			'Dukungan 3 bulan pasca-launch',
			'Sesi training & serah terima',
			'Opsi SLA & dukungan berkelanjutan'
		],
		stack: ['nextjs', 'react', 'typescript', 'nodejs', 'postgresql', 'prisma', 'aws'],
		outcomes: [
			{
				value: 'Lebih sedikit kerja manual',
				label: 'Menggantikan spreadsheet & copy-paste dengan otomatisasi'
			},
			{
				value: 'Proses internal lebih cepat',
				label: 'Dashboard SLA dan alur persetujuan yang dibangun untuk kecepatan'
			},
			{
				value: 'Siap berkembang',
				label: 'Arsitektur yang tumbuh bersama pendapatan, bukan melawannya'
			},
			{ value: 'Terbayar kembali', label: 'ROI otomatisasi terlihat di kuartal pertama' }
		],
		related: ['frontend-engineering', 'performance-architecture']
	},
	{
		slug: 'frontend-engineering',
		num: '02',
		title: 'Frontend Engineering',
		tagline: 'Antarmuka yang menghilangkan hambatan antara pengguna dan tujuan mereka.',
		blurb:
			'Antarmuka yang lambat dan membingungkan diam-diam menggerus konversi Anda setiap hari. Saya membangun frontend yang menghilangkan hambatan itu — design system dan component library yang mengubah pengunjung pertama menjadi pelanggan tetap.',
		tags: ['react', 'Design Systems', 'Motion'],
		intro: [
			'Frontend adalah tempat produk bertemu pelanggan. Antarmuka yang lambat atau membingungkan diam-diam menggerus konversi setiap hari — kebanyakan tim tidak menyadarinya sampai mereka mengukur.',
			'Saya merekayasa frontend yang menghilangkan hambatan itu: antarmuka yang cepat, terasa ringan, dan bekerja untuk semua orang — pengguna keyboard, pembaca layar, koneksi lambat, dan pengunjung tidak sabar sekalipun.',
			'Datanya tidak bisa dibantah. Riset konsisten menunjukkan tingkat konversi turun tajam seiring bertambahnya waktu muat halaman — satu detik keterlambatan bisa memangkas konversi mobile hingga dua digit persen. Performa bukan sekadar pelengkap; ia adalah tuas pendapatan, diukur dengan mata uang yang sama dengan penjualan Anda.',
			'Di luar kecepatan, konsistensi juga penting. Saat produk tumbuh, antarmuka melenceng: tombol yang tampak sama tapi berperilaku berbeda, jarak yang berubah antar halaman. Saya membangun design system dan component library agar produk tetap koheren saat berskala — fitur baru rilis lebih cepat karena komponen dasarnya sudah ada dan teruji.',
			'Aksesibilitas adalah pasar, bukan sekadar checklist. Membuat antarmuka dapat dipakai penyandang disabilitas memperluas audiens dan mengurangi risiko hukum — dan pekerjaan yang sama (markup semantik, focus state yang jelas, kontras yang masuk akal) juga meningkatkan peringkat pencarian dan kemudahan pemakaian untuk semua orang.',
			'Frontend engineering juga berarti terlihat. Markup semantik, structured data, dan rendering yang cepat adalah fondasi teknis lalu lintas organik. Saya memasang analytics di setiap interaksi yang bermakna, sehingga Anda tahu bagian produk mana yang bekerja dan mana yang diam-diam kehilangan pengunjung.',
			'Motion lebih penting dari yang disadari banyak tim. Transisi yang tepat waktu memandu perhatian; yang berlebihan mengganggu. Saya memakai motion untuk mengkomunikasikan state — apa yang berubah, ke mana melihat selanjutnya, bahwa aksi berhasil — tanpa membuat antarmuka terasa berat. Hasilnya produk yang terasa premium, bukan sekadar fungsional.',
			'Saya juga bekerja baik bersama tim yang sudah ada. Jika Anda punya developer, saya menyatu dengan proses Anda — repository, alur code review, design token — dan menaikkan level frontend tanpa rewrite atau konflik. Tujuannya adalah kode yang nyaman dimiliki tim Anda sendiri setelah saya selesai, bukan ketergantungan pada saya.'
		],
		features: [
			{
				value: '01',
				label: 'Performance budget yang ditegakkan di CI — Core Web Vitals tetap hijau'
			},
			{
				value: '02',
				label:
					'Design system dan component library yang bisa dikembangkan tim tanpa merusak apa pun'
			},
			{ value: '03', label: 'Motion dan micro-interaction yang memandu, tidak mengganggu' },
			{ value: '04', label: 'Aksesibilitas hingga WCAG AAA — pasar lebih besar, risiko nol' },
			{ value: '05', label: 'Markup semantik dan metadata yang dirancang untuk mesin pencari' },
			{ value: '06', label: 'Pemasangan analytics agar setiap interaksi terukur' },
			{ value: '07', label: 'Infrastruktur A/B testing dan eksperimen' },
			{ value: '08', label: 'Server-side rendering dan edge caching untuk halaman kritis SEO' }
		],
		deliverables: [
			'Audit design system',
			'Component library + dokumentasi',
			'Polish interaksi',
			'Pass a11y & SEO',
			'Spesifikasi interaksi & prototipe',
			'Performance budget yang ditegakkan di CI'
		],
		stack: ['react', 'nextjs', 'typescript', 'tailwind', 'framer-motion', 'storybook'],
		outcomes: [
			{ value: 'Waktu muat lebih cepat', label: 'Core Web Vitals di atas 95 di desktop & mobile' },
			{
				value: 'Engagement lebih tinggi',
				label: 'Antarmuka yang mengubah pengunjung menjadi pengguna tetap'
			},
			{
				value: 'Perawatan lebih murah',
				label: 'Component library yang disukai tim untuk dikembangkan'
			},
			{
				value: 'Time-to-market lebih cepat',
				label: 'Komponen reusable memangkas waktu build setiap halaman baru'
			}
		],
		related: ['custom-web-applications', 'performance-architecture']
	},
	{
		slug: 'performance-architecture',
		num: '03',
		title: 'Performance & Architecture',
		tagline: 'Audit, rewrite, dan infrastruktur cloud yang mendorong Core Web Vitals melewati 95.',
		blurb:
			'Audit, rewrite, dan infrastruktur cloud yang mendorong Core Web Vitals melewati 95. Halaman yang lebih cepat berarti konversi lebih tinggi — mari ukur, lalu tingkatkan.',
		tags: ['Audit', 'Refactor', 'Cloud'],
		intro: [
			'Saat website tumbuh, ia melambat — dan setiap detik latensi menggerus konversi. Sebagian besar perbaikan performa hanya tambalan sementara; saya merestrukturisasi sehingga kecepatan menjadi properti permanen sistem Anda.',
			'Dari query database hingga konfigurasi CDN, saya menemukan di mana milidetik Anda bocor dan menghentikannya.',
			'Degradasi performa jarang berupa satu kesalahan besar — biasanya ratusan kesalahan kecil yang menumpuk seiring waktu. Library gambar baru di sini, dependency yang lebih berat di sana, query yang lancar di 10.000 baris dan merangkak di 10 juta. Begitu ada yang menyadari, produk sudah diam-diam kehilangan kecepatan dan konversi.',
			'Pendekatannya audit-dulu. Saya mengukur di perangkat nyata, bukan hanya lingkungan lab: Core Web Vitals, bobot halaman, time-to-first-byte, latensi database, dampak script pihak ketiga. Hasilnya roadmap berprioritas — setiap item diurutkan berdasarkan dampak per jam kerja, sehingga Anda melihat hasil cepat dan paham betul apa yang Anda bayar.',
			'Pekerjaan arsitektur melampaui frontend. Strategi edge caching dan CDN, tuning index database, background job queue yang menjaga UI tetap responsif, dan konfigurasi cloud yang menghentikan pembayaran kapasitas menganggur. Perubahan ini saling menguatkan: masing-masing membuat perubahan berikutnya lebih murah untuk dikerjakan.',
			'Kecepatan harus tetap terjaga setelah saya selesai. Saya memasang monitoring dan observability agar regresi langsung terdeteksi, dan mendokumentasikan performance budget di CI agar tim Anda menegakkannya otomatis. Itulah perbedaan antara tuning sekali jalan dan properti permanen produk Anda.',
			'Performa adalah metrik bisnis, bukan sekadar teknis. Situs yang lebih cepat berarti konversi lebih tinggi, bounce rate lebih rendah, skor kualitas iklan lebih baik, dan peringkat organik lebih kuat — Google memakai Core Web Vitals sebagai sinyal peringkat. Saat saya menyajikan roadmap, setiap item dikaitkan dengan hasil bisnis yang terukur, sehingga Anda tidak mengoptimalkan demi skor, tapi demi hasil.',
			'Timeline-nya jujur dan cepat: audit lengkap dengan perbaikan berprioritas umumnya selesai dalam hitungan hari, optimasi terarah dalam hitungan minggu, dan rewrite yang lebih dalam dalam satu-dua bulan — selalu tanpa menghentikan produk Anda. Anda melihat angkanya bergerak seiring jalan, dan itu cara kami berdua tahu pekerjaannya berhasil.'
		],
		features: [
			{ value: '01', label: 'Audit Lighthouse & PageSpeed dengan roadmap perbaikan berprioritas' },
			{ value: '02', label: 'Edge caching dan strategi CDN yang berskala global' },
			{ value: '03', label: 'Optimasi query database dan tuning index' },
			{ value: '04', label: 'Review arsitektur dan refactor — tanpa menghentikan produk' },
			{ value: '05', label: 'Monitoring dan observability agar regresi langsung terdeteksi' },
			{ value: '06', label: 'Migrasi tanpa downtime antar platform dan region' },
			{ value: '07', label: 'Audit script pihak ketiga — pembunuh kecepatan halaman yang senyap' },
			{
				value: '08',
				label: 'Optimasi biaya cloud — disesuaikan dengan trafik nyata, bukan perkiraan'
			}
		],
		deliverables: [
			'Laporan audit',
			'Roadmap prioritas',
			'Optimasi terimplementasi',
			'Setup monitoring',
			'Laporan load testing',
			'Runbook & dokumentasi on-call'
		],
		stack: ['aws', 'vercel', 'cloudflare', 'docker', 'grafana', 'postgresql'],
		outcomes: [
			{ value: 'Latensi p95 turun 50–70%', label: 'Hasil umum setelah satu kali pass penuh' },
			{ value: 'Core Web Vitals 95+', label: 'Diukur di perangkat nyata, bukan hanya lab' },
			{ value: 'Malam lebih tenang', label: 'Infrastruktur yang berhenti membangunkan Anda' },
			{
				value: 'Tagihan cloud lebih rendah',
				label: 'Infrastruktur yang disesuaikan trafik nyata, bukan perkiraan'
			}
		],
		related: ['custom-web-applications', 'frontend-engineering']
	}
];
