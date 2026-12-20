import allure
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.place_order import place_order
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#11
# prio: Critical
# casegroup: Заказы
# team: Academy
# env: local


@allure.title('Заказы: покупка без скидки и предпросмотр в iframe')
def test_11(shop, world):
    DATA = {'address': 'Дом 5'}

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)

    with allure.step('check: В корзине исходная цена'):
        expect(shop.cart_total).to_have_attribute('data-cents', str(world['product']['price']))
    place_order(shop, DATA['address'])

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть заказы'):
        shop.open_orders()

    with allure.step('check: Заказ сохранил цену без скидки'):
        expect(shop.order_total).to_have_attribute('data-cents', str(world['product']['price']))

    with allure.step('it: Нажать «Предпросмотр»'):
        shop.open_preview()

    with allure.step('check: В документе верный адрес'):
        expect(shop.preview_address).to_have_text(DATA['address'])

    with allure.step('check: В документе верная сумма'):
        expect(shop.preview_total).to_have_attribute('data-cents', str(world['product']['price']))

    with allure.step('it: Закрыть предпросмотр'):
        shop.close_preview()

    with allure.step('check: Предпросмотр скрыт'):
        expect(shop.preview_dialog).to_be_hidden()

    with allure.step('check: Заказ остался новым'):
        expect(shop.order_status).to_have_text('new')

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('check: Корзина пуста'):
        expect(shop.empty_cart).to_be_visible()
