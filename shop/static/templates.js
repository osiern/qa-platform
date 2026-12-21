const get = (id) => document.getElementById(id);
const result = get("result");
const input = get("message");
const choices = get("choices");
let items = [{ label: "Статус", message: "Заказ: {status}" }];
const path = "/api/templates";
function render() {
  choices.replaceChildren();
  const term = get("lookup").value.trim().toLowerCase();
  for (const item of items.filter((i) =>
    i.label.toLowerCase().includes(term),
  )) {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.setAttribute("role", "option");
    button.textContent = item.label;
    button.onclick = () => {
      input.value = item.message;
      result.textContent = "Выбран шаблон " + item.label;
    };
    button.ondblclick = () => get("editor").requestSubmit();
    li.append(button);
    choices.append(li);
  }
}
get("lookup").oninput = render;
function replace(data) {
  items = data.items;
  get("lookup").value = "";
  render();
  result.textContent = "Шаблонов: " + items.length;
}
render();
const params = new URL(location.href).searchParams;
const id = params.get("set");
get("library").open = params.getAll("view").includes("library");
if (id && /^[a-f0-9-]{36}$/.test(id)) {
  if (!params.has("view")) get("library").open = true;
  try {
    const response = await fetch(path + "/" + id);
    if (!response.ok) throw new Error();
    replace(await response.json());
  } catch {
    result.textContent = "Набор не найден";
  }
}
get("sheet").onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.disabled = true;
  try {
    if (!/\.xlsx$/i.test(file.name) || file.size > 256000) throw new Error();
    const response = await fetch(path + "/xlsx/import", {
      method: "POST",
      body: file,
    });
    if (!response.ok) throw new Error();
    replace(await response.json());
  } catch {
    result.textContent = "Ошибка импорта XLSX";
  } finally {
    e.target.value = "";
    e.target.disabled = false;
  }
};
get("export").onclick = async () => {
  try {
    const response = await fetch(path + "/xlsx/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    if (!response.ok) throw new Error();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(await response.blob());
    a.download = "templates.xlsx";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    result.textContent = "Файл подготовлен";
  } catch {
    result.textContent = "Ошибка экспорта";
  }
};
const token = "{status}";
const chip = document.createElement("button");
chip.textContent = token;
chip.draggable = true;
chip.style.cssText =
  "padding:10px;background:#daf4ea;border:none;border-radius:8px;cursor:grab;color:#075544;font:inherit";
chip.ondragstart = (e) => e.dataTransfer.setData("text/plain", token);
chip.onclick = () => (input.value += token);
get("library")
  .querySelector("status-chip")
  .attachShadow({ mode: "open" })
  .append(chip);
input.ondragover = (e) => e.preventDefault();
input.ondrop = (e) => {
  e.preventDefault();
  if (e.dataTransfer.getData("text/plain") === token) input.value += token;
};
get("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(input.value);
    result.textContent = "Скопировано";
  } catch {
    result.textContent = "Нет доступа к буферу";
  }
};
