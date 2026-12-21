import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#23
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Гостевые действия в каталоге', () => {
    const world = prepareWorld();
    openShop();
    searchOwnProducts(world);
    it('Попробовать добавить товар', async () => {
        await Shop.addToCart(world.product.id);
    });
    check('Для корзины нужен вход', async () => {
        await expect(Shop.message).toHaveTextEqual('Требуется вход');
    });
    it('Открыть избранное гостем', async () => {
        await Shop.favoriteShortcut.click();
    });
    check('Показана подсказка', async () => {
        await expect(Shop.message).toHaveTextIncludes('Войдите');
    });
    it('Отключить фильтр', async () => {
        await Shop.setOnlyFavorites(false);
    });
    it('Попробовать добавить в избранное', async () => {
        await Shop.addToFavorites(world.product.id);
    });
    check('Гостевое добавление отклонено', async () => {
        await expect(Shop.message).toHaveTextEqual('Требуется вход');
    });
    login(world);
    check('Нет отметки избранного', async () => {
        await expect(Shop.addFavoriteButton(world.product.id)).toHaveAttributeEqual(
            'aria-pressed',
            'false',
        );
    });
    it('Открыть корзину', async () => {
        await Shop.openCart();
    });
    check('Не было отложенной покупки', async () => {
        await expect(Shop.emptyCart).toHaveElemVisible();
    });
});
