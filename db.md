# Database CMS — rizzz.dev Portfolio (Bilingual EN/ID)

Dokumen ini mendefinisikan struktur database untuk CMS portofolio (SvelteKit + API
monolith modular di `api-rizzzdev/`). **Koleksi yang dikelola database**:
`services`, `projects`, `posts` (konten, per bahasa) + **master data** `tech-stacks`,
`post-categories`, `project-categories` (shared, tanpa dimensi bahasa).

**Konten statis** (`site`, `copy`, `ui` — identitas, teks halaman, label UI, meta
SEO) **di-hardcode di bundle frontend** (`src/lib/data/*`) dan **tidak** disimpan
di database. Untuk mengubahnya, edit file tersebut lalu deploy ulang frontend.

Setiap koleksi konten punya dimensi bahasa (`lang`): `'en'` (URL root) dan `'id'`
(`/id/*`). Master data **shared** — satu set untuk semua bahasa; item konten
mereferensikannya lewat **slug**.

---

## 1. Mapping data → tabel

| Sumber data                                   | Penyimpanan          | Bentuk    | Unik per       |
| --------------------------------------------- | -------------------- | --------- | -------------- |
| `services` (`Service[]`)                      | `services`           | 1:N       | `(lang, slug)` |
| `projects` (`Project[]`)                      | `projects`           | 1:N       | `(lang, slug)` |
| `posts` (`Post[]`)                            | `posts`              | 1:N       | `(lang, slug)` |
| `tech-stacks` (`MasterItem[]`)                | `tech_stacks`        | 1:N       | `slug`         |
| `post-categories` (`MasterItem[]`)            | `post_categories`    | 1:N       | `slug`         |
| `project-categories` (`MasterItem[]`)         | `project_categories` | 1:N       | `slug`         |
| `site` / `copy` / `ui`                        | — (bundle frontend)  | hardcoded | —              |
| `landing` (`/jasa-pembuatan-website-jakarta`) | — (bundle frontend)  | hardcoded | —              |

Diagram:

```
tech_stacks ──< services.stack (JSONB slug[])  >── services
tech_stacks ──< projects.stack (JSONB slug[])  >── projects
post_categories ──< posts.category (slug)      >── posts
project_categories ──< projects.category (slug)>── projects

lang ('en' | 'id')
   ├──1:N── services
   ├──1:N── projects
   └──1:N── posts
```

> Master data **shared (tanpa `lang`)**. Item konten menyimpan **slug**
> (bukan nama) di kolom `stack`/`category` — pilihan admin dibatasi ke master.
> Nama tampil di-resolve dari master (fallback: tampilkan slug apa adanya jika
> slug dihapus). Validasi referensi dijalankan di setiap simpan (`assertReferencesExist`)
> — slug yang tidak dikenal menolak penyimpanan.

> Data fallback frontend (`src/lib/data/{services,projects,posts}.ts` untuk EN,
> `*-id.ts` untuk ID, dan `master.ts` untuk master data) dipakai sebagai **seed
> awal** dan fallback saat API mati. Seed idempotent: `npm run db:seed`
> (master via repository upsert, konten via `ContentDataService.save` — DRY
> dengan endpoint PUT `/content`).

## 2. Konvensi

- Kolom TS `camelCase` → kolom DB **snake_case** via `@map` (mis. `sortOrder` → `sort_order`).
- `sort_order` diturunkan dari **posisi index array** pada saat simpan (`PUT /content`
  replace penuh) — tipe TS tidak punya field `sort_order`.
- `lang` wajib di semua query/endpoint (default `'en'`).
- `id` semua tabel = **TEXT (cuid)** — tidak bisa ditebak, aman diekspos publik.
- **Soft delete**: semua koleksi (konten **dan** master) punya `deleted_at`;
  operasi hapus modul CRUD (`DELETE /services|projects|posts/:slug`,
  `DELETE /tech-stacks|post-categories|project-categories/:slug`) hanya menandai
  `deleted_at`, baris tetap tersimpan untuk audit. Semua query baca otomatis
  memfilter `deleted_at IS NULL`. Membuat ulang dengan slug yang sama akan
  **memulihkan** baris lama (unique tidak bisa diduplikasi).
