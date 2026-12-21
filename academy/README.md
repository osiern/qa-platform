# Академия AQA: один магазин, три стека

В каждом стеке реализованы [20 общих E2E](docs/CASES.md). Номер сценария совпадает во всех трёх папках. В этих 20 сценариях каждый тест получает собственного пользователя и товары через API, а после прогона фикстура удаляет созданные данные.

## Стенд

Из `qa-platform`: `sh scripts/dc.sh up -d --build`.
Если Docker остановлен: `colima start qa-platform --cpu 2 --memory 4 --disk 20 --activate=false --ssh-config=false`.

- Магазин: http://127.0.0.1:8010/
- Академия: http://127.0.0.1:8010/static/academy.html
- [Конспект по JS и WebdriverIO из 24 глав](http://127.0.0.1:8010/static/wdio-theory.html) · [Карта приёмов](docs/WDIO-MAP.md)
- [Уведомления заказов](http://127.0.0.1:8010/static/dispatch.html) — сценарии редактора и обмена XLSX. Предпросмотр без внешней отправки. Временные наборы Redis имеют срок жизни 30 минут.
- [Регресс сайта](docs/WDIO-MAP.md) охватывает 50 JS-сценариев. После обновления пересобери web из корня проекта через `sh scripts/dc.sh up -d --build` и обнови зависимости в academy через `npm ci`.
- Ещё 20 заданий: http://127.0.0.1:8010/static/scenarios.html
- Swagger: http://127.0.0.1:8010/docs

Пользователей для ручной практики можно зарегистрировать в UI. Тесты создают свои аккаунты. Все товары, заказы и оплата учебные.

## JS + WebdriverIO

Если только начинаешь, открой [первый запуск](../shop/static/wdio-theory.html#start), повтори [тест с чистого листа](../shop/static/wdio-theory.html#first) и сравни [сценарий № 26](js-wdio/tests/history/26-stages.spec.js) с [разбором его 27 шагов](../shop/static/wdio-theory.html#walk). Для практики есть [задача на корзину с решением](../shop/static/wdio-theory.html#practice).

Node.js 22+. Из `qa-platform/academy`:

```sh
npm ci
npm run test:js
npm run practice:js
```

[Справочник по папкам и командам](docs/WDIO-MAP.md) · [Конспект для чтения без стенда](../shop/static/wdio-theory.html)

```sh
# Из academy
npm run check:js
npm run test:js -- --suite cart
npm run test:js -- --spec js-wdio/tests/history/26-stages.spec.js
```

`npm run test:js` и `npm run practice:js` запускают 50 сценариев JS. [Условия и команды для отдельных тестов](docs/WDIO-PRACTICE.md).
Один describe — один E2E. pre — подготовка, it — одно действие, auto — технический шаг, check — один expect. Как в рабочем проекте, pre/check/auto — глобальные алиасы it из `beforeSession` в `wdio.conf.js`, импортировать их не нужно. Включён `bail`: после первого упавшего шага остальные не выполняются, очистка в after выполняется.
[Устройство фреймворка, фильтры, повтор падений и визуальные эталоны](docs/WDIO-FRAMEWORK.md)

Для видимого окна: `HEADED=1 npm run test:js`. `npm run answers:js` — алиас запуска всех 50 сценариев, повторно запускать его после test:js не требуется.

## TS + Playwright Test

Из `qa-platform/academy`:

```sh
npm ci
npx playwright install chromium
npm run typecheck
npm run test:ts
```

Один test — один E2E, внутри отдельные `test.step('it: …')` и `test.step('check: …')`. После ошибки тест останавливается. Для массивов используется expect.poll, для элементов — ожидающие утверждения Playwright. У каждого теста новый browser context.
[Устройство фреймворка, фильтры, повтор падений и визуальные эталоны](docs/WDIO-FRAMEWORK.md)

Для видимого окна: `HEADED=1 npm run test:ts`. `npm run answers:ts` — алиас запуска всех 20 сценариев.

## Python + Playwright + pytest

Один раз из `qa-platform`:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.lock.txt
.venv/bin/python -m playwright install chromium
```

Затем из `qa-platform/academy/python-playwright`:

```sh
../../.venv/bin/python -m pytest
```

Одна test-функция — один E2E, шаги — `with allure.step('it: …')` и `with allure.step('check: …')`. Один check содержит один expect или assert. Это sync API: await не нужен. Новый context создаётся для каждого сценария.
[Устройство фреймворка, фильтры, повтор падений и визуальные эталоны](docs/WDIO-FRAMEWORK.md)

Для видимого окна: `HEADED=1 ../../.venv/bin/python -m pytest`.

## Backend и API + Python + pytest

Отдельный набор интеграционных тестов проверяет HTTP API и взаимодействие сервисов: PostgreSQL, Redis, Kafka, gRPC и Compose. Это не браузерный стек, и он запускается на том же локальном магазине.

Из `qa-platform` запусти стенд, затем из `academy/backend-api-tests`:

```sh
../../.venv/bin/python -m pytest
../../.venv/bin/python -m pytest -m api
../../.venv/bin/python -m pytest -m 'grpc or postgres or sql or redis or kafka'
../../.venv/bin/python -m pytest -m e2e
```

Подробный состав покрытия и команды — в [README набора](backend-api-tests/README.md).

## Page Object

Актуальные классы покрывают все разделы магазина. [Как обращаться к элементам и действиям](docs/PAGE-OBJECTS.md). В JS Page Object — один экземпляр: `import Shop from '../pages/ShopPage.js'`, элементы `Shop.identity` и `Shop.cartRow(id)`. В TS — `shop.identity` и `shop.cartRow(id)`. В Python — `shop.identity` и `shop.cart_row(id)`.

## Общие шаги

Вход, поиск своих товаров, добавление в корзину и оформление заказа вынесены в `shared/` каждого стека: `login`, `searchOwnProducts`, `addProductToCart`, `placeOrder`. Хелпер регистрирует те же шаги, что были бы в тесте. Подробности — в [PAGE-OBJECTS.md](docs/PAGE-OBJECTS.md#общие-шаги-shared).

## Отчёты и проверки

Из academy: `npm run typecheck`, `npm run report` (HTML Playwright), `npm run allure:generate`, `npm run allure:open`.
Python сохраняет Allure в academy/artifacts/allure-results/python, JS и TS — в соседних каталогах js и ts. На падении TS сохраняет screenshot и trace; Python прикладывает их к Allure и сохраняет trace в artifacts/python-traces. В Allure 3 используется Node.js, отдельная Java не нужна.

Workflow `.github/workflows/academy.yml` запускает JS, TS и Python по одному разу и сохраняет артефакты. Удалённый запуск нужно выполнить в своём GitHub-репозитории; наличие workflow не доказывает успешный CI.

## Что изучать дальше

[Кейсы и ожидаемые результаты](docs/CASES.md) · [Вопросы для собеседования](docs/INTERVIEW-E2E.md) · [Маршрут всего стека](docs/ROADMAP.md).

Набор `backend-api-tests` уже проверяет API, PostgreSQL, Redis, Kafka, gRPC и базовое состояние Compose. Нагрузочное тестирование, accessibility и проверки миграций остаются за его пределами.

Локальный запуск рассчитан на BASE_URL=http://127.0.0.1:8010 и связанные PostgreSQL/Redis из compose. Для другого стенда нужно согласованно настроить BASE_URL, DATABASE_URL и REDIS_URL. Очистка затрагивает только созданные тестом записи и сессии своего пользователя.
