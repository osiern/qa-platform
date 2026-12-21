import { expect, browser } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import addProductToCart from '../../shared/addProductToCart.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#07
// prio: Critical
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Корзина: лимит остатка и синхронизация вкладок', () => {
    const DATA = { quantity: 3 };

    // Остаток товара — 10 шт. Сервер отвечает 409 на количество 11.
    let originalTab;
    const world = prepareWorld();

    openShop();
    login(world);
    searchOwnProducts(world);
    addProductToCart(world);

    it(`Изменить количество на ${DATA.quantity}`, async () => {
        await Shop.changeQuantity(world.product.id, DATA.quantity);
    });

    check('Корзина подтвердила изменение', async () => {
        await expect(Shop.message).toHaveTextEqual('Количество обновлено');
    });

    check(`Сумма равна цене ${DATA.quantity} шт.`, async () => {
        await expect(Shop.cartTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price * DATA.quantity),
        );
    });

    it('Изменить количество на число больше остатка', async () => {
        await Shop.changeQuantity(world.product.id, world.product.stock + 1);
    });

    check('Показана ошибка «Недостаточно товара»', async () => {
        await expect(Shop.message).toHaveTextEqual('Недостаточно товара');
    });

    check(`В поле вернулось сохранённое количество ${DATA.quantity}`, async () => {
        await expect(Shop.quantityInput(world.product.id)).toHaveValueEqual(String(DATA.quantity));
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    check(`После обновления в корзине ${DATA.quantity} шт.`, async () => {
        await expect(Shop.quantityInput(world.product.id)).toHaveValueEqual(String(DATA.quantity));
    });

    auto('Запомнить исходную вкладку', async () => {
        originalTab = await Shop.currentTab();
    });

    it('Открыть магазин в новой вкладке', async () => {
        await Shop.openNewTab();
    });

    check('Сессия доступна в новой вкладке', async () => {
        await expect(Shop.identity).toHaveTextEqual(world.user.email);
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    it('Изменить количество на 2', async () => {
        await Shop.changeQuantity(world.product.id, 2);
    });

    check('Количество обновлено', async () => {
        await expect(Shop.message).toHaveTextEqual('Количество обновлено');
    });

    it('Закрыть новую вкладку', async () => {
        await Shop.closeTab();
    });

    auto('Вернуться в исходную вкладку', async () => {
        await Shop.switchToTab(originalTab);
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    check('В исходной вкладке две единицы', async () => {
        await expect(Shop.quantityInput(world.product.id)).toHaveValueEqual('2');
    });

    check('Сумма удвоилась', async () => {
        await expect(Shop.cartTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.product.price * 2),
        );
    });
    check('Осталась одна вкладка', async () => {
        await expect(await browser.getWindowHandles()).toHaveLength(1);
    });
    check('Количество укладывается в остаток', async () => {
        await expect(Shop.quantityInput(world.product.id)).toHaveValueNumberBetweenOrEqual([
            1,
            world.product.stock,
        ]);
    });
});
