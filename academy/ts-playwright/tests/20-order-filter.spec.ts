import { test, expect } from '../fixture.js';
import addProductToCart from '../shared/addProductToCart.js';
import login from '../shared/login.js';
import openShop from '../shared/openShop.js';
import placeOrder from '../shared/placeOrder.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#20
// prio: Critical
// casegroup: Заказы
// team: Academy
// env: local

test('Заказы: пустая выборка и восстановление отменённого заказа', async ({ shop, world }) => {
    const DATA = { address: 'Казань, Лесная, 7' };

    await openShop(shop);
    await login(shop, world);
    await searchOwnProducts(shop, world);
    await addProductToCart(shop, world);
    await placeOrder(shop, DATA.address);

    const orderId = await test.step('auto: Запомнить номер заказа', async () =>
        Number(await shop.orderCard.getAttribute('data-id')));

    await test.step('it: Запросить отмену заказа', async () => {
        await shop.requestCancellation(orderId);
    });

    await test.step('it: Подтвердить отмену', async () => {
        await shop.confirmCancellation();
    });

    await test.step('check: Заказ отменён', async () => {
        await expect(shop.orderStatus).toHaveText('cancelled');
    });

    await test.step('it: Выбрать статус «Новый»', async () => {
        await shop.filterOrdersByStatus('new');
    });

    await test.step('check: Нет подходящих заказов', async () => {
        await expect(shop.emptyFilteredOrders).toBeVisible();
    });

    await test.step('check: Карточка убрана из списка', async () => {
        await expect(shop.orderById(orderId)).toHaveCount(0);
    });

    await test.step('it: Выбрать статус «Отменён»', async () => {
        await shop.filterOrdersByStatus('cancelled');
    });

    await test.step('check: Вернулся тот же отменённый заказ', async () => {
        await expect(shop.orderStatusFor(orderId)).toHaveText('cancelled');
    });

    await test.step('check: Оплата недоступна', async () => {
        await expect(shop.payOrderButton(orderId)).toHaveCount(0);
    });

    await test.step('check: Сумма отменённого заказа не изменилась', async () => {
        await expect(shop.orderTotalFor(orderId)).toHaveAttribute(
            'data-cents',
            String(world.product.price),
        );
    });
});
