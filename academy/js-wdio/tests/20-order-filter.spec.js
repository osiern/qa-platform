import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#20
// prio: Critical
// casegroup: Заказы
// team: Academy
// env: local

describe('Заказы: пустая выборка и восстановление отменённого заказа', () => {
    const DATA = { address: 'Казань, Лесная, 7' };

    let orderId;

    const world = prepareWorld();

    openShop();

    login(world);

    searchOwnProducts(world);

    addProductToCart(world);

    placeOrder(DATA.address);

    auto('Запомнить номер заказа', async () => {
        orderId = await Shop.orderCard.getAttribute('data-id');
    });

    it('Запросить отмену заказа', async () => {
        await Shop.requestCancellation(orderId);
    });

    it('Подтвердить отмену', async () => {
        await Shop.confirmCancellation();
    });

    check('Заказ отменён', async () => {
        await expect(Shop.orderStatus).toHaveText('cancelled');
    });

    it('Выбрать статус «Новый»', async () => {
        await Shop.filterOrdersByStatus('new');
    });

    check('Нет подходящих заказов', async () => {
        await expect(Shop.emptyFilteredOrders).toBeDisplayed();
    });

    check('Карточка убрана из списка', async () => {
        await expect(Shop.orderById(orderId)).not.toExist();
    });

    it('Выбрать статус «Отменён»', async () => {
        await Shop.filterOrdersByStatus('cancelled');
    });

    check('Вернулся тот же отменённый заказ', async () => {
        await expect(Shop.orderStatusFor(orderId)).toHaveText('cancelled');
    });

    check('Оплата недоступна', async () => {
        await expect(Shop.payOrderButton(orderId)).not.toExist();
    });

    check('Сумма отменённого заказа не изменилась', async () => {
        await expect(Shop.orderTotalFor(orderId)).toHaveAttribute(
            'data-cents',
            String(world.product.price),
        );
    });
});
