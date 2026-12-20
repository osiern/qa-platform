import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import openShop from '../shared/openShop.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#14
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

describe('Каталог: пересечение категории, цены и наличия', () => {
    const world = prepareWorld({
        productCount: 4,
        productOptions: [{}, { stock: 0, price: 120000 }, { category: 'audio', price: 120000 }, {}],
    });

    openShop();

    searchOwnProducts(world, { all: true });

    check('Нет в наличии — добавление заблокировано', async () => {
        await expect(Shop.addToCartButton(world.products[1].id)).not.toBeEnabled();
    });

    it('Выбрать «Аксессуары»', async () => {
        await Shop.selectCategory('accessories');
    });

    check('Остались три аксессуара', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(3);
    });

    it('Включить «Только в наличии»', async () => {
        await Shop.setOnlyInStock(true);
    });

    check('Остались два доступных товара', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(2);
    });

    it('Ограничить цену первым товаром', async () => {
        await Shop.enterMaxPrice(world.product.price / 100);
    });

    it('Нажать «Найти»', async () => {
        await Shop.submitSearch();
    });

    check('Остался один товар', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(1);
    });

    check('Подходит только первый товар', async () => {
        await expect(Shop.product(world.product.id)).toBeDisplayed();
    });

    check('Состав выдачи совпадает с пересечением фильтров', async () => {
        const expected = world.products.filter(
            ({ stock, category, price }) =>
                stock > 0 && category === 'accessories' && price <= world.product.price,
        );
        await expect(await Shop.productIds()).toEqual(expected.map(({ id }) => id));
    });
});