- **Pengecualian**: `PUT /content` (replace penuh) melakukan **hard delete** dalam
  transaksi — baris soft-deleted ber-slug sama akan bertabrakan dengan unique
  `(lang, slug)` saat slug dipakai lagi.
- **Thumbnail opsional** (`thumbnail_url`): path relatif ke API
  (`/uploads/thumbnails/...`), disimpan di disk via multer (bukan DB blob).
  Kosong = frontend menampilkan fallback visual.
- **Audit log** (`audit_logs`): jejak setiap operasi tulis (create/update/delete/save/upload)
  dengan actor + snapshot payload — tidak pernah di-edit/hapus.

## 3. DDL PostgreSQL

```sql
-- ============================================================
-- master data (shared, tanpa lang) — slug dipakai referensi oleh konten
-- ============================================================
CREATE TABLE tech_stacks (
    id         TEXT PRIMARY KEY,                -- cuid
    slug       TEXT NOT NULL UNIQUE,            -- kebab-case: 'nextjs', 'postgresql', ...
    name       TEXT NOT NULL,                   -- 'Next.js', 'PostgreSQL', ...
    role       TEXT NOT NULL DEFAULT '',        -- keterangan singkat 'Framework', 'Database' — grid About & marquee
    sort_order INT  NOT NULL DEFAULT 0,
    deleted_at TIMESTAMPTZ,                     -- soft delete (NULL = aktif)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE post_categories (
    id         TEXT PRIMARY KEY,
    slug       TEXT NOT NULL UNIQUE,            -- 'performance', 'architecture', 'frontend'
    name       TEXT NOT NULL,
    sort_order INT  NOT NULL DEFAULT 0,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE project_categories (
    id         TEXT PRIMARY KEY,
    slug       TEXT NOT NULL UNIQUE,            -- 'fullstack', 'frontend', 'architecture'
    name       TEXT NOT NULL,
    sort_order INT  NOT NULL DEFAULT 0,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- services — kartu + halaman detail /services/[slug] (EN) / /id/services/[slug] (ID)
-- ============================================================
CREATE TABLE services (
    id            TEXT PRIMARY KEY,                -- cuid (tidak bisa ditebak)
    lang          TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','id')),
    slug          TEXT NOT NULL,
    sort_order    INT  NOT NULL DEFAULT 0,
    num           TEXT NOT NULL DEFAULT '01',      -- nomor outline "01, 02, …"
    title         TEXT NOT NULL DEFAULT '',
    tagline       TEXT NOT NULL DEFAULT '',
    blurb         TEXT NOT NULL DEFAULT '',
    tags          JSONB NOT NULL DEFAULT '[]',     -- [ "Fullstack", "SaaS", ... ]
    intro         JSONB NOT NULL DEFAULT '[]',     -- [ "paragraf 1", "paragraf 2", ... ]
    features      JSONB NOT NULL DEFAULT '[]',     -- [ {"value":"01","label":"..."}, ... ]
    deliverables  JSONB NOT NULL DEFAULT '[]',     -- [ "Design & architecture", ... ]
    stack         JSONB NOT NULL DEFAULT '[]',     -- [ "Next.js", ... ]
    outcomes      JSONB NOT NULL DEFAULT '[]',     -- [ {"value":"...","label":"..."}, ... ]
    related       JSONB NOT NULL DEFAULT '[]',     -- [ slug service/project lain, ... ]
    thumbnail_url TEXT NOT NULL DEFAULT '',        -- opsional: /uploads/thumbnails/...
    deleted_at    TIMESTAMPTZ,                     -- soft delete (NULL = aktif)
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (lang, slug)
);

-- ============================================================
-- projects — kartu + halaman detail /work/[slug] (EN) / /id/work/[slug] (ID)
-- ============================================================
CREATE TABLE projects (
    id            TEXT PRIMARY KEY,                -- cuid
    lang          TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','id')),
    slug          TEXT NOT NULL,
    sort_order    INT  NOT NULL DEFAULT 0,
    category      TEXT NOT NULL DEFAULT 'fullstack', -- slug project_categories (bukan enum)
    year          TEXT NOT NULL DEFAULT '',        -- "2025" (string agar bebas format)
    title         TEXT NOT NULL DEFAULT '',
    summary       TEXT NOT NULL DEFAULT '',
    problem       TEXT NOT NULL DEFAULT '',        -- problem statement (narasi singkat)
    solution      JSONB NOT NULL DEFAULT '[]',     -- rancangan solusi [ "paragraf 1", ... ]
    kpis          JSONB NOT NULL DEFAULT '[]',     -- [ {"value":"0.8s","label":"..."}, ... ]
    features      JSONB NOT NULL DEFAULT '[]',     -- [ {"value":"01","label":"..."}, ... ]
    stack         JSONB NOT NULL DEFAULT '[]',     -- [ "Next.js", ... ]
    demo_url      TEXT NOT NULL DEFAULT '',        -- kosong = tombol tidak dirender
    github_url    TEXT NOT NULL DEFAULT '',        -- kosong = tombol tidak dirender
    related       JSONB NOT NULL DEFAULT '[]',     -- [ slug proyek lain, ... ]
    thumbnail_url TEXT NOT NULL DEFAULT '',        -- opsional
    selected      BOOLEAN NOT NULL DEFAULT false,  -- dipilih manual di tab Selected admin utk Selected Work (beranda) & /cv
    deleted_at    TIMESTAMPTZ,                     -- soft delete
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (lang, slug)
);

-- ============================================================
-- posts — kartu blog + halaman detail /blog/[slug] (EN) / /id/blog/[slug] (ID)
-- ============================================================
CREATE TABLE posts (
    id            TEXT PRIMARY KEY,                -- cuid
    lang          TEXT NOT NULL DEFAULT 'en' CHECK (lang IN ('en','id')),
    slug          TEXT NOT NULL,
    sort_order    INT  NOT NULL DEFAULT 0,
    category      TEXT NOT NULL DEFAULT '',        -- slug post_categories: 'performance', ...
    date          TEXT NOT NULL DEFAULT '',        -- "Mar 2026" (string bebas format)
    title         TEXT NOT NULL DEFAULT '',
    excerpt       TEXT NOT NULL DEFAULT '',
    body          JSONB NOT NULL DEFAULT '[]',     -- [ "paragraf 1", "## Subheading", ... ]
    faq           JSONB NOT NULL DEFAULT '[]',     -- [ { "q": "...", "a": "..." } ]
    related       JSONB NOT NULL DEFAULT '[]',     -- [ slug post lain, ... ]
    thumbnail_url TEXT NOT NULL DEFAULT '',        -- opsional
    deleted_at    TIMESTAMPTZ,                     -- soft delete
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (lang, slug)
);

-- ============================================================
-- audit_logs — jejak operasi tulis CMS (append-only)
-- ============================================================
CREATE TABLE audit_logs (
    id          TEXT PRIMARY KEY,                  -- cuid
    action      TEXT NOT NULL,                     -- create | update | delete | save | upload
    entity_type TEXT NOT NULL,                     -- service | project | post | content | thumbnail
    entity_id   TEXT NOT NULL DEFAULT '',          -- slug / lang / filename
    lang        TEXT NOT NULL DEFAULT 'en',
    actor_id    TEXT NOT NULL DEFAULT '',          -- id user sentri ('seed' untuk seed)
    payload     JSONB NOT NULL DEFAULT '{}',       -- snapshot data / ringkasan operasi
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- INDEX
-- ============================================================
CREATE INDEX idx_services_sort    ON services  (lang, sort_order);
CREATE INDEX idx_projects_sort    ON projects  (lang, sort_order);
CREATE INDEX idx_projects_cat     ON projects  (lang, category);
CREATE INDEX idx_posts_sort       ON posts     (lang, sort_order);
CREATE INDEX idx_master_sort      ON tech_stacks (sort_order);
CREATE INDEX idx_audit_entity     ON audit_logs (entity_type, entity_id);
CREATE INDEX idx_audit_created_at ON audit_logs (created_at);
```

