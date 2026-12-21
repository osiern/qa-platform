import { browser, $, $$ } from '@wdio/globals';
import { literal, textQuery } from './extensions.js';

class CommonQuery {
    findDataTitle(value, match = '') {
        const title = literal(value);
        return $(
            '//*[' +
                (match === '*' ? 'contains(@data-title,' + title + ')' : '@data-title=' + title) +
                ']',
        );
    }
    spanText$(text, match) {
        return $('body').$(textQuery('span', text, match));
    }
    async getElementsText(elements) {
        const values = [];
        for (const element of await elements) values.push(await element.getText());
        return values;
    }
    async getColumnCellsTextByName(name) {
        const headers = await this.getElementsText($$('thead th'));
        const index = headers.indexOf(name);
        if (index < 0) throw new Error('Нет колонки ' + name);
        return this.getElementsText($$('tbody td:nth-child(' + (index + 1) + ')'));
    }
    async findCellByAnotherCellInSameRow(text, header) {
        const row = await (await $('tbody').tdText$(text)).parentElement();
        const columns = await this.getElementsText($$('thead th'));
        if (!columns.includes(header)) throw new Error('Нет колонки ' + header);
        return row.$('td:nth-child(' + (columns.indexOf(header) + 1) + ')');
    }
}

export default class CommonPO extends CommonQuery {
    getTimeDiff({ date, measurement = 'minutes', now = Date.now() }) {
        const unit = { minutes: 60000, seconds: 1000, milliseconds: 1 }[measurement];
        const timestamp = Date.parse(date);
        if (!unit || !Number.isFinite(timestamp)) throw new Error('Проверь дату и единицу времени');
        return (now - timestamp) / unit;
    }
    setLocalStorageItem(key, value) {
        return browser.execute((k, v) => localStorage.setItem(k, v), key, value);
    }
    getLocalStorageItem(key) {
        return browser.execute((k) => localStorage.getItem(k), key);
    }
    removeLocalStorageItem(key) {
        return browser.execute((k) => localStorage.removeItem(k), key);
    }
}
