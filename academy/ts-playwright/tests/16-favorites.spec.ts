import { test, expect } from '../fixture.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#16
// prio: Normal
// casegroup: Избранное
// team: Academy
// env: local

test.use({ productCount: 2 });

test('Избранное: сохранение после обновления и удаление под фильтром', async ({ shop, world }) => {
    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world, { all: true });

    await test.step('it: Добавить первый товар в избранное', async () => {
        await shop.addToFavorites(world.product.id);
    });

    await test.step('check: Появилась кнопка удаления из избранного', async () => {
        await expect(shop.removeFavoriteButton(world.product.id)).toBeVisible();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });
    await searchOwnProducts(shop, world, { all: true });

    await test.step('it: Включить «Только избранное»', async () => {
        await shop.setOnlyFavorites(true);
    });

    await test.step('check: В избранном один товар', async () => {
        await expect(shop.cards).toHaveCount(1);
    });

    await test.step('check: Первый товар сохранился', async () => {
        await expect(shop.removeFavoriteButton(world.product.id)).toBeVisible();
    });

    await test.step('it: Удалить товар из избранного', async () => {
        await shop.removeFromFavorites(world.product.id);
    });

    await test.step('check: Выборка опустела', async () => {
        await expect(shop.emptyCatalog).toBeVisible();
    });

    await test.step('it: Отключить фильтр', async () => {
        await shop.setOnlyFavorites(false);
    });

    await test.step('check: Оба товара снова в каталоге', async () => {
        await expect(shop.cards).toHaveCount(2);
    });

    await test.step('check: Первый товар можно добавить повторно', async () => {
        await expect(shop.addFavoriteButton(world.product.id)).toBeVisible();
    });
});
