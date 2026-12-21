import { browser } from '@wdio/globals';
import { Key } from 'webdriverio';
import _ from 'lodash';

// На этапе describe выбираем ветку. Доступ к браузеру откладываем до it.
export default function fillFields(fields) {
    for (const field of fields) {
        const {
            name,
            radio,
            input,
            value,
            select,
            checkbox,
            toggle,
            dragFrom,
            dropdown,
            option,
            tag,
        } = field;
        const label = field.change ? name : name + ' — ' + String(field.isChecked ?? value ?? '');
        if (radio)
            it('Выбрать ' + name, async () => {
                await radio().click();
            });
        else if (dragFrom)
            it('Перетащить ' + name, async () => {
                await dragFrom().dragAndDrop(await input(), { duration: 500 });
            });
        else if (checkbox || toggle)
            it('Установить ' + label, async () => {
                const control = (checkbox ?? toggle)();
                if ((await control.isSelected()) !== (field.isChecked ?? value))
                    await control.click();
            });
        else if (dropdown) {
            it('Найти вариант ' + label, async () => {
                await dropdown().setValue(field.inputValue ?? value);
            });
            it('Выбрать вариант ' + label, async () => {
                const item = await option(value);
                await item.waitForClickable();
                await item.click();
            });
        } else if (select)
            it('Выбрать ' + label, async () => {
                const target = select();
                let next = value;
                if (field.change) {
                    const current = await target.getValue();
                    const values = [];
                    for (const item of await target.$$('option'))
                        values.push(await item.getAttribute('value'));
                    next = _.sample(values.filter((v) => v !== current));
                    if (next === undefined) throw new Error('Нет другого варианта ' + name);
                }
                await target.selectByAttribute('value', next);
            });
        else if (input || tag)
            it('Заполнить ' + name, async () => {
                const target = (input ?? tag)();
                if (field.scroll || tag) await target.scrollIntoView();
                const content = field.json ? JSON.stringify(value) : value;
                if (field.clear || content === '' || field.cycle) await target.clearValue();
                if (field.cycle || field.useKeys) {
                    await target.click();
                    for (const part of _.chunk([...content], 10)) await browser.keys(part);
                    if (tag) await browser.keys(Key.Enter);
                } else if (content !== '') await target.setValue(content);
            });
        else throw new Error('Нет способа заполнить ' + name);
    }
}
