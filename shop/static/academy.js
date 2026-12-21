const tracks = {
  js: {
    title: "JavaScript + WebdriverIO",
    folder: "js-wdio",
    start: "npm run test:js",
    cwd: "qa-platform/academy",
    setup: "npm ci",
    syntax:
      "it('Ввести email', async () => { await Shop.enterEmail(world.user.email); });\ncheck('Email виден', async () => { await expect(Shop.identity).toHaveText(world.user.email); });",
    rules:
      "В файле один describe — один E2E, оформленный по шаблону рабочего проекта: метаданные в шапке, данные сценария, общие шаги из shared/. pre, it, auto и check регистрируют отдельные шаги Mocha. После упавшего шага остальные не выполняются (bail).",
  },
  ts: {
    title: "TypeScript + Playwright Test",
    folder: "ts-playwright",
    start: "npm run typecheck\nnpm run test:ts",
    cwd: "qa-platform/academy",
    setup: "npm ci\nnpx playwright install chromium",
    syntax:
      "await test.step('it: Ввести email', async () => { await shop.enterEmail(world.user.email); });\nawait test.step('check: Email виден', async () => { await expect(shop.identity).toHaveText(world.user.email); });",
    rules:
      "В файле один test. Действия и проверки разделены test.step. Каждый check содержит один expect. У каждого E2E свой browser context; после ошибки дальнейшие шаги не исполняются.",
  },
  py: {
    title: "Python + Playwright + pytest",
    folder: "python-playwright",
    start: "../../.venv/bin/python -m pytest",
    cwd: "qa-platform/academy/python-playwright",
    setup:
      "Из qa-platform:\npython3 -m venv .venv\n.venv/bin/python -m pip install -r requirements.lock.txt\n.venv/bin/python -m playwright install chromium",
    syntax:
      "with allure.step('it: Ввести email'):\n    shop.enter_email(world['user']['email'])\nwith allure.step('check: Email виден'):\n    expect(shop.identity).to_have_text(world['user']['email'])",
    rules:
      "В файле одна test-функция pytest. Шаги оформлены with allure.step. Один check — один expect или assert. Используется sync API: await здесь не нужен.",
  },
};
let selected = "js";
let done = {};
try {
  const value = JSON.parse(localStorage.getItem("academy-progress-v2") || "{}");
  if (value && typeof value === "object" && !Array.isArray(value)) done = value;
} catch {}
function node(tag, text, cls) {
  const element = document.createElement(tag);
  if (text) element.textContent = text;
  if (cls) element.className = cls;
  return element;
}
function progressKey(key, id) {
  if (key !== "js") return key + id;
  return (
    ([
      "21",
      "22",
      "23",
      "24",
      "29",
      "33",
      "35",
      "38",
      "40",
      "46",
      "49",
      "50",
    ].includes(id)
      ? "regression50-"
      : "wdio20-") + id
  );
}
const previousCases = [
  [1, 12],
  [2, 13],
  [3, 16],
  [4],
  [5, 18],
  [6, 26],
  [7, 24],
  [8, 27],
  [9],
  [10, 30],
  [11, 29],
  [14],
  [15],
  [17],
  [19],
  [20],
  [21, 22],
  [23],
  [25],
  [28],
];
wdioCases.forEach(({ id }, index) => {
  const key = progressKey("js", id);
  if (!previousCases[index]) return;
  done[key] ??= previousCases[index].every(
    (number) => done["js" + String(number).padStart(2, "0")] === true,
  );
});
function casesFor(key) {
  return key === "js" ? wdioCases : cases;
}
function updateProgress() {
  const total = Object.keys(tracks).reduce(
    (sum, key) =>
      sum +
      casesFor(key).filter((item) => done[progressKey(key, item.id)] === true)
        .length,
    0,
  );
  document.querySelector("#progress").textContent =
    `Разобрано: ${total} / ${Object.keys(tracks).reduce((sum, key) => sum + casesFor(key).length, 0)}`;
}
function list(items) {
  const el = node("ol", null, "case-list");
  for (const text of items) el.append(node("li", text));
  return el;
}
function render() {
  const content = document.querySelector("#content");
  content.replaceChildren();
  document
    .querySelectorAll("[data-track]")
    .forEach((button) =>
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.track === selected),
      ),
    );
  updateProgress();
  if (selected === "advanced") {
    content.append(
      node("h2", "Backend и API"),
      node(
        "p",
        "Здесь собраны интеграционные автотесты на Python и pytest. Они проверяют HTTP API и работу PostgreSQL, Redis, Kafka и gRPC на локальном Docker Compose стенде.",
      ),
    );
    const card = node("article", null, "card");
    card.append(
      list([
        "HTTP / REST: статусы и схемы ответов, валидация, авторизация, каталог, корзина, заказы и Idempotency-Key.",
        "PostgreSQL: сохранение данных, ограничения, транзакции, блокировки и гонка при покупке последнего товара.",
        "Redis: сессии и корзина, типы ключей, TTL и согласованность с ответами API.",
        "gRPC: контракт Inventory, авторизация, коды ошибок и сверка остатков с PostgreSQL.",
        "Kafka: outbox, событие оплаты, обработка worker и повторная доставка.",
        "Сквозной сценарий: заказ проходит через HTTP, PostgreSQL, Redis, gRPC, Kafka и worker.",
        "Docker Compose: healthcheck, зависимости, порты, тома, service discovery и логи.",
        "Allure и GitHub Actions: отчёт по шагам и запуск набора в CI.",
      ]),
    );
    content.append(card);
    content.append(
      node("h3", "Запуск"),
      node(
        "p",
        "Из корня проекта сначала подними стенд: sh scripts/dc.sh up -d --build",
      ),
      node(
        "pre",
        "cd academy/backend-api-tests\n../../.venv/bin/python -m pytest",
      ),
    );
    const link = node("a", "Открыть Swagger");
    link.href = "/docs";
    const testsLink = node("a", "Открыть backend/API-тесты на GitHub");
    testsLink.href =
      "https://github.com/osiern/qa-platform/tree/main/academy/backend-api-tests";
    testsLink.target = "_blank";
    testsLink.rel = "noopener noreferrer";
    content.append(
      link,
      document.createTextNode(" · "),
      testsLink,
      node(
        "p",
        "Полный маршрут: academy/docs/ROADMAP.md. Дополнительные UI-сценарии — по ссылке «Ещё 20 заданий» вверху.",
      ),
    );
    return;
  }
  const track = tracks[selected];
  content.append(node("h2", track.title), node("p", track.rules));
  if (selected === "js") {
    const lesson = node("a", "Конспект JS и WDIO ↗");
    lesson.href = "/static/wdio-theory.html";
    const lab = node("a", "Открыть редактор уведомлений ↗");
    lab.href = "/static/dispatch.html";
    content.append(lesson, document.createTextNode(" · "), lab);
  }
  const pom = node("details");
  const pomFile =
    selected === "py"
      ? "python-playwright/pages/shop_page.py"
      : track.folder + "/pages/ShopPage." + (selected === "js" ? "js" : "ts");
  const pomSyntax =
    selected === "js"
      ? "await Shop.enterEmail(world.user.email);\nawait expect(Shop.identity).toHaveText(world.user.email);\nawait expect(Shop.cartRow(world.product.id)).toBeDisplayed();"
      : selected === "ts"
        ? "await shop.enterEmail(world.user.email);\nawait expect(shop.identity).toHaveText(world.user.email);\nawait expect(shop.cartRow(world.product.id)).toBeVisible();"
        : "shop.enter_email(world['user']['email'])\nexpect(shop.identity).to_have_text(world['user']['email'])\nexpect(shop.cart_row(world['product']['id'])).to_be_visible()";
  pom.append(
    node("summary", "Page Object: элементы и действия"),
    node("p", "Файл: " + pomFile),
    node(
      "p",
      "Метод выполняет действие, именованный локатор возвращает элемент для проверки. Классы покрывают авторизацию, каталог, фильтры, избранное, окно товара, корзину, заказы и профиль. Полный справочник: academy/docs/PAGE-OBJECTS.md.",
    ),
    node("pre", pomSyntax),
  );
  content.append(pom);

  const term = node("div", null, "terminal");
  term.append(
    node("strong", casesFor(selected).length + " готовых E2E"),
    node(
      "p",
      "Рабочая папка: " +
        track.cwd +
        ". Магазин должен работать на http://127.0.0.1:8010.",
    ),
    node("p", "Установка зависимостей один раз:"),
    node("pre", track.setup),
    node("p", "Запуск готовых сценариев:"),
    node("pre", track.start),
  );
  const copy = node("button", "Скопировать команду запуска", "copy");
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(track.start);
      copy.textContent = "Скопировано";
    } catch {
      copy.textContent = "Выдели команду выше";
    }
  };
  term.append(copy);
  term.append(
    node(
      "p",
      "Решения 01–" +
        casesFor(selected).length +
        " находятся в " +
        track.folder +
        "/tests/.",
    ),
  );
  content.append(term);
  const example = node("details");
  example.append(
    node("summary", "Как оформляются действия и проверки"),
    node("pre", track.syntax),
  );
  content.append(example);
  const suite = node("select", null, "case-search");
  const command = node("pre");
  if (selected === "js") {
    suite.id = "suite-filter";
    suite.setAttribute("aria-label", "Раздел регресса");
    suite.add(new Option("Все разделы", ""));
    const groups = new Map(
      wdioCases.map((item) => [item.js.split("/")[0], item.section]),
    );
    for (const [key, title] of groups)
      suite.add(new Option(title + " · " + key, key));
    command.id = "suite-command";
    content.append(suite, command);
    suite.onchange = draw;
  }
  const search = node("input", null, "case-search");
  search.type = "search";
  search.placeholder = "Номер, файл или тема";
  search.setAttribute("aria-label", "Поиск по учебным сценариям");
  content.append(search);
  const count = node("p", "", "status-line");
  count.setAttribute("role", "status");
  content.append(count);
  const container = node("div");
  content.append(container);
  function draw() {
    container.replaceChildren();
    const query = search.value.trim().toLocaleLowerCase("ru");
    command.hidden = !suite.value;
    command.textContent = suite.value
      ? track.start + " -- --suite " + suite.value
      : "";
    const visible = casesFor(selected).filter((item) => {
      if (suite.value && !item.js.startsWith(suite.value + "/")) return false;
      return [
        item.id,
        item.title,
        item.section,
        item[selected],
        item.topic,
        ...item.actions,
        ...item.expected,
      ]
        .join(" ")
        .toLocaleLowerCase("ru")
        .includes(query);
    });
    count.textContent =
      "Сценариев: " + visible.length + " из " + casesFor(selected).length;
    for (const item of visible) {
      const card = node("article", null, "card");
      const meta = node("div", null, "meta");
      const heading = node("div");
      heading.append(
        node(
          "div",
          "E2E " +
            item.id +
            (selected === "js" ? " · " + item.js.split("/")[0] : ""),
          "id",
        ),
        node("h3", item.title),
      );
      const label = node("label");
      const checkbox = node("input");
      checkbox.type = "checkbox";
      checkbox.checked = done[progressKey(selected, item.id)] === true;
      checkbox.setAttribute(
        "aria-label",
        "Я разобрал сценарий " + item.id + " на " + track.title,
      );
      checkbox.onchange = () => {
        done[progressKey(selected, item.id)] = checkbox.checked;
        try {
          localStorage.setItem("academy-progress-v2", JSON.stringify(done));
        } catch {}
        updateProgress();
      };
      label.append(checkbox, document.createTextNode(" Разобрал сам"));
      meta.append(heading, label);
      card.append(
        meta,
        node("p", "Файл: " + track.folder + "/tests/" + item[selected]),
        node("p", "Предусловия: " + item.pre),
      );
      const steps = node("details");
      steps.append(
        node("summary", "Действия пользователя (" + item.actions.length + ")"),
        list(item.actions),
      );
      card.append(steps);
      if (selected === "js") {
        const lab = node(
          "a",
          item.page === "dispatch"
            ? "Открыть редактор ↗"
            : "Открыть магазин ↗",
        );
        lab.href = item.page === "dispatch" ? "/static/dispatch.html" : "/";
        lab.target = "_blank";
        lab.rel = "noopener";
        card.append(
          lab,
          node("pre", "npm run test:js -- --spec js-wdio/tests/" + item.js),
        );
      }
      const checks = node("details");
      checks.append(
        node("summary", "Ожидаемые результаты (" + item.expected.length + ")"),
        list(item.expected),
      );
      card.append(checks);
      const topic = node("details");
      topic.append(
        node("summary", "Что уметь объяснить на собеседовании"),
        node("p", item.topic),
        node(
          "p",
          selected === "js"
            ? "Сравни решение с примером в js-wdio/tests/" + item.js + "."
            : "Объясни выбор UI-проверки, подготовку данных, ожидания и очистку. Сравни тот же номер файла на других языках. Полные пояснения: academy/docs/INTERVIEW-E2E.md.",
        ),
      );
      card.append(topic);
      container.append(card);
    }
  }
  search.oninput = draw;
  draw();
  content.append(
    node(
      "p",
      "В заданиях 01–20 сравни один и тот же номер в JS, TS и Python. Обрати внимание на подготовку данных и ожидания.",
      "notice",
    ),
  );
}
document.querySelectorAll("[data-track]").forEach(
  (button) =>
    (button.onclick = () => {
      selected = button.dataset.track;
      render();
    }),
);
render();
