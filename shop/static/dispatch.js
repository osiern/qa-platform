const get = (selector) => document.querySelector(selector);
const form = get("#editor");
const fields = form.elements;
const key = "dispatch-draft-v1";
const notice = get("#notice");
const cards = get("#cards");
const log = get("tbody");
function readDraft() {
  return {
    channel: fields.channel.value,
    event: fields.event.value,
    urgent: fields.urgent.checked,
    message: fields.message.value.trim(),
  };
}
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved) {
    if (
      !["Push", "Email"].includes(saved.channel) ||
      !["paid", "ready"].includes(saved.event) ||
      typeof saved.message !== "string" ||
      typeof saved.urgent !== "boolean"
    )
      throw new Error();
    fields.channel.value = saved.channel;
    fields.event.value = saved.event;
    fields.message.value = saved.message;
    fields.urgent.checked = saved.urgent;
    notice.textContent = "Черновик восстановлен";
  }
} catch {
  localStorage.removeItem(key);
  notice.textContent = "Черновик повреждён";
}
get("#save").onclick = () => {
  localStorage.setItem(key, JSON.stringify(readDraft()));
  notice.textContent = "Черновик сохранён";
};
form.onreset = () => {
  localStorage.removeItem(key);
  fields.message.removeAttribute("aria-invalid");
  notice.textContent = "Черновик удалён";
};
function renderStage({ name, time, output }) {
  const card = get("#stage").content.firstElementChild.cloneNode(true);
  card.dataset.title = name;
  card.querySelector("strong").textContent = name;
  card.querySelector("time").textContent = time;
  const details = card.querySelector(".output");
  details.textContent = output;
  const button = card.querySelector("button");
  button.onclick = () => {
    details.hidden = !details.hidden;
    button.setAttribute("aria-expanded", String(!details.hidden));
  };
  return card;
}
form.onsubmit = async (e) => {
  e.preventDefault();
  if (form.inert) return;
  const body = readDraft();
  const length = Array.from(body.message).length;
  fields.message.setAttribute("aria-invalid", String(!length || length > 80));
  if (!length || length > 80) {
    notice.textContent = length ? "Максимум 80 символов" : "Введите сообщение";
    fields.message.focus();
    return;
  }
  form.inert = true;
  form.setAttribute("aria-busy", "true");
  notice.textContent = "Обработка…";
  cards.replaceChildren();
  get("#empty").hidden = true;
  try {
    const response = await fetch("/api/dispatch/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) throw new Error();
    const stages = await response.json();
    cards.replaceChildren(...stages.map(renderStage));
    const number = log.rows.length + 1;
    const row = log.insertRow(0);
    for (const value of [
      number,
      body.channel,
      fields.event.selectedOptions[0].textContent,
      body.urgent ? "Высокий" : "Обычный",
    ])
      row.insertCell().textContent = value;
    notice.textContent = "Готово";
  } catch {
    notice.textContent = "Ошибка запуска. Повторите попытку";
  } finally {
    form.inert = false;
    form.setAttribute("aria-busy", "false");
  }
};
