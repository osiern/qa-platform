import { test, expect } from '../fixture.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#03
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

// Цены товаров: 1234, 1334 и 1434 ₽. Диапазон — от первой до второй цены.
test.use({ productCount: 3 });

test('Каталог: ошибка диапазона, равные цены и обе границы', async ({ shop, world }) => {
    const inRange = [world.products[0].id, world.products[1].id];

    await openShop(shop);
    await searchOwnProducts(shop, world, { all: true });

    await test.step('it: Ввести минимум 5000 ₽', async () => {
        await shop.enterMinPrice(5000);
    });

    await test.step('it: Ввести максимум 1000 ₽', async () => {
        await shop.enterMaxPrice(1000);
    });

    await test.step('it: Нажать «Найти»', async () => {
        await shop.submitSearch();
    });

    await test.step('check: Минимум отмечен ошибкой', async () => {
        await expect(shop.minPriceInput).toHaveAttribute('aria-invalid', 'true');
    });

    await test.step('check: Максимум отмечен ошибкой', async () => {
        await expect(shop.maxPriceInput).toHaveAttribute('aria-invalid', 'true');
    });

    await test.step('check: Ошибка видна', async () => {
        await expect(shop.filterError).toBeVisible();
    });

    await test.step('it: Установить минимум по цене первого товара', async () => {
        await shop.enterMinPrice(world.product.price / 100);
    });

    await test.step('it: Установить максимум равным минимуму', async () => {
        await shop.enterMaxPrice(world.product.price / 100);
    });

    await test.step('it: Нажать «Найти»', async () => {
        await shop.submitSearch();
    });

    await test.step('check: Ошибка скрыта', async () => {
        await expect(shop.filterError).toBeHidden();
    });

    await test.step('check: Максимум валиден', async () => {
        await expect(shop.maxPriceInput).toHaveAttribute('aria-invalid', 'false');
    });

    await test.step('check: Минимум валиден', async () => {
        await expect(shop.minPriceInput).toHaveAttribute('aria-invalid', 'false');
    });

    await test.step('check: Осталась одна карточка', async () => {
        await expect(shop.cards).toHaveCount(1);
    });

    await test.step('check: Это первый товар', async () => {
        await expect(shop.product(world.product.id)).toBeVisible();
    });

    await test.step('it: Ввести «Цена от» равной цене первого товара', async () => {
        await shop.enterMinPrice(world.products[0].price / 100);
    });

    await test.step('it: Ввести «Цена до» равной цене второго товара', async () => {
        await shop.enterMaxPrice(world.products[1].price / 100);
    });

    await test.step('it: Нажать «Найти»', async () => {
        await shop.submitSearch();
    });

    await test.step('auto: Дождаться отфильтрованной выдачи', async () => {
        await shop.waitForProductIds(inRange);
    });

    await test.step('check: В выдаче оба товара на границах и нет товара за верхней границей', async () => {
        await expect.poll(() => shop.productIds()).toEqual(inRange);
    });

    await test.step('check: Счётчик показывает два товара', async () => {
        await expect(shop.catalogCount).toHaveAttribute('data-count', '2');
    });
});
