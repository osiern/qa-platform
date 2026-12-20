import { test, expect } from '../fixture.js';
import openShop from '../shared/openShop.js';

// project: QA Market
// description: academy/docs/CASES.md#13
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

test('Каталог: поиск по Enter после пустого результата', async ({ shop, world }) => {
    await openShop(shop);

    await test.step('it: Ввести отсутствующее название', async () => {
        await shop.enterSearch(world.searchPrefix + ' отсутствует');
    });

    await test.step('it: Нажать Enter', async () => {
        await shop.submitSearchByEnter();
    });

    await test.step('check: Показана заглушка', async () => {
        await expect(shop.emptyCatalog).toHaveText('Товары не найдены');
    });

    await test.step('it: Заменить запрос названием товара', async () => {
        await shop.enterSearch(world.product.name);
    });

    await test.step('it: Нажать Enter', async () => {
        await shop.submitSearchByEnter();
    });

    await test.step('check: Найден нужный товар', async () => {
        await expect(shop.productName(world.product.id)).toHaveText(world.product.name);
    });

    await test.step('check: Заглушка исчезла', async () => {
        await expect(shop.emptyCatalog).toHaveCount(0);
    });
});
