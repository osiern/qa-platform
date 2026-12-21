import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import addProductToCart from '../../shared/addProductToCart.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import placeOrder from '../../shared/placeOrder.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#08
// prio: Critical
// casegroup: Оформление, оплата и отмена
// team: Academy
// env: local

describe('Заказы: границы адреса и исправление ошибки', () => {
    // Граница поля — 5–300 символов. 4 — ближайшее недопустимое значение.
    const DATA = {
        maxAddress: 'А'.repeat(300),
        address: '1234',
        error: 'Укажите адрес: от 5 до 300 символов',
    };

    const world = prepareWorld();

    openShop();
    login(world);
    searchOwnProducts(world);
    addProductToCart(world);

    it('Ввести адрес из 4 символов', async () => {
        await Shop.enterAddress(DATA.address);
    });

    it('Нажать «Оформить заказ»', async () => {
        await Shop.submitOrder();
    });

    check('Показана ошибка длины адреса', async () => {
        await expect(Shop.addressError).toHaveTextEqual(DATA.error);
    });

    check('Поле адреса отмечено aria-invalid', async () => {
        await expect(Shop.addressInput).toHaveAttributeEqual('aria-invalid', 'true');
    });

    check('Товар остался в корзине', async () => {
        await expect(Shop.cartRow(world.product.id)).toHaveElemVisible();
    });

    it('Открыть заказы', async () => {
        await Shop.openOrders();
    });

    check('Заказ не создан', async () => {
        await expect(Shop.emptyOrders).toHaveElemVisible();
    });

    it('Обновить страницу для сброса ошибки формы', async () => {
        await Shop.refresh();
    });
    it('Открыть корзину', async () => {
        await Shop.openCart();
    });
    it('Ввести 301 символ', async () => {
        await Shop.enterAddress(DATA.maxAddress + 'а');
    });

    it('Оформить заказ', async () => {
        await Shop.submitOrder();
    });

    check('Адрес отклонён', async () => {
        await expect(Shop.addressInput).toHaveAttributeEqual('aria-invalid', 'true');
    });

    it('Открыть заказы', async () => {
        await Shop.openOrders();
    });

    check('Заказов нет', async () => {
        await expect(Shop.emptyOrders).toHaveElemVisible();
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    placeOrder(DATA.maxAddress);

    check('Адрес сохранён целиком', async () => {
        await expect(Shop.orderAddress).toHaveTextEqual(DATA.maxAddress);
    });
    check('Адрес не обрезан сервером', async () => {
        await expect(await Shop.orderAddress.getText()).toHaveLength(300);
    });
});
