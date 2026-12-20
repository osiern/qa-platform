import { test, expect } from '../fixture.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#07
// prio: Critical
// casegroup: Корзина
// team: Academy
// env: local

test('Корзина: лимит остатка и синхронизация вкладок', async ({ shop, world }) => {
    const DATA = { quantity: 3 };

    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world);
    await addProductToCart(shop, world);

    await test.step('it: Изменить количество на 3', async () => {
        await shop.changeQuantity(world.product.id, DATA.quantity);
    });

    await test.step('check: Корзина подтвердила изменение', async () => {
        await expect(shop.message).toHaveText('Количество обновлено');
    });

    await test.step('check: Сумма равна цене 3 шт.', async () => {
        await expect(shop.cartTotal).toHaveAttribute(
            'data-cents',
            String(world.product.price * DATA.quantity),
        );
    });

    await test.step('it: Изменить количество на число больше остатка', async () => {
        await shop.changeQuantity(world.product.id, world.product.stock + 1);
    });

    await test.step('check: Показана ошибка «Недостаточно товара»', async () => {
        await expect(shop.message).toHaveText('Недостаточно товара');
    });

    await test.step('check: В поле вернулось сохранённое количество 3', async () => {
        await expect(shop.quantityInput(world.product.id)).toHaveValue(String(DATA.quantity));
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть корзину', async () => {
        await shop.openCart();
    });

    await test.step('check: После обновления в корзине 3 шт.', async () => {
        await expect(shop.quantityInput(world.product.id)).toHaveValue(String(DATA.quantity));
    });

    const tab = await test.step('it: Открыть магазин в новой вкладке', () => shop.openNewTab());

    await test.step('check: Сессия доступна в новой вкладке', async () => {
        await expect(tab.identity).toHaveText(world.user.email);
    });

    await test.step('it: Открыть корзину', async () => {
        await tab.openCart();
    });

    await test.step('it: Изменить количество на 2', async () => {
        await tab.changeQuantity(world.product.id, 2);
    });

    await test.step('check: Количество обновлено', async () => {
        await expect(tab.message).toHaveText('Количество обновлено');
    });

    await test.step('it: Закрыть новую вкладку', async () => {
        await tab.page.close();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть корзину', async () => {
        await shop.openCart();
    });

    await test.step('check: В исходной вкладке две единицы', async () => {
        await expect(shop.quantityInput(world.product.id)).toHaveValue('2');
    });

    await test.step('check: Сумма удвоилась', async () => {
        await expect(shop.cartTotal).toHaveAttribute('data-cents', String(world.product.price * 2));
    });
});
