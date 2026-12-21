# 50 задач на JavaScript и WebdriverIO

В каталоге academy запусти `npm run practice:js` или `npm run test:js`. Обе команды запускают один набор. Для самостоятельного решения создай `js-wdio/tests/draft.spec.js`, запусти `npm run test:js -- --spec js-wdio/tests/draft.spec.js`. Черновик без номера исключён из общего прогона.

[Выбрать папку и запустить раздел](WDIO-MAP.md). В корневом draft.spec.js импорты начинаются с ../, в файлах разделов — с ../../.

Сначала прочитай условие и опиши, какую ошибку обнаружит каждый шаг. Для магазина используй prepareWorld, openShop и ShopPage. Для уведомлений начни с openFlow и Dispatch. Регистрируй шаги без await на уровне describe. Данные world доступны внутри pre, it, auto и check. Один check проверяет один результат. После прогона сравни с решением и ответь на вопрос.

## 01

### Авторизация: маска пароля, сессия и выход

Пользователь с известным паролем. Проверь маску и показ пароля, войди, открой профиль, обнови страницу и выйди.

Проверь результат. Значение пароля сохраняется, email совпадает в профиле и шапке. После выхода видна форма входа.

Как связаны localStorage и серверная сессия? Почему setPasswordVisible принимает boolean?

