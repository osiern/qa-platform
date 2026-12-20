import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import openShop from '../shared/openShop.js';
import prepareWorld from '../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#13
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

describe('Каталог: поиск по Enter после пустого результата', () => {
    const world = prepareWorld();

    openShop();

    it('Ввести отсутствующее название', async () => {
        await Shop.enterSearch(world.searchPrefix + ' отсутствует');
    });

    it('Нажать Enter', async () => {
        await Shop.submitSearchByEnter();
    });

    check('Показана заглушка', async () => {
        await expect(Shop.emptyCatalog).toHaveText('Товары не найдены');
    });

    it('Заменить запрос названием товара', async () => {
        await Shop.enterSearch(world.product.name);
    });

    it('Нажать Enter', async () => {
        await Shop.submitSearchByEnter();
    });

    check('Найден нужный товар', async () => {
        await expect(Shop.productName(world.product.id)).toHaveText(world.product.name);
    });

    check('Заглушка исчезла', async () => {
        await expect(Shop.emptyCatalog).not.toExist();
    });
});
