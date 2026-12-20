import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import openShop from '../shared/openShop.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#05
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

describe('Каталог: пагинация и сброс со второй страницы', () => {
    const DATA = { pageSize: 3 };

    // 4 товара при 3 на странице: полная первая страница и неполная последняя.
    let firstPage;
    const world = prepareWorld({ productCount: 4 });

    openShop();
    searchOwnProducts(world, { all: true });

    it(`Выбрать «Товаров на странице: ${DATA.pageSize}»`, async () => {
        await Shop.selectPageSize(DATA.pageSize);
    });

    auto('Дождаться первой страницы', async () => {
        await Shop.waitForProductIds(
            world.products.slice(0, DATA.pageSize).map((product) => product.id),
        );
    });

    check('На первой странице кнопка «Назад» недоступна', async () => {
        await expect(Shop.previousPageButton).not.toBeEnabled();
    });

    auto('Сохранить номера первой страницы', async () => {
        firstPage = await Shop.productIds();
    });
    it('Нажать «Далее»', async () => {
        await Shop.nextPage();
    });

    auto('Дождаться второй страницы', async () => {
        await Shop.waitForProductIds([world.products[3].id]);
    });

    check('На второй странице только четвёртый товар', async () => {
        await expect(await Shop.productIds()).toEqual([world.products[3].id]);
    });

    check('На последней странице кнопка «Далее» недоступна', async () => {
        await expect(Shop.nextPageButton).not.toBeEnabled();
    });

    check('Все созданные товары встречаются ровно один раз', async () => {
        const ids = [...firstPage, ...(await Shop.productIds())];
        await expect(
            ids.length === new Set(ids).size && world.products.every(({ id }) => ids.includes(id)),
        ).toBe(true);
    });
    it('Нажать «Назад»', async () => {
        await Shop.previousPage();
    });

    auto('Дождаться первой страницы повторно', async () => {
        await Shop.waitForProductIds(
            world.products.slice(0, DATA.pageSize).map((product) => product.id),
        );
    });

    check('Отображается «Страница 1 из 2»', async () => {
        await expect(Shop.pageInfo).toHaveText('Страница 1 из 2');
    });

    it('Нажать «Далее»', async () => {
        await Shop.nextPage();
    });

    check('Открыта последняя страница', async () => {
        await expect(Shop.pageInfo).toHaveText('Страница 2 из 2');
    });

    it('Сбросить фильтры', async () => {
        await Shop.resetFilters();
    });

    check('Показана первая страница без разбиения', async () => {
        await expect(Shop.pageInfo).toHaveText('Страница 1 из 1');
    });

    check('Поиск пуст', async () => {
        await expect(Shop.searchInput).toHaveValue('');
    });

    check('Выбран размер «Все»', async () => {
        await expect(Shop.pageSizeSelect).toHaveValue('100');
    });

    check('Назад недоступно', async () => {
        await expect(Shop.previousPageButton).not.toBeEnabled();
    });
});