> Catatan:
>
> - Kolom `updated_at` tidak punya trigger; ORM wajib meng-set-nya saat menulis.
> - `posts.body` dapat berisi string berawalan `## ` yang dirender sebagai subheading H2
>   (lihat `detail-page.svelte`) — simpan mentah apa adanya.
> - Jika memakai MySQL/MariaDB: ganti `JSONB` → `JSON`, `TIMESTAMPTZ` → `TIMESTAMP`,
>   `BIGSERIAL` → `BIGINT AUTO_INCREMENT`, dan tipe ENUM boleh tetap (atau `TEXT` + CHECK).

## 4. Bentuk JSON setiap kolom JSONB (contoh dari data fallback)

### `services.features` / `services.outcomes` (objek berlabel)

```json
[ { "value": "01", "label": "Fullstack build — Next.js/React frontend, Node.js backend" } ]
[ { "value": "Less manual work", "label": "Replaces spreadsheets & copy-paste with automation" } ]
```

TypeScript: `FeaturePair = { value, label }`, `OutcomePair = { value, label }` —
self-documenting (sebelumnya tuple `[string, string]` yang rapuh terhadap index).

### `projects.problem` / `projects.solution` / `projects.kpis`

Struktur case study sesuai branding "problem-solving":

```json
problem: "Aurora was a growing D2C brand drowning in manual order handling…"
solution: [ "I rebuilt the storefront and checkout on a headless stack…" ]
kpis:     [ { "value": "0.8s", "label": "Average checkout time" } ]
```

