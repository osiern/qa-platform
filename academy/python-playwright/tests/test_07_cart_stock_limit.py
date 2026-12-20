import allure
from playwright.sync_api import expect

from shared.add_product_to_cart import add_product_to_cart
from shared.login import login
from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#07
# prio: Critical
# casegroup: Корзина
# team: Academy
# env: local


@allure.title('Корзина: лимит остатка и синхронизация вкладок')
def test_07(shop, world):
    DATA = {'quantity': 3}

    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world)
    add_product_to_cart(shop, world)

    with allure.step('it: Изменить количество на 3'):
        shop.change_quantity(world['product']['id'], DATA['quantity'])

    with allure.step('check: Корзина подтвердила изменение'):
        expect(shop.message).to_have_text('Количество обновлено')

    with allure.step('check: Сумма равна цене 3 шт.'):
        expect(shop.cart_total).to_have_attribute('data-cents', str(world['product']['price'] * DATA['quantity']))

    with allure.step('it: Изменить количество на число больше остатка'):
        shop.change_quantity(world['product']['id'], world['product']['stock'] + 1)

    with allure.step('check: Показана ошибка «Недостаточно товара»'):
        expect(shop.message).to_have_text('Недостаточно товара')

    with allure.step('check: В поле вернулось сохранённое количество 3'):
        expect(shop.quantity_input(world['product']['id'])).to_have_value(str(DATA['quantity']))

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('check: После обновления в корзине 3 шт.'):
        expect(shop.quantity_input(world['product']['id'])).to_have_value(str(DATA['quantity']))

    with allure.step('it: Открыть магазин в новой вкладке'):
        tab = shop.open_new_tab()

    with allure.step('check: Сессия доступна в новой вкладке'):
        expect(tab.identity).to_have_text(world['user']['email'])

    with allure.step('it: Открыть корзину'):
        tab.open_cart()

    with allure.step('it: Изменить количество на 2'):
        tab.change_quantity(world['product']['id'], 2)

    with allure.step('check: Количество обновлено'):
        expect(tab.message).to_have_text('Количество обновлено')

    with allure.step('it: Закрыть новую вкладку'):
        tab.page.close()

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть корзину'):
        shop.open_cart()

    with allure.step('check: В исходной вкладке две единицы'):
        expect(shop.quantity_input(world['product']['id'])).to_have_value('2')

    with allure.step('check: Сумма удвоилась'):
        expect(shop.cart_total).to_have_attribute('data-cents', str(world['product']['price'] * 2))
