// Route Guard: cek login & role creator sebelum halaman dipakai
if (!requireCreatorRole()) {
    throw new Error('Unauthorized access blocked by route guard.');
}

const formEl = document.getElementById('media-form');
const mediaIdEl = document.getElementById('media-id');
const formTitleEl = document.getElementById('form-title');
const formSubtitleEl = document.getElementById('form-subtitle');
const submitBtnEl = document.getElementById('submit-btn');
const cancelEditBtnEl = document.getElementById('cancel-edit-btn');
const posterInputEl = document.getElementById('poster');
const posterPreviewBoxEl = document.getElementById('poster-preview');
const posterPreviewImgEl = document.getElementById('poster-preview-img');
const studioAlertEl = document.getElementById('studio-alert');
const studioLoadingEl = document.getElementById('studio-loading');
const studioEmptyEl = document.getElementById('studio-empty');
const studioListEl = document.getElementById('studio-list');
const checkSessionBtnEl = document.getElementById('btn-check-session');

let mediaItems = [];

function showPreview(url) {
    if (!url) {
        posterPreviewBoxEl.classList.add('hidden');
        posterPreviewImgEl.src = '';
        return;
    }
    posterPreviewImgEl.src = url;
    posterPreviewBoxEl.classList.remove('hidden');
}

posterInputEl.addEventListener('change', () => {
    const file = posterInputEl.files[0];
    if (file) {
        const objectUrl = URL.createObjectURL(file);
        showPreview(objectUrl);
    } else {
        showPreview(null);
    }
});

function resetFormMode() {
    formEl.reset();
    clearFieldErrors(formEl);
    mediaIdEl.value = '';
    formTitleEl.textContent = 'Tambah Konten Baru';
    formSubtitleEl.innerHTML = 'Unggah poster menggunakan <code>FormData</code> (JPG/JPEG/PNG/WEBP, maks 2MB).';
    submitBtnEl.textContent = 'Simpan Konten';
    cancelEditBtnEl.classList.add('hidden');
    showPreview(null);
}

cancelEditBtnEl.addEventListener('click', () => {
    resetFormMode();
    showAlert(studioAlertEl, '');
});

