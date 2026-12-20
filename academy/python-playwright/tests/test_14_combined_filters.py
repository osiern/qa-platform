import allure
import pytest
from playwright.sync_api import expect

from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#14
# prio: Normal
# casegroup: Каталог
# team: Academy
# env: local


@allure.title('Каталог: пересечение категории, цены и наличия')
@pytest.mark.parametrize('product_count', [4], indirect=True)
@pytest.mark.parametrize('product_options', [[{}, {'stock': 0, 'price': 120000}, {'category': 'audio', 'price': 120000}, {}]], indirect=True)
def test_14(shop, world):
    open_shop(shop)
    search_own_products(shop, world, all_products=True)

    with allure.step('check: Нет в наличии — добавление заблокировано'):
        expect(shop.add_to_cart_button(world['products'][1]['id'])).to_be_disabled()

    with allure.step('it: Выбрать «Аксессуары»'):
        shop.select_category('accessories')

    with allure.step('check: Остались три аксессуара'):
        expect(shop.cards).to_have_count(3)

    with allure.step('it: Включить «Только в наличии»'):
        shop.set_only_in_stock(True)

    with allure.step('check: Остались два доступных товара'):
        expect(shop.cards).to_have_count(2)

    with allure.step('it: Ограничить цену первым товаром'):
        shop.enter_max_price(world['product']['price'] / 100)

    with allure.step('it: Нажать «Найти»'):
        shop.submit_search()

    with allure.step('check: Остался один товар'):
        expect(shop.cards).to_have_count(1)

    with allure.step('check: Подходит только первый товар'):
        expect(shop.product(world['product']['id'])).to_be_visible()
