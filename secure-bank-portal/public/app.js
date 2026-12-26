const $ = id => document.getElementById(id);

function showMessage(text, success = false) {
    $('message').textContent = text;
    $('message').className = success ? 'success' : '';
}

function showLogin() {
    sessionStorage.removeItem('token');
    $('dashboard').hidden = true;
    $('loginCard').hidden = false;
}

async function api(url, options = {}) {
    const token = sessionStorage.getItem('token');
    const headers = { 'Content-Type': 'application/json' };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, { ...options, headers });
    const data = await res.json();

    return { ok: res.ok, data };
}

async function loadAccount() {
    const { ok, data } = await api('/api/account');

    if (!ok) {
        showLogin();
        return showMessage(data.message);
    }

    $('name').textContent = data.name;
    $('account').textContent = data.account;

    $('balance').textContent = '₹' + data.balance.toLocaleString(
        'en-IN',
        { minimumFractionDigits: 2 }
    );

    $('loginCard').hidden = true;
    $('dashboard').hidden = false;
}

$('loginForm').addEventListener('submit', async event => {
    event.preventDefault();

    const { ok, data } = await api('/api/login', {
        method: 'POST',
        body: JSON.stringify({
            username: $('username').value.trim(),
            password: $('password').value
        })
    });

    if (!ok) {
        return showMessage(data.message);
    }

    sessionStorage.setItem('token', data.token);
    event.target.reset();

    showMessage(data.message, true);
    loadAccount();
});

$('refreshBtn').addEventListener('click', loadAccount);

$('logoutBtn').addEventListener('click', async () => {
    const { data } = await api('/api/logout', {
        method: 'POST'
    });

    showLogin();
    showMessage(data.message, true);
});

if (sessionStorage.getItem('token')) {
    loadAccount();
}
