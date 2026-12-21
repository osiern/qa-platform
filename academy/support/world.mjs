import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { createClient } from 'redis';
import { databaseURL, redisURL } from './env.mjs';
import { users, products as catalog } from './api/shop.mjs';
export { baseURL } from './env.mjs';
export async function createWorld({ productCount = 1, productOptions = [], register = true } = {}) {
    const user = { email: `academy-${randomUUID()}@example.test`, password: 'Study-password-123' };
    const tokens = new Set();
    let userId, product;
    const products = [];
    const searchPrefix = `Учебный рюкзак ${randomUUID().slice(0, 8)}`;
    async function cleanup(extraToken) {
        if (extraToken) tokens.add(extraToken);
        const db = new pg.Pool({
            connectionString: databaseURL,
        });
        const redis = createClient({ url: redisURL });
        try {
            await redis.connect();
            // Для регистрации через форму ID становится известен только после действия UI.
            if (!register) {
                const { rows } = await db.query('SELECT id FROM users WHERE email=$1', [
                    user.email,
                ]);
                userId = rows[0]?.id;
            }
            if (userId) {
                await redis.del([`cart:${userId}`, `favorites:${userId}`]);
                // Удаляем только сессии своего пользователя, не затрагивая ручные аккаунты.
                for await (const keys of redis.scanIterator({ MATCH: 'session:*' })) {
                    for (const key of keys) {
                        if ((await redis.get(key)) === String(userId)) await redis.del(key);
                    }
                }
                await db.query('DELETE FROM users WHERE id=$1 AND email=$2', [userId, user.email]);
            }
            for (const created of products)
                await db.query('DELETE FROM products WHERE id=$1', [created.id]);
            if (tokens.size) await redis.del([...tokens].map((token) => `session:${token}`));
        } finally {
            if (redis.isOpen) await redis.quit();
            await db.end();
        }
    }
    try {
        if (register) userId = (await users.register(user)).id;
        if (!productCount) return { user, products, searchPrefix, cleanup };
        const admin = await users.login({
            email: process.env.ADMIN_EMAIL || 'admin@example.test',
            password: process.env.ADMIN_PASSWORD || 'Admin-study-123',
        });
        tokens.add(admin.token);
        for (let index = 0; index < productCount; index++) {
            product = await catalog.create(admin.token, {
                name: `${searchPrefix} ${productOptions[index]?.suffix ?? index + 1}`,
                category: productOptions[index]?.category ?? 'accessories',
                price: productOptions[index]?.price ?? 123400 + index * 10000,
                stock: productOptions[index]?.stock ?? 10,
                description: 'Изолированный товар для одного упражнения',
            });
            products.push(product);
        }
        product = products[0];
        return { user, product, products, searchPrefix, cleanup };
    } catch (error) {
        await cleanup();
        throw error;
    }
}
