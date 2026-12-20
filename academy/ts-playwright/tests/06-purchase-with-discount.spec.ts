import { test, expect } from '../fixture.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#06
// prio: Blocker
// casegroup: Заказы
// team: Academy
// env: local

test.use({ productOptions: [[{ price: 123401 }], { scope: 'test' }] });

test('Заказы: пересчёт скидки и округление до копейки', async ({ shop, world }) => {
    const DATA = {
        coupon: 'SAVE10',
        expected: 333182,
        address: 'Самара, Учебная улица, 10',
    };

    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world);
    await addProductToCart(shop, world);

    await test.step('it: Ввести промокод «SAVE10»', async () => {
        await shop.enterCoupon(DATA.coupon);
    });

    await test.step('it: Нажать «Применить промокод»', async () => {
        await shop.applyCoupon();
    });

    await test.step('check: Сумма к оплате уменьшилась на 10%', async () => {
        await expect(shop.discountTotal).toHaveAttribute(
            'data-cents',
            String(Math.floor((world.product.price * 90) / 100)),
        );
    });

    await test.step('it: Изменить количество на 3', async () => {
        await shop.changeQuantity(world.product.id, 3);
    });

    await test.step('check: Количество обновлено', async () => {
        await expect(shop.message).toHaveText('Количество обновлено');
    });

    await test.step('check: Скидка пересчитана на всю сумму', async () => {
        await expect(shop.discountTotal).toHaveAttribute('data-cents', String(DATA.expected));
    });
    await placeOrder(shop, DATA.address);

    await test.step('check: Сумма заказа совпадает с суммой со скидкой', async () => {
        await expect(shop.orderTotal).toHaveAttribute('data-cents', String(DATA.expected));
    });

    await test.step('it: Открыть корзину', async () => {
        await shop.openCart();
    });

    await test.step('check: После покупки корзина пуста', async () => {
        await expect(shop.emptyCart).toBeVisible();
    });
});
