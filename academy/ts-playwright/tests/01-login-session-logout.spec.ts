import { test, expect } from '../fixture.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';

// project: QA Market
// description: academy/docs/CASES.md#01
// prio: Critical
// casegroup: Авторизация
// team: Academy
// env: local

test('Авторизация: маска пароля, сессия и выход', async ({ shop, world }) => {
    await openShop(shop);

    await test.step('it: Ввести пароль', async () => {
        await shop.enterPassword(world.user.password);
    });

    await test.step('check: Пароль скрыт', async () => {
        await expect(shop.passwordInput).toHaveAttribute('type', 'password');
    });

    await test.step('it: Включить «Показать пароль»', async () => {
        await shop.setPasswordVisible(true);
    });

    await test.step('check: Пароль открыт', async () => {
        await expect(shop.passwordInput).toHaveAttribute('type', 'text');
    });

    await test.step('it: Скрыть пароль', async () => {
        await shop.setPasswordVisible(false);
    });

    await test.step('check: Снова включена маска', async () => {
        await expect(shop.passwordInput).toHaveAttribute('type', 'password');
    });

    await test.step('check: Введённое значение сохранено', async () => {
        await expect(shop.passwordInput).toHaveValue(world.user.password);
    });
    await login(shop, world);

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('check: В профиле отображается email пользователя', async () => {
        await expect(shop.profileEmail).toHaveText(world.user.email);
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('check: После обновления пользователь остаётся авторизован', async () => {
        await expect(shop.identity).toHaveText(world.user.email);
    });

    await test.step('it: Нажать «Выйти»', async () => {
        await shop.logout();
    });

    await test.step('check: Снова показана форма входа', async () => {
        await expect(shop.emailInput).toBeVisible();
    });

    await test.step('check: Email исчез из шапки', async () => {
        await expect(shop.identity).toHaveCount(0);
    });
});
