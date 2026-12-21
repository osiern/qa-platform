import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#01
// prio: Critical
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Авторизация: маска пароля, сессия и выход', () => {
    const world = prepareWorld();

    openShop();
    it('Ввести пароль', async () => {
        await Shop.enterPassword(world.user.password);
    });

    check('Пароль скрыт', async () => {
        await expect(Shop.passwordInput).toHaveAttributeEqual('type', 'password');
    });

    it('Включить «Показать пароль»', async () => {
        await Shop.setPasswordVisible(true);
    });

    check('Пароль открыт', async () => {
        await expect(Shop.passwordInput).toHaveAttributeEqual('type', 'text');
    });

    it('Скрыть пароль', async () => {
        await Shop.setPasswordVisible(false);
    });

    check('Снова включена маска', async () => {
        await expect(Shop.passwordInput).toHaveAttributeEqual('type', 'password');
    });

    check('Введённое значение сохранено', async () => {
        await expect(Shop.passwordInput).toHaveValueEqual(world.user.password);
    });

    login(world);

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    check('В профиле отображается email пользователя', async () => {
        await expect(Shop.profileEmail).toHaveTextEqual(world.user.email);
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    check('После обновления пользователь остаётся авторизован', async () => {
        await expect(Shop.identity).toHaveTextEqual(world.user.email);
    });

    it('Нажать «Выйти»', async () => {
        await Shop.logout();
    });

    check('Снова показана форма входа', async () => {
        await expect(Shop.emailInput).toHaveElemVisible();
    });

    check('Email исчез из шапки', async () => {
        await expect(Shop.identity).not.toHaveElemExist();
    });
    check('Локальная сессия закрыта', async () => {
        await expect(await Shop.hasSession()).toBe(false);
    });
});
