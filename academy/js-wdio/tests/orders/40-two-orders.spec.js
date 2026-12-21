import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';
import addProductToCart from '../../shared/addProductToCart.js';
import placeOrder from '../../shared/placeOrder.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#40
// prio: Normal
// casegroup: Оформление, оплата и отмена
// team: Academy
// env: local

describe('Два заказа и отмена по номеру', () => {
    const world = prepareWorld();
    openShop();
    login(world);
    searchOwnProducts(world);

    addProductToCart(world);
    placeOrder('Первый адрес');
    let first, second;
    auto('Зафиксировать номер первого заказа', async () => {
        first = await Shop.orderCard.getAttribute('data-id');
    });
    it('Вернуться в каталог', async () => {
        await Shop.openCatalog();
    });
    addProductToCart(world);
    placeOrder('Второй адрес');
    check('Две карточки', async () => {
        await expect(Shop.orderCards).toHaveElemArrayLengthEqual(2);
    });
    auto('Запомнить номер второго заказа по его адресу', async () => {
        second = await Shop.orderByAddress('Второй адрес').getAttribute('data-id');
    });
    check('Номера различаются', async () => {
        await expect(second).not.toEqual(first);
    });
    it('Отменить именно первый', async () => {
        await Shop.requestCancellation(first);
    });
    it('Подтвердить', async () => {
        await Shop.confirmCancellation();
    });
    check('Первый отменён', async () => {
        await expect(Shop.orderStatusFor(first)).toHaveTextEqual('cancelled');
    });
    check('Второй заказ не отменён', async () => {
        await expect(Shop.orderStatusFor(second)).toHaveTextEqual('new');
    });
    it('Показать новые', async () => {
        await Shop.filterOrdersByStatus('new');
    });
    check('Одна новая карточка', async () => {
        await expect(Shop.orderCards).toHaveElemArrayLengthEqual(1);
    });
    check('Второй адрес сохранился', async () => {
        await expect(Shop.orderAddress).toHaveTextEqual('Второй адрес');
    });
});
