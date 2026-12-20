import allure
import pytest
from playwright.sync_api import expect

from shared.login import login
from shared.open_shop import open_shop

# project: QA Market
# description: academy/docs/CASES.md#17
# prio: Normal
# casegroup: Профиль
# team: Academy
# env: local


@allure.title('Профиль: границы длины и нормализация имени')
@pytest.mark.parametrize('product_count', [0], indirect=True)
def test_17(shop, world):
    DATA = {'trimmed': 'Иван Тестовый', 'name': 'А' * 100}

    open_shop(shop)
    login(shop, world)

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('it: Ввести только пробелы'):
        shop.enter_profile_name('   ')

    with allure.step('it: Нажать «Сохранить профиль»'):
        shop.save_profile()

    with allure.step('check: Показана ошибка имени'):
        expect(shop.profile_error).to_be_visible()

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('it: Ввести 101 символ'):
        shop.enter_profile_name(DATA['name'] + 'я')

    with allure.step('it: Нажать «Сохранить профиль»'):
        shop.save_profile()

    with allure.step('check: Поле отмечено ошибкой'):
        expect(shop.profile_name_input).to_have_attribute('aria-invalid', 'true')

    with allure.step('it: Оставить 100 символов'):
        shop.enter_profile_name(DATA['name'])

    with allure.step('it: Нажать «Сохранить профиль»'):
        shop.save_profile()

    with allure.step('check: Профиль сохранён'):
        expect(shop.message).to_have_text('Профиль сохранён')

    with allure.step('check: Ошибка скрыта'):
        expect(shop.profile_error).to_be_hidden()

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('check: Сохранены все 100 символов'):
        expect(shop.profile_name_input).to_have_value(DATA['name'])

    with allure.step('it: Ввести имя с пробелами по краям'):
        shop.enter_profile_name('  ' + DATA['trimmed'] + '  ')

    with allure.step('it: Нажать «Сохранить профиль»'):
        shop.save_profile()

    with allure.step('check: Профиль сохранён'):
        expect(shop.message).to_have_text('Профиль сохранён')

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('check: Имя сохранено без внешних пробелов'):
        expect(shop.profile_name_input).to_have_value(DATA['trimmed'])
