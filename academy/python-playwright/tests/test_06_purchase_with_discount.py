import allure
import pytest
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.place_order import place_order
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#06
# prio: Blocker
# casegroup: Заказы
# team: Academy
# env: local


@allure.title('Заказы: пересчёт скидки и округление до копейки')
@pytest.mark.parametrize('product_options', [[{'price': 123401}]], indirect=True)
def test_06(shop, world):
    DATA = {
        'coupon': 'SAVE10',
        'expected': 333182,
        'address': 'Самара, Учебная улица, 10',
   }

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)

    with allure.step('it: Ввести промокод «SAVE10»'):
        shop.enter_coupon(DATA['coupon'])

    with allure.step('it: Нажать «Применить промокод»'):
        shop.apply_coupon()

    with allure.step('check: Сумма к оплате уменьшилась на 10%'):
        expect(shop.discount_total).to_have_attribute('data-cents', str(world['product']['price'] * 90 // 100))

    with allure.step('it: Изменить количество на 3'):
        shop.change_quantity(world['product']['id'], 3)

    with allure.step('check: Количество обновлено'):
        expect(shop.message).to_have_text('Количество обновлено')

    with allure.step('check: Скидка пересчитана на всю сумму'):
        expect(shop.discount_total).to_have_attribute('data-cents', str(DATA['expected']))
    place_order(shop, DATA['address'])

    with allure.step('check: Сумма заказа совпадает с суммой со скидкой'):
        expect(shop.order_total).to_have_attribute('data-cents', str(DATA['expected']))

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('check: После покупки корзина пуста'):
        expect(shop.empty_cart).to_be_visible()
