# OpenJob API

RESTful API lowongan kerja (OpenJob) versi 1.

## Prasyarat

- Node.js 22 LTS
- PostgreSQL

## Variabel environment

Salin `.env.example` menjadi `.env`, lalu isi nilainya.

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
```

`pg` dan `node-pg-migrate` membaca `PGUSER`, `PGPASSWORD`, `PGDATABASE`, `PGHOST`, dan `PGPORT`. Server membaca `HOST` dan `PORT`. Access token memakai `ACCESS_TOKEN_KEY` (berlaku 3 jam). Refresh token memakai `REFRESH_TOKEN_KEY` dan disimpan di database.

Buat database kosong dengan nama yang sama dengan `PGDATABASE`.

```sql
CREATE DATABASE openjob;
```

## Migrasi

```bash
npm install
npm run migrate up
```

Membuat berkas migrasi baru:

```bash
npm run migrate create nama-migrasi
```

Mengembalikan seluruh migrasi:

```bash
npm run migrate down 0
```

## Menjalankan server

```bash
npm run start:dev
```
