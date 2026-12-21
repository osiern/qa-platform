# Как устроена практика JavaScript

[Конспект на стенде](http://127.0.0.1:8010/static/wdio-theory.html) · [Открыть файл конспекта без сервера](../../shop/static/wdio-theory.html) · [Все условия и решения](WDIO-PRACTICE.md) · [Редактор уведомлений](http://127.0.0.1:8010/static/dispatch.html)

Сначала пройди [№ 26](../js-wdio/tests/history/26-stages.spec.js) руками. Выбери Push, событие «Готов к выдаче», текст «Заказ: {status}» и высокий приоритет. Запусти обработку. Должны появиться Webhook, Template и Push. Раскрой Output последней карточки. Ожидается «status_code:200 · high · Заказ: Готов к выдаче».

Из папки academy запусти тот же сценарий в видимом Chrome.

```sh
HEADED=1 npm run test:js -- --spec js-wdio/tests/history/26-stages.spec.js
```

## Регресс сайта

Для проверки нумерации, ссылок и состава набора запусти в academy `npm run check:js`. Для полного прогона выполни `npm run test:js`. У каждого задания отдельная сессия Chrome. Смотри итог по числу файлов, так как шаги Mocha внутри одного сценария считаются отдельно. В № 13 проверяется буквальный поиск по символам % и _. В № 38 проверяется переход к фильтрам на узком экране.

| Папка | Что проверяем | Номера | Запуск из academy |
| --- | --- | --- | --- |
| [auth](../js-wdio/tests/auth/) | Авторизация, доступ и профиль | 01, 02, 12, 17, 21, 23, 33, 35 | `npm run test:js -- --suite auth` |
| [catalog](../js-wdio/tests/catalog/) | Каталог, поиск и избранное | 03, 04, 05, 13, 14, 15, 16, 22, 38 | `npm run test:js -- --suite catalog` |
| [cart](../js-wdio/tests/cart/) | Корзина и промокоды | 06, 07, 18, 19, 24, 29 | `npm run test:js -- --suite cart` |
| [orders](../js-wdio/tests/orders/) | Оформление, оплата и отмена | 08, 09, 10, 11, 20, 40 | `npm run test:js -- --suite orders` |
| [editor](../js-wdio/tests/editor/) | Форма уведомлений и черновики | 25, 30, 34, 36, 43 | `npm run test:js -- --suite editor` |
| [history](../js-wdio/tests/history/) | Этапы и журнал уведомлений | 26, 27, 28, 31, 32, 44, 45 | `npm run test:js -- --suite history` |
| [api](../js-wdio/tests/api/) | Запросы, ответы и ошибки уведомлений | 37, 39, 41, 42 | `npm run test:js -- --suite api` |
| [templates](../js-wdio/tests/templates/) | Шаблоны и Excel | 49, 50 | `npm run test:js -- --suite templates` |
| [layout](../js-wdio/tests/layout/) | Адаптивность и снимки | 47, 48 | `npm run test:js -- --suite layout` |
| [academy](../js-wdio/tests/academy/) | Задания и прогресс | 46 | `npm run test:js -- --suite academy` |

## От задачи к коду

| Хочу научиться | Где потренироваться | Что уметь объяснить |
| --- | --- | --- |
| Описывать экран через геттеры и действия | [01](WDIO-PRACTICE.md#01), [ShopPage](../js-wdio/pages/ShopPage.js) | В какой момент начинается поиск элемента |
| Готовить данные через API и чистить их после сбоя | [prepareWorld](../js-wdio/shared/prepareWorld.js), [world](../support/world.mjs), [18](WDIO-PRACTICE.md#18) | Зачем Object.assign сохраняет ссылку и зачем нужен after |
| Считать и сравнивать списки | [04](WDIO-PRACTICE.md#04), [14](WDIO-PRACTICE.md#14), [18](WDIO-PRACTICE.md#18) | Почему sort и reverse на исходном массиве могут изменить ожидания |
| Проверять обновление страницы, оплату, вкладку и iframe | [01](WDIO-PRACTICE.md#01), [07](WDIO-PRACTICE.md#07), [09](WDIO-PRACTICE.md#09), [11](WDIO-PRACTICE.md#11), [15](WDIO-PRACTICE.md#15) | В каком контексте сейчас выполняется поиск |
| Генерировать шаги из конфигурации | [12](WDIO-PRACTICE.md#12), [26](WDIO-PRACTICE.md#26), [fillFields](../js-wdio/shared/fillFields.js) | Как различить пропуск значения, false и пустую строку |
| Разделить Page Object и shared | [Dispatch](../js-wdio/pages/Dispatch.js), [dispatch](../js-wdio/shared/dispatch.js) | Почему при регистрации не нужен await |
| Проверять пустоту, пробелы, границы и исправление | [25](WDIO-PRACTICE.md#25) | Как убедиться, что бэкенд не получил ошибочный запрос |
| Собирать карточки через getTaskCard, Object.values, entries и keys | [26](WDIO-PRACTICE.md#26)–[28](WDIO-PRACTICE.md#28) | Что попадает в замыкание и сколько check появится в отчёте |
| Расширять WDIO и expect | [команды](../js-wdio/wdio/commands/index.js), [матчеры](../js-wdio/wdio/expect/index.js), [26](WDIO-PRACTICE.md#26), [30](WDIO-PRACTICE.md#30), [45](WDIO-PRACTICE.md#45) | Для чего нужны this, относительный XPath, экранирование кавычек, isNot |
| Работать с датами, временем и наследованием | [CommonPO](../js-wdio/core/CommonPO.js), [26](WDIO-PRACTICE.md#26) | Чем единица измерения отличается от формата |
| Проверять замену переменных и повторную отрисовку | [30](WDIO-PRACTICE.md#30)–[31](WDIO-PRACTICE.md#31) | Как обнаружить старое состояние и неверную область поиска |
| Искать по заголовку и соседней ячейке | [32](WDIO-PRACTICE.md#32), [45](WDIO-PRACTICE.md#45) | Как Object.fromEntries превращает строку в объект и что теряется при дубликатах |
| Использовать localStorage и browser.execute | [34](WDIO-PRACTICE.md#34)–[36](WDIO-PRACTICE.md#36) | Чем сериализация отличается от валидации |
| Перехватывать fetch, имитировать ошибку и проверять повтор | [Network](../js-wdio/core/Network.js), [37](WDIO-PRACTICE.md#37), [39](WDIO-PRACTICE.md#39) | Чем окончание запроса отличается от готовности DOM |
| Проверять контракт и сопоставлять UI с API | [41](WDIO-PRACTICE.md#41), [42](WDIO-PRACTICE.md#42), [обработчик](../../shop/dispatch.py) | Почему сравнение с тем же API не гарантирует верной бизнес-логики |
| Проверять клавиатуру, роли и подсказки | [43](WDIO-PRACTICE.md#43), [25](WDIO-PRACTICE.md#25) | Как проверить фокус и доступное имя |
| Собирать матрицу данных и проверять порядок | [44](WDIO-PRACTICE.md#44) | Почему комбинаций четыре и почему журнал идёт в обратном порядке |
| Проверять адаптивность и изменения формы по снимкам | [47](WDIO-PRACTICE.md#47), [48](WDIO-PRACTICE.md#48) | Какие дефекты нельзя найти сравнением с началом того же прогона |

## Словарь методов

- **Регистрация.** В [хуках](../js-wdio/wdio/hooks/index.js) pre, it, auto и check выполняются как шаги Mocha. before подключает расширения. Внутри shared вызовы этих функций идут синхронно.
- **Элементы.** У родительского элемента доступны методы для span, div, button, td, th, strong, label и option. Например, `card.divText$('Ответ')` ищет первое точное совпадение, `card.divText$$('Ответ', '*')` возвращает все вхождения. Пробелы элемента нормализуются. `Flow.findDataTitle('Push')` ищет по data-title.
- **Состояние.** toHaveElemExist проверяет DOM, toHaveElemVisible видимость, toHaveElemClickable доступность клика. toHaveElemArrayLengthEqual сравнивает количество. Для текста есть toHaveTextEqual и toHaveTextIncludes, для полей toHaveValueEqual и toHaveValueEmpty, для атрибутов toHaveAttributeIncludes. Повторные проверки продолжаются до пяти секунд. Вызов `toHaveTextEqual('Готово', { wait: false })` читает значение один раз.
- **Сеть.** captureRequests записывает только fetch редактора на заданный путь. getCapturedRequest возвращает последний вызов, requests — все. waitForNetworkIdle ждёт хотя бы один начатый запрос и ноль незавершённых запросов в этой записи. mockError меняет один ответ. Перезагрузка удаляет перехват.
- **Время.** getTimeDiff принимает ISO-дату и возвращает разницу с now в minutes, seconds или milliseconds. Указывай единицу явно.

## Обмен и диагностика

- [№ 49](../js-wdio/tests/templates/49-workbook.spec.js) создаёт настоящий XLSX через ExcelJS. Сервер читает его через openpyxl и отдаёт книгу с нормализованным порядком столбцов. Скачанный файл читается с диска и сверяется по всем строкам. Для импорта используй один лист, колонки «Метка» и «Сообщение», 1–20 строк с уникальными текстовыми метками до 32 символов и текстами до 64 символов. Формулы не разрешены.
- [№ 50](../js-wdio/tests/templates/50-template-flow.spec.js) проверяет создание и обновление набора, поиск, перенос переменной из Shadow DOM и копирование через подмену API буфера в изолированной вкладке. Временные наборы не предназначены для персональных данных. Их адрес доступен любому пользователю локального стенда, знающему UUID.
- [№ 48](../js-wdio/tests/layout/48-snapshot.spec.js) сохраняет исходный PNG, результат и выделенные отличающиеся пиксели в `academy/artifacts/visual/`. В № 37 записываются категории событий console.error, error и unhandledrejection в текущей вкладке.

## Границы переноса

Здесь реализованы учебные аналоги общих приёмов. Доставка и генерация текста моделируются локально. API возвращает предпросмотр, журнал существует до перезагрузки. В учебной реализации нет внешних сообщений, рабочих учётных записей, реальных CRM-сущностей и зависимостей от корпоративных сервисов.

Сравнение PNG в № 48 проверяет возврат к исходному виду в текущей сессии. Для сравнения между прогонами есть [режим эталона](WDIO-FRAMEWORK.md#эталон). Перехватчик не является глобальным наблюдателем всего сетевого трафика. Поиск findByRole$ здесь ограничен явно указанным role, вычисляемую роль нативной кнопки проверяет getComputedRole.
