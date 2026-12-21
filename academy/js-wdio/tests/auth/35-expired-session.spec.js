import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import login from '../../shared/login.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#35
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Истёкшая сессия и повторный вход', () => {
    const world = prepareWorld({ productCount: 0 });
    openShop();
    login(world);
    auto('Имитировать истечение локальной сессии', async () => {
        await Shop.expireSession();
    });
    it('Перезагрузить страницу', async () => {
        await Shop.refresh();
    });
    check('Снова отображается вход', async () => {
        await expect(Shop.emailInput).toHaveElemVisible();
    });
    check('Ошибочная запись удалена', async () => {
        await expect(await Shop.hasSession()).toBe(false);
    });
    it('Запросить профиль', async () => {
        await Shop.openProfile();
    });
    check('Профиль закрыт', async () => {
        await expect(Shop.message).toHaveTextEqual('Требуется вход');
    });
    login(world);
    check('Новая запись создана', async () => {
        await expect(await Shop.hasSession()).toBe(true);
    });
});
