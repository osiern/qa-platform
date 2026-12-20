import allure
import pytest
from playwright.sync_api import expect

from shared.login import login
from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#16
# prio: Normal
# casegroup: Избранное
# team: Academy
# env: local


@allure.title('Избранное: сохранение после обновления и удаление под фильтром')
@pytest.mark.parametrize('product_count', [2], indirect=True)
def test_16(shop, world):
    open_shop(shop)
    login(shop, world)
    search_own_products(shop, world, all_products=True)

    with allure.step('it: Добавить первый товар в избранное'):
        shop.add_to_favorites(world['product']['id'])

    with allure.step('check: Появилась кнопка удаления из избранного'):
        expect(shop.remove_favorite_button(world['product']['id'])).to_be_visible()

    with allure.step('it: Обновить страницу'):
        shop.refresh()
    search_own_products(shop, world, all_products=True)

    with allure.step('it: Включить «Только избранное»'):
        shop.set_only_favorites(True)

    with allure.step('check: В избранном один товар'):
        expect(shop.cards).to_have_count(1)

    with allure.step('check: Первый товар сохранился'):
        expect(shop.remove_favorite_button(world['product']['id'])).to_be_visible()

    with allure.step('it: Удалить товар из избранного'):
        shop.remove_from_favorites(world['product']['id'])

    with allure.step('check: Выборка опустела'):
        expect(shop.empty_catalog).to_be_visible()

    with allure.step('it: Отключить фильтр'):
        shop.set_only_favorites(False)

    with allure.step('check: Оба товара снова в каталоге'):
        expect(shop.cards).to_have_count(2)

    with allure.step('check: Первый товар можно добавить повторно'):
        expect(shop.add_favorite_button(world['product']['id'])).to_be_visible()
