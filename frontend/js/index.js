const mediaListEl = document.getElementById('media-list');
const loadingBoxEl = document.getElementById('loading-box');
const emptyBoxEl = document.getElementById('empty-box');
const statusAlertEl = document.getElementById('status-alert');
const searchFormEl = document.getElementById('search-form');
const searchInputEl = document.getElementById('search-input');
const searchBtnEl = document.getElementById('search-btn');
const resetFilterBtnEl = document.getElementById('reset-filter-btn');
const vibeCountEl = document.getElementById('vibe-count');
const auraButtonsEl = document.getElementById('aura-buttons');
const contactFormEl = document.getElementById('contact-form');
const contactAlertEl = document.getElementById('contact-alert');
const watchlistSectionEl = document.getElementById('watchlist-section');
const watchlistListEl = document.getElementById('watchlist-list');
const watchlistLoadingEl = document.getElementById('watchlist-loading');
const watchlistEmptyEl = document.getElementById('watchlist-empty');
const watchlistAlertEl = document.getElementById('watchlist-alert');

let allMedia = [];
let watchlistItems = [];
let watchlistIds = new Set();
let activeAura = 'all';

async function loadMedia(search = '') {
    showAlert(statusAlertEl, '');
    mediaListEl.innerHTML = '';
    emptyBoxEl.classList.add('hidden');
    loadingBoxEl.classList.remove('hidden');
    searchBtnEl.disabled = true;

    try {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        const result = await apiFetch(`/media${query}`);
        allMedia = result?.data || [];
        applyFilters();
    } catch (error) {
        if (error.status !== 401) {
            showAlert(statusAlertEl, `Gagal memuat konten: ${error.message}`, 'error');
        }
    } finally {
        loadingBoxEl.classList.add('hidden');
        searchBtnEl.disabled = false;
    }
}

function matchesAura(item, aura) {
    if (aura === 'all') return true;
    const genreCat = `${item.genre || ''} ${item.category || ''}`.toLowerCase();

    if (aura === 'high-energy') {
        return /action|adventure|shounen|sport|sci-fi|thriller/.test(genreCat);
    }
    if (aura === 'drama') {
        return /drama|fantasy|romance|comedy|slice|mystery/.test(genreCat);
    }
    if (aura === 'top-rated') {
        return Number(item.rating) >= 8.7;
    }
    if (aura === 'reading') {
        return item.type === 'reading';
    }
    return true;
}

function applyFilters() {
    const keyword = searchInputEl.value.trim().toLowerCase();

    const filtered = allMedia.filter((item) => {
        const matchesKeyword = !keyword
            || (item.title || '').toLowerCase().includes(keyword)
            || (item.category || '').toLowerCase().includes(keyword)
            || (item.genre || '').toLowerCase().includes(keyword);
        return matchesKeyword && matchesAura(item, activeAura);
    });

    if (vibeCountEl) {
        vibeCountEl.textContent = `Menampilkan ${filtered.length} dari ${allMedia.length} konten.`;
    }

    if (filtered.length === 0) {
        mediaListEl.innerHTML = '';
        emptyBoxEl.classList.remove('hidden');
        return;
    }

    emptyBoxEl.classList.add('hidden');
    mediaListEl.innerHTML = filtered.map(renderMediaCard).join('');
}

