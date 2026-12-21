import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#17
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Профиль: границы длины и нормализация имени', () => {
    const DATA = { trimmed: 'Иван Тестовый', name: 'А'.repeat(100) };

    const world = prepareWorld({ productCount: 0 });

    openShop();

    login(world);

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    it('Ввести только пробелы', async () => {
        await Shop.enterProfileName('   ');
    });

    it('Нажать «Сохранить профиль»', async () => {
        await Shop.saveProfile();
    });

    check('Показана ошибка имени', async () => {
        await expect(Shop.profileError).toHaveElemVisible();
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    it('Ввести 101 символ', async () => {
        await Shop.enterProfileName(DATA.name + 'я');
    });

    it('Нажать «Сохранить профиль»', async () => {
        await Shop.saveProfile();
    });

    check('Поле отмечено ошибкой', async () => {
        await expect(Shop.profileNameInput).toHaveAttributeEqual('aria-invalid', 'true');
    });

    it('Оставить 100 символов', async () => {
        await Shop.enterProfileName(DATA.name);
    });

    it('Нажать «Сохранить профиль»', async () => {
        await Shop.saveProfile();
    });

    check('Профиль сохранён', async () => {
        await expect(Shop.message).toHaveTextEqual('Профиль сохранён');
    });

    check('Ошибка скрыта', async () => {
        await expect(Shop.profileError).not.toHaveElemVisible();
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    check('Сохранены все 100 символов', async () => {
        await expect(Shop.profileNameInput).toHaveValueEqual(DATA.name);
    });

    it('Ввести имя с пробелами по краям', async () => {
        await Shop.enterProfileName('  ' + DATA.trimmed + '  ');
    });

    it('Нажать «Сохранить профиль»', async () => {
        await Shop.saveProfile();
    });

    check('Профиль сохранён', async () => {
        await expect(Shop.message).toHaveTextEqual('Профиль сохранён');
    });

    it('Обновить страницу', async () => {
        await Shop.refresh();
    });

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    check('Имя сохранено без внешних пробелов', async () => {
        await expect(Shop.profileNameInput).toHaveValueEqual(DATA.trimmed);
    });
    check('Нет крайних пробелов', async () => {
        await expect(Shop.profileNameInput).toHaveValueMatch(/^\S.*\S$/);
    });
});
