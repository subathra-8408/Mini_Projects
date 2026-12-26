const $ = id => document.getElementById(id);
const fields = ['name', 'email', 'rating', 'message'];

function showErrors(errors) {
  fields.forEach(f => {
    $(`${f}-error`).textContent = '';
  });

  $('status').textContent = '';

  errors.forEach(({ field, message }) => {
    const target = fields.includes(field)
      ? $(`${field}-error`)
      : $('status');

    target.textContent = message;
  });
}

async function loadFeedback() {
  const items = await (await fetch('/api/feedback')).json();

  $('list').replaceChildren(...items.reverse().map(item => {
    const li = document.createElement('li');
    const title = document.createElement('strong');
    const text = document.createElement('div');

    title.textContent = `${item.name} (${item.rating}/5)`;
    text.textContent = item.message;

    li.append(title, text);
    return li;
  }));
}

$('form').addEventListener('submit', async event => {
  event.preventDefault();

  const invalid = fields.filter(f => !$(f).checkValidity());

  if (invalid.length) {
    return showErrors(invalid.map(f => ({
      field: f,
      message: $(f).validationMessage
    })));
  }

  const res = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: $('name').value,
      email: $('email').value,
      rating: Number($('rating').value),
      message: $('message').value
    })
  });

  const data = await res.json();

  if (!res.ok) return showErrors(data.errors);

  showErrors([]);
  $('status').textContent = 'Thank you! Feedback saved.';
  event.target.reset();

  loadFeedback();
});

loadFeedback();