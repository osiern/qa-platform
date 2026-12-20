import { test, expect } from '../fixture.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#19
// prio: Critical
// casegroup: Корзина
// team: Academy
// env: local

test('Корзина: ошибочный код отменяет прежнюю скидку', async ({ shop, world }) => {
    const DATA = { address: 'Казань, Лесная, 7' };

    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world);
    await addProductToCart(shop, world);

    await test.step('it: Ввести SAVE10', async () => {
        await shop.enterCoupon('SAVE10');
    });

    await test.step('it: Нажать «Применить промокод»', async () => {
        await shop.applyCoupon();
    });

    await test.step('check: Сумма уменьшилась на 10%', async () => {
        await expect(shop.discountTotal).toHaveAttribute(
            'data-cents',
            String(Math.floor((world.product.price * 90) / 100)),
        );
    });

    await test.step('it: Заменить код на SAVE11', async () => {
        await shop.enterCoupon('SAVE11');
    });

    await test.step('it: Нажать «Применить промокод»', async () => {
        await shop.applyCoupon();
    });

    await test.step('check: Промокод недействителен', async () => {
        await expect(shop.message).toHaveText('Промокод недействителен');
    });

    await test.step('check: К оплате полная цена', async () => {
        await expect(shop.discountTotal).toHaveAttribute('data-cents', String(world.product.price));
    });
    await placeOrder(shop, DATA.address);

    await test.step('check: Сервер создал заказ без скидки', async () => {
        await expect(shop.orderTotal).toHaveAttribute('data-cents', String(world.product.price));
    });
});
