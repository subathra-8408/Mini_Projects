// Simple in-memory cache with a time-to-live (TTL)

class Cache {
    constructor(ttlMs) {
        this.ttlMs = ttlMs;
        this.store = new Map();
        this.hits = 0;
        this.misses = 0;
    }

    get(key) {
        const entry = this.store.get(key);

        if (!entry || Date.now() > entry.expiresAt) {
            this.store.delete(key);
            this.misses++;
            return null;
        }

        this.hits++;
        return entry.value;
    }

    set(key, value) {
        this.store.set(key, {
            value,
            expiresAt: Date.now() + this.ttlMs
        });
    }

    clear() {
        this.store.clear();
    }

    stats() {
        return {
            hits: this.hits,
            misses: this.misses,
            entries: this.store.size
        };
    }
}

module.exports = Cache;