import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import addProductToCart from '../../shared/addProductToCart.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import placeOrder from '../../shared/placeOrder.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#19
// prio: Critical
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Корзина: ошибочный код отменяет прежнюю скидку', () => {
    const DATA = { address: 'Казань, Лесная, 7' };

    const world = prepareWorld();

    openShop();

    login(world);

    searchOwnProducts(world);

    addProductToCart(world);

    it('Ввести SAVE10', async () => {
        await Shop.enterCoupon('SAVE10');
    });

    it('Нажать «Применить промокод»', async () => {
        await Shop.applyCoupon();
    });

    check('Сумма уменьшилась на 10%', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            String(Math.floor((world.product.price * 90) / 100)),
        );
    });

    it('Заменить код на SAVE11', async () => {
        await Shop.enterCoupon('SAVE11');
    });

    it('Нажать «Применить промокод»', async () => {
        await Shop.applyCoupon();
    });

    check('Промокод недействителен', async () => {
        await expect(Shop.message).toHaveTextEqual('Промокод недействителен');
    });

    check('К оплате полная цена', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price),
        );
    });

    placeOrder(DATA.address);

    check('Сервер создал заказ без скидки', async () => {
        await expect(Shop.orderTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price),
        );
    });
    check('В заказе исходный адрес', async () => {
        await expect(Shop.orderAddress).toHaveTextEqual(DATA.address);
    });
});
