import allure
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.place_order import place_order
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#08
# prio: Critical
# casegroup: Заказы
# team: Academy
# env: local


@allure.title('Заказы: границы адреса и исправление ошибки')
def test_08(shop, world):
    DATA = {
        'max_address': 'А' * 300,
        'address': '1234',
        'error': 'Укажите адрес: от 5 до 300 символов',
   }

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)

    with allure.step('it: Ввести адрес из 4 символов'):
        shop.enter_address(DATA['address'])

    with allure.step('it: Нажать «Оформить заказ»'):
        shop.submit_order()

    with allure.step('check: Показана ошибка длины адреса'):
        expect(shop.address_error).to_have_text(DATA['error'])

    with allure.step('check: Поле адреса отмечено aria-invalid'):
        expect(shop.address_input).to_have_attribute('aria-invalid', 'true')

    with allure.step('check: Товар остался в корзине'):
        expect(shop.cart_row(world['product']['id'])).to_be_visible()

    with allure.step('it: Открыть заказы'):
        shop.open_orders()

    with allure.step('check: Заказ не создан'):
        expect(shop.empty_orders).to_be_visible()

    with allure.step('it: Обновить страницу для сброса ошибки формы'):
        shop.refresh()

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('it: Ввести 301 символ'):
        shop.enter_address(DATA['max_address'] + 'а')

    with allure.step('it: Оформить заказ'):
        shop.submit_order()

    with allure.step('check: Адрес отклонён'):
        expect(shop.address_input).to_have_attribute('aria-invalid', 'true')

    with allure.step('it: Открыть заказы'):
        shop.open_orders()

    with allure.step('check: Заказов нет'):
        expect(shop.empty_orders).to_be_visible()

    with allure.step('it: Открыть корзину'):
        shop.open_cart()
    place_order(shop, DATA['max_address'])

    with allure.step('check: Адрес сохранён целиком'):
        expect(shop.order_address).to_have_text(DATA['max_address'])
