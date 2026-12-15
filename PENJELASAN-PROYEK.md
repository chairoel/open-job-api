# Penjelasan OpenJob API

OpenJob adalah API lowongan kerja. Klien mengirim permintaan HTTP, Express menjawab JSON, dan data disimpan di PostgreSQL. Versi 1 sudah punya pengguna, perusahaan, kategori, lowongan, lamaran, bookmark, dan login. Versi 2 menambahkan unggah PDF, cache Redis, serta pemberitahuan email lewat RabbitMQ.

Cara menyalakan proyek ada di `README.md`. Berkas ini menjelaskan alur dan hal yang perlu dipahami.

## Bagian-bagiannya

API dan consumer adalah dua proyek Node.js yang terpisah. API ada di folder ini. Consumer ada di `openjob-consumer`, dengan `package.json` sendiri, dan tidak mengimpor berkas API. API menerima permintaan HTTP. Consumer hanya membaca antrean dan mengirim email. Keduanya membaca database yang sama, tetapi consumer tidak ikut menjawab permintaan HTTP.

```mermaid
flowchart LR
  klien[Klien]
  api[API Express]
  pg[(PostgreSQL)]
  redis[(Redis)]
  antrian[RabbitMQ]
  consumer[Consumer]
  smtp[SMTP]

  klien -->|HTTP| api
  api --> pg
  api --> redis
  api -->|application_id| antrian
  antrian --> consumer
  consumer --> pg
  consumer --> smtp
```

Setiap permintaan melewati urutan yang sama. Route memilih handler. Validator menolak body yang salah. Middleware autentikasi hanya dipasang pada route yang dilindungi. Service berbicara dengan PostgreSQL. Error yang dikenali menjadi JSON `status: failed`. Sisanya menjadi 500.

```mermaid
flowchart TD
  masuk[Permintaan HTTP] --> route[Route]
  route --> cekAuth{Route dilindungi?}
  cekAuth -->|ya| token{Bearer token valid?}
  token -->|tidak| tolak401[401 failed]
  token -->|ya| validasi
  cekAuth -->|tidak| validasi[Validator Joi]
  validasi -->|body salah| tolak400[400 failed]
  validasi -->|lolos| handler[Handler]
  handler --> service[Service PostgreSQL]
  service -->|tidak ketemu| tolak404[404 failed]
  service -->|berhasil| jawab[JSON success]
  service -->|error lain| penangan[Error handler]
  penangan --> gagal[400 atau 500 failed]
```

## Data

Pengguna memiliki perusahaan lewat `companies.owner_id`. Perusahaan membuka lowongan. Lowongan memakai satu kategori. Pengguna melamar satu lowongan, menyimpan bookmark, dan mengunggah dokumen. Satu pasangan `user_id` dan `job_id` hanya boleh punya satu lamaran.

```mermaid
flowchart TD
  users[users]
  companies[companies]
  categories[categories]
  jobs[jobs]
  applications[applications]
  bookmarks[bookmarks]
  documents[documents]
  authentications[authentications]

  users -->|memiliki owner_id| companies
  users -->|mengunggah| documents
  users -->|login menyimpan refresh token| authentications
  companies -->|membuka| jobs
  categories -->|mengelompokkan| jobs
  jobs -->|menerima| applications
  users -->|melamar| applications
  users -->|menyimpan| bookmarks
  jobs -->|di-bookmark| bookmarks
```

`owner_id` diisi dari pengguna yang login saat perusahaan dibuat. Kolom itu boleh kosong untuk baris lama. Respons `GET /companies/:id` tetap hanya `id`, `name`, `location`, dan `description`, jadi `owner_id` tidak ikut keluar. Daftar `GET /companies` menambah `created_at` dan `updated_at`, sehingga satu objek perusahaan di daftar punya enam kunci. Tanggal lamaran ada di `applications.created_at` dan diisi database, bukan dikirim klien.

## Versi 1: sumber daya dan login

