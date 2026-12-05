# 📌 Project Spec: rizzzdev — Portfolio CMS (Bun + SvelteKit 2 + Prisma v7 Rebuild)

## 1. Problem Statement & Core Job-To-Be-Done

- **Target Pengguna & Role**: Single-role admin (`ADMIN`) untuk pengelolaan konten; publik (guest, tanpa auth) untuk melihat situs portofolio bilingual (EN/ID).
- **Masalah Utama**: Saat ini ada 2 codebase terpisah (`rizzzdev` SvelteKit frontend + `api-rizzzdev` Express/Prisma backend dengan library auth pihak ketiga `sentri`) yang menambah kompleksitas deploy, maintenance, dan tidak sepenuhnya mengikuti standar keamanan/soft-delete/actor-attribution yang konsisten.
- **Core Job-To-Be-Done**: _"Software ini dibuat agar admin dapat mengelola seluruh konten portofolio (services, projects, posts, master data, contact inquiries) dan memantau analytics dalam SATU aplikasi Bun+SvelteKit tanpa harus mengelola dua codebase terpisah dan tanpa bergantung pada library auth pihak ketiga, sehingga menghasilkan satu runtime, satu deploy, dan kontrak data yang konsisten (soft delete + actor attribution + partial unique index) di seluruh entitas."_

## 2. Route Architecture & Navigation Layout

- **Pola Route**: Folder eksplisit statis (bukan dynamic route `/[role]/`). `[[lang]]` adalah locale routing untuk konten publik (EN/ID), bukan role routing, sehingga tidak melanggar aturan.

### Publik (tidak berubah, di luar scope rombak backend)

- `/`, `/services`, `/services/[slug]`, `/work`, `/work/[slug]`, `/blog`, `/blog/[slug]`, `/cv`, `/jasa-pembuatan-website-jakarta` (+ padanan `/id/*`)

### Auth

- `/auth/login` : Login admin (username + password)
- `/auth/logout` : Hapus sesi (revoke `Session`, hapus cookie)

### Admin (role tunggal `ADMIN`)

- `/admin/dashboard` : Ringkasan (inquiries baru, visits ringkas, audit terbaru)
- `/admin/services` : CRUD `Service` per bahasa
- `/admin/projects` : CRUD `Project` (Work) per bahasa
- `/admin/posts` : CRUD `Post` (Blog) per bahasa
- `/admin/master-data` : Tab `TechStack` / `PostCategory` / `ProjectCategory`
- `/admin/inquiries` : Inbox `ContactInquiry` (status new/read/replied)
- `/admin/analytics` : Daftar & ringkasan `Visit`
- `/admin/audit-log` : Viewer read-only `AuditLog`

## 3. Data Entities & Locked Prisma Schema Contract

> Blok kode Prisma Schema di bawah ini adalah Kontrak Tunggal yang mengikat seluruh tahapan berikutnya (Stage 2–5). Perubahan pada blok ini setelah dikunci wajib melalui revisi eksplisit dokumen ini.
>
> **Catatan desain**: `Session`, `Visit`, dan `AuditLog` **sengaja tidak memakai standar soft-delete** — `Session` bersifat ephemeral (dikontrol `expiresAt`/`revokedAt`), sedangkan `Visit` dan `AuditLog` adalah log **append-only** yang tidak pernah diedit/dihapus. Field string bervokab tetap dari skema lama (`status`, `source`, `action`, `entityType`, `lang`) dikonversi menjadi Prisma `enum` bahasa Inggris untuk mematuhi standar Meaningful Naming.

