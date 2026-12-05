import type { Project } from './types';

export const projects: Project[] = [
	{
		slug: 'aurora-commerce',
		category: 'fullstack',
		year: '2025',
		title: 'Aurora Commerce',
		summary:
			'Checkout sub-detik dan billing Stripe yang menghilangkan hambatan penjualan — admin suite yang menangani 120 ribu pesanan per bulan.',
		problem:
			'Aurora adalah brand D2C yang sedang tumbuh dan tenggelam dalam penanganan pesanan manual. Platform lama mereka ambruk saat flash sale, dan setiap kampanye diskon berarti berjam-jam kerja spreadsheet.',
		solution: [
			'Saya membangun ulang storefront dan checkout di atas stack headless, mengotomatiskan billing dan refund dengan Stripe, dan memberikan tim operasional admin suite yang menangani seluruh siklus pesanan.'
		],
		kpis: [
			{ value: '0,8 dtk', label: 'Rata-rata waktu checkout' },
			{ value: '120 ribu', label: 'Pesanan per bulan' },
			{ value: '99,9%', label: 'Uptime saat puncak penjualan' }
		],
		features: [
			{ value: '01', label: 'Alur checkout sub-detik yang dioptimalkan ujung ke ujung' },
			{ value: '02', label: 'Otomatisasi billing Stripe — langganan, refund, invoice' },
			{ value: '03', label: 'Admin suite untuk pesanan, inventaris, dan kampanye' },
			{ value: '04', label: 'Storefront edge-rendered yang bertahan saat traffic flash sale' }
		],
		stack: ['nextjs', 'react', 'stripe', 'postgresql', 'redis', 'vercel'],
		links: { demo: '', github: '' },
		related: ['monolith-cms', 'kinetic-dashboard'],
		selected: true
	},
	{
		slug: 'kinetic-dashboard',
		category: 'frontend',
		year: '2025',
		title: 'Kinetic Dashboard',
		summary:
			'Konsol analytics real-time yang merender 10 ribu titik data per detik di 60fps terkunci, sepenuhnya dapat dinavigasi keyboard.',
		problem:
			'Klien fintech membutuhkan konsol monitoring yang bisa dibaca tim support sekilas — data langsung, tanpa lag, tanpa kurva belajar.',
		solution: [
			'Hasilnya adalah dashboard real-time yang mengalirkan 10 ribu titik data per detik di 60fps terkunci, dibangun sepenuhnya dapat dinavigasi keyboard dan ramah pembaca layar.'
		],
		kpis: [
			{ value: '60fps', label: 'Frame rate terkunci di bawah beban' },
			{ value: '10 ribu/dtk', label: 'Titik data dirender live' },
			{ value: '100', label: 'Skor aksesibilitas' }
		],
		features: [
			{ value: '01', label: 'Streaming WebSocket dengan rendering ter-virtualisasi' },
			{ value: '02', label: '60fps terkunci di bawah beban data konstan' },
			{ value: '03', label: 'Navigasi keyboard lengkap & dukungan pembaca layar' },
			{ value: '04', label: 'Tampilan berbasis peran untuk support, ops, dan manajemen' }
		],
		stack: ['react', 'typescript', 'd3', 'websocket', 'tailwind'],
		links: { demo: '', github: '' },
		related: ['studio-archive', 'aurora-commerce'],
		selected: true
	},
	{
		slug: 'monolith-cms',
		category: 'fullstack',
		year: '2024',
		title: 'Monolith CMS',
		summary:
			'Sistem konten headless dengan editing berversi, GraphQL API, dan edge rendering — mendukung 300+ situs editorial.',
		problem:
			'Sebuah grup media menjalankan 300+ situs di CMS lama yang membutuhkan developer untuk setiap artikel. Publishing adalah hambatan; tim konten menunggu berhari-hari untuk perubahan sederhana.',
		solution: [
			'Monolith memberi editor editing kolaboratif berversi dengan GraphQL API dan edge rendering — sehingga penulis bisa publish dalam hitungan menit, secara global, tanpa menyentuh kode.'
		],
		kpis: [
			{ value: '300+', label: 'Situs didukung satu CMS' },
			{ value: 'Menit', label: 'Dari draft ke publikasi global' },
			{ value: '0', label: 'Developer dibutuhkan per artikel' }
		],
		features: [
			{ value: '01', label: 'Editing kolaboratif berversi dengan riwayat lengkap' },
			{ value: '02', label: 'GraphQL API yang dikonsumsi 300+ situs editorial' },
			{ value: '03', label: 'Edge rendering untuk publikasi global instan' },
			{ value: '04', label: 'Alur kerja berbasis peran dengan rantai persetujuan' }
		],
		stack: ['nextjs', 'graphql', 'postgresql', 'redis', 'aws'],
		links: { demo: '', github: '' },
		related: ['aurora-commerce', 'edge-cdn-gateway'],
		selected: true
	},
	{
		slug: 'studio-archive',
		category: 'frontend',
		year: '2024',
		title: 'Studio Archive',
		summary:
			'Portofolio editorial untuk studio desain — tipografi kinetik, narasi scroll-driven, dan skor aksesibilitas 100/100.',
		problem:
			'Sebuah studio desain ternama ingin arsip yang terasa secrafted karyanya — tetapi menolak mengorbankan aksesibilitas atau performa demi gaya.',
		solution: [
			'Studio Archive menggunakan tipografi kinetik dan narasi scroll-driven untuk bercerita, sambil mempertahankan skor aksesibilitas dan performa sempurna.'
		],
		kpis: [
			{ value: '100/100', label: 'Performa & aksesibilitas' },
			{ value: '2×', label: 'Rata-rata durasi sesi vs. situs sebelumnya' },
			{ value: '0', label: 'Kompromi desain' }
		],
		features: [
			{ value: '01', label: 'Narasi scroll-driven dengan tipografi kinetik' },
			{ value: '02', label: 'Skor Lighthouse & aksesibilitas sempurna' },
			{ value: '03', label: 'Pipeline gambar dengan sumber responsif dan optimasi LCP' },
			{ value: '04', label: 'CMS-driven sehingga studio memperbarui sendiri' }
		],
		stack: ['nextjs', 'framer-motion', 'sanity', 'vercel'],
		links: { demo: '', github: '' },
		related: ['kinetic-dashboard', 'event-bus-system']
	},
	{
		slug: 'edge-cdn-gateway',
		category: 'architecture',
		year: '2024',
		title: 'Edge CDN Gateway',
		summary:
			'Lapisan cache multi-region yang memangkas latensi p95 hingga 68% di 4 benua — termasuk migrasi tanpa downtime.',
		problem:
			'Sebuah SaaS yang melayani pelanggan di empat benua merutekan setiap request melalui satu region — pengguna di Asia menunggu detik-detik per panggilan API.',
		solution: [
			'Saya merancang dan meluncurkan gateway edge multi-region dengan cache pintar dan failover origin, memigrasikan traffic bertahap tanpa downtime.'
		],
		kpis: [
			{ value: '−68%', label: 'Latensi p95 antar region' },
			{ value: '4', label: 'Benua dilayani dari edge' },
			{ value: '0', label: 'Menit downtime' }
		],
		features: [
			{ value: '01', label: 'Jaringan edge multi-region dengan cache lokal' },
			{ value: '02', label: 'Invalidasi cerdas yang tidak pernah menyajikan data basi' },
			{ value: '03', label: 'Failover origin dan routing berbasis kesehatan' },
			{ value: '04', label: 'Migrasi bertahap tanpa downtime' }
		],
		stack: ['cloudflare', 'aws', 'terraform', 'grafana', 'go'],
		links: { demo: '', github: '' },
		related: ['event-bus-system', 'monolith-cms'],
		selected: true
	},
	{
		slug: 'event-bus-system',
		category: 'architecture',
		year: '2023',
		title: 'Event Bus System',
		summary:
			'Tulang punggung event-driven yang memproses 2 juta event/hari dengan pengiriman at-least-once dan replay penuh.',
		problem:
			'Pipeline pesanan platform logistik adalah rantai panggilan API yang rapuh — satu langkah gagal berarti event hilang dan pelanggan marah.',
		solution: [
			'Saya menggantinya dengan tulang punggung event-driven: 2 juta event sehari, pengiriman at-least-once, dead-letter queue, dan replay penuh sehingga tidak ada event yang hilang.'
		],
		kpis: [
			{ value: '2 juta', label: 'Event diproses harian' },
			{ value: '99,99%', label: 'Tingkat pengiriman sukses' },
			{ value: '0', label: 'Event hilang sejak diluncurkan' }
		],
		features: [
			{ value: '01', label: 'Pengiriman at-least-once dengan consumer idempotent' },
			{ value: '02', label: 'Dead-letter queue dan kebijakan retry otomatis' },
			{ value: '03', label: 'Replay event penuh untuk audit dan pemulihan' },
			{ value: '04', label: 'Observability di setiap tahap pipeline' }
		],
		stack: ['kafka', 'nodejs', 'typescript', 'docker', 'grafana'],
		links: { demo: '', github: '' },
		related: ['edge-cdn-gateway', 'aurora-commerce']
	}
];
