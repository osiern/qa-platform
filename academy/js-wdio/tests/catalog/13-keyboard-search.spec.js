import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#13
// prio: Normal
// casegroup: Каталог, поиск и избранное
// team: Academy
// env: local

describe('Каталог: поиск по Enter после пустого результата', () => {
    const suffixes = ['%1', '_1', 'A1'];
    const world = prepareWorld({
        productCount: suffixes.length,
        productOptions: suffixes.map((suffix) => ({ suffix })),
    });

    openShop();

    it('Ввести отсутствующее название', async () => {
        await Shop.enterSearch(world.searchPrefix + ' отсутствует');
    });

    it('Нажать Enter', async () => {
        await Shop.submitSearchByEnter();
    });

    check('Показана заглушка', async () => {
        await expect(Shop.emptyCatalog).toHaveTextEqual('Товары не найдены');
    });

    for (const [index, suffix] of suffixes.entries()) {
        it('Найти название с окончанием ' + suffix, async () => {
            await Shop.enterSearch(world.products[index].name);
        });
        it('Подтвердить поиск ' + suffix, async () => {
            await Shop.submitSearchByEnter();
        });
        check('Только точный товар для ' + suffix, async () => {
            await expect(Shop.cards).toHaveAttributeArrayEqual('data-id', [
                String(world.products[index].id),
            ]);
        });
        check('Правильное название для ' + suffix, async () => {
            const product = world.products[index];
            await expect(Shop.productName(product.id)).toHaveTextEqual(product.name);
        });
    }
    check('Заглушка исчезла', async () => {
        await expect(Shop.emptyCatalog).not.toHaveElemExist();
    });
    check('Запрос соответствует найденному товару', async () => {
        await expect(Shop.searchInput).toHaveValueStartsWith(world.searchPrefix);
    });
});
