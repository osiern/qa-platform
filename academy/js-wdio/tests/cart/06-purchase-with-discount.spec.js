import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import addProductToCart from '../../shared/addProductToCart.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import placeOrder from '../../shared/placeOrder.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#06
// prio: Blocker
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Заказы: пересчёт скидки и округление до копейки', () => {
    const DATA = {
        coupon: 'SAVE10',
        expected: 333182,
        address: 'Самара, Учебная улица, 10',
    };

    // Деньги в копейках и целых числах: округление вниз, как на сервере.
    const discounted = (price) => String(Math.floor((price * 90) / 100));

    const world = prepareWorld({ productOptions: [{ price: 123401 }] });

    openShop();
    login(world);
    searchOwnProducts(world);
    addProductToCart(world);

    it(`Ввести промокод «${DATA.coupon}»`, async () => {
        await Shop.enterCoupon(DATA.coupon);
    });

    it('Нажать «Применить промокод»', async () => {
        await Shop.applyCoupon();
    });

    check('Сумма к оплате уменьшилась на 10%', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual(
            'data-cents',
            discounted(world.product.price),
        );
    });

    it('Изменить количество на 3', async () => {
        await Shop.changeQuantity(world.product.id, 3);
    });

    check('Количество обновлено', async () => {
        await expect(Shop.message).toHaveTextEqual('Количество обновлено');
    });

    check('Скидка пересчитана на всю сумму', async () => {
        await expect(Shop.discountTotal).toHaveAttributeEqual('data-cents', String(DATA.expected));
    });

    placeOrder(DATA.address);

    check('Сумма заказа совпадает с суммой со скидкой', async () => {
        await expect(Shop.orderTotal).toHaveAttributeEqual('data-cents', String(DATA.expected));
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    check('После покупки корзина пуста', async () => {
        await expect(Shop.emptyCart).toHaveElemVisible();
    });
    check('Количество в шапке очищено', async () => {
        await expect(Shop.cartCount).toHaveTextEmpty();
    });
});
