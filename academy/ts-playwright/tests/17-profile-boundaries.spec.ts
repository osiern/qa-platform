import { test, expect } from '../fixture.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';

// project: QA Market
// description: academy/docs/CASES.md#17
// prio: Normal
// casegroup: Профиль
// team: Academy
// env: local

test.use({ productCount: 0 });

test('Профиль: границы длины и нормализация имени', async ({ shop, world }) => {
    const DATA = { trimmed: 'Иван Тестовый', name: 'А'.repeat(100) };

    await openShop(shop);
    await login(shop, world);

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('it: Ввести только пробелы', async () => {
        await shop.enterProfileName('   ');
    });

    await test.step('it: Нажать «Сохранить профиль»', async () => {
        await shop.saveProfile();
    });

    await test.step('check: Показана ошибка имени', async () => {
        await expect(shop.profileError).toBeVisible();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('it: Ввести 101 символ', async () => {
        await shop.enterProfileName(DATA.name + 'я');
    });

    await test.step('it: Нажать «Сохранить профиль»', async () => {
        await shop.saveProfile();
    });

    await test.step('check: Поле отмечено ошибкой', async () => {
        await expect(shop.profileNameInput).toHaveAttribute('aria-invalid', 'true');
    });

    await test.step('it: Оставить 100 символов', async () => {
        await shop.enterProfileName(DATA.name);
    });

    await test.step('it: Нажать «Сохранить профиль»', async () => {
        await shop.saveProfile();
    });

    await test.step('check: Профиль сохранён', async () => {
        await expect(shop.message).toHaveText('Профиль сохранён');
    });

    await test.step('check: Ошибка скрыта', async () => {
        await expect(shop.profileError).toBeHidden();
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('check: Сохранены все 100 символов', async () => {
        await expect(shop.profileNameInput).toHaveValue(DATA.name);
    });

    await test.step('it: Ввести имя с пробелами по краям', async () => {
        await shop.enterProfileName('  ' + DATA.trimmed + '  ');
    });

    await test.step('it: Нажать «Сохранить профиль»', async () => {
        await shop.saveProfile();
    });

    await test.step('check: Профиль сохранён', async () => {
        await expect(shop.message).toHaveText('Профиль сохранён');
    });

    await test.step('it: Обновить страницу', async () => {
        await shop.refresh();
    });

    await test.step('it: Открыть профиль', async () => {
        await shop.openProfile();
    });

    await test.step('check: Имя сохранено без внешних пробелов', async () => {
        await expect(shop.profileNameInput).toHaveValue(DATA.trimmed);
    });
});
