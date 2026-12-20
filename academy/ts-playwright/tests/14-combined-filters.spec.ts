import { test, expect } from '../fixture.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#14
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

test.use({
    productCount: 4,
    productOptions: [
        [{}, { stock: 0, price: 120000 }, { category: 'audio', price: 120000 }, {}],
        { scope: 'test' },
    ],
});

test('Каталог: пересечение категории, цены и наличия', async ({ shop, world }) => {
    await openShop(shop);
    await searchOwnProducts(shop, world, { all: true });

    await test.step('check: Нет в наличии — добавление заблокировано', async () => {
        await expect(shop.addToCartButton(world.products[1].id)).toBeDisabled();
    });

    await test.step('it: Выбрать «Аксессуары»', async () => {
        await shop.selectCategory('accessories');
    });

    await test.step('check: Остались три аксессуара', async () => {
        await expect(shop.cards).toHaveCount(3);
    });

    await test.step('it: Включить «Только в наличии»', async () => {
        await shop.setOnlyInStock(true);
    });

    await test.step('check: Остались два доступных товара', async () => {
        await expect(shop.cards).toHaveCount(2);
    });

    await test.step('it: Ограничить цену первым товаром', async () => {
        await shop.enterMaxPrice(world.product.price / 100);
    });

    await test.step('it: Нажать «Найти»', async () => {
        await shop.submitSearch();
    });

    await test.step('check: Остался один товар', async () => {
        await expect(shop.cards).toHaveCount(1);
    });

    await test.step('check: Подходит только первый товар', async () => {
        await expect(shop.product(world.product.id)).toBeVisible();
    });
});
