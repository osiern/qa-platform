# 10 E2E для подготовки к собеседованию

Это учебная подборка тем, которые чаще всего разбирают на собеседовании AQA, а не рейтинг вопросов конкретных работодателей. Тесты оформлены по шаблону рабочего проекта fleet-autotests: метаданные в шапке, `describe('Раздел: сценарий')`, `DATA`, шаги pre/it/auto/check и общие шаги в `shared/`. Все 20 сценариев реализованы в JS, TS и Python. Команды: `npm run test:js`, `npm run test:ts` из academy; Python — `../../.venv/bin/python -m pytest` из academy/python-playwright. [Шаги и файлы всех сценариев](CASES.md).

## 01. Авторизация: вход, сохранение сессии после обновления и выход

Файл: `js-wdio/tests/auth/01-login-session-logout.spec.js`.

Что обсудить: Сессия и где она хранится (токен в localStorage, сессия в Redis); зачем проверять состояние после обновления страницы; почему выход подтверждают два факта — форма видна и email исчез; изоляция browser context между тестами.

## 02. Авторизация: неверный пароль не открывает аккаунт

Файл: `js-wdio/tests/auth/02-invalid-login.spec.js`.

Что обсудить: Негативный сценарий и отсутствие побочного эффекта; одинаковая ошибка для неверного email и пароля защищает от перебора пользователей; почему одного текста ошибки мало — нужно доказать, что вход не произошёл.

## 03. Каталог: обе границы диапазона цен включены в фильтр

Файл: `js-wdio/tests/catalog/03-price-filter-boundary.spec.js`.

Что обсудить: Классы эквивалентности и граничные значения; обе границы включены; зачем нужен товар за границей — без него «фильтр, который ничего не делает» тоже прошёл бы; рубли в поле и копейки в данных.

## 04. Каталог: сортировка в обе стороны

Файл: `js-wdio/tests/catalog/04-product-sorting.spec.js`.

В JS четыре товара, два с одинаковой ценой. В обоих направлениях сравниваем цены и ID всех карточек. При равной цене первым остаётся меньший ID. После сброса проверяем значение поля сортировки.

Что обсудить: Сравнение массивов целиком, а не первого элемента; почему сначала задаётся обратный порядок — иначе тест проходит без сортировки; ожидание стабильного результата перерисовки.

## 05. Каталог: переход между страницами без дублей и пропусков

Файл: `js-wdio/tests/catalog/05-catalog-pagination.spec.js`.

Что обсудить: Нет дублей и пропусков между страницами; первая, последняя и неполная страница; состояние кнопок Назад/Далее; почему точный набор данных создаётся через API, а не берётся со стенда.

## 06. Заказы: покупка со скидкой 10% по промокоду

Файл: `js-wdio/tests/cart/06-purchase-with-discount.spec.js`.

Что обсудить: Бизнес-критичный путь — кандидат в smoke; деньги в целых копейках и правило округления; сумма проверяется дважды — в корзине и в заказе; побочный эффект: корзина очищена после покупки.

## 07. Корзина: количество больше остатка отклоняется, корзина сохраняется

Файл: `js-wdio/tests/cart/07-cart-stock-limit.spec.js`.

Что обсудить: Серверная валидация против клиентской; ответ 409 и откат интерфейса к сохранённому значению; граница «остаток + 1»; состояние корзины в Redis переживает обновление страницы.

## 08. Заказы: адрес короче 5 символов не создаёт заказ

Файл: `js-wdio/tests/orders/08-checkout-address-validation.spec.js`.

Что обсудить: Граница 4/5 символов (следующее задание — 300/301); aria-invalid и доступность ошибок; как доказать, что действие не произошло: заказа нет, товар остался в корзине.

## 09. Оплата: асинхронная оплата переводит заказ в paid

Файл: `js-wdio/tests/orders/09-async-payment.spec.js`.

Что обсудить: Асинхронность и eventual consistency: outbox → Kafka → worker; ожидание конечного состояния вместо sleep; почему не проверяют промежуточный payment_pending; таймауты и источник флаки-тестов.

## 10. Заказы: отмена требует подтверждения и возвращает остаток

Файл: `js-wdio/tests/orders/10-cancel-order.spec.js`.

Что обсудить: Модальное окно подтверждения и отказ от действия; переходы статусов new → cancelled; проверка побочного эффекта — остаток вернулся; контрольная проверка до действия (остаток уменьшился), чтобы финальная не была пустой.