| Sumber daya | Yang dilindungi | Yang publik |
| --- | --- | --- |
| Users | — | buat pengguna, lihat satu pengguna |
| Authentications | logout memakai access token | login dan refresh |
| Companies | buat, ubah, hapus | daftar dan detail |
| Categories | buat, ubah, hapus | daftar dan detail |
| Jobs | buat, ubah, hapus | daftar, detail, filter |
| Applications | semua | — |
| Bookmarks | semua | — |
| Profile | profil, lamaran, dan bookmark milik yang login | — |

Login memeriksa email dan password. Password di database tersimpan sebagai hash bcrypt. Access token berisi `id` pengguna dan berlaku 3 jam. Refresh token disimpan di tabel `authentications`. Logout menghapus refresh token itu, jadi token yang sama tidak bisa dipakai lagi.

```mermaid
flowchart TD
  login[POST /authentications] --> cek[Cocokkan email dan password]
  cek -->|salah| gagal[401 failed]
  cek -->|benar| token[Buat access token dan refresh token]
  token --> simpan[Simpan refresh token]
  simpan --> jawab[200 success]
  jawab --> pakai[Kirim Authorization Bearer access token]
  pakai --> refresh[PUT /authentications]
  refresh --> baru[Access token baru]
  pakai --> logout[DELETE /authentications]
  logout --> hapus[Hapus refresh token]
```

Route yang dilindungi menolak permintaan tanpa header, token yang rusak, atau token yang bukan access token. Nilai yang dipakai server adalah `id` di dalam token, bukan id yang ditulis sembarangan di body untuk kepemilikan perusahaan.

## Versi 2: unggah PDF

`POST /documents` menerima form multipart. Nama field-nya `document`. Multer menyimpan berkas langsung ke disk dengan nama unik. Metadata yang disimpan di tabel `documents` adalah nama di disk, nama asli, ukuran, dan `user_id` pengunggah.

```mermaid
flowchart TD
  unggah[POST /documents] --> auth{Ada access token?}
  auth -->|tidak| tolak401[401 failed]
  auth -->|ya| ada{Ada field document?}
  ada -->|tidak| wajib[400 File is required]
  ada -->|ya| jenis{MIME application/pdf?}
  jenis -->|bukan| pdf[400 File is required]
  jenis -->|ya| ukuran{Ukuran paling besar 5 MB?}
  ukuran -->|lebih| besar[400]
  ukuran -->|lolos| disk[Simpan berkas di uploads]
  disk --> tabel[Simpan metadata di documents]
  tabel --> jadi[201 documentId filename originalName size]
  jadi --> daftar[GET /documents]
  jadi --> lihat[GET /documents/:id mengirim byte PDF]
  jadi --> hapus[DELETE /documents/:id butuh token]
```

`GET /documents/:id` mengirim isi berkas, bukan JSON. Header-nya `Content-Type: application/pdf` dan `Content-Disposition`. Menghapus dokumen butuh token, mengunduhnya tidak.

## Versi 2: cache Redis

Membaca detail atau daftar tertentu dicek ke Redis dulu. Tidak ada berarti ambil dari PostgreSQL, simpan JSON selama 3600 detik, lalu jawab. Ada berarti jawab dari Redis. Setiap respons endpoint itu membawa `X-Data-Source`: `database` atau `cache`.

Endpoint yang memakai pola ini:

- `GET /companies/:id`
- `GET /users/:id`
- `GET /applications/:id`
- `GET /applications/user/:userId`
- `GET /applications/job/:jobId`
- `GET /bookmarks`, kuncinya dipisah per pengguna yang login

```mermaid
flowchart TD
  baca[GET yang di-cache] --> redis{Kunci ada di Redis?}
  redis -->|ada| dariCache[Header X-Data-Source cache]
  redis -->|tidak| db[Baca PostgreSQL]
  db --> simpan[Simpan JSON TTL 3600 detik]
  simpan --> dariDb[Header X-Data-Source database]
  tulis[Buat ubah atau hapus data terkait] --> lupai[Hapus kunci Redis yang terkait]
  lupai --> berikutnya[GET berikut membaca database lagi]
```

