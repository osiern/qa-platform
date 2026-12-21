import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#03
// prio: Normal
// casegroup: Каталог, поиск и избранное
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
        await expect(Shop.minPriceInput).toHaveAttributeEqual('aria-invalid', 'true');
    });

    check('Максимум отмечен ошибкой', async () => {
        await expect(Shop.maxPriceInput).toHaveAttributeEqual('aria-invalid', 'true');
    });

    check('Ошибка видна', async () => {
        await expect(Shop.filterError).toHaveElemVisible();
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
        await expect(Shop.filterError).not.toHaveElemVisible();
    });

    check('Максимум валиден', async () => {
        await expect(Shop.maxPriceInput).toHaveAttributeEqual('aria-invalid', 'false');
    });

    check('Минимум валиден', async () => {
        await expect(Shop.minPriceInput).toHaveAttributeEqual('aria-invalid', 'false');
    });

    check('Осталась одна карточка', async () => {
        await expect(Shop.cards).toHaveElemArrayLengthEqual(1);
    });

    check('Это первый товар', async () => {
        await expect(Shop.product(world.product.id)).toHaveElemVisible();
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

    check('Обе границы включены, третий товар исключён', async () => {
        await expect(Shop.cards).toHaveAttributeArrayEqual(
            'data-id',
            world.products.slice(0, 2).map((p) => String(p.id)),
        );
    });
    check('Счётчик показывает два товара', async () => {
        await expect(Shop.catalogCount).toHaveAttributeEqual('data-count', '2');
    });
    check('Сохранились обе цены', async () => {
        await expect(Shop.ranges).toHaveValueArrayEqual(['1234', '1334']);
    });
});
