# FlipPlay — Web Platform (REST API + Frontend)

FlipPlay adalah aplikasi katalog media (video & bacaan) yang dibangun dengan REST API Laravel 12, autentikasi JWT, Role-Based Access Control (`user` dan `creator`), upload file poster, serta frontend HTML/CSS/JavaScript murni yang terintegrasi penuh.

## Teknologi yang Digunakan
- **Backend:** PHP 8.2+, Laravel 12, MySQL, `php-open-source-saver/jwt-auth`
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`fetch` API + `FormData`)
- **Testing API:** Postman

## Struktur Folder
- `app/Http/Controllers/Api/` — Controller REST API (`AuthController`, `MediaController`, `MemberController`, `MemberCollectionController`)
- `app/Http/Middleware/CheckRole.php` — Middleware pembatasan akses berdasarkan role
- `app/Http/Requests/` — Form Request validasi (`StoreMediaRequest`, `UpdateMediaRequest`)
- `app/Http/Resources/` — Transformasi response JSON (`MediaResource`, `MemberResource`)
- `config/cors.php` — Konfigurasi `allowed_origins` CORS
- `database/migrations/` & `database/seeders/` — Skema database dan akun demo
- `frontend/` — Antarmuka web statis (Beranda, Login, Register, Creator Studio)
- `docs/` — Postman Collection pengujian API
- `API.md` — Dokumentasi lengkap seluruh endpoint API

## Instalasi Backend
1. Clone repository dan masuk ke folder proyek:
   ```bash
   git clone <url-repository>
   cd flipplay-modul5-web
   ```
2. Install dependency PHP:
   ```bash
   composer install
   ```
3. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
4. Atur koneksi database MySQL (`DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) di `.env`, lalu buat database `flipplay_db`.
5. Generate key aplikasi dan JWT secret:
   ```bash
   php artisan key:generate
   php artisan jwt:secret
   ```
6. Jalankan migration dan seeder akun demo:
   ```bash
   php artisan migrate --seed
   ```
7. Buat symbolic link storage agar file poster dapat diakses via URL publik:
   ```bash
   php artisan storage:link
   ```
   *(Catatan Windows: jika `public/storage` terlanjur berupa folder biasa, hapus dulu folder tersebut sebelum menjalankan `php artisan storage:link`.)*
8. Bersihkan cache konfigurasi jika mengubah `config/cors.php`:
   ```bash
   php artisan config:clear
   ```

## Cara Menjalankan

### Backend (Laravel)
```bash
php artisan serve
```
Berjalan di `http://127.0.0.1:8000` (Base API: `http://127.0.0.1:8000/api`).

### Frontend
1. Buka folder `frontend/` di VS Code, klik kanan `frontend/index.html` → **Open with Live Server** (umumnya di `http://127.0.0.1:5500/frontend/index.html`).
2. Alternatif lewat terminal jika tidak memakai Live Server:
   ```bash
   npx serve . -p 5500
   ```
   atau:
   ```bash
   python -m http.server 5500
   ```
3. Pastikan URL origin frontend (`http://127.0.0.1:5500` atau `http://127.0.0.1:5501`) terdaftar di `allowed_origins` pada `config/cors.php`.
4. Base URL API dapat diubah terpusat pada `frontend/js/config.js` (`API_BASE_URL`).

## Daftar Fitur & Cara Penggunaan

1. **Katalog Publik, Pencarian & *The Vibe Grid* (`frontend/index.html`)**
   - **Fitur:** Menampilkan seluruh konten media FlipPlay (`video` dan `reading`) langsung dari database melalui `GET /api/media`, lengkap dengan kategori (*Anime*, *Drama*, *Manga*, *Light Novel*), pencarian *real-time*, tombol *Choose Your Aura* (`All Vibes`, `High Energy (Action)`, `Chill & Drama`, `Top Rated (★ 8.7+)`, `Reading Mode`), dan tombol `Reset`.
   - **Cara Menggunakan:** Buka `frontend/index.html` melalui Live Server. Ketik judul/genre pada kolom pencarian atau klik salah satu kartu kategori / tombol *Aura* untuk memfilter katalog.

2. **Autentikasi JWT (`frontend/register.html`, `frontend/login.html`)**
   - **Fitur:** Registrasi akun baru (`role` default `user`), login menggunakan email & password dengan respons JWT `access_token`, penyimpanan sesi di `localStorage`, serta logout yang menonaktifkan token di server (`POST /api/auth/logout`).
   - **Cara Menggunakan:** Klik tombol **Register** atau **Login** di navbar, isi form, lalu klik **Masuk**. Setelah login, navbar menampilkan nama & role pengguna serta tombol **Logout**.

3. **Otorisasi Berbasis Role & *Route Guard* (`frontend/js/auth.js`, `CheckRole.php`)**
   - **Fitur:** Menu **Creator Studio** hanya muncul bagi akun dengan role `creator`. Jika halaman `creator-studio.html` dibuka tanpa login atau oleh role `user`, *route guard* mengalihkan pengguna ke `login.html` dengan pesan error yang jelas (`401`/`403`).
   - **Cara Menggunakan:** Login sebagai `user` untuk memastikan menu Creator Studio tersembunyi, lalu login sebagai `creator` agar menu **Creator Studio** tampil di navbar.

4. **Creator Studio — CRUD Media & Upload Poster (`frontend/creator-studio.html`)**
   - **Fitur:** Pengelolaan konten khusus role `creator` meliputi tambah media baru (`POST /api/creator/media`), edit media menggunakan *method spoofing* (`POST` + `_method=PATCH`), hapus media dengan konfirmasi (`DELETE`), upload gambar poster menggunakan `FormData` + preview gambar, serta akses poster melalui URL publik (`poster_url`).
   - **Cara Menggunakan:** Masuk ke **Creator Studio**, isi form tambah media beserta file poster (JPG/JPEG/PNG/WEBP, maks 2MB), lalu klik **Simpan Konten**. Gunakan tombol **Edit** atau **Hapus** pada daftar konten untuk memperbarui atau menghapus data.

5. **Watchlist / Koleksi Pribadi User (`frontend/index.html`, `WatchlistController.php`)**
   - **Fitur:** Pengguna yang sudah login (`user` maupun `creator`) dapat menyimpan media ke daftar Watchlist pribadi (`POST /api/watchlist/{media}`), melihat daftarnya di section **Watchlist Saya** (`GET /api/watchlist`), dan menghapusnya (`DELETE /api/watchlist/{media}`). Duplikat otomatis ditolak dengan status `409 Conflict`.
   - **Cara Menggunakan:** Login terlebih dahulu, lalu klik tombol **+ Tambah ke Watchlist** pada kartu media di *The Vibe Grid*. Buka menu **Watchlist** di navbar untuk melihat atau menghapus koleksi pribadi.

6. **Manajemen Member & Koleksi API (`routes/api.php`)**
   - **Fitur:** Endpoint REST API terproteksi JWT (`auth:api`) untuk CRUD data member (`/api/members`) serta menambah, melihat, dan menghapus media pada koleksi member (`/api/members/{member}/collection/{media}`) dengan pencegahan duplikat (`409 Conflict`).
   - **Cara Menggunakan:** Uji melalui Postman menggunakan `docs/FlipPlay_API_Modul6.postman_collection.json` dengan menyertakan `Bearer` token dari hasil login.

6. **Penanganan Loading State & Validasi Error (`frontend/js/api.js`)**
   - **Fitur:** Menampilkan indikator loading saat mengambil data, menonaktifkan tombol submit selama request berlangsung untuk mencegah *double-submit*, menampilkan pesan error validasi `422` per field, dan mengarahkan ke halaman login saat token tidak valid/kedaluwarsa (`401`).
   - **Cara Menggunakan:** Coba kirim form kosong di Creator Studio/Login/Register untuk melihat pesan error per field, atau hapus `token` di DevTools (`Application → Local Storage`) lalu klik aksi protected untuk melihat pengalihan otomatis ke login.

## Akun Demo
| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| `creator` | `creator@flipplay.com` | `creator123` | Akses penuh Creator Studio (CRUD & upload poster) |
| `user` | `user@flipplay.com` | `user12345` | Akun user hasil seeder (atau daftar baru lewat halaman Register) |

## Dokumentasi API & Postman Collection
- Tabel endpoint lengkap: lihat [API.md](API.md)
- Postman Collection: `docs/FlipPlay_API_Modul6.postman_collection.json`
