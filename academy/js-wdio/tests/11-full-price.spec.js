import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#11
// prio: Critical
// casegroup: Заказы
// team: Academy
// env: local

describe('Заказы: покупка без скидки и предпросмотр в iframe', () => {
    const DATA = { address: 'Дом 5' };

    const world = prepareWorld();

    openShop();

    login(world);

    searchOwnProducts(world);

    addProductToCart(world);

    check('В корзине исходная цена', async () => {
        await expect(Shop.cartTotal).toHaveAttribute('data-cents', String(world.product.price));
    });

    placeOrder(DATA.address);

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть заказы', async () => {
        await Shop.openOrders();
    });

    check('Заказ сохранил цену без скидки', async () => {
        await expect(Shop.orderTotal).toHaveAttribute('data-cents', String(world.product.price));
    });

    it('Нажать «Предпросмотр»', async () => {
        await Shop.openPreview();
    });

    auto('Переключиться в документ заказа', async () => {
        await Shop.enterPreview();
    });

    check('В документе верный адрес', async () => {
        await expect(Shop.previewAddress).toHaveText(DATA.address);
    });

    check('В документе верная сумма', async () => {
        await expect(Shop.previewTotal).toHaveAttribute('data-cents', String(world.product.price));
    });

    auto('Вернуться в магазин', async () => {
        await Shop.leavePreview();
    });

    it('Закрыть предпросмотр', async () => {
        await Shop.closePreview();
    });

    check('Предпросмотр скрыт', async () => {
        await expect(Shop.previewDialog).not.toBeDisplayed();
    });

    check('Заказ остался новым', async () => {
        await expect(Shop.orderStatus).toHaveText('new');
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    check('Корзина пуста', async () => {
        await expect(Shop.emptyCart).toBeDisplayed();
    });
});
