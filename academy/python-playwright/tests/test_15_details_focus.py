import allure
from playwright.sync_api import expect

from shared.open_shop import open_shop
from shared.search_own_products import search_own_products

# project: QA Market
# description: academy/docs/CASES.md#15
# prio: Normal
# casegroup: Каталог
# team: Academy
# env: local


@allure.title('Каталог: просмотр товара и возврат фокуса по Escape')
def test_15(shop, world):
    open_shop(shop)
    search_own_products(shop, world)

    with allure.step('check: Фото в каталоге подписано названием товара'):
        expect(shop.product_image(world['product']['id'])).to_have_attribute('alt', world['product']['name'])

    with allure.step('it: Нажать «Подробнее»'):
        shop.open_product_details(world['product']['id'])

    with allure.step('check: Диалог открыт'):
        expect(shop.details_dialog).to_be_visible()

    with allure.step('check: Название совпадает с карточкой'):
        expect(shop.details_name).to_have_text(world['product']['name'])

    with allure.step('check: Описание совпадает с данными API'):
        expect(shop.details_description).to_have_text(world['product']['description'])

    with allure.step('check: У изображения есть название товара'):
        expect(shop.details_image).to_have_attribute('alt', world['product']['name'])

    with allure.step('check: Изображение загрузилось'):
        expect(shop.details_image).not_to_have_js_property('naturalWidth', 0)

    with allure.step('it: Нажать Escape'):
        shop.close_product_details_with_escape()

    with allure.step('check: Диалог закрыт'):
        expect(shop.details_dialog).to_be_hidden()

    with allure.step('check: Фокус вернулся на «Подробнее»'):
        expect(shop.product_details_button(world['product']['id'])).to_be_focused()

    with allure.step('it: Снова открыть подробности'):
        shop.open_product_details(world['product']['id'])

    with allure.step('check: Цена соответствует карточке'):
        price = f"{world['product']['price'] // 100:,}".replace(',', ' ')
        expect(shop.details_price).to_have_text(f'{price} ₽')

    with allure.step('it: Нажать «Закрыть»'):
        shop.close_product_details()

    with allure.step('check: Подробности скрыты'):
        expect(shop.details_dialog).to_be_hidden()
