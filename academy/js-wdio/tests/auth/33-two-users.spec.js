import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';
import addProductToCart from '../../shared/addProductToCart.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#33
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Смена пользователя и изоляция данных', () => {
    const world = prepareWorld();
    openShop();
    login(world);
    searchOwnProducts(world);

    it('Добавить в избранное', async () => {
        await Shop.addToFavorites(world.product.id);
    });
    check('У первого есть отметка', async () => {
        await expect(Shop.removeFavoriteButton(world.product.id)).toHaveElemVisible();
    });
    addProductToCart(world);
    const second = prepareWorld({ productCount: 0 });
    it('Выйти из первого аккаунта', async () => {
        await Shop.logout();
    });
    login(second);
    searchOwnProducts(world);
    check('У второго нет отметки', async () => {
        await expect(Shop.addFavoriteButton(world.product.id)).toHaveElemVisible();
    });
    it('Открыть вторую корзину', async () => {
        await Shop.openCart();
    });
    check('Вторая корзина пуста', async () => {
        await expect(Shop.emptyCart).toHaveElemVisible();
    });
    it('Вернуться на форму входа', async () => {
        await Shop.logout();
    });
    login(world);
    it('Проверить первую корзину', async () => {
        await Shop.openCart();
    });
    check('Первый товар сохранён', async () => {
        await expect(Shop.cartRow(world.product.id)).toHaveElemVisible();
    });
});