```prisma
datasource db {
  provider = "postgresql"
}

generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["driverAdapters"]
  binaryTargets   = ["native", "linux-musl-openssl-3.0.x"]
  output          = "../src/lib/db/generated"
}

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

enum UserRole {
  ADMIN
}

enum Lang {
  EN @map("en")
  ID @map("id")
}

enum InquiryStatus {
  NEW
  READ
  REPLIED
}

enum VisitSource {
  DIRECT
  SEARCH
  SOCIAL
  REFERRAL
  UNKNOWN
}

enum AuditAction {
  CREATE
  UPDATE
  DELETE
  SAVE
  UPLOAD
}

enum AuditEntityType {
  SERVICE
  PROJECT
  POST
  CONTENT
  THUMBNAIL
}

// ---------------------------------------------------------------------------
// Auth — User & Session (menggantikan library pihak ketiga `sentri`)
// ---------------------------------------------------------------------------

model User {
  id           String    @id @default(cuid())
  username     String
  passwordHash String    @map("password_hash")
  role         UserRole  @default(ADMIN)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt    DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy    String?   @map("created_by")
  updatedBy    String?   @map("updated_by")
  deletedBy    String?   @map("deleted_by")

  sessions Session[]

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX users_username_active_idx ON users (username) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@map("users")
}

model Session {
  id        String    @id @default(cuid())
  userId    String    @map("user_id")
  tokenHash String    @unique @map("token_hash")
  userAgent String    @default("") @map("user_agent")
  ipAddress String    @default("") @map("ip_address")
  expiresAt DateTime  @map("expires_at") @db.Timestamptz(3)
  revokedAt DateTime? @map("revoked_at") @db.Timestamptz(3)
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  // Ephemeral — no soft delete standard. Expired/revoked rows may be pruned by a cleanup job.
  @@index([userId])
  @@index([expiresAt])
  @@map("sessions")
}

// ---------------------------------------------------------------------------
// Master data (shared, tanpa dimensi bahasa) — dipakai item konten via slug
// ---------------------------------------------------------------------------

model TechStack {
  id        String    @id @default(cuid())
  slug      String
  name      String
  role      String    @default("")
  sortOrder Int       @default(0) @map("sort_order")
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy String?   @map("created_by")
  updatedBy String?   @map("updated_by")
  deletedBy String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX tech_stacks_slug_active_idx ON tech_stacks (slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([sortOrder])
  @@map("tech_stacks")
}

model PostCategory {
  id        String    @id @default(cuid())
  slug      String
  name      String
  sortOrder Int       @default(0) @map("sort_order")
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy String?   @map("created_by")
  updatedBy String?   @map("updated_by")
  deletedBy String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX post_categories_slug_active_idx ON post_categories (slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([sortOrder])
  @@map("post_categories")
}

model ProjectCategory {
  id        String    @id @default(cuid())
  slug      String
  name      String
  sortOrder Int       @default(0) @map("sort_order")
  createdAt DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy String?   @map("created_by")
  updatedBy String?   @map("updated_by")
  deletedBy String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX project_categories_slug_active_idx ON project_categories (slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([sortOrder])
  @@map("project_categories")
}

// ---------------------------------------------------------------------------
// Konten (per bahasa) — kartu + halaman detail publik
// ---------------------------------------------------------------------------

model Service {
  id           String    @id @default(cuid())
  lang         Lang      @default(EN)
  slug         String
  sortOrder    Int       @default(0) @map("sort_order")
  num          String    @default("")
  title        String    @default("")
  tagline      String    @default("")
  blurb        String    @default("")
  tags         Json      @default("[]")
  intro        Json      @default("[]")
  features     Json      @default("[]")
  deliverables Json      @default("[]")
  stack        Json      @default("[]") // slug[] referensi TechStack
  outcomes     Json      @default("[]")
  related      Json      @default("[]") // slug service/project lain
  thumbnailUrl String    @default("") @map("thumbnail_url")
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt    DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy    String?   @map("created_by")
  updatedBy    String?   @map("updated_by")
  deletedBy    String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX services_lang_slug_active_idx ON services (lang, slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([lang, sortOrder])
  @@map("services")
}

model Project {
  id           String    @id @default(cuid())
  lang         Lang      @default(EN)
  slug         String
  sortOrder    Int       @default(0) @map("sort_order")
  category     String    @default("") // slug referensi ProjectCategory
  year         String    @default("")
  title        String    @default("")
  summary      String    @default("")
  problem      String    @default("")
  solution     Json      @default("[]")
  kpis         Json      @default("[]")
  features     Json      @default("[]")
  stack        Json      @default("[]") // slug[] referensi TechStack
  demoUrl      String    @default("") @map("demo_url")
  githubUrl    String    @default("") @map("github_url")
  related      Json      @default("[]")
  thumbnailUrl String    @default("") @map("thumbnail_url")
  selected     Boolean   @default(false) // tampil di Selected Work (beranda) & /cv
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt    DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy    String?   @map("created_by")
  updatedBy    String?   @map("updated_by")
  deletedBy    String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX projects_lang_slug_active_idx ON projects (lang, slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([lang, sortOrder])
  @@index([lang, category])
  @@map("projects")
}

model Post {
  id           String    @id @default(cuid())
  lang         Lang      @default(EN)
  slug         String
  sortOrder    Int       @default(0) @map("sort_order")
  category     String    @default("") // slug referensi PostCategory
  date         String    @default("")
  title        String    @default("")
  excerpt      String    @default("")
  body         Json      @default("[]")
  faq          Json      @default("[]")
  related      Json      @default("[]")
  thumbnailUrl String    @default("") @map("thumbnail_url")
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt    DateTime? @map("deleted_at") @db.Timestamptz(3)
  createdBy    String?   @map("created_by")
  updatedBy    String?   @map("updated_by")
  deletedBy    String?   @map("deleted_by")

  // Note: Partial Unique Index executed via SQL migration in Stage 3:
  // CREATE UNIQUE INDEX posts_lang_slug_active_idx ON posts (lang, slug) WHERE deleted_at IS NULL;
  @@index([deletedAt])
  @@index([lang, sortOrder])
  @@map("posts")
}

// ---------------------------------------------------------------------------
// Contact inquiry — pesan dari formulir kontak publik
// ---------------------------------------------------------------------------

model ContactInquiry {
  id         String        @id @default(cuid())
  name       String
  email      String
  subject    String
  message    String
  status     InquiryStatus @default(NEW)
  lang       Lang          @default(EN)
  ipAddress  String        @default("") @map("ip_address")
  userAgent  String        @default("") @map("user_agent")
  createdAt  DateTime      @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt  DateTime      @updatedAt @map("updated_at") @db.Timestamptz(3)
  deletedAt  DateTime?     @map("deleted_at") @db.Timestamptz(3)
  createdBy  String?       @map("created_by")
  updatedBy  String?       @map("updated_by")
  deletedBy  String?       @map("deleted_by")

  @@index([status])
  @@index([deletedAt])
  @@index([createdAt])
  @@map("contact_inquiries")
}

// ---------------------------------------------------------------------------
// Visit — analytics kunjungan (append-only, tanpa soft delete)
// ---------------------------------------------------------------------------

model Visit {
  id          String      @id @default(cuid())
  ipAddress   String      @default("") @map("ip_address")
  path        String      @default("/")
  referrer    String      @default("")
  source      VisitSource @default(DIRECT)
  countryCode String      @default("") @map("country_code")
  countryName String      @default("") @map("country_name")
  userAgent   String      @default("") @map("user_agent")
  lang        Lang        @default(EN)
  createdAt   DateTime    @default(now()) @map("created_at") @db.Timestamptz(3)

  @@index([createdAt])
  @@map("visits")
}

// ---------------------------------------------------------------------------
// Audit log — jejak operasi tulis CMS (append-only, tanpa soft delete)
// ---------------------------------------------------------------------------

model AuditLog {
  id         String          @id @default(cuid())
  action     AuditAction
  entityType AuditEntityType @map("entity_type")
  entityId   String          @default("") @map("entity_id")
  lang       Lang            @default(EN)
  actorId    String          @default("") @map("actor_id") // User.id, atau 'seed' untuk seed
  payload    Json            @default("{}")
  createdAt  DateTime        @default(now()) @map("created_at") @db.Timestamptz(3)

  @@index([entityType, entityId])
  @@index([createdAt])
  @@map("audit_logs")
}
```