function enterEditMode(item) {
    clearFieldErrors(formEl);
    showAlert(studioAlertEl, '');

    mediaIdEl.value = item.id;
    formEl.title.value = item.title ?? '';
    formEl.category.value = item.category ?? '';
    formEl.genre.value = item.genre ?? '';
    formEl.type.value = item.type ?? '';
    formEl.rating.value = item.rating ?? '';
    formEl.episode.value = item.episode ?? '';
    formEl.chapter.value = item.chapter ?? '';
    formEl.description.value = item.description ?? '';
    posterInputEl.value = '';

    formTitleEl.textContent = `Edit Konten #${item.id}`;
    formSubtitleEl.textContent = 'Biarkan input poster kosong jika ingin mempertahankan poster lama.';
    submitBtnEl.textContent = 'Simpan Perubahan';
    cancelEditBtnEl.classList.remove('hidden');
    showPreview(item.poster_url || null);

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function verifySession() {
    try {
        const result = await apiFetch('/auth/me');
        const user = result?.user;
        if (user) {
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('userRole', user.role);
            renderNavbar();

            if (user.role !== 'creator') {
                window.location.replace('login.html?reason=forbidden');
                return false;
            }
        }
        return true;
    } catch (error) {
        if (error.status === 403) {
            showAlert(studioAlertEl, 'Kamu tidak punya izin mengakses resource creator (403).', 'error');
        } else if (error.status !== 401) {
            showAlert(studioAlertEl, `Gagal memeriksa sesi: ${error.message}`, 'error');
        }
        return false;
    }
}

async function loadCreatorMedia() {
    studioLoadingEl.classList.remove('hidden');
    studioEmptyEl.classList.add('hidden');
    studioListEl.innerHTML = '';

    try {
        const result = await apiFetch('/creator/media');
        mediaItems = result?.data || [];

        if (mediaItems.length === 0) {
            studioEmptyEl.classList.remove('hidden');
            return;
        }

        studioListEl.innerHTML = mediaItems.map(renderStudioItem).join('');
    } catch (error) {
        if (error.status === 403) {
            showAlert(studioAlertEl, 'Akses ditolak (403): hanya akun creator yang dapat melihat data studio.', 'error');
        } else if (error.status !== 401) {
            showAlert(studioAlertEl, `Gagal memuat konten creator: ${error.message}`, 'error');
        }
    } finally {
        studioLoadingEl.classList.add('hidden');
    }
}

function renderStudioItem(item) {
    const thumbHtml = item.poster_url
        ? `<img class="studio-thumb" src="${escapeHtml(item.poster_url)}" alt="${escapeHtml(item.title)}">`
        : `<div class="studio-thumb poster-placeholder">No Img</div>`;

    const posterLinkHtml = item.poster_url
        ? `<a class="media-link" href="${escapeHtml(item.poster_url)}" target="_blank" rel="noopener">URL Poster</a>`
        : `<span class="badge">Tanpa poster</span>`;

    return `
        <div class="studio-item" data-id="${escapeHtml(item.id)}">
            ${thumbHtml}
            <div class="studio-info">
                <strong>${escapeHtml(item.title)}</strong>
                <div class="badges" style="margin: 0.35rem 0;">
                    <span class="badge badge-type">${escapeHtml(item.type)}</span>
                    <span class="badge badge-rating">★ ${escapeHtml(item.rating)}</span>
                    <span class="badge">${escapeHtml(item.category)}</span>
                    <span class="badge">${escapeHtml(item.genre)}</span>
                </div>
                <p class="media-desc">${escapeHtml(item.description)}</p>
                <div style="margin-top:0.35rem;">${posterLinkHtml}</div>
                <div class="studio-actions">
                    <button type="button" class="btn btn-secondary btn-sm btn-edit" data-id="${escapeHtml(item.id)}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm btn-delete" data-id="${escapeHtml(item.id)}">Hapus</button>
                </div>
            </div>
        </div>
    `;
}

// Delegasi event untuk tombol Edit dan Hapus
studioListEl.addEventListener('click', async (event) => {
    const editBtn = event.target.closest('.btn-edit');
    if (editBtn) {
        const id = Number(editBtn.dataset.id);
        const item = mediaItems.find((m) => m.id === id);
        if (item) enterEditMode(item);
        return;
    }

    const deleteBtn = event.target.closest('.btn-delete');
    if (deleteBtn) {
        const id = Number(deleteBtn.dataset.id);
        await deleteMedia(id, deleteBtn);
    }
});

async function deleteMedia(mediaId, buttonEl) {
    const confirmed = confirm('Yakin ingin menghapus konten ini? Tindakan ini tidak bisa dibatalkan.');
    if (!confirmed) return;

    buttonEl.disabled = true;
    buttonEl.textContent = 'Menghapus...';
    showAlert(studioAlertEl, '');

    try {
        await apiFetch(`/creator/media/${mediaId}`, { method: 'DELETE' });
        showAlert(studioAlertEl, 'Konten berhasil dihapus.', 'success');
        if (Number(mediaIdEl.value) === mediaId) {
            resetFormMode();
        }
        await loadCreatorMedia();
    } catch (error) {
        if (error.status === 403) {
            showAlert(studioAlertEl, 'Kamu tidak punya akses untuk menghapus konten ini (403).', 'error');
        } else if (error.status === 404) {
            showAlert(studioAlertEl, 'Konten tidak ditemukan, mungkin sudah dihapus sebelumnya (404).', 'error');
            await loadCreatorMedia();
        } else if (error.status !== 401) {
            showAlert(studioAlertEl, `Gagal menghapus konten: ${error.message}`, 'error');
        }
    } finally {
        buttonEl.disabled = false;
        buttonEl.textContent = 'Hapus';
    }
}

formEl.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearFieldErrors(formEl);
    showAlert(studioAlertEl, '');

    const editId = mediaIdEl.value.trim();
    const isEdit = Boolean(editId);

    submitBtnEl.disabled = true;
    submitBtnEl.textContent = isEdit ? 'Memperbarui...' : 'Menyimpan...';

    const formData = new FormData(formEl);

    // Jika tidak ada file poster baru dipilih, hapus field poster agar tidak mengirim file kosong
    if (!posterInputEl.files || posterInputEl.files.length === 0) {
        formData.delete('poster');
    }

    // Hapus field opsional yang kosong agar validasi integer|min:1 tidak menolak string kosong
    if (!formData.get('episode')) formData.delete('episode');
    if (!formData.get('chapter')) formData.delete('chapter');

    try {
        if (isEdit) {
            // Method spoofing: PHP native tidak mem-parsing multipart/form-data pada PATCH/PUT
            formData.append('_method', 'PATCH');
            await apiFetch(`/creator/media/${editId}`, {
                method: 'POST',
                body: formData,
            });
            showAlert(studioAlertEl, 'Konten berhasil diperbarui.', 'success');
        } else {
            await apiFetch('/creator/media', {
                method: 'POST',
                body: formData,
            });
            showAlert(studioAlertEl, 'Konten baru berhasil ditambahkan.', 'success');
        }

        resetFormMode();
        await loadCreatorMedia();
    } catch (error) {
        if (error.status === 422) {
            showFieldErrors(formEl, error.body?.errors);
            showAlert(studioAlertEl, 'Validasi gagal (422). Periksa pesan error di setiap kolom.', 'error');
        } else if (error.status === 403) {
            showAlert(studioAlertEl, 'Kamu tidak punya akses creator untuk menyimpan konten (403).', 'error');
        } else if (error.status !== 401) {
            showAlert(studioAlertEl, `Gagal menyimpan konten: ${error.message}`, 'error');
        }
    } finally {
        submitBtnEl.disabled = false;
        submitBtnEl.textContent = mediaIdEl.value ? 'Simpan Perubahan' : 'Simpan Konten';
    }
});

checkSessionBtnEl.addEventListener('click', async () => {
    checkSessionBtnEl.disabled = true;
    checkSessionBtnEl.textContent = 'Memeriksa...';
    const ok = await verifySession();
    if (ok) {
        showAlert(studioAlertEl, 'Sesi creator valid dan aktif.', 'success');
    }
    checkSessionBtnEl.disabled = false;
    checkSessionBtnEl.textContent = 'Cek Sesi (Protected /auth/me)';
});

document.addEventListener('DOMContentLoaded', async () => {
    renderNavbar();
    const ok = await verifySession();
    if (ok) {
        await loadCreatorMedia();
    }
});