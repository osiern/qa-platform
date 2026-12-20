import { test, expect } from '../fixture.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#11
// prio: Critical
// casegroup: Заказы
// team: Academy
// env: local

test('Заказы: покупка без скидки и предпросмотр в iframe', async ({ shop, world }) => {
    const DATA = { address: 'Дом 5' };

    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world);
    await addProductToCart(shop, world);

    await test.step('check: В корзине исходная цена', async () => {
        await expect(shop.cartTotal).toHaveAttribute('data-cents', String(world.product.price));
    });
    await placeOrder(shop, DATA.address);

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть заказы', async () => {
        await shop.openOrders();
    });

    await test.step('check: Заказ сохранил цену без скидки', async () => {
        await expect(shop.orderTotal).toHaveAttribute('data-cents', String(world.product.price));
    });

    await test.step('it: Нажать «Предпросмотр»', async () => {
        await shop.openPreview();
    });

    await test.step('check: В документе верный адрес', async () => {
        await expect(shop.previewAddress).toHaveText(DATA.address);
    });

    await test.step('check: В документе верная сумма', async () => {
        await expect(shop.previewTotal).toHaveAttribute('data-cents', String(world.product.price));
    });

    await test.step('it: Закрыть предпросмотр', async () => {
        await shop.closePreview();
    });

    await test.step('check: Предпросмотр скрыт', async () => {
        await expect(shop.previewDialog).toBeHidden();
    });

    await test.step('check: Заказ остался новым', async () => {
        await expect(shop.orderStatus).toHaveText('new');
    });

    await test.step('it: Открыть корзину', async () => {
        await shop.openCart();
    });

    await test.step('check: Корзина пуста', async () => {
        await expect(shop.emptyCart).toBeVisible();
    });
});
