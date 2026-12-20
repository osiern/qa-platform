import { expect } from '@wdio/globals';
import Shop from '../pages/ShopPage.js';
import openShop from '../shared/openShop.js';
import prepareWorld from '../shared/prepareWorld.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#03
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

describe('Каталог: ошибка диапазона, равные цены и обе границы', () => {
    // Цены товаров: 1234, 1334 и 1434 ₽. Диапазон — от первой до второй цены.
    const world = prepareWorld({ productCount: 3 });

    openShop();
    searchOwnProducts(world, { all: true });

    it('Ввести минимум 5000 ₽', async () => {
        await Shop.enterMinPrice(5000);
    });

    it('Ввести максимум 1000 ₽', async () => {
        await Shop.enterMaxPrice(1000);
    });

    it('Нажать «Найти»', async () => {
        await Shop.submitSearch();
    });

    check('Минимум отмечен ошибкой', async () => {
        await expect(Shop.minPriceInput).toHaveAttribute('aria-invalid', 'true');
    });

    check('Максимум отмечен ошибкой', async () => {
        await expect(Shop.maxPriceInput).toHaveAttribute('aria-invalid', 'true');
    });

    check('Ошибка видна', async () => {
        await expect(Shop.filterError).toBeDisplayed();
    });

    it('Установить минимум по цене первого товара', async () => {
        await Shop.enterMinPrice(world.product.price / 100);
    });

    it('Установить максимум равным минимуму', async () => {
        await Shop.enterMaxPrice(world.product.price / 100);
    });

    it('Нажать «Найти»', async () => {
        await Shop.submitSearch();
    });

    check('Ошибка скрыта', async () => {
        await expect(Shop.filterError).not.toBeDisplayed();
    });

    check('Максимум валиден', async () => {
        await expect(Shop.maxPriceInput).toHaveAttribute('aria-invalid', 'false');
    });

    check('Минимум валиден', async () => {
        await expect(Shop.minPriceInput).toHaveAttribute('aria-invalid', 'false');
    });

    check('Осталась одна карточка', async () => {
        await expect(Shop.cards).toBeElementsArrayOfSize(1);
    });

    check('Это первый товар', async () => {
        await expect(Shop.product(world.product.id)).toBeDisplayed();
    });

    it('Ввести «Цена от» равной цене первого товара', async () => {
        await Shop.enterMinPrice(world.products[0].price / 100);
    });

    it('Ввести «Цена до» равной цене второго товара', async () => {
        await Shop.enterMaxPrice(world.products[1].price / 100);
    });

    it('Нажать «Найти»', async () => {
        await Shop.submitSearch();
    });

    auto('Дождаться отфильтрованной выдачи', async () => {
        await Shop.waitForProductIds([world.products[0].id, world.products[1].id]);
    });

    check('В выдаче оба товара на границах и нет товара за верхней границей', async () => {
        await expect(await Shop.productIds()).toEqual([world.products[0].id, world.products[1].id]);
    });

    check('Счётчик показывает два товара', async () => {
        await expect(Shop.catalogCount).toHaveAttribute('data-count', '2');
    });
});
