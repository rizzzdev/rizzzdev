# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@0.17.0 create --template minimal --types ts --add prettier eslint tailwindcss="plugins:none" sveltekit-adapter="adapter:node" --install npm .
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

## CMS API Integration

Koleksi konten (services/projects/posts) diambil dari API CMS (monolith modular
`api-rizzzdev/`) saat SSR, dengan fallback ke data bundle (`src/lib/data/`)
bila API mati/tidak tersedia.

**Konten statis** (`site`, `copy`, `ui` — identitas, teks halaman, label UI)
**di-hardcode di bundle** (`src/lib/data/*`) — bukan bagian dari API dan tidak
dapat diedit admin. Untuk mengubahnya, edit file di `src/lib/data/` lalu
deploy ulang frontend.

- **Env**: `PUBLIC_API_BASE_URL` (default `http://localhost:3000`)
- **Endpoint**: `GET /api/v1/portfolio/content?lang=en|id` → `{ services, projects, posts }`
- **Cache**: HTML hasil SSR di-cache `s-maxage=60, stale-while-revalidate=300`
- **Admin**: UI pengelola konten di `/admin` (diproteksi — redirect ke
  `/admin/login` bila belum login). Hanya **3 tab**: Services, Work (projects),
  Blog (posts). Edit bersifat in-memory, tombol **Save changes** mengirim
  koleksi bahasa aktif ke API (`PUT /content` dengan `Authorization: Bearer`).
  Login via halaman `/admin/login` (`POST /auth/login` — username + password);
  sesi disimpan di **sessionStorage** (bukan localStorage). Halaman login
  automatis melempar ke `/admin` bila sudah login.
- **localStorage** hanya dipakai untuk preferensi: tema (`theme`) dan bahasa
  (`rizzzdev:lang`). Konten tidak pernah disimpan di localStorage.
- **SSR**: halaman konten tidak diprerender (konten dinamis per request);
  `sitemap.xml` & `feed.xml` tetap prerender dari data bundle.

### Setup akun admin API

Auth memakai **username saja** (bukan email). Akun admin di-seed dari env
`ADMIN_USERNAME` / `ADMIN_PASSWORD` di `api-rizzzdev/.env`:

```sh
cd api-rizzzdev && npm run db:seed:admin
```

Script ini menghapus semua user auth lama lalu mendaftarkan admin dengan role
`admin` (idempotent — hasil akhir selalu deterministik).

Login di `/admin/login` memakai username + password tersebut. Register akun
lain tetap bisa via `POST /api/v1/auth/register` (butuh `x-api-key` — rahasia
server, jangan pernah dibuka di frontend) dengan `identifiers[].type: "username"`.