`problem` adalah TEXT (narasi), `solution` JSONB (array paragraf), `kpis` JSONB
(array objek `{value, label}` — format sama dengan `services.outcomes`).

### `posts.faq`

```json
[
	{
		"q": "Does Google actually use Core Web Vitals as a ranking factor?",
		"a": "Yes — they are part of the page experience signals..."
	}
]
```

Dirender sebagai seksi FAQ + schema `FAQPage` di halaman blog detail. Opsional (boleh `[]`).

### `related` (semua tabel)

Array slug item lain — **belum ada foreign key** karena bisa menunjuk lintas tipe
(service ↔ project). Sebaiknya menunjuk slug pada bahasa yang sama.

## 5. Mapping field TypeScript ↔ kolom (ringkas)

| TS (`types.ts`)                                 | Kolom DB                                                                                                                                                            |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Service.slug/num/title/tagline/blurb`          | `services.slug/num/title/tagline/blurb`                                                                                                                             |
| `Service.tags/intro/deliverables/stack/related` | JSONB senama — `stack` berisi **slug** `tech_stacks`                                                                                                                |
| `Service.features/outcomes`                     | JSONB senama (array pasangan)                                                                                                                                       |
| `Project.category`                              | `projects.category` (TEXT, **slug** `project_categories`)                                                                                                           |
| `Project.problem`                               | `projects.problem` (TEXT)                                                                                                                                           |
| `Project.solution`                              | `projects.solution` (JSONB, array paragraf)                                                                                                                         |
| `Project.kpis`                                  | `projects.kpis` (JSONB, array pasangan `[value, label]`)                                                                                                            |
| `Project.selected`                              | `projects.selected` (BOOLEAN, default `false`) — tab Selected admin; proyek bertanda tampil di Selected Work (beranda) & halaman `/cv`, kosong semua = semua proyek |
| `Project.links.demo/github`                     | `projects.demo_url` / `github_url` (kosong = tombol disembunyikan)                                                                                                  |
| `Service/Project/Post.thumbnail`                | `thumbnail_url` (path relatif `/uploads/...`; kosong = fallback visual)                                                                                             |
| `Post.body`                                     | `posts.body` (JSONB, array paragraf — boleh berisi `"## ..."` subheading)                                                                                           |
| `Post.faq`                                      | `posts.faq` (JSONB, array `{ q, a }`)                                                                                                                               |
| `Post.category`                                 | `posts.category` (TEXT, **slug** `post_categories`)                                                                                                                 |
| `MasterItem.slug/name/role`                     | `tech_stacks` / `post_categories` / `project_categories` (shared, tanpa `lang`) — `role` hanya dipakai tech stack (grid About & marquee)                            |
| `lang` (state di `content.svelte.ts`)           | kolom `lang` di tabel konten (bukan master)                                                                                                                         |

## 6. Endpoint API (lang-aware, base `/api/v1/portfolio`)

| Method & path                                                          | Fungsi                                                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `GET  /content?lang=en\|id`                                            | Agregat koleksi satu bahasa → `{ services, projects, posts }` (payload admin & SSR)                    |
| `PUT  /content?lang=en\|id`                                            | Simpan koleksi satu bahasa (replace penuh, 1 transaksi) — butuh `Authorization: Bearer` + role `admin` |
| `GET  /services?lang=id` · `GET /services/:slug?lang=id`               | Data services (index + detail, per bahasa)                                                             |
| `POST/PUT/DELETE /services...?lang=id`                                 | CRUD service (admin; DELETE = soft delete)                                                             |
| `GET  /projects?lang=id` · `…/:slug` · `POST/PUT/DELETE`               | CRUD project (soft delete)                                                                             |
| `GET  /posts?lang=id` · `…/:slug` · `POST/PUT/DELETE`                  | CRUD post (soft delete)                                                                                |
| `POST /uploads/thumbnail` (multipart `thumbnail`)                      | Upload gambar thumbnail (admin) → `{ url: "/uploads/..." }`                                            |
| `GET  /uploads/*`                                                      | File statis (thumbnail) — disajikan dari `UPLOAD_DIR`                                                  |
| `GET  /tech-stacks`                                                    | Master tech stack (shared) — nama di-resolve frontend                                                  |
| `POST/PUT/DELETE /tech-stacks/:slug`                                   | CRUD tech stack (admin; soft delete)                                                                   |
| `GET  /post-categories` · `/project-categories`                        | Master kategori post / proyek                                                                          |
| `POST/PUT/DELETE /post-categories/:slug` · `/project-categories/:slug` | CRUD kategori (admin; soft delete)                                                                     |
| `GET  /audit?limit=50`                                                 | Daftar audit log terbaru (admin)                                                                       |
| `POST /auth/login` · `POST /auth/register` · `GET /auth/me`            | Auth (username-only; butuh `x-api-key` untuk register)                                                 |

> **Master data:** item konten menyimpan **slug** di `stack`/`category`. Validasi
> referensi (`assertReferencesExist`) berjalan di `PUT /content` dan semua
> `POST/PUT` item — slug yang tidak ada di master menolak penyimpanan. Slug yang
> dihapus dari master tetap dipakai item lama (nama tampil sebagai slug di UI).

> **Penting:**
>
> - Parameter **`lang` wajib** di semua endpoint konten — default `en`.
> - `PUT /content` **wajib menurunkan `sort_order` dari index array** saat menulis
>   tiap item, dan `GET` wajib mengembalikan item dalam urutan `sort_order`.
> - Endpoint `site`/`copy`/`ui`/`landing` **tidak ada** — konten statis bundle frontend.

## 7. Alur data (SSR → admin push)

1. **SSR**: layout `[[lang]]/+layout.ts` memanggil `GET /content?lang=` + master
   (`GET /tech-stacks`, `/post-categories`, `/project-categories`) — hasil
   di-hydrate di atas bundle (`site`/`copy`/`ui` selalu dari bundle). API mati →
   fallback bundle, halaman tetap 200.
2. **Admin** (`/admin`, 4 tab: Services/Work/Blog/**Master Data**): edit
   in-memory → **Save changes** memanggil `PUT /content?lang=` dengan Bearer
   token. Tab Master Data melakukan CRUD langsung ke endpoint master
   (shared, tanpa lang). Editor item memakai dropdown/checkbox dari master
   (kategori + stack dibatasi pilihannya).
3. **Seed**: `npm run db:seed` meng-isi master (upsert idempotent) lalu konten
   dari `src/lib/data/*` (DRY via `ContentDataService.save`).

## 8. Caching (Redis)

Cache dipasang di semua endpoint baca (cache-aside) dan di-invalidasi otomatis pada setiap operasi tulis (CUD) — termasuk agregat `/content`.

### Konfigurasi

- `REDIS_URL` di `.env` — kosongkan untuk menonaktifkan cache (fallback `NoopCache`, cocok untuk dev/CI).
- Implementasi: `src/app/cache/` (port `CachePort`, `RedisCache` via ioredis, `NoopCache`, `cache-keys`, `helpers`).

### Pola key — `portfolio:<keyspace>:*` (TTL 60 detik)

| Keyspace                       | Key                                                                                                         | Contoh                                             |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------- |
| content (agregat)              | `portfolio:content:{lang}`                                                                                  | `portfolio:content:en`                             |
| services/projects/posts (list) | `portfolio:services:list:{lang}:{page}:{limit}[:extras]`                                                    | `portfolio:projects:list:en:1:10:fullstack`        |
| services/projects/posts (item) | `portfolio:services:item:{lang}:{slug}`                                                                     | `portfolio:posts:item:en:measuring-technical-debt` |
| master data (shared)           | `portfolio:master:tech-stacks` · `portfolio:master:post-categories` · `portfolio:master:project-categories` | `portfolio:master:tech-stacks`                     |

Catatan: query `?search=` dilewati cache (key tidak terbatas) — langsung ke sumber.

### Invalidasi otomatis (CUD)

- `POST/PUT/DELETE` di modul mana pun → hapus semua key keyspace modul tersebut **+ agregat `content`** (agregat menyusun data semua modul).
- `PUT /content` (replace penuh) → hapus **semua** keyspace.
- Invalidasi dijalankan `await` sebelum response — pembaca berikutnya selalu data segar.

---

## 9. Upload thumbnail (multer)

- File disimpan di **disk** (`UPLOAD_DIR` dari `.env`, default `uploads/`, subfolder
  `thumbnails/`) dan disajikan statis di `/uploads` — **bukan** blob di database.
  Kolom `thumbnail_url` hanya menyimpan path relatif (`/uploads/thumbnails/<cuid>.png`).
- Nama file = `thumb-<uuid><ext>` (tidak bisa ditebak). Hanya gambar
  (`png/jpg/jpeg/webp/avif/gif`), maks 5 MB.
- **Opsional**: `thumbnail_url` kosong → frontend merender fallback visual
  (komponen `Thumb` — pola grid + judul serif) di kartu & halaman detail.
- Frontend mengubah path relatif menjadi URL absolut API via `thumbnailSrc()`
  (`PUBLIC_API_BASE_URL` + path) — SSR JSON-LD /og:image ikut memakai thumbnail bila ada.
- Direktori `uploads/` di-`.gitignore` (data runtime, bukan source).
