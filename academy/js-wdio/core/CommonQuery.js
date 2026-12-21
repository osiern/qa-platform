import CommonStorage from './CommonStorage.js';
import { $, $$ } from '@wdio/globals';
import { literal, textQuery } from './extensions.js';

export default class CommonQuery extends CommonStorage {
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
