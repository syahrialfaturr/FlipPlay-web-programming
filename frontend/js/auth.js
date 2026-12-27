function saveSession(authResponse) {
    const token = authResponse.access_token;
    const user = authResponse.user || {};
    const role = user.role || 'user';

    localStorage.setItem('token', token);
    localStorage.setItem('userRole', role);
    localStorage.setItem('user', JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('user');
}

function getToken() {
    return localStorage.getItem('token');
}

function getRole() {
    return localStorage.getItem('userRole');
}

function getStoredUser() {
    try {
        const raw = localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function isLoggedIn() {
    return Boolean(getToken());
}

// Menyesuaikan tampilan navbar berdasarkan status login & role
function renderNavbar() {
    const creatorLink = document.getElementById('nav-creator-studio');
    const watchlistLink = document.getElementById('nav-watchlist');
    const loginLink = document.getElementById('nav-login');
    const registerLink = document.getElementById('nav-register');
    const userInfoEl = document.getElementById('nav-user-info');
    const logoutBtn = document.getElementById('btn-logout');

    const loggedIn = isLoggedIn();
    const role = getRole();
    const user = getStoredUser();

    // Menu Creator Studio HANYA ditampilkan untuk role 'creator'
    if (creatorLink) {
        if (loggedIn && role === 'creator') {
            creatorLink.classList.remove('hidden');
        } else {
            creatorLink.classList.add('hidden');
        }
    }

    if (loggedIn) {
        if (watchlistLink) watchlistLink.classList.remove('hidden');
        if (loginLink) loginLink.classList.add('hidden');
        if (registerLink) registerLink.classList.add('hidden');
        if (logoutBtn) logoutBtn.classList.remove('hidden');
        if (userInfoEl) {
            userInfoEl.classList.remove('hidden');
            const displayName = user?.name || 'Pengguna';
            userInfoEl.textContent = `${displayName} (${role || 'user'})`;
        }
    } else {
        if (watchlistLink) watchlistLink.classList.add('hidden');
        if (loginLink) loginLink.classList.remove('hidden');
        if (registerLink) registerLink.classList.remove('hidden');
        if (logoutBtn) logoutBtn.classList.add('hidden');
        if (userInfoEl) userInfoEl.classList.add('hidden');
    }

    if (logoutBtn && !logoutBtn.dataset.bound) {
        logoutBtn.dataset.bound = 'true';
        logoutBtn.addEventListener('click', handleLogout);
    }

    const navToggle = document.getElementById('nav-toggle');
    const navLinksEl = document.getElementById('nav-links');
    if (navToggle && navLinksEl && !navToggle.dataset.bound) {
        navToggle.dataset.bound = 'true';
        navToggle.addEventListener('click', () => {
            const isOpen = navLinksEl.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(isOpen));
            navToggle.textContent = isOpen ? '✕' : '☰';
        });

        navLinksEl.addEventListener('click', (event) => {
            if (event.target.closest('a, button') && navLinksEl.classList.contains('open')) {
                navLinksEl.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.textContent = '☰';
            }
        });
    }
}

async function handleLogout() {
    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.disabled = true;
        logoutBtn.textContent = 'Keluar...';
    }

    try {
        // Memanggil endpoint logout agar token lama di-invalidate/blacklist di server
        await apiFetch('/auth/logout', { method: 'POST' });
    } catch (error) {
        // Jika request gagal (mis. token sudah kedaluwarsa/401), tetap bersihkan sesi lokal
        console.warn('Logout server info:', error.message);
    } finally {
        clearSession();
        window.location.href = 'login.html?reason=logout';
    }
}

// Route guard untuk halaman Creator Studio
function requireCreatorRole() {
    if (!isLoggedIn()) {
        window.location.replace('login.html?reason=unauthorized');
        return false;
    }

    if (getRole() !== 'creator') {
        window.location.replace('login.html?reason=forbidden');
        return false;
    }

    return true;
}