# Dokumentasi REST API FlipPlay

Base URL Lokal: `http://127.0.0.1:8000/api`
Format Header Wajib:

- `Accept: application/json`
- `Authorization: Bearer <access_token>` (khusus endpoint yang memerlukan Auth)

## Daftar Endpoint API

### 1. Authentication (JWT)

| Method | Endpoint             | Auth        | Role              | Deskripsi                                                                |
| :----- | :------------------- | :---------- | :---------------- | :----------------------------------------------------------------------- |
| POST   | `/api/auth/register` | Tidak       | Public            | Mendaftarkan akun baru (role default `user`) dan mengembalikan token JWT |
| POST   | `/api/auth/login`    | Tidak       | Public            | Login pengguna dan mengembalikan `access_token` JWT beserta data `user`  |
| GET    | `/api/auth/me`       | Ya (Bearer) | `user`, `creator` | Menampilkan profil pengguna yang sedang login                            |
| POST   | `/api/auth/logout`   | Ya (Bearer) | `user`, `creator` | Mengakhiri sesi login dan menonaktifkan token JWT di server              |

### 2. Public Media

| Method | Endpoint             | Auth  | Role   | Deskripsi                                                        |
| :----- | :------------------- | :---- | :----- | :--------------------------------------------------------------- |
| GET    | `/api/media`         | Tidak | Public | Menampilkan daftar semua media (mendukung query `?search=judul`) |
| GET    | `/api/media/{media}` | Tidak | Public | Menampilkan detail satu media beserta relasi `members`           |

### 3. Protected Members & Collection

| Method    | Endpoint                                   | Auth        | Role              | Deskripsi                                          |
| :-------- | :----------------------------------------- | :---------- | :---------------- | :------------------------------------------------- |
| GET       | `/api/members`                             | Ya (Bearer) | `user`, `creator` | Menampilkan semua data member                      |
| POST      | `/api/members`                             | Ya (Bearer) | `user`, `creator` | Menambahkan member baru                            |
| GET       | `/api/members/{member}`                    | Ya (Bearer) | `user`, `creator` | Menampilkan detail member beserta koleksi medianya |
| PUT/PATCH | `/api/members/{member}`                    | Ya (Bearer) | `user`, `creator` | Memperbarui data member                            |
| DELETE    | `/api/members/{member}`                    | Ya (Bearer) | `user`, `creator` | Menghapus data member                              |
| GET       | `/api/members/{member}/collection`         | Ya (Bearer) | `user`, `creator` | Menampilkan koleksi media milik member             |
| POST      | `/api/members/{member}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menambahkan media ke koleksi member                |
| DELETE    | `/api/members/{member}/collection/{media}` | Ya (Bearer) | `user`, `creator` | Menghapus media dari koleksi member                |

### 4. Creator Studio

| Method    | Endpoint                     | Auth        | Role      | Deskripsi                                                                                  |
| :-------- | :--------------------------- | :---------- | :-------- | :----------------------------------------------------------------------------------------- |
| GET       | `/api/creator/media`         | Ya (Bearer) | `creator` | Menampilkan semua media untuk panel Creator Studio                                         |
| POST      | `/api/creator/media`         | Ya (Bearer) | `creator` | Menambahkan media baru (mendukung upload `poster` via `multipart/form-data`)               |
| GET       | `/api/creator/media/{media}` | Ya (Bearer) | `creator` | Menampilkan detail media di Creator Studio                                                 |
| PUT/PATCH | `/api/creator/media/{media}` | Ya (Bearer) | `creator` | Memperbarui media & opsional `poster` (gunakan `POST` + `_method=PATCH` untuk upload file) |
| DELETE    | `/api/creator/media/{media}` | Ya (Bearer) | `creator` | Menghapus media beserta file poster dari storage                                           |

### 5. User Watchlist

| Method | Endpoint                  | Auth        | Role              | Deskripsi                                                                 |
| :----- | :------------------------ | :---------- | :---------------- | :------------------------------------------------------------------------ |
| GET    | `/api/watchlist`          | Ya (Bearer) | `user`, `creator` | Menampilkan daftar watchlist pribadi milik user yang sedang login         |
| POST   | `/api/watchlist/{media}`  | Ya (Bearer) | `user`, `creator` | Menambahkan media ke watchlist pribadi (menolak duplikat dengan `409`)    |
| DELETE | `/api/watchlist/{media}`  | Ya (Bearer) | `user`, `creator` | Menghapus media dari watchlist pribadi                                    |

## Field Upload & Validasi Media

- `title` (required, string, max 255, unique)
- `category` (required, string, max 100)
- `genre` (required, string, max 100)
- `description` (required, string)
- `poster` (nullable, image: `jpg,jpeg,png,webp`, max `2048` KB)
- `rating` (required, numeric, `0` - `10`)
- `type` (required, `video` atau `reading`)
- `episode` (nullable, integer, min `1`)
- `chapter` (nullable, integer, min `1`)

## Kode Status Umum

- `200 OK` — Permintaan berhasil
- `201 Created` — Data / akun baru berhasil dibuat
- `401 Unauthorized` — Token tidak ada, tidak valid, kedaluwarsa, atau kredensial login salah
- `403 Forbidden` — Role tidak memiliki akses (mis. `user` mengakses `/api/creator/media`)
- `404 Not Found` — Data tidak ditemukan
- `409 Conflict` — Media sudah ada di koleksi member
- `422 Unprocessable Content` — Validasi input gagal (detail di objek `errors` per field)
