import allure
import pytest
from playwright.sync_api import expect

from shared.login import login
from shared.open_shop import open_shop

# project: QA Market
# description: academy/docs/CASES.md#12
# prio: Normal
# casegroup: Доступ
# team: Academy
# env: local


@allure.title('Доступ: гостю закрыты корзина, заказы и профиль')
@pytest.mark.parametrize('product_count', [0], indirect=True)
def test_12(shop, world):
    open_shop(shop)

    with allure.step('it: Запросить раздел «Корзина»'):
        shop.open_cart()

    with allure.step('check: Для раздела «Корзина» требуется вход'):
        expect(shop.message).to_have_text('Требуется вход')

    with allure.step('check: Раздел «Корзина» скрыт'):
        expect(shop.cart_section).to_be_hidden()

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Запросить раздел «Заказы»'):
        shop.open_orders()

    with allure.step('check: Для раздела «Заказы» требуется вход'):
        expect(shop.message).to_have_text('Требуется вход')

    with allure.step('check: Раздел «Заказы» скрыт'):
        expect(shop.orders_section).to_be_hidden()

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Запросить раздел «Профиль»'):
        shop.open_profile()

    with allure.step('check: Для раздела «Профиль» требуется вход'):
        expect(shop.message).to_have_text('Требуется вход')

    with allure.step('check: Раздел «Профиль» скрыт'):
        expect(shop.profile_section).to_be_hidden()
    login(shop, world)

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('check: После входа профиль доступен'):
        expect(shop.profile_email).to_have_text(world['user']['email'])
