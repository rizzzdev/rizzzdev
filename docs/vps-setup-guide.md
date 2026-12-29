# 🖥️ VPS Initial Setup & Production Deployment Guide

Panduan resmi inisialisasi server VPS 1GB RAM untuk menjalankan aplikasi **rizzzdev** di atas container runtime **Bun 1.4+ (Alpine)** dengan alokasi aman (`mem_limit: 450m`), setup **8GB Swap Memory** (atau 2GB standar), reverse proxy SSL otomatis (Traefik / Caddy), dan integrasi instance PostgreSQL & Redis eksisting.

---

## 1. Setup 8GB Swap Memory (Direkomendasikan untuk Stabilitas Maksimal)

Untuk mencegah OOM (Out Of Memory) Killer membunuh proses container saat beban puncak atau build, alokasikan Swap 8GB (pastikan kapasitas disk/SSD Anda masih mencukupi minimal 8GB):

```bash
# 0. Pastikan kapasitas disk Anda cukup (lihat kolom Avail)
df -h /

# 1. Alokasikan file swap sebesar 8GB (atau 2G jika disk terbatas)
sudo fallocate -l 8G /swapfile

# 2. Atur izin keamanan (hanya root yang bisa membaca/menulis)
sudo chmod 600 /swapfile

# 3. Format file sebagai area swap
sudo mkswap /swapfile

# 4. Aktifkan swap
sudo swapon /swapfile

# 5. Pasang permanen agar aktif otomatis saat server reboot
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

# 6. Atur swappiness ke nilai optimal (10-20) untuk VPS SSD
sudo sysctl vm.swappiness=10
echo 'vm.swappiness=10' | sudo tee -a /etc/sysctl.conf

# 7. Verifikasi swap aktif
sudo swapon --show
free -h
```

---

## 2. Docker & External Networks Setup

Pastikan Docker Engine dan Docker Compose Plugin terpasang di VPS. Karena arsitektur menggunakan shared infrastructure (PostgreSQL & Redis eksisting), buat network eksternal jika belum tersedia:

```bash
# Buat network proxy untuk Traefik
docker network create proxy || true

# Buat network backend untuk PostgreSQL & Redis
docker network create backend || true
```

Pastikan instance PostgreSQL dan Redis Anda terhubung ke network `backend`:

```bash
docker network connect backend <nama_container_postgres>
docker network connect backend <nama_container_redis>
```

---

## 3. Konfigurasi Reverse Proxy

### Opsi A: Traefik (Konfigurasi Aktif)

Aplikasi telah dilengkapi label Traefik di `docker-compose.yml`:

```yaml
labels:
  - 'traefik.enable=true'
  - 'traefik.docker.network=proxy'
  - 'traefik.http.routers.voter.rule=Host(`rizzz.dev`)'
  - 'traefik.http.routers.voter.entrypoints=websecure'
  - 'traefik.http.routers.voter.tls.certresolver=myresolver'
  - 'traefik.http.routers.voter.priority=1'
  - 'traefik.http.services.voter.loadbalancer.server.port=3001'
```

Traefik yang berjalan di network `proxy` akan secara otomatis mendeteksi kontainer `rizzzdev_app`, menerbitkan sertifikat SSL Let's Encrypt, dan me-route trafik dari `https://rizzz.dev` ke internal port `3001`.

### Opsi B: Caddy (Alternatif Zero-Config)

Jika menggunakan Caddy sebagai host reverse proxy, gunakan konfigurasi `/etc/caddy/Caddyfile`:

```caddy
rizzz.dev {
    reverse_proxy localhost:3001
}
```

Reload Caddy:

```bash
sudo systemctl reload caddy
```

---

## 4. Keamanan & Firewall (UFW)

Aktifkan firewall UFW dengan hanya membuka port yang esensial:

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp comment 'SSH'
sudo ufw allow 80/tcp comment 'HTTP'
sudo ufw allow 443/tcp comment 'HTTPS'
sudo ufw enable
```

---

## 5. Deployment Aplikasi

### Kloning & Persiapan Environment

```bash
# Clone repository ke server
git clone <repository_url> /opt/rizzzdev
cd /opt/rizzzdev

# Salin file environment produksi
cp .env.example .env
# Edit variabel rahasia (DATABASE_URL, REDIS_URL, dll.)
nano .env
```

### Eksekusi Kontainer

```bash
# 1. Build image Docker hardened Bun 1.4+
docker compose build

# 2. Jalankan migrasi database di dalam kontainer
docker compose run --rm app bun x prisma migrate deploy

# 3. Jalankan seeding idempotent jika diperlukan
docker compose run --rm app bun prisma/seed.ts

# 4. Jalankan aplikasi di background
docker compose up -d

# 5. Verifikasi status dan healthcheck
docker compose ps
curl -i http://localhost:3001/api/health
```

---

## 6. CI/CD Secrets Configuration (GitHub Actions)

Untuk mengaktifkan auto-deploy via GitHub Actions, daftarkan secrets berikut di repository GitHub (**Settings > Secrets and variables > Actions**):

| Secret Name          | Deskripsi                                                          |
| :------------------- | :----------------------------------------------------------------- |
| `DOCKERHUB_USERNAME` | Username akun Docker Hub untuk push/pull image                     |
| `DOCKERHUB_TOKEN`    | Access token Docker Hub (Read & Write)                             |
| `VPS_HOST`           | Alamat IP Publik atau hostname VPS Anda                            |
| `VPS_PORT`           | Port SSH VPS (misal: `22`)                                         |
| `VPS_USERNAME`       | Username user SSH di VPS (misal: `ubuntu` atau `deploy`)           |
| `VPS_SSH_KEY`        | Private SSH Key (ed25519 atau RSA) dengan akses ke VPS             |
| `VPS_PROJECT_PATH`   | Path direktori project di VPS (misal: `/opt/rizzzdev`)             |

Setiap kali kode di-push ke branch `main`, workflow `.github/workflows/deploy.yml` akan memvalidasi typecheck/audit dengan `setup-bun@v2`, build & push image Docker ke Docker Hub, lalu di VPS melakukan `docker compose pull app`, `bun x prisma migrate deploy`, `docker compose up -d --remove-orphans app`, dan memverifikasi status container `healthy`.
