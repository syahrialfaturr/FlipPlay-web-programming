function handleExpiredSession(message = 'Sesi kamu telah berakhir, silakan login kembali.') {
    localStorage.removeItem('token');
    localStorage.removeItem('userRole');
    localStorage.removeItem('user');

    alert(message);
    window.location.href = 'login.html?reason=expired';
}

async function apiFetch(endpoint, options = {}) {
    const token = localStorage.getItem('token');

    const headers = {
        Accept: 'application/json',
        ...options.headers,
    };

    // Jangan set Content-Type manual saat body adalah FormData
    // agar browser otomatis mengisi multipart/form-data beserta boundary-nya.
    if (!(options.body instanceof FormData) && options.body) {
        headers['Content-Type'] = 'application/json';
    }

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        handleExpiredSession();
        const err = new Error('Sesi berakhir, silakan login ulang.');
        err.status = 401;
        throw err;
    }

    if (response.status === 204) {
        return null;
    }

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const error = new Error(data?.message || `Terjadi kesalahan pada server (HTTP ${response.status}).`);
        error.status = response.status;
        error.body = data;
        throw error;
    }

    return data;
}

// Menampilkan error validasi Laravel (422) per field ke elemen #error-{field}
function showFieldErrors(form, errors) {
    if (!errors) return;

    Object.entries(errors).forEach(([field, messages]) => {
        const errorEl = form.querySelector(`#error-${field}`);
        if (errorEl) {
            errorEl.textContent = Array.isArray(messages) ? messages[0] : messages;
        }

        const inputEl = form.querySelector(`[name="${field}"]`);
        if (inputEl) {
            inputEl.classList.add('input-error');
        }
    });
}

function clearFieldErrors(form) {
    form.querySelectorAll('[id^="error-"]').forEach((el) => {
        el.textContent = '';
    });
    form.querySelectorAll('.input-error').forEach((el) => {
        el.classList.remove('input-error');
    });
}

// Sanitasi string sebelum dimasukkan ke innerHTML untuk mencegah celah XSS
function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showAlert(container, message, type = 'error') {
    if (!container) return;
    if (!message) {
        container.textContent = '';
        container.className = 'alert hidden';
        return;
    }
    container.textContent = message;
    container.className = `alert alert-${type}`;
}