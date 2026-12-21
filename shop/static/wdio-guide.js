const byId = (id) => document.getElementById(id);
const chapters = [...document.querySelectorAll("article section")];
const links = chapters.map((section) => {
  const row = document.createElement("li");
  const link = document.createElement("a");
  link.href = "#" + section.id;
  link.textContent = section.querySelector("h2").textContent;
  row.append(link);
  byId("toc").append(row);
  return link;
});
byId("lookup").oninput = (event) => {
  const query = event.target.value.trim().toLowerCase();
  chapters.forEach((section, i) => {
    links[i].parentNode.hidden = !(section.id + " " + section.textContent)
      .toLowerCase()
      .includes(query);
  });
  byId("nothing").hidden = links.some((link) => !link.parentNode.hidden);
};
let active;
function highlight() {
  const current =
    links[
      Math.max(
        0,
        chapters.findLastIndex(
          (section) => section.getBoundingClientRect().top <= 100,
        ),
      )
    ];
  if (active === current) return;
  active?.removeAttribute("aria-current");
  current.setAttribute("aria-current", "location");
  active = current;
  const nav = document.querySelector("nav");
  if (innerWidth > 860 && !nav.matches(":focus-within,:hover")) {
    nav.scrollTop = current.offsetTop - nav.clientHeight / 2;
  }
}
addEventListener("scroll", highlight, { passive: true });
highlight();

const folder = byId("folder"),
  example = byId("example");
const key = (item) => item.js.split("/")[0];
for (const [value, name] of new Map(
  wdioCases.map((item) => [key(item), item.section]),
)) {
  folder.add(new Option(value + " · " + name, value));
}
function chooseCase() {
  const item = wdioCases.find((item) => item.id === example.value);
  byId("goal").textContent = item.expected.join(" ");
  byId("single").textContent =
    "npm run test:js -- --spec js-wdio/tests/" + item.js;
  byId("group").textContent = "npm run test:js -- --suite " + folder.value;
}
function chooseFolder() {
  example.replaceChildren(
    ...wdioCases
      .filter((item) => key(item) === folder.value)
      .map((item) => new Option(item.id + " · " + item.title, item.id)),
  );
  chooseCase();
}
folder.onchange = chooseFolder;
example.onchange = chooseCase;
folder.value = "history";
chooseFolder();
example.value = "26";
chooseCase();

const phases = [
  [
    "openFlow();",
    "pre открывает страницу. Пять проверок фиксируют URL, Email, событие paid, обычный приоритет и пустую историю.",
  ],
  [
    "configure(config);",
    "Четыре действия заполняют форму. Ещё четыре шага читают её заново. Если значение потерялось, отправка ещё не началась.",
  ],
  [
    "start = Date.now();\n// runFlow() регистрирует клик и ожидание\nend = Date.now();",
    "Замеры находятся внутри двух auto. Между ними выполняются it и auto из runFlow. Вынесенный в describe замер показал бы время регистрации.",
  ],
  [
    "await expect(Flow.cards).toHaveElemArrayLengthEqual(3);",
    "Даже если все ожидаемые названия нашлись, на экране могла остаться лишняя карточка.",
  ],
  [
    "await expect(Flow.getTaskCard(name).status())\n  .toHaveTextEqual('Completed', { wait: true });",
    "Для Webhook, Template и Push зарегистрированы отдельные check. По имени упавшего шага видно, какой этап не завершился.",
  ],
  [
    "await expect(diff >= -2000 && diff <= end - start + 2000).toBe(true);",
    "Для каждой даты вычисляем end минус время этапа в миллисекундах. Две секунды допуска есть с каждой стороны интервала.",
  ],
  [
    "await channel.output().click();\n// В следующем check\nconst node = await channel.card();\nawait expect(node.divText$('status_code:200 · high', '*')).toHaveElemVisible();",
    "Клик раскрывает Push. Поиск внутри этой карточки исключает совпадение в соседнем этапе.",
  ],
];
function showPhase() {
  const [snippet, description] = phases[byId("phase").selectedIndex];
  byId("fragment").textContent = snippet;
  byId("explain").textContent = description;
}
byId("phase").onchange = showPhase;
showPhase();
for (const pre of document.querySelectorAll("pre")) {
  const button = document.createElement("button");
  button.textContent = "Копировать";
  button.onclick = async () => {
    try {
      await navigator.clipboard.writeText(pre.textContent.trim());
      button.textContent = "Скопировано";
    } catch {
      getSelection().selectAllChildren(pre);
      button.textContent = "Выделено · Ctrl/Cmd+C";
    }
    setTimeout(() => (button.textContent = "Копировать"), 2000);
  };
  pre.after(button);
}
