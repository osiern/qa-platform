import allure
import pytest
from playwright.sync_api import expect

from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#03
# prio: Normal
# casegroup: Каталог
# team: Academy
# env: local


# Цены товаров: 1234, 1334 и 1434 ₽. Диапазон — от первой до второй цены.
@allure.title('Каталог: ошибка диапазона, равные цены и обе границы')
@pytest.mark.parametrize('product_count', [3], indirect=True)
def test_03(shop, world):
    products = world['products']
    in_range = [products[0]['id'], products[1]['id']]

    open_shop(shop)
    search_own_products(shop, world, all_products=True)

    with allure.step('it: Ввести минимум 5000 ₽'):
        shop.enter_min_price(5000)

    with allure.step('it: Ввести максимум 1000 ₽'):
        shop.enter_max_price(1000)

    with allure.step('it: Нажать «Найти»'):
        shop.submit_search()

    with allure.step('check: Минимум отмечен ошибкой'):
        expect(shop.min_price_input).to_have_attribute('aria-invalid', 'true')

    with allure.step('check: Максимум отмечен ошибкой'):
        expect(shop.max_price_input).to_have_attribute('aria-invalid', 'true')

    with allure.step('check: Ошибка видна'):
        expect(shop.filter_error).to_be_visible()

    with allure.step('it: Установить минимум по цене первого товара'):
        shop.enter_min_price(world['product']['price'] / 100)

    with allure.step('it: Установить максимум равным минимуму'):
        shop.enter_max_price(world['product']['price'] / 100)

    with allure.step('it: Нажать «Найти»'):
        shop.submit_search()

    with allure.step('check: Ошибка скрыта'):
        expect(shop.filter_error).to_be_hidden()

    with allure.step('check: Максимум валиден'):
        expect(shop.max_price_input).to_have_attribute('aria-invalid', 'false')

    with allure.step('check: Минимум валиден'):
        expect(shop.min_price_input).to_have_attribute('aria-invalid', 'false')

    with allure.step('check: Осталась одна карточка'):
        expect(shop.cards).to_have_count(1)

    with allure.step('check: Это первый товар'):
        expect(shop.product(world['product']['id'])).to_be_visible()

    with allure.step('it: Ввести «Цена от» равной цене первого товара'):
        shop.enter_min_price(products[0]['price'] / 100)

    with allure.step('it: Ввести «Цена до» равной цене второго товара'):
        shop.enter_max_price(products[1]['price'] / 100)

    with allure.step('it: Нажать «Найти»'):
        shop.submit_search()

    with allure.step('auto: Дождаться отфильтрованной выдачи'):
        shop.wait_for_product_ids(in_range)

    with allure.step('check: В выдаче оба товара на границах и нет товара за верхней границей'):
        assert shop.product_ids() == in_range

    with allure.step('check: Счётчик показывает два товара'):
        expect(shop.catalog_count).to_have_attribute('data-count', '2')
