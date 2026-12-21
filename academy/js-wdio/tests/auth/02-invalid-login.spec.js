import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#02
// prio: Critical
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Авторизация: повторная регистрация, неверный пароль и успешный вход', () => {
    const DATA = {
        password: 'Wrong-password-123',
        error: 'Неверный email или пароль',
    };

    const world = prepareWorld();

    openShop();

    it('Ввести email существующего пользователя', async () => {
        await Shop.enterEmail(world.user.email);
    });

    it('Ввести другой пароль', async () => {
        await Shop.enterPassword('Other-study-456');
    });

    it('Нажать «Зарегистрироваться»', async () => {
        await Shop.register();
    });

    check('Email уже зарегистрирован', async () => {
        await expect(Shop.message).toHaveTextEqual('Email уже зарегистрирован');
    });

    check('Форма входа осталась открыта', async () => {
        await expect(Shop.authPanel).toHaveElemVisible();
    });

    it('Ввести неверный пароль', async () => {
        await Shop.enterPassword(DATA.password);
    });

    it('Нажать «Войти»', async () => {
        await Shop.submitLogin();
    });

    check(`Показана общая ошибка «${DATA.error}»`, async () => {
        await expect(Shop.message).toHaveTextEqual(DATA.error);
    });

    check('Форма входа осталась открытой', async () => {
        await expect(Shop.emailInput).toHaveElemVisible();
    });

    check('Пользователь не авторизован', async () => {
        await expect(Shop.identity).not.toHaveElemExist();
    });

    login(world);
    check('Неверный пароль не заменил исходный', async () => {
        await expect(Shop.identity).toHaveTextMatch(/^academy-.*@example\.test$/);
    });
});
