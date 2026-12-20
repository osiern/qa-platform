import allure
from playwright.sync_api import expect

from shared.open_shop import open_shop

# project: QA Market
# description: academy/docs/CASES.md#13
# prio: Normal
# casegroup: Каталог
# team: Academy
# env: local


@allure.title('Каталог: поиск по Enter после пустого результата')
def test_13(shop, world):
    open_shop(shop)

    with allure.step('it: Ввести отсутствующее название'):
        shop.enter_search(world['searchPrefix'] + ' отсутствует')

    with allure.step('it: Нажать Enter'):
        shop.submit_search_by_enter()

    with allure.step('check: Показана заглушка'):
        expect(shop.empty_catalog).to_have_text('Товары не найдены')

    with allure.step('it: Заменить запрос названием товара'):
        shop.enter_search(world['product']['name'])

    with allure.step('it: Нажать Enter'):
        shop.submit_search_by_enter()

    with allure.step('check: Найден нужный товар'):
        expect(shop.product_name(world['product']['id'])).to_have_text(world['product']['name'])

    with allure.step('check: Заглушка исчезла'):
        expect(shop.empty_catalog).to_have_count(0)
