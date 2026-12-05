import { yearsSinceStart } from './site-shared';
import type { PageCopy } from './types';

export const copy: PageCopy = {
	heroBadge: 'Tersedia untuk proyek',
	heroTitle: 'Membangun Website ~Pemecah Masalah~.',
	heroSubtitle:
		'Menghilangkan hambatan teknis dengan arsitektur web custom yang dirancang untuk menyelesaikan hambatan operasional dan mempercepat pertumbuhan bisnis Anda.',
	heroCtaWork: 'Lihat masalah terpecahkan',
	heroCtaProject: 'Ceritakan masalah Anda',
	eyebrowAbout: '01 — Tentang',
	titleAbout: 'Kode sebagai ~solusi~.',
	eyebrowToolchain: 'Teknologi',
	titleStack: 'Stack yang saya ~percaya~.',
	eyebrowServices: '02 — Layanan',
	titleServices: 'Solusi web yang ~menghilangkan hambatan~.',
	eyebrowWork: '03 — Karya Pilihan',
	titleWork: 'Masalah, ~terpecahkan~.',
	eyebrowBlog: '04 — Blog',
	titleBlog: 'Catatan ~memecahkan masalah~.',
	eyebrowContact: '05 — Kontak',
	titleContact: 'Punya masalah? ~Mari selesaikan.~',
	aboutPhilosophy:
		'Setiap fitur harus layak — ~struktur dulu, ornamen terakhir~, dibangun untuk masalah nyata.',
	aboutIntro:
		'Halo, saya rizzz.dev — web developer yang membangun aplikasi custom mulai dari masalah bisnis Anda dan berakhir pada hasil yang terukur.',
	aboutBody: `Selama ${yearsSinceStart()} tahun saya membangun website dan aplikasi web custom yang memecahkan masalah nyata. Setiap proyek diukur dari hambatan yang dihilangkan dan hasil yang diberikan.`,
	eyebrowHowWork: 'Proses',
	titleHowWork: 'Cara saya ~bekerja~.',
	howWorkSteps: [
		{
			num: '01',
			title: 'Discover',
			text: 'Kita petakan hambatan sebenarnya — friction yang menyita waktu, biaya, atau pengguna.'
		},
		{
			num: '02',
			title: 'Build',
			text: 'Saya kirim solusi yang fokus dengan stack yang cocok untuk masalahnya, bukan sebaliknya.'
		},
		{
			num: '03',
			title: 'Measure',
			text: 'Setiap peluncuran diukur terhadap KPI yang ingin digerakkan.'
		}
	],
	contactIntro: 'Menghadapi hambatan atau berencana berkembang? ~Mari bicara.~',
	contactIntroBody:
		'Ceritakan masalah yang ingin Anda selesaikan — saya akan membalas dalam 24 jam dengan langkah yang jelas.',
	detailCtaTitle: 'Menghadapi masalah yang sama? ~Mari perbaiki.~',
	detailCtaText:
		'Ceritakan apa yang ingin Anda selesaikan — saya akan membalas dalam 24 jam dengan langkah yang jelas.',
	servicesIndexEyebrow: 'Layanan',
	servicesIndexHeading: 'Solusi web yang',
	servicesIndexEmphasis: 'menghilangkan hambatan',
	servicesIndexTagline:
		'Setiap layanan dimulai dari masalah Anda — lihat apa saja yang termasuk, stack, dan hasil yang bisa diharapkan.',
	servicesIndexGroupTitle: 'Layanan',
	workIndexEyebrow: 'Karya Pilihan',
	workIndexHeading: 'Masalah,',
	workIndexEmphasis: 'terpecahkan',
	workIndexTagline:
		'Setiap proyek dimulai dari masalah bisnis dan berakhir sebagai hasil terukur — buka kartu mana pun untuk cerita lengkapnya.',
	workIndexGroupTitle: 'Karya pilihan',
	blogIndexEyebrow: 'Blog',
	blogIndexHeading: 'Catatan',
	blogIndexEmphasis: 'memecahkan masalah',
	blogIndexTagline:
		'Pengembangan web yang memecahkan masalah bisnis — performa, arsitektur, dan keahlian di baliknya.',
	blogIndexGroupTitle: 'Artikel'
};