[Решение](../js-wdio/tests/auth/01-login-session-logout.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/01-login-session-logout.spec.js`

## 02

### Авторизация: повторная регистрация, неверный пароль и успешный вход

Занятый email. Повтори регистрацию с другим паролем, проверь неверный пароль и войди с исходным.

Проверь результат. Регистрация отклонена, неверный пароль не открывает аккаунт, исходный пароль работает.

Что доказывает успешный вход после двух отказов?

[Решение](../js-wdio/tests/auth/02-invalid-login.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/02-invalid-login.spec.js`

## 03

### Каталог: ошибка диапазона, равные цены и обе границы

Три товара по 1234, 1334 и 1434 ₽. Введи 5000–1000, затем 1234–1234 и 1234–1334.

Проверь результат. Оба поля отмечены ошибкой, затем остаётся один товар, потом два с правильными ID.

Почему проверка счётчика не заменяет проверку состава?

[Решение](../js-wdio/tests/catalog/03-price-filter-boundary.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/03-price-filter-boundary.spec.js`

## 04

### Каталог: сортировка товаров по цене и ID в обе стороны

Четыре товара с ценами 1600, 1200, 1600 и 1400 ₽. Отсортируй по убыванию, затем по возрастанию.

Проверь результат. Цены упорядочены, при равной цене меньший ID идёт первым в обоих направлениях.

Как проверить вторую сортировку при равных ценах? Почему одних цен недостаточно?

[Решение](../js-wdio/tests/catalog/04-product-sorting.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/04-product-sorting.spec.js`

## 05

### Каталог: пагинация и сброс со второй страницы

Четыре товара. Выбери по три, перейди вперёд и назад, заполни цены и сбрось фильтры со второй страницы.

Проверь результат. Все четыре ID встретились ровно один раз, кнопки на границах недоступны, после сброса поиск пуст.

Что теряет Set? Почему важно сравнить длину с размером множества?

[Решение](../js-wdio/tests/catalog/05-catalog-pagination.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/05-catalog-pagination.spec.js`

## 06

### Заказы: пересчёт скидки и округление до копейки

Цена 123401 копейка, в корзине одна единица. Примени SAVE10, увеличь количество до трёх, оформи заказ.

Проверь результат. Скидка пересчитана, итог 333182 копейки, корзина очищена.

Чем отличается округление всей суммы от поштучного?

[Решение](../js-wdio/tests/cart/06-purchase-with-discount.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/06-purchase-with-discount.spec.js`

## 07

### Корзина: лимит остатка и синхронизация вкладок

В корзине товар с остатком 10. Введи 3, затем 11, обнови страницу. Во второй вкладке измени число на 2 и вернись в первую.

Проверь результат. После ошибки осталось 3, после обновления исходной вкладки 2 и сумма удвоилась.

Какие данные делят вкладки? Почему лучше хранить handle, чем индекс?

[Решение](../js-wdio/tests/cart/07-cart-stock-limit.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/07-cart-stock-limit.spec.js`

## 08

### Заказы: границы адреса и исправление ошибки

В корзине один товар. Попробуй адреса длиной 4 и 301, затем 300 символов.

Проверь результат. Две ошибки без создания заказа, последний адрес сохранён целиком.

Как исключить оставшуюся ошибку предыдущей попытки?

[Решение](../js-wdio/tests/orders/08-checkout-address-validation.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/08-checkout-address-validation.spec.js`

## 09

### Оплата: асинхронная оплата переводит заказ в paid

Новый заказ. Оплати и обновляй список до конечного статуса.

Проверь результат. Оплата принята, статус paid, кнопки отмены нет.

Зачем waitUntil с таймаутом? Что случится, если worker завершится до первой проверки?

[Решение](../js-wdio/tests/orders/09-async-payment.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/09-async-payment.spec.js`

## 10

### Заказы: отмена и возврат последней единицы на склад

Одна единица на складе. Купи её, проверь каталог, открой отмену, оставь заказ, затем подтверди отмену.

Проверь результат. Добавление блокируется при нуле, после отказа от отмены заказ новый, после подтверждения остаток снова 1.

Как отловить чтение старого DOM? Как проверить конкуренцию покупателей?

[Решение](../js-wdio/tests/orders/10-cancel-order.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/10-cancel-order.spec.js`

## 11

### Заказы: покупка без скидки и предпросмотр в iframe

Один товар без скидки. Оформи заказ с адресом «Дом 5», открой предпросмотр, перейди в iframe и обратно. Обнови страницу.

Проверь результат. Адрес и сумма совпадают, статус new, сумма не изменилась, корзина пуста.

Чем switchFrame отличается от switchToWindow? Как вернуть контекст при ошибке?

[Решение](../js-wdio/tests/orders/11-full-price.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/11-full-price.spec.js`

## 12

### Доступ: гостю закрыты корзина, заказы и профиль

Гость с подготовленным аккаунтом. По очереди открой корзину, заказы и профиль. Войди и открой профиль.

Проверь результат. Каждый раздел закрыт гостю, после входа виден email.

Почему forEach регистрирует шаги синхронно? Что сломает forEach(async …)?

[Решение](../js-wdio/tests/auth/12-guest-access.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/12-guest-access.spec.js`

## 13

### Каталог: поиск по Enter после пустого результата

Товар с уникальным названием. Найди отсутствующий товар через Enter, затем по очереди товары с окончаниями %1, \_1 и A1.

Проверь результат. Каждый раз видна одна нужная карточка. Символы % и \_ ищутся буквально.

Куда browser.keys отправляет клавишу? Когда нужен явный фокус?

[Решение](../js-wdio/tests/catalog/13-keyboard-search.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/13-keyboard-search.spec.js`

## 14

### Каталог: пересечение категории, цены и наличия

Создай 4 товара. У первого 1234 ₽, у второго 1200 ₽ и нулевой остаток, третий из аудио за 1200 ₽, четвёртый дороже первого. Остальные из аксессуаров. Выбери аксессуары, наличие и максимум 1234 ₽.

Проверь результат. После каждого условия остаются 3, 2 и 1 карточка. Итоговый ID совпадает с расчётом через filter и map.

Какой товар обнаружит пропуск каждого фильтра?

[Решение](../js-wdio/tests/catalog/14-combined-filters.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/14-combined-filters.spec.js`

## 15

### Каталог: просмотр товара и возврат фокуса по Escape

Найден один товар. Открой подробности, дождись загрузки фото, закрой Escape, открой ещё раз и закрой кнопкой.

Проверь результат. Название, цена, описание и alt верны, фокус вернулся на Подробнее.

Где выполняется browser.execute? Почему видимый img может быть сломан?

[Решение](../js-wdio/tests/catalog/15-details-focus.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/15-details-focus.spec.js`

## 16

### Избранное: сохранение после обновления и удаление под фильтром

Два товара одного пользователя. Добавь первый в избранное, обнови страницу, включи фильтр, удали из избранного и отключи фильтр.

Проверь результат. Сначала видна одна карточка, потом заглушка, затем обе карточки.

Чем геттер элемента полезен после перерисовки списка?

[Решение](../js-wdio/tests/catalog/16-favorites.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/16-favorites.spec.js`

## 17

### Профиль: границы длины и нормализация имени

Авторизованный пользователь. Сохрани пробелы, 101 символ, затем 100 и имя с пробелами по краям.

Проверь результат. Первые два значения отклонены, 100 символов сохраняются, внешние пробелы удалены.

Почему нормализацию проверяют после повторного открытия?

[Решение](../js-wdio/tests/auth/17-profile-boundaries.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/17-profile-boundaries.spec.js`

## 18

### Корзина: удаление одной из двух разных позиций

Два разных товара. В цикле добавь оба товара, проверь их количество, удали первый.

Проверь результат. Счётчик увеличивался после каждого клика, итог равнялся сумме цен, осталась только вторая строка.

Чем for при регистрации шагов отличается от for…of с await? Зачем начальное значение reduce?

[Решение](../js-wdio/tests/cart/18-cart-lines.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/18-cart-lines.spec.js`

## 19

### Корзина: ошибочный код отменяет прежнюю скидку

Один товар в корзине. Примени SAVE10 и замени на SAVE11, оформи заказ.

Проверь результат. Ошибка кода, полная стоимость в корзине и в заказе.

Почему проверки уведомления недостаточно для проверки скидки?

[Решение](../js-wdio/tests/cart/19-coupon-rejection.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/19-coupon-rejection.spec.js`

## 20

### Заказы: пустая выборка и восстановление отменённого заказа

Новый заказ с известной суммой. Запомни ID, отмени заказ, выбери новые, затем отменённые.

Проверь результат. Выборка новых пуста, отменённый заказ найден по ID с исходной суммой без возможности оплаты.

Чем пустая выборка отличается от пустой истории? Почему опасно брать первый элемент?

[Решение](../js-wdio/tests/orders/20-order-filter.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/20-order-filter.spec.js`

## Регресс сайта

[Магазин](http://127.0.0.1:8010/) · [Редактор](http://127.0.0.1:8010/static/dispatch.html) · [Конспект](http://127.0.0.1:8010/static/wdio-theory.html)

## 21

### Регистрация через форму и вход

Попробуй неверный email и короткий пароль, затем зарегистрируйся и войди.

Проверь результат. Регистрация отклоняет ошибку, а после создания аккаунта нужен отдельный вход.

Почему создание аккаунта не означает вход?

[Решение](../js-wdio/tests/auth/21-registration.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/21-registration.spec.js`

## 22

### Быстрые категории и сброс поиска

Найди товар, затем переключи все категории верхней панели.

Проверь результат. Меняются карточки, выбранная категория и состояние кнопок. Строка поиска очищается.

Как связаны aria-pressed, select и реальные товары?

[Решение](../js-wdio/tests/catalog/22-shortcuts.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/22-shortcuts.spec.js`

## 23

### Гостевые действия в каталоге

Попробуй добавить товар и открыть избранное без авторизации, затем войди.

Проверь результат. Магазин предлагает войти. После входа корзина и избранное пусты.

Почему важно проверить отсутствие изменений после входа?

[Решение](../js-wdio/tests/auth/23-guest-actions.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/23-guest-actions.spec.js`

## 24

### Промокод с баннера и отмена скидки

Возьми код с баннера, добавь товар, примени и убери скидку.

Проверь результат. До применения и после удаления цена полная, со скидкой списывается 90%.

Как отличить заполнение поля от применения скидки?

[Решение](../js-wdio/tests/cart/24-promo-banner.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/24-promo-banner.spec.js`

## 25

### Длина сообщения 81 и 80

Отправь 81 символ, затем 80. Перед проверкой длины испытай пустое сообщение и пробелы.

Проверь результат. Ошибка на 81. В Output ровно 80 символов. Подсказка связана с полем. Нет запросов при ошибках, после исправления один.

Как repeat помогает исключить ошибку в тестовых данных?

[Решение](../js-wdio/tests/editor/25-boundary.spec.js) · `npm run test:js -- --spec js-wdio/tests/editor/25-boundary.spec.js`

## 26

### Object.values и время этапов

Запусти приоритетный Push для выдачи. Сгенерируй по две проверки на этап и открой Output канала. Проверь исходные настройки и значения после заполнения.

Проверь результат. Три статуса Completed. Время каждого этапа внутри окна запуска с допуском 2 с. Видны код и приоритет. Выбраны Push, выдача и высокий приоритет.

Когда Mocha регистрирует check и когда появляется время ответа?

[Решение](../js-wdio/tests/history/26-stages.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/26-stages.spec.js`

## 27

### Object.entries и результаты этапов

Раскрой все три Output для Email.

Проверь результат. Webhook содержит paid. Шаблон и Email содержат подставленный статус.

Когда нужен ключ объекта вместе со значением?

[Решение](../js-wdio/tests/history/27-outputs.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/27-outputs.spec.js`

## 28

### Независимые карточки и Object.keys

Открой только Template и закрой снова.

Проверь результат. Остальные Output скрыты. После закрытия элемент остаётся в DOM.

Чем .not.toBeDisplayed отличается от .not.toExist?

[Решение](../js-wdio/tests/history/28-isolation.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/28-isolation.spec.js`

## 29

### Повторное добавление и пустая корзина

Добавь товар дважды, удали строку и попробуй оформить заказ.

Проверь результат. Была одна строка с двумя единицами. Заказ без товаров отклонён.

Почему счётчик единиц отличается от числа строк?

[Решение](../js-wdio/tests/cart/29-repeat-cart.spec.js) · `npm run test:js -- --spec js-wdio/tests/cart/29-repeat-cart.spec.js`

## 30

### Текст с разметкой и кавычками

Введи строку с тегом b и двумя видами кавычек, найди её через divText$. Повтори с двумя {status} и неизвестным {id}.

Проверь результат. Текст отображается буквально. Вложенного b нет. Заменены только оба статуса.

Как XPath обрабатывает одинарные кавычки?

[Решение](../js-wdio/tests/editor/30-literal.spec.js) · `npm run test:js -- --spec js-wdio/tests/editor/30-literal.spec.js`

## 31

### Смена канала без устаревших элементов

Запусти Email, раскрой результат, затем запусти Push.

Проверь результат. Старой карточки нет. Новый Output свёрнут. Журнал хранит обе попытки.

Что произойдёт с сохранённым DOM-элементом после replaceChildren?

[Решение](../js-wdio/tests/history/31-rerun.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/31-rerun.spec.js`

## 32

### Колонки журнала по заголовку

Запусти Email, Push и Email с разными событиями.

Проверь результат. Номера идут от 3 к 1. События соответствуют порядку запусков.

Почему индекс колонки вычисляется по заголовку?

[Решение](../js-wdio/tests/history/32-columns.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/32-columns.spec.js`

## 33

### Смена пользователя и изоляция данных

Добавь товар в корзину и избранное, смени аккаунт и вернись.

Проверь результат. Во втором аккаунте нет данных первого. При возврате корзина восстанавливается.

Какие данные хранятся на сервере отдельно для каждого пользователя?

[Решение](../js-wdio/tests/auth/33-two-users.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/33-two-users.spec.js`

## 34

### Черновик после обновления

Сохрани все четыре поля, измени текст без сохранения и обнови страницу. Сбрось форму после восстановления.

Проверь результат. Восстановлены сохранённые значения. Журнал не восстановлен. Удалён только ключ черновика.

Чем состояние формы отличается от localStorage?

[Решение](../js-wdio/tests/editor/34-draft.spec.js) · `npm run test:js -- --spec js-wdio/tests/editor/34-draft.spec.js`

## 35

### Истёкшая сессия и повторный вход

Подставь устаревшую сессию, обнови страницу и войди снова.

Проверь результат. Неверная сессия удалена, доступ к профилю закрыт до нового входа.

Когда серверная сессия может исчезнуть раньше localStorage?

[Решение](../js-wdio/tests/auth/35-expired-session.spec.js) · `npm run test:js -- --spec js-wdio/tests/auth/35-expired-session.spec.js`

## 36

### Повреждённый JSON

Подложи незавершённый JSON, обнови и запусти.

Проверь результат. Повреждение объяснено. Ключ удалён. Редактор работает.

Где выполняется browser.execute и почему нужен refresh?

[Решение](../js-wdio/tests/editor/36-bad-draft.spec.js) · `npm run test:js -- --spec js-wdio/tests/editor/36-bad-draft.spec.js`

## 37

### Контракт исходящего POST

Запиши fetch, отправь Push с пробелами по краям.

Проверь результат. Уходит один POST с обрезанным текстом и boolean. Ответ HTTP 200.

Что дополнительно проверяет перехват по сравнению с UI?

[Решение](../js-wdio/tests/api/37-payload.spec.js) · `npm run test:js -- --spec js-wdio/tests/api/37-payload.spec.js`

## 38

### Поиск из профиля и применение фильтров

Начни поиск из профиля, прими фильтр по цене, открой избранное.

Проверь результат. Показан каталог с подходящим товаром, пустое избранное не показывает остальные товары.

Как обнаружить поиск в скрытом разделе?

[Решение](../js-wdio/tests/catalog/38-search-navigation.spec.js) · `npm run test:js -- --spec js-wdio/tests/catalog/38-search-navigation.spec.js`

## 39

### Однократный mockError и повтор

Подмени только первый ответ на 503, повтори без правок. Имитируй ещё одну ошибку после успешной попытки.

Проверь результат. У ошибки нет успешной строки. Повтор отправляет те же данные и возвращает 200. Старые карточки исчезают, журнал успеха сохраняется.

Почему мок должен сработать один раз?

[Решение](../js-wdio/tests/api/39-retry.spec.js) · `npm run test:js -- --spec js-wdio/tests/api/39-retry.spec.js`

## 40

### Два заказа и отмена по номеру

Оформи два заказа, отмени первый по ID и отфильтруй новые.

Проверь результат. В новых остался только второй адрес.

Как исключить отмену первой попавшейся карточки?

[Решение](../js-wdio/tests/orders/40-two-orders.spec.js) · `npm run test:js -- --spec js-wdio/tests/orders/40-two-orders.spec.js`

## 41

### Матрица ошибок API

Обойди UI через fetch из Node и поочерёдно испорти поля. Затем выполни корректный запуск в UI.

Проверь результат. HTTP 422 указывает нужное поле. После отказов UI работает.

Почему HTTP 422 нужно проверять явно, даже если fetch не бросил ошибку?

[Решение](../js-wdio/tests/api/41-invalid-api.spec.js) · `npm run test:js -- --spec js-wdio/tests/api/41-invalid-api.spec.js`

## 42

### Сверка ответа API и интерфейса

Вызови API из Node, затем повтори те же параметры в браузере.

Проверь результат. Три этапа в верном порядке. Тексты всех Output совпадают с API.

Почему динамические даты нельзя сравнить на равенство между запросами?

[Решение](../js-wdio/tests/api/42-api-ui.spec.js) · `npm run test:js -- --spec js-wdio/tests/api/42-api-ui.spec.js`

## 43

### Клавиатура и доступность Output

Перейди с поля текста на флажок через Tab, включи пробелом, запусти и раскрой Output клавишей Enter.

Проверь результат. Фокус следует порядку формы. aria-expanded и текст подтверждают высокий приоритет.

Как проверить действие с клавиатуры без клика по кнопке?

[Решение](../js-wdio/tests/editor/43-keyboard-flow.spec.js) · `npm run test:js -- --spec js-wdio/tests/editor/43-keyboard-flow.spec.js`

## 44

### Итоговый сценарий для двух каналов

Собери матрицу каналов и событий через flatMap. Прогони четыре комбинации без перезагрузки.

Проверь результат. Каждый Output содержит нужные статус и приоритет. Журнал и сеть отражают все четыре запуска.

Какие данные можно вычислить в describe, а какие только внутри check?

[Решение](../js-wdio/tests/history/44-matrix.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/44-matrix.spec.js`

## 45

### Object.fromEntries и строки таблицы

Собери объекты из пар заголовок — значение. Отбери срочные уведомления. Найди приоритет Push в той же строке.

Проверь результат. Только строка № 2 соответствует всем четырём полям. Высокий приоритет связан с Push.

Что потеряется при повторяющихся заголовках?

[Решение](../js-wdio/tests/history/45-records.spec.js) · `npm run test:js -- --spec js-wdio/tests/history/45-records.spec.js`

## 46

### Академия и сохранение прогресса

Выбери раздел history, найди и отметь задание, обнови страницу, смени языки, открой конспект и вернись.

Проверь результат. Прогресс сохраняется. JS содержит 50 заданий, TS и Python по 20.

Как проверить миграцию прогресса между наборами разной длины?

[Решение](../js-wdio/tests/academy/46-academy.spec.js) · `npm run test:js -- --spec js-wdio/tests/academy/46-academy.spec.js`

## 47

### Смена ширины и длинный Output

Сузь окно, запусти текст без пробелов и раскрой Output. Верни широкое окно.

Проверь результат. Нет горизонтальной прокрутки. На узком экране журнал ниже формы, на широком справа. Текст сохранён.

Почему setWindowSize не гарантирует точную ширину viewport?

[Решение](../js-wdio/tests/layout/47-responsive.spec.js) · `npm run test:js -- --spec js-wdio/tests/layout/47-responsive.spec.js`

## 48

### Снимок формы до и после сброса

Сними форму, измени канал и текст, сбрось поля и сравни снимки.

Проверь результат. Изменённая форма отличается. После сброса исходный вид восстановлен.

Почему сравнение внутри одного прогона не заменяет эталон из репозитория?

[Решение](../js-wdio/tests/layout/48-snapshot.spec.js) · `npm run test:js -- --spec js-wdio/tests/layout/48-snapshot.spec.js`

## 49

### Импорт и экспорт Excel

Импортируй книгу с обратным порядком колонок, затем ложный XLSX. Скачай результат и запусти шаблон двойным щелчком.

Проверь результат. Ошибка не стирает данные. Обе строки совпадают после экспорта, обработка запущена.

Почему нужно открыть скачанную книгу и сравнить содержимое по заголовкам?

[Решение](../js-wdio/tests/templates/49-workbook.spec.js) · `npm run test:js -- --spec js-wdio/tests/templates/49-workbook.spec.js`

## 50

### API, Shadow DOM и drag-and-drop

Создай набор через API, обнови его, открой по ID, выбери шаблон, перетащи переменную, скопируй текст и запусти.

Проверь результат. Фильтр оставляет одну строку. Буфер получает шаблон, в ответе подставлен статус.

Как очистить временные данные при падении до последнего шага?

[Решение](../js-wdio/tests/templates/50-template-flow.spec.js) · `npm run test:js -- --spec js-wdio/tests/templates/50-template-flow.spec.js`

## Карта методов ShopPage

Номер ведёт к примеру вызова, в том числе через shared и другие методы страницы. Для каждого метода и геттера приведён пример использования. Начни с номера слева и проследи вызов через [ShopPage.js](../js-wdio/pages/ShopPage.js) до локатора в [модуле раздела](../js-wdio/pages/shop).

| Сценарий  | Методы и геттеры                                                                                                                                                                                                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [01](#01) | `hasSession`, `open`, `readyBody`, `enterPassword`, `passwordInput`, `setPasswordVisible`, `showPasswordCheckbox`, `enterEmail`, `emailInput`, `submitLogin`, `loginButton`, `waitForLogin`, `message`, `identity`, `openProfile`, `profileButton`, `profileEmail`, `refresh`, `logout`, `logoutButton` |
| [02](#02) | `register`, `registerButton`, `authPanel`                                                                                                                                                                                                                                                               |
| [03](#03) | `ranges`, `enterSearch`, `searchInput`, `submitSearch`, `findButton`, `waitForProductIds`, `cards`, `productIds`, `enterMinPrice`, `minPriceInput`, `enterMaxPrice`, `maxPriceInput`, `filterError`, `product`, `catalogCount`                                                                          |
| [04](#04) | `sortProductsByPriceDescending`, `sortSelect`, `productPrices`, `sortProductsByPriceAscending`                                                                                                                                                                                                          |
| [05](#05) | `selectPageSize`, `pageSizeSelect`, `previousPageButton`, `nextPage`, `nextPageButton`, `previousPage`, `pageInfo`, `resetFilters`, `resetFiltersButton`                                                                                                                                                |
| [06](#06) | `addToCart`, `addToCartButton`, `openCart`, `cartButton`, `cartRow`, `enterCoupon`, `couponInput`, `applyCoupon`, `applyCouponButton`, `discountTotal`, `changeQuantity`, `quantityInput`, `enterAddress`, `addressInput`, `submitOrder`, `checkoutButton`, `orderStatus`, `orderTotal`, `emptyCart`    |
| [07](#07) | `cartTotal`, `currentTab`, `openNewTab`, `closeTab`, `switchToTab`                                                                                                                                                                                                                                      |
| [08](#08) | `addressError`, `openOrders`, `ordersButton`, `emptyOrders`, `orderAddress`, `orderCard`                                                                                                                                                                                                                |
| [09](#09) | `payOrder`, `payOrderButton`, `waitForOrderStatus`, `refreshOrders`, `refreshOrdersButton`, `cancelOrderButton`                                                                                                                                                                                         |
| [10](#10) | `openCatalog`, `catalogButton`, `productStock`, `requestCancellation`, `cancelDialog`, `keepOrder`, `keepOrderButton`, `confirmCancellation`, `confirmCancelButton`                                                                                                                                     |
| [11](#11) | `openPreview`, `enterPreview`, `previewFrame`, `previewDialog`, `previewAddress`, `previewTotal`, `leavePreview`, `closePreview`                                                                                                                                                                        |
| [12](#12) | `cartSection`, `ordersSection`, `profileSection`                                                                                                                                                                                                                                                        |
| [13](#13) | `submitSearchByEnter`, `emptyCatalog`, `productName`                                                                                                                                                                                                                                                    |
| [14](#14) | `selectCategory`, `categorySelect`, `setOnlyInStock`, `inStockCheckbox`                                                                                                                                                                                                                                 |
| [15](#15) | `productImage`, `openProductDetails`, `productDetailsButton`, `detailsDialog`, `detailsName`, `detailsDescription`, `detailsImage`, `waitForDetailsImage`, `closeProductDetailsWithEscape`, `detailsPrice`, `closeProductDetails`, `closeDetailsButton`                                                 |
| [16](#16) | `addToFavorites`, `addFavoriteButton`, `removeFavoriteButton`, `setOnlyFavorites`, `favoritesOnlyCheckbox`, `removeFromFavorites`                                                                                                                                                                       |
| [17](#17) | `enterProfileName`, `profileNameInput`, `saveProfile`, `saveProfileButton`, `profileError`                                                                                                                                                                                                              |
| [18](#18) | `cartCount`, `removeFromCart`, `removeFromCartButton`                                                                                                                                                                                                                                                   |
| [20](#20) | `orderById`, `filterOrdersByStatus`, `orderFilterSelect`, `emptyFilteredOrders`, `orderStatusFor`, `orderTotalFor`                                                                                                                                                                                      |
| [22](#22) | `shortcut`, `waitForCategory`                                                                                                                                                                                                                                                                           |
| [23](#23) | `favoriteShortcut`                                                                                                                                                                                                                                                                                      |
| [24](#24) | `promo`                                                                                                                                                                                                                                                                                                 |
| [29](#29) | `cartRows`                                                                                                                                                                                                                                                                                              |
| [35](#35) | `expireSession`                                                                                                                                                                                                                                                                                         |
| [38](#38) | `applyFilters`, `mobileFilters`                                                                                                                                                                                                                                                                         |
| [40](#40) | `orderCards`, `orderByAddress`                                                                                                                                                                                                                                                                          |
| [46](#46) | `redirect`                                                                                                                                                                                                                                                                                              |
