import { expect, browser } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';
import login from '../../shared/login.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#38
// prio: Normal
// casegroup: Каталог, поиск и избранное
// team: Academy
// env: local

describe('Поиск из профиля и применение фильтров', () => {
    const world = prepareWorld({ productCount: 2 });
    openShop();
    login(world);
    it('Открыть профиль', async () => {
        await Shop.openProfile();
    });
    check('Профиль виден', async () => {
        await expect(Shop.profileSection).toHaveElemVisible();
    });
    auto('Сузить окно до мобильной вёрстки', async () => {
        await browser.setWindowSize(600, 850);
    });
    searchOwnProducts(world, { all: true });
    check('Профиль скрыт', async () => {
        await expect(Shop.profileSection).not.toHaveElemVisible();
    });
    it('Перейти к фильтрам по ссылке', async () => {
        await Shop.mobileFilters.click();
    });
    check('Ссылка перешла к фильтрам', async () => {
        await expect(browser).toHaveUrlEndsWith('#filters');
    });
    it('Установить минимум', async () => {
        await Shop.enterMinPrice(world.products[1].price / 100);
    });
    it('Применить боковой фильтр', async () => {
        await Shop.applyFilters.click();
    });
    check('Остался второй товар', async () => {
        await expect(Shop.cards).toHaveAttributeArrayEqual('data-id', [
            String(world.products[1].id),
        ]);
    });
    it('Вывести избранное', async () => {
        await Shop.favoriteShortcut.click();
    });
    check('Пустая выдача', async () => {
        await expect(Shop.emptyCatalog).toHaveElemVisible();
    });
    check('Подсвечена кнопка избранного', async () => {
        await expect(Shop.favoriteShortcut).toHaveAttributeEqual('aria-pressed', 'true');
    });
});
