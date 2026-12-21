import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import login from '../../shared/login.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#21
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Регистрация через форму и вход', () => {
    const world = prepareWorld({ register: false, productCount: 0 });
    openShop();
    it('Ввести некорректный адрес', async () => {
        await Shop.enterEmail('invalid');
    });
    it('Ввести короткий пароль', async () => {
        await Shop.enterPassword('short');
    });
    it('Отправить форму', async () => {
        await Shop.register();
    });
    check('Показана ошибка валидации', async () => {
        await expect(Shop.message).toHaveTextEqual('Проверьте заполнение полей');
    });
    it('Ввести адрес нового аккаунта', async () => {
        await Shop.enterEmail(world.user.email);
    });
    it('Ввести корректный пароль', async () => {
        await Shop.enterPassword(world.user.password);
    });
    it('Зарегистрироваться', async () => {
        await Shop.register();
    });
    check('Предложено войти', async () => {
        await expect(Shop.message).toHaveTextEqual('Пользователь создан. Теперь войдите.');
    });
    check('Автоматического входа нет', async () => {
        await expect(Shop.identity).not.toHaveElemExist();
    });
    login(world);
});
