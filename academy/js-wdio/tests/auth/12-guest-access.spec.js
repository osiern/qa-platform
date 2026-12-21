import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#12
// prio: Normal
// casegroup: Авторизация, доступ и профиль
// team: Academy
// env: local

describe('Доступ: гостю закрыты корзина, заказы и профиль', () => {
    const world = prepareWorld({ productCount: 0 });

    openShop();

    const sections = [
        { title: 'Корзина', open: () => Shop.openCart(), section: () => Shop.cartSection },
        { title: 'Заказы', open: () => Shop.openOrders(), section: () => Shop.ordersSection },
        { title: 'Профиль', open: () => Shop.openProfile(), section: () => Shop.profileSection },
    ];
    sections.forEach(({ title, open, section }, index) => {
        if (index > 0)
            it('Обновить страницу перед проверкой раздела «' + title + '»', async () => {
                await Shop.refresh();
            });
        it('Запросить раздел «' + title + '»', async () => {
            await open();
        });
        check('Для раздела «' + title + '» требуется вход', async () => {
            await expect(Shop.message).toHaveTextEqual('Требуется вход');
        });
        check('Раздел «' + title + '» скрыт', async () => {
            await expect(section()).not.toHaveElemVisible();
        });
    });
    login(world);

    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });

    check('После входа профиль доступен', async () => {
        await expect(Shop.profileEmail).toHaveTextEqual(world.user.email);
    });
    check('Вместо входа доступен выход', async () => {
        await expect(Shop.logoutButton).toHaveElemClickable();
    });
});
