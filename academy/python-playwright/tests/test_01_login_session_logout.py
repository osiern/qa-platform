import allure
from playwright.sync_api import expect

from shared.login import login
from shared.open_shop import open_shop

# project: QA Market
# description: academy/docs/CASES.md#01
# prio: Critical
# casegroup: Авторизация
# team: Academy
# env: local


@allure.title('Авторизация: маска пароля, сессия и выход')
def test_01(shop, world):
    open_shop(shop)

    with allure.step('it: Ввести пароль'):
        shop.enter_password(world['user']['password'])

    with allure.step('check: Пароль скрыт'):
        expect(shop.password_input).to_have_attribute('type', 'password')

    with allure.step('it: Включить «Показать пароль»'):
        shop.set_password_visible(True)

    with allure.step('check: Пароль открыт'):
        expect(shop.password_input).to_have_attribute('type', 'text')

    with allure.step('it: Скрыть пароль'):
        shop.set_password_visible(False)

    with allure.step('check: Снова включена маска'):
        expect(shop.password_input).to_have_attribute('type', 'password')

    with allure.step('check: Введённое значение сохранено'):
        expect(shop.password_input).to_have_value(world['user']['password'])
    login(shop, world)

    with allure.step('it: Открыть профиль'):
        shop.open_profile()

    with allure.step('check: В профиле отображается email пользователя'):
        expect(shop.profile_email).to_have_text(world['user']['email'])

    with allure.step('it: Обновить страницу'):
        shop.refresh()

    with allure.step('check: После обновления пользователь остаётся авторизован'):
        expect(shop.identity).to_have_text(world['user']['email'])

    with allure.step('it: Нажать «Выйти»'):
        shop.logout()

    with allure.step('check: Снова показана форма входа'):
        expect(shop.email_input).to_be_visible()

    with allure.step('check: Email исчез из шапки'):
        expect(shop.identity).to_have_count(0)
