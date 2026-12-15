# Panduan menjalankan OpenJob API

API lowongan kerja OpenJob. Versi 2 memakai PostgreSQL, Redis, dan RabbitMQ. Email dikirim oleh proyek terpisah `openjob-consumer`, bukan oleh proses API ini. Perintah di bawah dijalankan dari folder `openjob-api`.

## Yang perlu terpasang

- Node.js 22 LTS
- PostgreSQL
- Redis di port `6379`
- RabbitMQ di port `5672`
- Proyek `openjob-consumer` untuk email. SMTP diatur di sana.

## 1. Isi environment

Salin `.env.example` menjadi `.env`, lalu isi nilainya. Jangan menulis password di kode.

```env
PGUSER=
PGPASSWORD=
PGDATABASE=
PGHOST=
PGPORT=

HOST=localhost
PORT=3000

ACCESS_TOKEN_KEY=
REFRESH_TOKEN_KEY=

REDIS_HOST=redis://localhost:6379

RABBITMQ_HOST=localhost
RABBITMQ_PORT=5672
RABBITMQ_USER=
RABBITMQ_PASSWORD=
```

`PGDATABASE` harus sama dengan nama database yang dibuat. `ACCESS_TOKEN_KEY` dipakai access token (berlaku 3 jam). `REFRESH_TOKEN_KEY` dipakai refresh token. `REDIS_HOST` berisi URL Redis. Kredensial RabbitMQ hanya dibaca dari variabel di atas. Variabel SMTP ada di `.env` proyek `openjob-consumer`.

## 2. Database

Buat database kosong.

```sql
CREATE DATABASE openjob;
```

Pasang dependensi, lalu naikkan migrasi.

```bash
npm install
npm run migrate up
```

Untuk mengembalikan seluruh migrasi:

```bash
npm run migrate down 0
```

## 3. Redis dan RabbitMQ

Contoh dengan Docker. User dan password RabbitMQ harus sama dengan `RABBITMQ_USER` dan `RABBITMQ_PASSWORD` di `.env`.

```bash
docker start openjob-redis openjob-rabbitmq
```

Jika kedua container belum ada:

```bash
docker run -d --name openjob-redis --restart unless-stopped -p 6379:6379 redis:7-alpine

docker run -d --name openjob-rabbitmq --restart unless-stopped \
  -p 5672:5672 -p 15672:15672 \
  -e RABBITMQ_DEFAULT_USER=openjob \
  -e RABBITMQ_DEFAULT_PASS=openjob \
  rabbitmq:3-management-alpine
```

Antarmuka RabbitMQ ada di `http://localhost:15672`.

## 4. Jalankan API dan consumer

Buka dua terminal. Consumer harus hidup sebelum permintaan lamaran yang perlu mengirim email.

Terminal pertama, dari folder `openjob-consumer`:

```bash
npm start
```

Tunggu tulisan `Consumer menunggu antrean openjob.applications`.

Terminal kedua, dari folder `openjob-api`:

```bash
npm run start:dev
```

Server menulis `Server berjalan pada http://localhost:3000`. Buka alamat itu, bukan `http://127.0.0.1:3000`, karena `HOST=localhost` pada Node di macOS mendengarkan IPv6.

## 5. Menguji

Pilih environment Postman `OpenJob API` dengan `port` = `3000`. Kosongkan database uji, reset environment, lalu jalankan Redis, RabbitMQ, consumer, dan server sebelum collection runner.

Folder Documents dijalankan manual. Lampirkan PDF sungguhan pada request PDF valid, dan berkas non-PDF pada request non-PDF. Jangan ikutkan folder itu di Collection Runner.

Folder Cache dijalankan sesudah Users, Companies, dan Jobs dalam satu run, karena folder itu memakai id yang disimpan folder sebelumnya.

Folder RabbitMQ membuat pemilik, pelamar, perusahaan, dan lowongan sendiri. Consumer harus sudah menyala sebelum request lamar.

## 6. Mematikan

Hentikan kedua proses Node dengan Ctrl+C di masing-masing terminal.

```bash
docker stop openjob-redis openjob-rabbitmq
```

Perintah itu hanya menghentikan container OpenJob. Container proyek lain tidak ikut berhenti.
