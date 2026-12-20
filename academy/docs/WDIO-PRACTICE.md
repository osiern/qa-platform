# 20 задач на JavaScript и WebdriverIO

В каталоге academy запусти `npm run practice:js` или `npm run test:js`. Обе команды запускают один набор. Для самостоятельного решения создай `js-wdio/tests/draft.spec.js`, запусти `npm run test:js -- --spec js-wdio/tests/draft.spec.js`. Черновик без номера исключён из общего прогона.

Сначала прочитай условие и опиши, какую ошибку обнаружит каждый шаг. Затем напиши решение через prepareWorld, openShop и ShopPage. Регистрируй шаги без await на уровне describe. Данные world доступны внутри pre, it, auto и check. Один check проверяет один результат. После прогона сравни с решением и ответь на вопрос.

## 01

### Авторизация: маска пароля, сессия и выход

Пользователь с известным паролем. Проверь маску и показ пароля, войди, открой профиль, обнови страницу и выйди.

Проверь результат. Значение пароля сохраняется, email совпадает в профиле и шапке. После выхода видна форма входа.

Как связаны localStorage и серверная сессия? Почему setPasswordVisible принимает boolean?

[Решение](../js-wdio/tests/01-login-session-logout.spec.js) · `npm run test:js -- --spec js-wdio/tests/01-login-session-logout.spec.js`

## 02

### Авторизация: повторная регистрация, неверный пароль и успешный вход

Занятый email. Повтори регистрацию с другим паролем, проверь неверный пароль и войди с исходным.

Проверь результат. Регистрация отклонена, неверный пароль не открывает аккаунт, исходный пароль работает.

Что доказывает успешный вход после двух отказов?

[Решение](../js-wdio/tests/02-invalid-login.spec.js) · `npm run test:js -- --spec js-wdio/tests/02-invalid-login.spec.js`

## 03

### Каталог: ошибка диапазона, равные цены и обе границы

Три товара по 1234, 1334 и 1434 ₽. Введи 5000–1000, затем 1234–1234 и 1234–1334.

Проверь результат. Оба поля отмечены ошибкой, затем остаётся один товар, потом два с правильными ID.

Почему проверка счётчика не заменяет проверку состава?

[Решение](../js-wdio/tests/03-price-filter-boundary.spec.js) · `npm run test:js -- --spec js-wdio/tests/03-price-filter-boundary.spec.js`

## 04

### Каталог: сортировка товаров по возрастанию цены

Три разных цены. Отсортируй по убыванию, затем по возрастанию.

Проверь результат. Порядок ID и цен верен в обоих направлениях.

Зачем копировать массив перед sort? Когда допустим Promise.all для чтения цен и почему every на пустом массиве даст true?

[Решение](../js-wdio/tests/04-product-sorting.spec.js) · `npm run test:js -- --spec js-wdio/tests/04-product-sorting.spec.js`

## 05

### Каталог: пагинация и сброс со второй страницы

Четыре товара. Выбери по три, перейди вперёд и назад, сбрось фильтры со второй страницы.

Проверь результат. Все четыре ID встретились ровно один раз, кнопки на границах недоступны, после сброса поиск пуст.

Что теряет Set? Почему важно сравнить длину с размером множества?

[Решение](../js-wdio/tests/05-catalog-pagination.spec.js) · `npm run test:js -- --spec js-wdio/tests/05-catalog-pagination.spec.js`

## 06

### Заказы: пересчёт скидки и округление до копейки

Цена 123401 копейка, в корзине одна единица. Примени SAVE10, увеличь количество до трёх, оформи заказ.

Проверь результат. Скидка пересчитана, итог 333182 копейки, корзина очищена.

Чем отличается округление всей суммы от поштучного?

[Решение](../js-wdio/tests/06-purchase-with-discount.spec.js) · `npm run test:js -- --spec js-wdio/tests/06-purchase-with-discount.spec.js`