## 4. Search, Filter & Pagination Specifications

- **Searchable fields**: `Service.title`, `Project.title`, `Post.title` (dan `slug` untuk pencarian eksak admin)
- **Filterable fields**: `lang` (semua entitas konten), `Project.category`, `Post.category`, `ContactInquiry.status`, rentang `createdAt` (Visit, AuditLog, ContactInquiry)
- **Sortable fields**: `sortOrder` (konten & master data, default), `createdAt desc` (ContactInquiry, Visit, AuditLog)
- **Pagination**: Default `page: 1`, `limit: 10` (konten & master data), `limit: 20` (log/analytics/inquiries)

## 5. Async Tasks & Upload Specifications

- **Task Lifecycle**: Tidak dipakai — seluruh operasi CRUD selesai < 3 detik. `TaskLifecyclePort`: **N/A**.
- **Upload Limit**: Maks 5MB, format `png/jpg/jpeg/webp/avif/gif`, simpan ke `/app/uploads/thumbnails`, nama file acak (tidak bisa ditebak).

## 6. Threat Model & OWASP Defense

- Password: Bcrypt cost factor 12 via library `bcrypt` & `@types/bcrypt` (menggantikan `sentri`).
- Session: token acak di cookie, hanya **hash** token yang disimpan di tabel `Session` (`tokenHash`) — token mentah tidak pernah disimpan di DB.
- Cookie sesi: `Secure` (production) `HttpOnly` `SameSite=Strict`.
- Zero-Credential Echo: pesan error login generik ("username atau password salah"), tidak pernah menyebutkan field mana yang salah.
- Rate limiting percobaan login (mengikuti pola lama: nonaktif di development, aktif di production).
- Validasi input via `zod` di setiap boundary (form actions & endpoint upload).

