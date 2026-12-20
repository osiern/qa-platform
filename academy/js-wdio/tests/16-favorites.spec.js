import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#16
// prio: Normal
// casegroup: Избранное
// team: Academy
// env: local

describe('Избранное: сохранение после обновления и удаление под фильтром', () => {
    const world = prepareWorld({ productCount: 2 });

    openShop();

    login(world);

    searchOwnProducts(world, { all: true });

    it('Добавить первый товар в избранное', async () => {
        await Shop.addToFavorites(world.product.id);
    });

    check('Появилась кнопка удаления из избранного', async () => {
        await expect(Shop.removeFavoriteButton(world.product.id)).toBeDisplayed();
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    searchOwnProducts(world, { all: true });

    it('Включить «Только избранное»', async () => {
        await Shop.setOnlyFavorites(true);
    });

    check('В избранном один товар', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(1);
    });

    check('Первый товар сохранился', async () => {
        await expect(Shop.removeFavoriteButton(world.product.id)).toBeDisplayed();
    });

    it('Удалить товар из избранного', async () => {
        await Shop.removeFromFavorites(world.product.id);
    });

    check('Выборка опустела', async () => {
        await expect(Shop.emptyCatalog).toBeDisplayed();
    });

    it('Отключить фильтр', async () => {
        await Shop.setOnlyFavorites(false);
    });

    check('Оба товара снова в каталоге', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(2);
    });

    check('Первый товар можно добавить повторно', async () => {
        await expect(Shop.addFavoriteButton(world.product.id)).toBeDisplayed();
    });
});