## 07

### Корзина: лимит остатка и синхронизация вкладок

В корзине товар с остатком 10. Введи 3, затем 11, обнови страницу. Во второй вкладке измени число на 2 и вернись в первую.

Проверь результат. После ошибки осталось 3, после обновления исходной вкладки 2 и сумма удвоилась.

Какие данные делят вкладки? Почему лучше хранить handle, чем индекс?

[Решение](../js-wdio/tests/07-cart-stock-limit.spec.js) · `npm run test:js -- --spec js-wdio/tests/07-cart-stock-limit.spec.js`

## 08

### Заказы: границы адреса и исправление ошибки

В корзине один товар. Попробуй адреса длиной 4 и 301, затем 300 символов.

Проверь результат. Две ошибки без создания заказа, последний адрес сохранён целиком.

Как исключить оставшуюся ошибку предыдущей попытки?

[Решение](../js-wdio/tests/08-checkout-address-validation.spec.js) · `npm run test:js -- --spec js-wdio/tests/08-checkout-address-validation.spec.js`

## 09

### Оплата: асинхронная оплата переводит заказ в paid

Новый заказ. Оплати и обновляй список до конечного статуса.

Проверь результат. Оплата принята, статус paid, кнопки отмены нет.

Зачем waitUntil с таймаутом? Что случится, если worker завершится до первой проверки?

[Решение](../js-wdio/tests/09-async-payment.spec.js) · `npm run test:js -- --spec js-wdio/tests/09-async-payment.spec.js`

## 10

### Заказы: отмена и возврат последней единицы на склад

Одна единица на складе. Купи её, проверь каталог, открой отмену, оставь заказ, затем подтверди отмену.

Проверь результат. Добавление блокируется при нуле, после отказа от отмены заказ новый, после подтверждения остаток снова 1.

Как отловить чтение старого DOM? Как проверить конкуренцию покупателей?

[Решение](../js-wdio/tests/10-cancel-order.spec.js) · `npm run test:js -- --spec js-wdio/tests/10-cancel-order.spec.js`

## 11

### Заказы: покупка без скидки и предпросмотр в iframe

Один товар без скидки. Оформи заказ с адресом «Дом 5», открой предпросмотр, перейди в iframe и обратно. Обнови страницу.

Проверь результат. Адрес и сумма совпадают, статус new, сумма не изменилась, корзина пуста.

Чем switchFrame отличается от switchToWindow? Как вернуть контекст при ошибке?

[Решение](../js-wdio/tests/11-full-price.spec.js) · `npm run test:js -- --spec js-wdio/tests/11-full-price.spec.js`

## 12

### Доступ: гостю закрыты корзина, заказы и профиль

Гость с подготовленным аккаунтом. По очереди открой корзину, заказы и профиль. Войди и открой профиль.

Проверь результат. Каждый раздел закрыт гостю, после входа виден email.

Почему forEach регистрирует шаги синхронно? Что сломает forEach(async …)?

[Решение](../js-wdio/tests/12-guest-access.spec.js) · `npm run test:js -- --spec js-wdio/tests/12-guest-access.spec.js`

## 13

### Каталог: поиск по Enter после пустого результата

Товар с уникальным названием. Найди отсутствующий товар через Enter, затем существующий.

Проверь результат. Заглушку сменила карточка с нужным названием.

Куда browser.keys отправляет клавишу? Когда нужен явный фокус?

[Решение](../js-wdio/tests/13-keyboard-search.spec.js) · `npm run test:js -- --spec js-wdio/tests/13-keyboard-search.spec.js`

## 14

### Каталог: пересечение категории, цены и наличия

Создай 4 товара. У первого 1234 ₽, у второго 1200 ₽ и нулевой остаток, третий из аудио за 1200 ₽, четвёртый дороже первого. Остальные из аксессуаров. Выбери аксессуары, наличие и максимум 1234 ₽.

