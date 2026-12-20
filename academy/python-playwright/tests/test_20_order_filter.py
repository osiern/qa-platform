import allure
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.place_order import place_order
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#20
# prio: Critical
# casegroup: Заказы
# team: Academy
# env: local


@allure.title('Заказы: пустая выборка и восстановление отменённого заказа')
def test_20(shop, world):
    DATA = {'address': 'Казань, Лесная, 7'}

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)
    place_order(shop, DATA['address'])

    with allure.step('auto: Запомнить номер заказа'):
        order_id = int(shop.order_card.get_attribute('data-id'))

    with allure.step('it: Запросить отмену заказа'):
        shop.request_cancellation(order_id)

    with allure.step('it: Подтвердить отмену'):
        shop.confirm_cancellation()

    with allure.step('check: Заказ отменён'):
        expect(shop.order_status).to_have_text('cancelled')

    with allure.step('it: Выбрать статус «Новый»'):
        shop.filter_orders_by_status('new')

    with allure.step('check: Нет подходящих заказов'):
        expect(shop.empty_filtered_orders).to_be_visible()

    with allure.step('check: Карточка убрана из списка'):
        expect(shop.order_by_id(order_id)).to_have_count(0)

    with allure.step('it: Выбрать статус «Отменён»'):
        shop.filter_orders_by_status('cancelled')

    with allure.step('check: Вернулся тот же отменённый заказ'):
        expect(shop.order_status_for(order_id)).to_have_text('cancelled')

    with allure.step('check: Оплата недоступна'):
        expect(shop.pay_order_button(order_id)).to_have_count(0)

    with allure.step('check: Сумма отменённого заказа не изменилась'):
        expect(shop.order_total_for(order_id)).to_have_attribute('data-cents', str(world['product']['price']))
