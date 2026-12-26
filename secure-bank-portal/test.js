
// Run while the server is running: npm test

const BASE = 'http://localhost:3000/api';

async function call(path, { method = 'GET', body, token } = {}) {
    const headers = { 'Content-Type': 'application/json' };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(BASE + path, {
        method,
        headers,
        body: body && JSON.stringify(body)
    });

    return {
        status: res.status,
        data: await res.json()
    };
}

function check(name, result, expected) {
    const verdict = result.status === expected ? 'PASS' : 'FAIL';
    console.log(`${verdict}  ${result.status}  ${name}`);
}

const login = (username, password) =>
    call('/login', {
        method: 'POST',
        body: { username, password }
    });

(async () => {
    const good = await login('arun', 'Arun@123');
    const token = good.data.token;

    check('Valid login', good, 200);
    check('Wrong password', await login('arun', 'wrong'), 401);
    check('Empty fields', await login('', ''), 400);
    check('Account without token', await call('/account'), 401);
    check('Account with token', await call('/account', { token }), 200);

    const [h, p, s] = token.split('.');
    const forged = `${h}.${p}.${s[0] === 'A' ? 'B' : 'A'}${s.slice(1)}`;

    check('Tampered token', await call('/account', { token: forged }), 401);

    check('Logout', await call('/logout', {
        method: 'POST',
        token
    }), 200);

    check('Token reused after logout',
        await call('/account', { token }), 401);

    for (let i = 0; i < 3; i++) {
        await login('priya', 'wrong');
    }

    check('Locked after 3 failures',
        await login('priya', 'Priya@123'), 429);

    console.log('\nDecoded payload:',
        JSON.parse(Buffer.from(p, 'base64url').toString()));
})();
