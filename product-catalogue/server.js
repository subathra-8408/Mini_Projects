const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const logger = require('./logger');
const Cache = require('./cache');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_FILE = path.join(__dirname, 'data', 'products.json');

const cache = new Cache(30 * 1000);

app.use(express.json());

// Logging middleware
app.use((req, res, next) => {
    const start = Date.now();

    res.on('finish', () => {
        const cacheState = res.get('X-Cache') || '-';

        logger.info(
            `${req.method} ${req.originalUrl} ${res.statusCode} ` +
            `${Date.now() - start}ms cache=${cacheState}`
        );
    });

    next();
});

app.use(express.static(path.join(__dirname, 'public')));

// Read products from JSON file
async function readProducts() {
    await new Promise(resolve => setTimeout(resolve, 800));

    return JSON.parse(
        await fs.readFile(DATA_FILE, 'utf8')
    );
}

// GET API
app.get('/api/products', async (req, res, next) => {
    try {
        const category = String(
            req.query.category || 'all'
        ).toLowerCase();

        const key = `products:${category}`;

        const cached = cache.get(key);

        if (cached) {
            res.set('X-Cache', 'HIT');
            return res.json(cached);
        }

        let products = await readProducts();

        if (category !== 'all') {
            products = products.filter(
                p => p.category.toLowerCase() === category
            );
        }

        cache.set(key, products);

        res.set('X-Cache', 'MISS');
        res.json(products);

    } catch (err) {
        next(err);
    }
});

// POST API
app.post('/api/products', async (req, res, next) => {
    try {
        const { name, category, price } = req.body || {};

        const valid =
            typeof name === 'string' && name.trim() &&
            typeof category === 'string' && category.trim() &&
            typeof price === 'number' && price > 0;

        if (!valid) {
            logger.warn('Rejected product: invalid input');

            return res.status(400).json({
                error: 'Name, category and a positive price are required'
            });
        }

        const products = await readProducts();

        const product = {
            id: Math.max(0, ...products.map(p => p.id)) + 1,
            name: name.trim(),
            category: category.trim(),
            price
        };

        products.push(product);

        await fs.writeFile(
            DATA_FILE,
            JSON.stringify(products, null, 2)
        );

        cache.clear();

        logger.info(`Added product ${product.id}; cache cleared`);

        res.status(201).json(product);

    } catch (err) {
        next(err);
    }
});

// Cache statistics API
app.get('/api/cache/stats', (req, res) => {
    res.json(cache.stats());
});

// Error handling middleware
app.use((err, req, res, next) => {
    logger.error(err.message);

    res.status(err.status || 500).json({
        error: 'Request could not be processed'
    });
});

// Start server
app.listen(PORT, () => {
    logger.info(`Server running at http://localhost:${PORT}`);
});