## Что объяснить на каждом тесте

- Почему это поведение проверяется через UI и что дешевле проверить на API.
- Какие данные создаёт pre и как cleanup удаляет только свои записи.
- Почему await нужен перед действиями, а sleep не заменяет ожидание результата.
- Почему селектор находится в Page Object, действие — в it, проверка — в check.
- Почему сценарий может состоять из многих it, хотя E2E в файле один.
- Как искать причину падения: данные, запрос, интерфейс, ожидание, селектор.
- Что изменится при параллельном запуске и как уникальные данные предотвращают конфликты.

Сначала попробуй написать сценарий по названию и условиям. Затем сравни с готовым решением. Начни с [покупки без скидки](WDIO-PRACTICE.md#11).

## Почему в десятке именно эти сценарии

Из прежней подборки убраны «удаление из корзины» (проверка проще остальных и не даёт новой темы) и отдельный «количество после обновления» — он вошёл в 07 вместе с серверной валидацией остатка. Добавлена асинхронная оплата (09): вопрос про ожидания без sleep и флаки-тесты задают почти всегда. В 03 диапазон расширен до двух товаров на границах и одного за ней, в 10 добавлена проверка возврата остатка.

## Сравнение стеков

| JS | TS | Python |
| --- | --- | --- |
| `auth/01-login-session-logout.spec.js` | `01-login-session-logout.spec.ts` | `test_01_login_session_logout.py` |
| `auth/02-invalid-login.spec.js` | `02-invalid-login.spec.ts` | `test_02_invalid_login.py` |
| `catalog/03-price-filter-boundary.spec.js` | `03-price-filter-boundary.spec.ts` | `test_03_price_filter_boundary.py` |
| `catalog/04-product-sorting.spec.js` | `04-product-sorting.spec.ts` | `test_04_product_sorting.py` |
| `catalog/05-catalog-pagination.spec.js` | `05-catalog-pagination.spec.ts` | `test_05_catalog_pagination.py` |
| `cart/06-purchase-with-discount.spec.js` | `06-purchase-with-discount.spec.ts` | `test_06_purchase_with_discount.py` |
| `cart/07-cart-stock-limit.spec.js` | `07-cart-stock-limit.spec.ts` | `test_07_cart_stock_limit.py` |
| `orders/08-checkout-address-validation.spec.js` | `08-checkout-address-validation.spec.ts` | `test_08_checkout_address_validation.py` |
| `orders/09-async-payment.spec.js` | `09-async-payment.spec.ts` | `test_09_async_payment.py` |
| `orders/10-cancel-order.spec.js` | `10-cancel-order.spec.ts` | `test_10_cancel_order.py` |
| `orders/11-full-price.spec.js` | `11-full-price.spec.ts` | `test_11_full_price.py` |
| `auth/12-guest-access.spec.js` | `12-guest-access.spec.ts` | `test_12_guest_access.py` |
| `catalog/13-keyboard-search.spec.js` | `13-keyboard-search.spec.ts` | `test_13_keyboard_search.py` |
| `catalog/14-combined-filters.spec.js` | `14-combined-filters.spec.ts` | `test_14_combined_filters.py` |
| `catalog/15-details-focus.spec.js` | `15-details-focus.spec.ts` | `test_15_details_focus.py` |
| `catalog/16-favorites.spec.js` | `16-favorites.spec.ts` | `test_16_favorites.py` |
| `auth/17-profile-boundaries.spec.js` | `17-profile-boundaries.spec.ts` | `test_17_profile_boundaries.py` |
| `cart/18-cart-lines.spec.js` | `18-cart-lines.spec.ts` | `test_18_cart_lines.py` |
| `cart/19-coupon-rejection.spec.js` | `19-coupon-rejection.spec.ts` | `test_19_coupon_rejection.py` |
| `orders/20-order-filter.spec.js` | `20-order-filter.spec.ts` | `test_20_order_filter.py` |

Playwright и pytest не требуют разбивать сценарий на отдельные зависимые тесты. В них один E2E остаётся одним test, шаги видны в отчёте. В WebdriverIO каждый шаг — отдельный it, поэтому включён bail. Python использует snake_case и sync API, TypeScript — async/await и Locator.

Справочник актуальных Page Object, общих шагов и синтаксиса трёх стеков: [PAGE-OBJECTS.md](PAGE-OBJECTS.md).
