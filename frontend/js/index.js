const mediaListEl = document.getElementById('media-list');
const loadingBoxEl = document.getElementById('loading-box');
const emptyBoxEl = document.getElementById('empty-box');
const statusAlertEl = document.getElementById('status-alert');
const searchFormEl = document.getElementById('search-form');
const searchInputEl = document.getElementById('search-input');
const searchBtnEl = document.getElementById('search-btn');

async function loadMedia(search = '') {
    showAlert(statusAlertEl, '');
    mediaListEl.innerHTML = '';
    emptyBoxEl.classList.add('hidden');
    loadingBoxEl.classList.remove('hidden');
    searchBtnEl.disabled = true;

    try {
        const query = search ? `?search=${encodeURIComponent(search)}` : '';
        const result = await apiFetch(`/media${query}`);
        const items = result?.data || [];

        if (items.length === 0) {
            emptyBoxEl.classList.remove('hidden');
            return;
        }

        mediaListEl.innerHTML = items.map(renderMediaCard).join('');
    } catch (error) {
        if (error.status !== 401) {
            showAlert(statusAlertEl, `Gagal memuat konten: ${error.message}`, 'error');
        }
    } finally {
        loadingBoxEl.classList.add('hidden');
        searchBtnEl.disabled = false;
    }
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
                </div>
            </div>
        </article>
    `;
}

searchFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    loadMedia(searchInputEl.value.trim());
});

document.addEventListener('DOMContentLoaded', () => {
    renderNavbar();
    loadMedia();
});