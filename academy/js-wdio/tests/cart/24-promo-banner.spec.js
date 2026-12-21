import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';
import addProductToCart from '../../shared/addProductToCart.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#24
// prio: Normal
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Промокод с баннера и отмена скидки', () => {
    const world = prepareWorld();
    openShop();
    login(world);
    searchOwnProducts(world);

    it('Нажать на баннер', async () => {
        await Shop.promo.click();
    });
    check('Код добавлен', async () => {
        await expect(Shop.message).toHaveTextStartsWith('Промокод SAVE10');
    });
    addProductToCart(world);
    check('Код в поле', async () => {
        await expect(Shop.couponInput).toHaveValueEqual('SAVE10');
    });
    check('Пока полная сумма', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price),
        );
    });
    it('Применить промокод', async () => {
        await Shop.applyCoupon();
    });
    check('Скидка учтена', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            String(Math.floor(world.product.price * 0.9)),
        );
    });
    it('Очистить поле', async () => {
        await Shop.couponInput.clearValue();
    });
    it('Подтвердить удаление', async () => {
        await Shop.applyCoupon();
    });
    check('Скидка снята', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price),
        );
    });
});
