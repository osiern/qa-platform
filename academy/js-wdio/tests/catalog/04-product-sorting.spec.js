import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#04
// prio: Normal
// casegroup: Каталог, поиск и избранное
// team: Academy
// env: local

describe('Каталог: сортировка товаров по цене и ID в обе стороны', () => {
    // Одинаковая цена двух товаров проверяет вторичную сортировку по ID.
    const world = prepareWorld({
        productCount: 4,
        productOptions: [160000, 120000, 160000, 140000].map((price) => ({ price })),
    });
    openShop();
    searchOwnProducts(world, { all: true });
    const orders = [
        {
            title: 'Сначала дороже',
            sort: () => Shop.sortProductsByPriceDescending(),
            indices: [0, 2, 3, 1],
        },
        {
            title: 'Сначала дешевле',
            sort: () => Shop.sortProductsByPriceAscending(),
            indices: [1, 3, 0, 2],
        },
    ];
    for (const { title, sort, indices } of orders) {
        it('Выбрать «' + title + '»', sort);
        check(title + ' — у равных цен первым идёт меньший ID', async () => {
            const ids = indices.map((index) => String(world.products[index].id));
            await expect(Shop.cards).toHaveAttributeArrayEqual('data-id', ids);
        });
        check(title + ' — цены соответствуют позициям', async () => {
            await expect(await Shop.productPrices()).toEqual(
                indices.map((index) => world.products[index].price),
            );
        });
    }
    it('Сбросить сортировку', async () => {
        await Shop.resetFilters();
    });
    check('Восстановлен порядок по ID', async () => {
        await expect(Shop.sortSelect).toHaveValueEqual('id');
    });
});