## 7. Isolated Database Configuration

- Target Database: `DATABASE_URL=postgresql://user:pass@host:5432/rizzzdev_db` (baru, direset kosong — data lama tidak dimigrasikan, hanya di-seed ulang dari `src/lib/data/*`).
- Redis URL: `REDIS_URL=redis://host:6379` — dipertahankan untuk cache-aside (`CachePort`, pola key `portfolio:<keyspace>:*`, TTL 60 detik, invalidasi otomatis pada setiap CUD).

## 8. Meaningful Naming Dictionary

- `sessions`: Daftar sesi login aktif/nonaktif (DILARANG: `sess`)
- `tokenHash`: Hash SHA-256 dari token sesi mentah (DILARANG: `token`, `hash`)
- `thumbnailUrl`: Path relatif thumbnail di disk (DILARANG: `img`, `thumb`)
- `sortOrder`: Urutan tampil manual, diturunkan dari posisi index array saat simpan (DILARANG: `order`, `idx`)
- `actorId`: `User.id` pelaku operasi tulis pada `AuditLog` (DILARANG: `uid`, `by`)
- `isSubmitting`: Status loading form submission di admin

## 9. Definition of Done (DoD) Stage 1

- [x] Dokumen `SPEC.md` terkunci dengan seluruh 11 entitas (`User`, `Session`, `TechStack`, `PostCategory`, `ProjectCategory`, `Service`, `Project`, `Post`, `ContactInquiry`, `Visit`, `AuditLog`) dan blok kode `schema.prisma` lengkap.
- [x] Seluruh field unik pada entitas ber-soft-delete memiliki catatan Partial Unique Index `WHERE deleted_at IS NULL`.
- [x] Dokumen `STATUS.md` terinisialisasi dengan 5 tahap dan Port Parity Registry terdaftar.