function renderMediaCard(item) {
    const posterHtml = item.poster_url
        ? `<img src="${escapeHtml(item.poster_url)}" alt="${escapeHtml(item.title)}" loading="lazy">`
        : `<div class="poster-placeholder">Tidak ada poster</div>`;

    const extraInfo = item.type === 'video'
        ? (item.episode ? `Episode: ${escapeHtml(item.episode)}` : 'Video')
        : (item.chapter ? `Chapter: ${escapeHtml(item.chapter)}` : 'Reading');

    const posterLinkHtml = item.poster_url
        ? `<div style="margin-top:0.35rem;"><a class="media-link" href="${escapeHtml(item.poster_url)}" target="_blank" rel="noopener">Lihat file poster</a></div>`
        : '';

    let watchlistBtnHtml = '';
    if (isLoggedIn()) {
        if (watchlistIds.has(item.id)) {
            watchlistBtnHtml = `<button type="button" class="btn btn-danger btn-sm btn-watchlist-remove" data-id="${escapeHtml(item.id)}" style="margin-top:0.6rem;width:100%;">Hapus dari Watchlist</button>`;
        } else {
            watchlistBtnHtml = `<button type="button" class="btn btn-primary btn-sm btn-watchlist-add" data-id="${escapeHtml(item.id)}" style="margin-top:0.6rem;width:100%;">+ Tambah ke Watchlist</button>`;
        }
    }

    return `
        <article class="media-card">
            <div class="poster-wrapper">${posterHtml}</div>
            <div class="media-body">
                <h2 class="media-title">${escapeHtml(item.title)}</h2>
                <div class="badges">
                    <span class="badge badge-type">${escapeHtml(item.type)}</span>
                    <span class="badge badge-rating">★ ${escapeHtml(item.rating)}</span>
                    <span class="badge">${escapeHtml(item.category)}</span>
                    <span class="badge">${escapeHtml(item.genre)}</span>
                </div>
                <p class="media-desc">${escapeHtml(item.description)}</p>
                <div class="media-meta">
                    <div>${extraInfo}</div>
                    ${posterLinkHtml}
                    ${watchlistBtnHtml}
                </div>
            </div>
        </article>
    `;
}

async function loadWatchlist() {
    if (!watchlistSectionEl || !isLoggedIn()) {
        watchlistSectionEl?.classList.add('hidden');
        return;
    }

    watchlistSectionEl.classList.remove('hidden');
    showAlert(watchlistAlertEl, '');
    watchlistListEl.innerHTML = '';
    watchlistEmptyEl.classList.add('hidden');
    watchlistLoadingEl.classList.remove('hidden');

    try {
        const result = await apiFetch('/watchlist');
        watchlistItems = result?.data || [];
        watchlistIds = new Set(watchlistItems.map((item) => item.id));

        if (watchlistItems.length === 0) {
            watchlistEmptyEl.classList.remove('hidden');
        } else {
            watchlistListEl.innerHTML = watchlistItems.map(renderMediaCard).join('');
        }

        // Perbarui status tombol Watchlist di katalog utama
        if (allMedia.length > 0) {
            applyFilters();
        }
    } catch (error) {
        if (error.status !== 401) {
            showAlert(watchlistAlertEl, `Gagal memuat watchlist: ${error.message}`, 'error');
        }
    } finally {
        watchlistLoadingEl.classList.add('hidden');
    }
}

async function addToWatchlist(mediaId, buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = 'Menyimpan...';
    showAlert(statusAlertEl, '');

    try {
        const result = await apiFetch(`/watchlist/${mediaId}`, { method: 'POST' });
        showAlert(statusAlertEl, result?.message || 'Berhasil ditambahkan ke watchlist.', 'success');
        await loadWatchlist();
    } catch (error) {
        if (error.status === 409) {
            showAlert(statusAlertEl, error.message || 'Media sudah ada di watchlist kamu (409).', 'info');
            await loadWatchlist();
        } else if (error.status !== 401) {
            showAlert(statusAlertEl, `Gagal menambah ke watchlist: ${error.message}`, 'error');
        }
    } finally {
        buttonEl.disabled = false;
    }
}

async function removeFromWatchlist(mediaId, buttonEl) {
    buttonEl.disabled = true;
    buttonEl.textContent = 'Menghapus...';
    showAlert(watchlistAlertEl, '');

    try {
        const result = await apiFetch(`/watchlist/${mediaId}`, { method: 'DELETE' });
        showAlert(watchlistAlertEl, result?.message || 'Media dihapus dari watchlist.', 'success');
        await loadWatchlist();
    } catch (error) {
        if (error.status === 404) {
            showAlert(watchlistAlertEl, 'Media sudah tidak ada di watchlist (404).', 'info');
            await loadWatchlist();
        } else if (error.status !== 401) {
            showAlert(watchlistAlertEl, `Gagal menghapus dari watchlist: ${error.message}`, 'error');
        }
    } finally {
        buttonEl.disabled = false;
    }
}

