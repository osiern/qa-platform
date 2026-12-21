# Как устроен учебный фреймворк WebdriverIO

Начни с [оплаты заказа № 09](../js-wdio/tests/orders/09-async-payment.spec.js). Открой терминал в `qa-platform/academy`. Для просмотра списка достаточно `npm ci`. Для запуска подними [магазин и его сервисы](../README.md).

## Выбор сценариев

```sh
QA_TAG=payment npm run select:js -- --list
QA_PRIO=Blocker,Critical QA_ENV=local npm run select:js -- --list
QA_TAG=orders QA_WORKERS=2 npm run select:js
npm run diff:js -- --list
npm run failed:js -- --list
```

Убери `-- --list`, чтобы запустить выбранные файлы. Обычная команда `npm run test:js` по-прежнему запускает весь набор. Один сценарий можно передать напрямую через `npm run test:js -- --spec js-wdio/tests/orders/09-async-payment.spec.js`.

[Фильтр](../js-wdio/config/select.js) читает комментарии `prio`, `env` и `tags`. Имя раздела тоже считается тегом. Значения через запятую внутри одного фильтра объединяются по «или», разные фильтры по «и». Регистр важен. У № 09 есть теги orders, payment и async. Если список пуст, браузер не запускается.

`diff:js` сравнивает рабочее дерево с HEAD, включая новые файлы. Для другой точки отсчёта задай `QA_DIFF` с именем ветки или хешем. Изменение импортируемого хелпера выбирает связанные сценарии по статическим импортам. Изменение приложения, общего конфига или неизвестного файла включает весь набор. Markdown пропускается. Для динамически вычисляемых путей запускай полный регресс.

## От сценария до браузера

1. [prepareWorld](../js-wdio/shared/prepareWorld.js) возвращает пустой объект сразу. Шаг pre заполняет его через [фабрику данных](../support/world.mjs). Она вызывает [API пользователей и товаров](../support/api/shop.mjs). После сценария after удаляет созданные записи. Каждый запуск получает уникальные данные.
2. [login](../js-wdio/shared/login.js) регистрирует действия и проверку. Внутри шага Shop.enterEmail обращается к геттеру из [Auth](../js-wdio/pages/shop/Auth.js).
3. [ShopPage](../js-wdio/pages/ShopPage.js) собирает один объект из модулей Auth, [Catalog](../js-wdio/pages/shop/Catalog.js), [Cart](../js-wdio/pages/shop/Cart.js) и [Orders](../js-wdio/pages/shop/Orders.js). Каждый модуль принимает базовый класс и возвращает подкласс со своими методами. Поиск по таблицам находится в [CommonQuery](../js-wdio/core/CommonQuery.js), работа с хранилищем в [CommonStorage](../js-wdio/core/CommonStorage.js), время в [CommonPO](../js-wdio/core/CommonPO.js).
4. После оплаты Orders.waitForOrderStatus обновляет список до конечного статуса. В [№ 39](../js-wdio/tests/api/39-retry.spec.js) ожидание другое. Запись включается до отправки, а waitForNetworkIdle(2) ждёт двух начатых попыток и отсутствия активных запросов выбранного пути. Итоговый статус и содержимое проверяются отдельно.

## Расширения и диагностика

[Хуки](../js-wdio/wdio/hooks/index.js) регистрируют шаги Mocha и подключают [команды](../js-wdio/wdio/commands/index.js) и [матчеры](../js-wdio/wdio/expect/index.js). В [№ 48](../js-wdio/tests/layout/48-snapshot.spec.js) форма должна перестать двигаться перед снимком. Команда waitForPositionStop сравнивает два последовательных измерения. Для альтернативных состояний browser.waitForDisplayedAny принимает массив селекторов и возвращает первый видимый. browser.mockDate принимает дату в ISO или миллисекунды, действует в текущем документе и сбрасывается через browser.mockDate(null). Время сервера и таймеры продолжают идти.

При падении шага смотри Allure и `artifacts/wdio/<id прогона>/<id ошибки>/`. Файл failure.json содержит шаг, стек, доступный адрес без параметров и события подключённых перехватчиков. Снимок screen.png доступен при живой браузерной сессии. Если браузер не стартовал, смотри лог процесса. После завершения `npm run failed:js` берёт из `artifacts/wdio/failed.json` файлы последнего прогона и начинает их с подготовки. Каждый завершённый прогон обновляет этот список.

## Настройки

[Параметры запуска](../js-wdio/config/env.js) и [настройки Chrome](../js-wdio/config/browsers.js) отделены от [путей](../js-wdio/config/paths.js). По умолчанию работает один воркер. Можно выбрать от 1 до 8 через QA_WORKERS. Для визуальной отладки задай HEADED=1 и SLOW_MO=150. BASE_URL задаёт адрес приложения для UI и API. DATABASE_URL и REDIS_URL должны вести на тот же учебный стенд, поскольку после сценария выполняется очистка данных.

## Эталон

Без QA_VISUAL № 48 сравнивает исходную форму, изменённую и сброшенную в одной сессии. Для сравнения между прогонами на одной ОС с одинаковыми Chrome, размером окна и шрифтами выполни команды по очереди, просмотрев эталон перед вторым запуском.

```sh
QA_VISUAL=record npm run test:js -- --spec js-wdio/tests/layout/48-snapshot.spec.js
QA_VISUAL=compare npm run test:js -- --spec js-wdio/tests/layout/48-snapshot.spec.js
```

Первая команда создаёт `js-wdio/baselines/editor.png` и отказывается перезаписывать существующий файл. Вторая требует сохранённый PNG. В `artifacts/visual/<id прогона>/` смотри before, after и diff. При разных размерах изображений сохраняются обе исходные картинки.
