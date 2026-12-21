import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#15
// prio: Normal
// casegroup: Каталог, поиск и избранное
// team: Academy
// env: local

describe('Каталог: просмотр товара и возврат фокуса по Escape', () => {
    const world = prepareWorld();

    openShop();

    searchOwnProducts(world);

    check('Фото в каталоге подписано названием товара', async () => {
        await expect(Shop.productImage(world.product.id)).toHaveAttributeEqual(
            'alt',
            world.product.name,
        );
    });
    it('Нажать «Подробнее»', async () => {
        await Shop.openProductDetails(world.product.id);
    });

    check('Диалог открыт', async () => {
        await expect(Shop.detailsDialog).toHaveElemVisible();
    });

    check('Название совпадает с карточкой', async () => {
        await expect(Shop.detailsName).toHaveTextEqual(world.product.name);
    });

    check('Описание совпадает с данными API', async () => {
        await expect(Shop.detailsDescription).toHaveTextEqual(world.product.description);
    });

    check('У изображения есть название товара', async () => {
        await expect(Shop.detailsImage).toHaveAttributeEqual('alt', world.product.name);
    });

    auto('Дождаться загрузки изображения', async () => {
        await Shop.waitForDetailsImage();
    });

    it('Нажать Escape', async () => {
        await Shop.closeProductDetailsWithEscape();
    });

    check('Диалог закрыт', async () => {
        await expect(Shop.detailsDialog).not.toHaveElemVisible();
    });

    check('Фокус вернулся на «Подробнее»', async () => {
        await expect(Shop.productDetailsButton(world.product.id)).toBeFocused();
    });

    it('Снова открыть подробности', async () => {
        await Shop.openProductDetails(world.product.id);
    });
    check('Цена соответствует карточке', async () => {
        const text = await Shop.detailsPrice.getText();
        await expect(text.replace(/\s/g, '')).toBe(String(world.product.price / 100) + '₽');
    });
    it('Нажать «Закрыть»', async () => {
        await Shop.closeProductDetails();
    });
    check('Подробности скрыты', async () => {
        await expect(Shop.detailsDialog).not.toHaveElemVisible();
    });
    check('Изображение из каталога магазина', async () => {
        await expect(Shop.productImage(world.product.id)).toHaveAttributeStartsWith(
            'src',
            '/static/products/',
        );
    });
    check('Формат обложки', async () => {
        await expect(Shop.productImage(world.product.id)).toHaveAttributeEndsWith('src', '.jpg');
    });
});