Проверь результат. После каждого условия остаются 3, 2 и 1 карточка. Итоговый ID совпадает с расчётом через filter и map.

Какой товар обнаружит пропуск каждого фильтра?

[Решение](../js-wdio/tests/14-combined-filters.spec.js) · `npm run test:js -- --spec js-wdio/tests/14-combined-filters.spec.js`

## 15

### Каталог: просмотр товара и возврат фокуса по Escape

Найден один товар. Открой подробности, дождись загрузки фото, закрой Escape, открой ещё раз и закрой кнопкой.

Проверь результат. Название, цена, описание и alt верны, фокус вернулся на Подробнее.

Где выполняется browser.execute? Почему видимый img может быть сломан?

[Решение](../js-wdio/tests/15-details-focus.spec.js) · `npm run test:js -- --spec js-wdio/tests/15-details-focus.spec.js`

## 16

### Избранное: сохранение после обновления и удаление под фильтром

Два товара одного пользователя. Добавь первый в избранное, обнови страницу, включи фильтр, удали из избранного и отключи фильтр.

Проверь результат. Сначала видна одна карточка, потом заглушка, затем обе карточки.

Чем геттер элемента полезен после перерисовки списка?

[Решение](../js-wdio/tests/16-favorites.spec.js) · `npm run test:js -- --spec js-wdio/tests/16-favorites.spec.js`

## 17

### Профиль: границы длины и нормализация имени

Авторизованный пользователь. Сохрани пробелы, 101 символ, затем 100 и имя с пробелами по краям.

Проверь результат. Первые два значения отклонены, 100 символов сохраняются, внешние пробелы удалены.

Почему нормализацию проверяют после повторного открытия?

[Решение](../js-wdio/tests/17-profile-boundaries.spec.js) · `npm run test:js -- --spec js-wdio/tests/17-profile-boundaries.spec.js`

## 18

### Корзина: удаление одной из двух разных позиций

Два разных товара. В цикле добавь оба товара, проверь их количество, удали первый.

Проверь результат. Счётчик увеличивался после каждого клика, итог равнялся сумме цен, осталась только вторая строка.

Чем for при регистрации шагов отличается от for…of с await? Зачем начальное значение reduce?

[Решение](../js-wdio/tests/18-cart-lines.spec.js) · `npm run test:js -- --spec js-wdio/tests/18-cart-lines.spec.js`

## 19

### Корзина: ошибочный код отменяет прежнюю скидку

Один товар в корзине. Примени SAVE10 и замени на SAVE11, оформи заказ.

Проверь результат. Ошибка кода, полная стоимость в корзине и в заказе.

Почему проверки уведомления недостаточно для проверки скидки?

[Решение](../js-wdio/tests/19-coupon-rejection.spec.js) · `npm run test:js -- --spec js-wdio/tests/19-coupon-rejection.spec.js`

## 20

### Заказы: пустая выборка и восстановление отменённого заказа

Новый заказ с известной суммой. Запомни ID, отмени заказ, выбери новые, затем отменённые.

Проверь результат. Выборка новых пуста, отменённый заказ найден по ID с исходной суммой без возможности оплаты.

Чем пустая выборка отличается от пустой истории? Почему опасно брать первый элемент?

[Решение](../js-wdio/tests/20-order-filter.spec.js) · `npm run test:js -- --spec js-wdio/tests/20-order-filter.spec.js`

## Карта методов ShopPage

Номер ведёт к примеру вызова, в том числе через shared и другие методы страницы. Для каждого метода указан первый сценарий, в котором он выполнялся.

