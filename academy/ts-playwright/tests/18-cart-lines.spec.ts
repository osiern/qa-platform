import { test, expect } from '../fixture.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#18
// prio: Normal
// casegroup: Корзина
// team: Academy
// env: local

test.use({ productCount: 2 });

test('Корзина: удаление одной из двух разных позиций', async ({ shop, world }) => {
    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world, { all: true });

    await test.step('it: Добавить товар №1', async () => {
        await shop.addToCart(world.products[0].id);
    });

    await test.step('check: В корзине 1 шт.', async () => {
        await expect(shop.cartCount).toHaveText('1');
    });

    await test.step('it: Добавить товар №2', async () => {
        await shop.addToCart(world.products[1].id);
    });

    await test.step('check: В корзине 2 шт.', async () => {
        await expect(shop.cartCount).toHaveText('2');
    });

    await test.step('it: Открыть корзину', async () => {
        await shop.openCart();
    });

    await test.step('check: В строке №1 одна единица', async () => {
        await expect(shop.quantityInput(world.products[0].id)).toHaveValue('1');
    });

    await test.step('check: В строке №2 одна единица', async () => {
        await expect(shop.quantityInput(world.products[1].id)).toHaveValue('1');
    });

    await test.step('check: Учтены обе цены', async () => {
        await expect(shop.cartTotal).toHaveAttribute(
            'data-cents',
            String(world.products[0].price + world.products[1].price),
        );
    });

    await test.step('it: Удалить первый товар', async () => {
        await shop.removeFromCart(world.product.id);
    });

    await test.step('check: Товар удалён', async () => {
        await expect(shop.message).toHaveText('Товар удалён');
    });

    await test.step('check: Первая строка удалена', async () => {
        await expect(shop.cartRow(world.product.id)).toHaveCount(0);
    });

    await test.step('check: Вторая строка осталась', async () => {
        await expect(shop.cartRow(world.products[1].id)).toBeVisible();
    });

    await test.step('check: Осталась цена второго товара', async () => {
        await expect(shop.cartTotal).toHaveAttribute('data-cents', String(world.products[1].price));
    });
});
