# Panduan SEO — Google Search Console & Bing Webmaster (rizzz.dev)

Panduan ini untuk domain **https://rizzz.dev** yang di-deploy ke **VPS** (adapter-node).
Ikuti urutan ini setelah situs live di VPS.

---

## 0. Prasyarat sebelum go-live

Pastikan hal-hal ini sudah beres sebelum submit ke Google:

- [ ] **CV asli** sudah ter-generate dari data situs: `static/cv.pdf`
      (regenerate kapan saja: `npx tsx scripts/generate-cv-pdf.ts` dari root repo).
- [ ] **Domain sudah mengarah ke VPS** (DNS A record → IP VPS, port 80/443 via reverse proxy
      seperti Nginx/Caddy, HTTPS aktif dengan sertifikat).
- [ ] **Situs berjalan** — `curl https://rizzz.dev` mengembalikan 200.
- [ ] Sitemap & feed sudah ada secara otomatis (build-time): - `https://rizzz.dev/sitemap.xml` (semua halaman EN + `/id`) - `https://rizzz.dev/feed.xml` (RSS blog) - `https://rizzz.dev/robots.txt` (Allow /, Disallow /admin, Sitemap tercantum)

> **Deploy & build di VPS (arsitektur saat ini: SSR + API CMS + Docker)**
>
> ```bash
> docker compose --env-file .env.production build   # dari root repo
> docker compose --env-file .env.production push
> # di VPS:
> docker compose --env-file .env.production pull && docker compose --env-file .env.production up -d
> ```
>
> Halaman di-render **server-side** (SSR) — konten diambil dari API CMS + database,
> bukan fallback statis. `sitemap.xml` & `feed.xml` tetap di-prerender saat build
> (berisi URL dari data fallback `src/lib/data`).

---

## 1. Google Search Console

1. Buka https://search.google.com/search-console → **Start now** (login akun Google).
2. Pilih **"Domain property"** dan masukkan: `rizz.dev` _(tanpa https/www — verifikasi level domain)_.
   - Alternatif: **"URL prefix"** dengan `https://rizzz.dev` (verifikasi per-protokol, lebih sederhana).
3. **Metode verifikasi: DNS** (paling cocok untuk VPS):
   - Google memberi nilai TXT, mis. `google-site-verification=xxxxxxxx`.
   - Tambahkan **TXT record** di panel DNS penyedia domain Anda:
     - Host/Name: `@` (atau kosong, tergantung penyedia)
     - Type: `TXT`
     - Value: `google-site-verification=xxxxxxxx`
   - Simpan, tunggu propagasi (biasanya < 1 jam, kadang sampai 24 jam), lalu klik **Verify**.
4. Setelah terverifikasi, tambahkan properti **URL prefix** `https://rizzz.dev` juga jika tadi memilih
   domain property — kedua properti boleh hidup bersamaan.

### Submit sitemap

5. Di menu samping **Sitemaps**, isi:
   ```
   sitemap.xml
   ```
   Klik **Submit**. Status "Success" berarti sitemap terbaca.
6. Cek **URL Inspection** untuk halaman penting:
   - `https://rizzz.dev/`
   - `https://rizzz.dev/id`
   - `https://rizzz.dev/services`
   - `https://rizzz.dev/blog/core-web-vitals-conversion-rate`
   - Klik **Request Indexing** pada yang belum ter-index.

### Pantau

- **Pages** → lihat mana yang ter-index & alasan tidak ter-index.
- **Performance** → klik query, cek keyword mana yang mulai masuk.
- **Enhancements** → cek apakah rich results (Article, FAQPage, Service) valid.
  - Jalankan **Rich Results Test** (https://search.google.com/test/rich-results) pada
    URL blog → seharusnya mendeteksi `Article` + `FAQPage`.

---

## 2. Bing Webmaster Tools (opsional, gratis)

1. Buka https://www.bing.com/webmasters → login (bisa pakai akun Microsoft/Gmail).
2. **Import from Google Search Console** — sekali klik, Bing menyalin properti + verifikasi Anda.
   (Alternatif: tambah manual + verifikasi DNS/XML seperti langkah 1.)
3. Submit sitemap yang sama: `sitemap.xml`.
4. Bing juga bisa dikonfirmasi via `robots.txt` — sudah ada `Sitemap:` di dalamnya.

---

## 3. Checklist SEO yang sudah terpasang di project ini

| Fitur                                                                                                    | Status                            |
| -------------------------------------------------------------------------------------------------------- | --------------------------------- |
| Prerender semua halaman (EN + `/id`)                                                                     | ✅ di `src/routes/+layout.ts`     |
| Title & meta description unik per halaman, 2 bahasa                                                      | ✅                                |
| Canonical per halaman (EN root, ID `/id`)                                                                | ✅ di `src/routes/+layout.svelte` |
| hreflang `en` / `id` / `x-default` di semua halaman                                                      | ✅                                |
| `og:image` 1200×630 (`/og-image.png`) + twitter card                                                     | ✅                                |
| Schema: Person (dengan alamat Jakarta), WebSite, Organization, Service, Article, FAQPage, BreadcrumbList | ✅                                |
| Sitemap 2 bahasa + lastmod                                                                               | ✅                                |
| RSS feed `/feed.xml`                                                                                     | ✅                                |
| `robots.txt` (Allow /, Disallow /admin)                                                                  | ✅                                |
| Landing page lokal Indonesia `/jasa-pembuatan-website-jakarta` (EN + `/id`)                              | ✅                                |
| Keyword meta untuk pasar global (remote web developer, hire fullstack, custom web app, dll)              | ✅                                |

---

## 4. Langkah lanjutan (setelah 2–4 minggu)

1. **Analisis keyword** — cek Search Console → Performance: mana yang muncul di posisi 10–30?
   Perkuat halaman itu (perdalam konten, tambah internal link).
2. **Backlink** — minta listing di direktori developer (GitHub profile, LinkedIn, Dribbble, dev.to),
   tulis 1 artikel tamu atau publikasikan case study yang bisa dishare.
3. **Perkuat blog** — tambah 1 artikel/bulan yang menargetkan keyword T3
   (Core Web Vitals, technical debt, accessibility) — artikel ini sudah 500–800 kata + FAQ.
4. **Pantau CWV** — buka Search Console → Core Web Vitals; karena semua halaman statis,
   skor seharusnya hijau. PageSpeed Insights → target 95+ mobile & desktop.
5. **Catatan CMS**: konten dikelola via API CMS + database dan **dirender server-side** —
   setiap edit di admin langsung ter-index. **Sitemap dinamis**: `sitemap.xml` dibangun
   per-request dari API CMS (fallback ke data bundle saat API mati) — konten baru langsung
   masuk sitemap tanpa rebuild image.
6. **⚠ Privasi**: file export inquiry (mis. `static/inquiries-*.csv`) TIDAK boleh berada di folder
   `static/` — folder itu disajikan publik. Pindahkan ke lokasi non-publik (mis. volume/backup server).
