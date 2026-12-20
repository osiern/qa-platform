import allure
import pytest
from playwright.sync_api import expect

from shared.login import login
from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#18
# prio: Normal
# casegroup: Корзина
# team: Academy
# env: local


@allure.title('Корзина: удаление одной из двух разных позиций')
@pytest.mark.parametrize('product_count', [2], indirect=True)
def test_18(shop, world):
    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world, all_products=True)

    with allure.step('it: Добавить товар №1'):
        shop.add_to_cart(world['products'][0]['id'])

    with allure.step('check: В корзине 1 шт.'):
        expect(shop.cart_count).to_have_text('1')

    with allure.step('it: Добавить товар №2'):
        shop.add_to_cart(world['products'][1]['id'])

    with allure.step('check: В корзине 2 шт.'):
        expect(shop.cart_count).to_have_text('2')

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('check: В строке №1 одна единица'):
        expect(shop.quantity_input(world['products'][0]['id'])).to_have_value('1')

    with allure.step('check: В строке №2 одна единица'):
        expect(shop.quantity_input(world['products'][1]['id'])).to_have_value('1')

    with allure.step('check: Учтены обе цены'):
        expect(shop.cart_total).to_have_attribute('data-cents', str(world['products'][0]['price'] + world['products'][1]['price']))

    with allure.step('it: Удалить первый товар'):
        shop.remove_from_cart(world['product']['id'])

    with allure.step('check: Товар удалён'):
        expect(shop.message).to_have_text('Товар удалён')

    with allure.step('check: Первая строка удалена'):
        expect(shop.cart_row(world['product']['id'])).to_have_count(0)

    with allure.step('check: Вторая строка осталась'):
        expect(shop.cart_row(world['products'][1]['id'])).to_be_visible()

    with allure.step('check: Осталась цена второго товара'):
        expect(shop.cart_total).to_have_attribute('data-cents', str(world['products'][1]['price']))
