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
3. Pastikan URL origin frontend (`http://127.0.0.1:5500`) terdaftar di `allowed_origins` pada `config/cors.php`.
4. Base URL API dapat diubah terpusat pada `frontend/js/config.js` (`API_BASE_URL`).

## Akun Demo
| Role | Email | Password | Keterangan |
| :--- | :--- | :--- | :--- |
| `creator` | `creator@flipplay.com` | `creator123` | Akses penuh Creator Studio (CRUD & upload poster) |
| `user` | `user@flipplay.com` | `user12345` | Akun user hasil seeder (atau daftar baru lewat halaman Register) |

## Dokumentasi API & Postman Collection
- Tabel endpoint lengkap: lihat [API.md](API.md)
- Postman Collection: `docs/FlipPlay_API_Modul6.postman_collection.json`
