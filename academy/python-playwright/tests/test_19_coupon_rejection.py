import allure
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.place_order import place_order
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#19
# prio: Critical
# casegroup: Корзина
# team: Academy
# env: local


@allure.title('Корзина: ошибочный код отменяет прежнюю скидку')
def test_19(shop, world):
    DATA = {'address': 'Казань, Лесная, 7'}

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)

    with allure.step('it: Ввести SAVE10'):
        shop.enter_coupon('SAVE10')

    with allure.step('it: Нажать «Применить промокод»'):
        shop.apply_coupon()

    with allure.step('check: Сумма уменьшилась на 10%'):
        expect(shop.discount_total).to_have_attribute('data-cents', str(world['product']['price'] * 90 // 100))

    with allure.step('it: Заменить код на SAVE11'):
        shop.enter_coupon('SAVE11')

    with allure.step('it: Нажать «Применить промокод»'):
        shop.apply_coupon()

    with allure.step('check: Промокод недействителен'):
        expect(shop.message).to_have_text('Промокод недействителен')

    with allure.step('check: К оплате полная цена'):
        expect(shop.discount_total).to_have_attribute('data-cents', str(world['product']['price']))
    place_order(shop, DATA['address'])

    with allure.step('check: Сервер создал заказ без скидки'):
        expect(shop.order_total).to_have_attribute('data-cents', str(world['product']['price']))