Perubahan data menghapus kunci yang terkait, bukan seluruh Redis. Mengubah perusahaan menghapus cache detail perusahaan itu. Membuat lamaran menghapus daftar lamaran menurut pengguna dan menurut lowongan. Mengubah lamaran juga menghapus detail lamaran itu. Membuat atau menghapus bookmark menghapus daftar bookmark milik pengguna yang login. Kontrak versi 1 tidak punya endpoint ubah pengguna, jadi tidak ada pemanggil untuk menghapus cache `GET /users/:id`.

## Versi 2: lamaran, antrean, dan email

API hanya bertugas menyimpan lamaran dan mengirim satu pesan. Isi pesannya hanya `application_id`. Email, nama, dan tanggal tidak dimasukkan ke pesan, karena consumer mengambil ketiganya dari database.

```mermaid
flowchart TD
  lamar[POST /applications] --> token{Ada access token?}
  token -->|tidak| tolak401[401 failed]
  token -->|ya| simpan{Baris tersimpan?}
  simpan -->|job tidak ada| job400[400 failed tanpa pesan]
  simpan -->|pasangan user dan job sudah ada| duplikat[400 failed tanpa pesan]
  simpan -->|berhasil| cache[Hapus cache daftar lamaran]
  cache --> pesan[Kirim application_id ke RabbitMQ]
  pesan --> jawab[201 id user_id job_id status]
  pesan --> tunggu[Consumer mengambil pesan]
  tunggu --> query[Join lamaran pelamar lowongan perusahaan pemilik]
  query --> adaPemilik{Pemilik ditemukan?}
  adaPemilik -->|tidak| selesai[Selesai tanpa email]
  adaPemilik -->|ya| email[Email ke users.email pemilik]
```

Email memuat email pelamar, nama pelamar, dan `applications.created_at`. Tujuan email adalah pemilik perusahaan dari lowongan itu. Pada data uji Postman, pemiliknya `aras@dicoding.com` dan pelamarnya `applicant@example.com`.

Consumer harus sudah jalan sebelum lamaran dibuat. Kalau pengiriman email dilakukan di dalam permintaan HTTP, respons bisa melewati batas 5 detik saat SMTP lambat.

## Yang perlu dipahami

- Dua proyek: `npm run start:dev` di `openjob-api` untuk API, dan `npm start` di `openjob-consumer` untuk email. RabbitMQ hanya mengantar `application_id`.
- Kepemilikan perusahaan diambil dari token, bukan dari body. Body `POST /companies` tetap nama, lokasi, dan deskripsi.
- Pesan antrean tidak boleh berisi data email. Kalau berisi, tes bisa lulus bentuk pesannya tetapi gagal pada aturan sumber data.
- Lamaran kedua untuk pengguna dan lowongan yang sama ditolak database lewat unique constraint, lalu API membalas 400. Pesan kedua tidak dikirim.
- Redis mempercepat baca dan harus dilupakan saat data berubah. Header `X-Data-Source` memberitahu asal jawaban, bukan bagian dari body JSON.
- PDF tidak disimpan sebagai byte di PostgreSQL. Disk menyimpan berkas, tabel menyimpan namanya.
- Password, host SMTP, dan kredensial Redis serta RabbitMQ ada di `.env`. `.env` tidak masuk Git. Nama variabel yang dipakai kode ada di `.env.example`.
- Folder Documents di Postman dijalankan manual dengan berkas sungguhan. Runner tidak membawa PDF, jadi folder itu akan gagal bila dicentang.
- Folder Cache harus satu run bersama folder di atasnya, karena ia memakai `userId`, `companyId`, dan `jobId` yang disimpan request sebelumnya.
