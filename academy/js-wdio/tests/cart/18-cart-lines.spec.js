import { expect } from '@wdio/globals';
import Shop from '../../pages/ShopPage.js';
import login from '../../shared/login.js';
import openShop from '../../shared/openShop.js';
import prepareWorld from '../../shared/prepareWorld.js';
import searchOwnProducts from '../../shared/searchOwnProducts.js';

// project: QA Market
// description: academy/docs/WDIO-PRACTICE.md#18
// prio: Normal
// casegroup: Корзина и промокоды
// team: Academy
// env: local

describe('Корзина: удаление одной из двух разных позиций', () => {
    const world = prepareWorld({ productCount: 2 });

    openShop();

    login(world);

    searchOwnProducts(world, { all: true });

    for (let index = 0; index < 2; index++) {
        it('Добавить товар №' + (index + 1), async () => {
            await Shop.addToCart(world.products[index].id);
        });
        check('В корзине ' + (index + 1) + ' шт.', async () => {
            await expect(Shop.cartCount).toHaveTextEqual(String(index + 1));
        });
    }
    it('Открыть корзину', async () => {
        await Shop.openCart();
    });

    for (const index of [0, 1]) {
        check(`В строке товара №${index + 1} одна единица`, async () => {
            const { id } = world.products[index];
            await expect(Shop.quantityInput(id)).toHaveValueEqual('1');
        });
    }
    check('Учтены обе цены', async () => {
        await expect(Shop.cartTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.products.reduce((sum, product) => sum + product.price, 0)),
        );
    });

    it('Удалить первый товар', async () => {
        await Shop.removeFromCart(world.product.id);
    });

    check('Товар удалён', async () => {
        await expect(Shop.message).toHaveTextEqual('Товар удалён');
    });

    check('Первая строка удалена', async () => {
        await expect(Shop.cartRow(world.product.id)).not.toHaveElemExist();
    });

    check('Вторая строка осталась', async () => {
        await expect(Shop.cartRow(world.products[1].id)).toHaveElemVisible();
    });

    check('Осталась цена второго товара', async () => {
        await expect(Shop.cartTotal).toHaveAttributeEqual(
            'data-cents',
            String(world.products[1].price),
        );
    });
    check('Количество оставшегося товара', async () => {
        await expect(Shop.cartCount).toHaveTextNumberAboveOrEqual(1);
    });
});
