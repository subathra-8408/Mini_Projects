// Run while the server is running: npm test

const URL = 'http://localhost:3000/api/feedback';

const valid = {
  name: 'Arun Kumar',
  email: 'arun@example.com',
  rating: 5,
  message: 'The portal is easy to use.'
};

async function check(label, change, expected, raw) {
  const res = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: raw ?? JSON.stringify({ ...valid, ...change })
  });

  const data = await res.json();
  const verdict = res.status === expected ? 'PASS' : 'FAIL';

  console.log(`${verdict}  ${res.status}  ${label}`);

  return data;
}

(async () => {
  await check('Valid feedback', {}, 201);

  const a = await check(
    'Script tag removed',
    { message: 'Great service<script>alert(1)</script>' },
    201
  );
  console.log('           stored:', a.message);

  const b = await check(
    'Image onerror removed',
    { message: 'Nice website <img src=x onerror=alert(1)>' },
    201
  );
  console.log('           stored:', b.message);

  const c = await check(
    'Encoded tag removed',
    { message: 'Good support &lt;script&gt;alert(1)&lt;/script&gt;' },
    201
  );
  console.log('           stored:', c.message);

  const d = await check(
    'Normal symbols kept',
    { message: 'Fees & charges are < 100 rupees' },
    201
  );
  console.log('           stored:', d.message);

  await check('Only a script as message',
    { message: '<script>alert(1)</script>' }, 400);

  await check('Digits in name',
    { name: 'Arun123' }, 400);

  await check('Invalid email',
    { email: 'arun@' }, 400);

  await check('Rating out of range',
    { rating: 9 }, 400);

  await check('Message too long',
    { message: 'a'.repeat(501) }, 400);

  await check('Object instead of text',
    { name: { $ne: null } }, 400);

  await check('Unexpected field',
    { isAdmin: true }, 400);

  await check('Malformed JSON',
    {}, 400, '{"name":');

  await check('Oversized body',
    { message: 'a'.repeat(20000) }, 413);
})();