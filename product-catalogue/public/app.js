const list = document.getElementById('list');
const statusText = document.getElementById('status');
const filter = document.getElementById('filter');
const message = document.getElementById('message');

async function loadProducts() {
    statusText.textContent = 'Loading...';

    const start = performance.now();

    try {
        const res = await fetch(
            `/api/products?category=${filter.value}`
        );

        if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
        }

        const products = await res.json();

        const time = Math.round(performance.now() - start);

        list.replaceChildren(...products.map(createCard));

        statusText.textContent =
            `${products.length} products | Cache: ${res.headers.get('X-Cache')} | ${time} ms`;

    } catch (err) {
        statusText.textContent =
            `Could not load products (${err.message})`;
    }
}

// Create product card safely using textContent
function createCard(p) {
    const card = document.createElement('article');

    card.className = 'card';

    for (const [tag, text] of [
        ['h3', p.name],
        ['p', p.category],
        ['p', `₹${p.price}`]
    ]) {
        const el = document.createElement(tag);

        el.textContent = text;

        card.appendChild(el);
    }

    return card;
}

// Add product
document.getElementById('addForm')
    .addEventListener('submit', async (e) => {

        e.preventDefault();

        try {
            const res = await fetch('/api/products', {
                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    name: document.getElementById('name').value,
                    category: document.getElementById('category').value,
                    price: Number(
                        document.getElementById('price').value
                    )
                })
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error);
            }

            message.textContent = `Added: ${data.name}`;

            e.target.reset();

            loadProducts();

        } catch (err) {
            message.textContent = err.message;
        }
    });

// Category filter
filter.addEventListener('change', loadProducts);

// Reload button
document.getElementById('reload')
    .addEventListener('click', loadProducts);

// Initial load
loadProducts();