| Сценарий  | Методы и геттеры                                                                                                                                                                                                                                                                                     |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01](#01) | `open`, `readyBody`, `enterPassword`, `passwordInput`, `setPasswordVisible`, `showPasswordCheckbox`, `enterEmail`, `emailInput`, `submitLogin`, `loginButton`, `waitForLogin`, `message`, `identity`, `openProfile`, `profileButton`, `profileEmail`, `refresh`, `logout`, `logoutButton`            |
| [02](#02) | `register`, `registerButton`, `authPanel`                                                                                                                                                                                                                                                            |
| [03](#03) | `enterSearch`, `searchInput`, `submitSearch`, `findButton`, `waitForProductIds`, `productCount`, `cards`, `productIds`, `enterMinPrice`, `minPriceInput`, `enterMaxPrice`, `maxPriceInput`, `filterError`, `product`, `catalogCount`                                                                 |
| [04](#04) | `sortProductsByPriceDescending`, `sortSelect`, `productPrices`, `sortProductsByPriceAscending`                                                                                                                                                                                                       |
| [05](#05) | `selectPageSize`, `pageSizeSelect`, `previousPageButton`, `nextPage`, `nextPageButton`, `previousPage`, `pageInfo`, `resetFilters`, `resetFiltersButton`                                                                                                                                             |
| [06](#06) | `addToCart`, `addToCartButton`, `openCart`, `cartButton`, `cartRow`, `enterCoupon`, `couponInput`, `applyCoupon`, `applyCouponButton`, `discountTotal`, `changeQuantity`, `quantityInput`, `enterAddress`, `addressInput`, `submitOrder`, `checkoutButton`, `orderStatus`, `orderTotal`, `emptyCart` |
| [07](#07) | `cartTotal`, `currentTab`, `openNewTab`, `closeTab`, `switchToTab`                                                                                                                                                                                                                                   |
| [08](#08) | `addressError`, `openOrders`, `ordersButton`, `emptyOrders`, `orderAddress`, `orderCard`                                                                                                                                                                                                             |
| [09](#09) | `payOrder`, `payOrderButton`, `waitForOrderStatus`, `refreshOrders`, `refreshOrdersButton`, `cancelOrderButton`                                                                                                                                                                                      |
| [10](#10) | `openCatalog`, `catalogButton`, `productStock`, `requestCancellation`, `cancelDialog`, `keepOrder`, `keepOrderButton`, `confirmCancellation`, `confirmCancelButton`                                                                                                                                  |
| [11](#11) | `openPreview`, `enterPreview`, `previewFrame`, `previewDialog`, `previewAddress`, `previewTotal`, `leavePreview`, `closePreview`                                                                                                                                                                     |
| [12](#12) | `cartSection`, `ordersSection`, `profileSection`                                                                                                                                                                                                                                                     |
| [13](#13) | `submitSearchByEnter`, `emptyCatalog`, `productName`                                                                                                                                                                                                                                                 |
| [14](#14) | `selectCategory`, `categorySelect`, `setOnlyInStock`, `inStockCheckbox`                                                                                                                                                                                                                              |
| [15](#15) | `productImage`, `openProductDetails`, `productDetailsButton`, `detailsDialog`, `detailsName`, `detailsDescription`, `detailsImage`, `waitForDetailsImage`, `closeProductDetailsWithEscape`, `detailsPrice`, `closeProductDetails`, `closeDetailsButton`                                              |
| [16](#16) | `addToFavorites`, `addFavoriteButton`, `removeFavoriteButton`, `setOnlyFavorites`, `favoritesOnlyCheckbox`, `removeFromFavorites`                                                                                                                                                                    |
| [17](#17) | `enterProfileName`, `profileNameInput`, `saveProfile`, `saveProfileButton`, `profileError`                                                                                                                                                                                                           |
| [18](#18) | `cartCount`, `removeFromCart`, `removeFromCartButton`                                                                                                                                                                                                                                                |
| [20](#20) | `orderById`, `filterOrdersByStatus`, `orderFilterSelect`, `emptyFilteredOrders`, `orderStatusFor`, `orderTotalFor`                                                                                                                                                                                   |
