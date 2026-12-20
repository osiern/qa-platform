import { test, expect } from '../fixture.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';

// project: QA Market
// description: academy/docs/CASES.md#12
// prio: Normal
// casegroup: Доступ
// team: Academy
// env: local

test.use({ productCount: 0 });

test('Доступ: гостю закрыты корзина, заказы и профиль', async ({ shop, world }) => {
    await openShop(shop);

    await test.step('it: Запросить раздел «Корзина»', async () => {
        await shop.openCart();
    });

    await test.step('check: Для раздела «Корзина» требуется вход', async () => {
        await expect(shop.message).toHaveText('Требуется вход');
    });

    await test.step('check: Раздел «Корзина» скрыт', async () => {
        await expect(shop.cartSection).toBeHidden();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Запросить раздел «Заказы»', async () => {
        await shop.openOrders();
    });

    await test.step('check: Для раздела «Заказы» требуется вход', async () => {
        await expect(shop.message).toHaveText('Требуется вход');
    });

    await test.step('check: Раздел «Заказы» скрыт', async () => {
        await expect(shop.ordersSection).toBeHidden();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Запросить раздел «Профиль»', async () => {
        await shop.openProfile();
    });

    await test.step('check: Для раздела «Профиль» требуется вход', async () => {
        await expect(shop.message).toHaveText('Требуется вход');
    });

    await test.step('check: Раздел «Профиль» скрыт', async () => {
        await expect(shop.profileSection).toBeHidden();
    });
    await login(shop, world);

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('check: После входа профиль доступен', async () => {
        await expect(shop.profileEmail).toHaveText(world.user.email);
    });
});
