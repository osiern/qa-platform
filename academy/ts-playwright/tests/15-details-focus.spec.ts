import { test, expect } from '../fixture.js';
import openShop from '../shared/openShop.js';
import searchOwnProducts from '../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/CASES.md#15
// prio: Normal
// casegroup: Каталог
// team: Academy
// env: local

test('Каталог: просмотр товара и возврат фокуса по Escape', async ({ shop, world }) => {
    await openShop(shop);
    await searchOwnProducts(shop, world);

    await test.step('check: Фото в каталоге подписано названием товара', async () => {
        await expect(shop.productImage(world.product.id)).toHaveAttribute(
            'alt',
            world.product.name,
        );
    });

    await test.step('it: Нажать «Подробнее»', async () => {
        await shop.openProductDetails(world.product.id);
    });

    await test.step('check: Диалог открыт', async () => {
        await expect(shop.detailsDialog).toBeVisible();
    });

    await test.step('check: Название совпадает с карточкой', async () => {
        await expect(shop.detailsName).toHaveText(world.product.name);
    });

    await test.step('check: Описание совпадает с данными API', async () => {
        await expect(shop.detailsDescription).toHaveText(world.product.description);
    });

    await test.step('check: У изображения есть название товара', async () => {
        await expect(shop.detailsImage).toHaveAttribute('alt', world.product.name);
    });

    await test.step('check: Изображение загрузилось', async () => {
        await expect
            .poll(() => shop.detailsImage.evaluate((img: HTMLImageElement) => img.naturalWidth))
            .toBeGreaterThan(0);
    });

    await test.step('it: Нажать Escape', async () => {
        await shop.closeProductDetailsWithEscape();
    });

    await test.step('check: Диалог закрыт', async () => {
        await expect(shop.detailsDialog).toBeHidden();
    });

    await test.step('check: Фокус вернулся на «Подробнее»', async () => {
        await expect(shop.productDetailsButton(world.product.id)).toBeFocused();
    });

    await test.step('it: Снова открыть подробности', async () => {
        await shop.openProductDetails(world.product.id);
    });

    await test.step('check: Цена соответствует карточке', async () => {
        await expect(shop.detailsPrice).toHaveText(
            (world.product.price / 100).toLocaleString('ru-RU') + ' ₽',
        );
    });

    await test.step('it: Нажать «Закрыть»', async () => {
        await shop.closeProductDetails();
    });

    await test.step('check: Подробности скрыты', async () => {
        await expect(shop.detailsDialog).toBeHidden();
    });
});
