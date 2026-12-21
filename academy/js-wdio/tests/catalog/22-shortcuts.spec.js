import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#22
// prio: Normal
// casegroup: Каталог, поиск и избранное
// team: Academy
// env: local

describe('Быстрые категории и сброс поиска', () => {
    const categories = ['computers', 'screens', 'audio', 'accessories'];
    const world = prepareWorld({
        productCount: categories.length,
        productOptions: categories.map((category) => ({ category })),
    });
    openShop();
    searchOwnProducts(world);
    for (const category of [...categories, '']) {
        it('Выбрать категорию ' + (category || 'Все'), async () => {
            await Shop.shortcut(category).click();
        });
        check('Активна кнопка ' + (category || 'Все'), async () => {
            await expect(Shop.shortcut(category)).toHaveAttributeEqual('aria-pressed', 'true');
        });
        check('Фильтр синхронизирован ' + category, async () => {
            await expect(Shop.categorySelect).toHaveValueEqual(category);
        });
        if (category)
            auto('Дождаться карточек категории ' + category, async () => {
                await Shop.waitForCategory(category);
            });
    }
    check('После возврата видны товары всех категорий', async () => {
        await expect(Shop.cards).toHaveAttributeArrayIncludesEach('data-category', categories);
    });
    check('Поиск очищен', async () => {
        await expect(Shop.searchInput).toHaveValueEmpty();
    });
    check('Избранное выключено', async () => {
        await expect(Shop.favoritesOnlyCheckbox).not.toHaveElemSelected();
    });
});