function handleWatchlistClick(event) {
    const addBtn = event.target.closest('.btn-watchlist-add');
    if (addBtn) {
        addToWatchlist(Number(addBtn.dataset.id), addBtn);
        return;
    }

    const removeBtn = event.target.closest('.btn-watchlist-remove');
    if (removeBtn) {
        removeFromWatchlist(Number(removeBtn.dataset.id), removeBtn);
    }
}

mediaListEl.addEventListener('click', handleWatchlistClick);
if (watchlistListEl) {
    watchlistListEl.addEventListener('click', handleWatchlistClick);
}

// Submit pencarian ke backend API
searchFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    loadMedia(searchInputEl.value.trim());
});

// Reset pencarian & filter Aura dalam 1 klik
if (resetFilterBtnEl) {
    resetFilterBtnEl.addEventListener('click', () => {
        searchInputEl.value = '';
        activeAura = 'all';
        if (auraButtonsEl) {
            auraButtonsEl.querySelectorAll('.aura-btn').forEach((el) => {
                el.classList.toggle('active', el.dataset.aura === 'all');
            });
        }
        loadMedia('');
    });
}

// Filter real-time saat mengetik (Modul 2 Unified Search)
searchInputEl.addEventListener('input', () => {
    applyFilters();
});

// Tombol Aura-Based Discovery (Modul 2)
if (auraButtonsEl) {
    auraButtonsEl.addEventListener('click', (event) => {
        const btn = event.target.closest('.aura-btn');
        if (!btn) return;

        auraButtonsEl.querySelectorAll('.aura-btn').forEach((el) => el.classList.remove('active'));
        btn.classList.add('active');
        activeAura = btn.dataset.aura || 'all';
        applyFilters();
    });
}

// Tombol Jelajahi Kategori pada section Content (Modul 1 -> Modul 2/6)
document.querySelectorAll('.btn-category-filter').forEach((btn) => {
    btn.addEventListener('click', () => {
        const category = btn.dataset.filter || '';
        searchInputEl.value = category;
        activeAura = 'all';
        if (auraButtonsEl) {
            auraButtonsEl.querySelectorAll('.aura-btn').forEach((el) => {
                el.classList.toggle('active', el.dataset.aura === 'all');
            });
        }
        applyFilters();
        document.getElementById('vibe-grid')?.scrollIntoView({ behavior: 'smooth' });
    });
});

// Form Contact (Modul 1)
if (contactFormEl) {
    contactFormEl.addEventListener('submit', (event) => {
        event.preventDefault();
        const name = document.getElementById('contact-name').value.trim();
        const email = document.getElementById('contact-email').value.trim();
        const message = document.getElementById('contact-message').value.trim();

        if (!name || !email || !message) {
            showAlert(contactAlertEl, 'Harap lengkapi nama, email, dan pesan terlebih dahulu.', 'error');
            return;
        }

        showAlert(contactAlertEl, `Terima kasih, ${name}! Pesan kamu berhasil dicatat.`, 'success');
        contactFormEl.reset();
    });
}

// Highlight menu navbar aktif saat diklik maupun saat halaman di-scroll
function setupNavbarHighlight() {
    const sectionLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    if (sectionLinks.length === 0) return;

    const setActiveLink = (hash) => {
        sectionLinks.forEach((link) => {
            link.classList.toggle('active', link.getAttribute('href') === hash);
        });
    };

    sectionLinks.forEach((link) => {
        link.addEventListener('click', () => {
            setActiveLink(link.getAttribute('href'));
        });
    });

    const sections = sectionLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY + 140;
        let currentHash = '#home';

        sections.forEach((section) => {
            if (section.offsetTop <= scrollPos) {
                currentHash = `#${section.id}`;
            }
        });

        setActiveLink(currentHash);
    }, { passive: true });
}

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar();
    setupNavbarHighlight();
    await loadMedia();
    if (isLoggedIn()) {
        await loadWatchlist();
    }
});
