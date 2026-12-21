import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#29
// prio: Normal
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Повторное добавление и пустая корзина', () => {
    const world = prepareWorld();
    openShop();
    login(world);
    searchOwnProducts(world);

    for (const count of [1, 2]) {
        it('Добавить экземпляр ' + count, async () => {
            await Shop.addToCart(world.product.id);
        });
        check('Количество ' + count, async () => {
            await expect(Shop.cartCount).toHaveTextEqual(String(count));
        });
    }
    it('Открыть корзину', async () => {
        await Shop.openCart();
    });
    check('Одна строка', async () => {
        await expect(Shop.cartRows).toHaveElemArrayLengthEqual(1);
    });
    check('Две единицы', async () => {
        await expect(Shop.quantityInput(world.product.id)).toHaveValueNumberEqual(2);
    });
    it('Удалить строку', async () => {
        await Shop.removeFromCart(world.product.id);
    });
    check('Пустая корзина', async () => {
        await expect(Shop.emptyCart).toHaveElemVisible();
    });
    check('Счётчик пуст', async () => {
        await expect(Shop.cartCount).toHaveTextEmpty();
    });
    it('Ввести адрес', async () => {
        await Shop.enterAddress('Учебная, 1');
    });
    it('Отправить пустой заказ', async () => {
        await Shop.submitOrder();
    });
    check('Заказ отклонён', async () => {
        await expect(Shop.message).toHaveTextEqual('Корзина пуста');
    });
    it('Открыть заказы', async () => {
        await Shop.openOrders();
    });
    check('Нет заказа на нулевую сумму', async () => {
        await expect(Shop.emptyOrders).toHaveElemVisible();
    });
});
