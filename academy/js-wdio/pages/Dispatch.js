import { browser, $, $$ } from '@wdio/globals';
import { difference } from '../core/visual.js';
import CommonPO from '../core/CommonPO.js';

class Dispatch extends CommonPO {
    path = '/api/dispatch/preview';
    draftKey = 'dispatch-draft-v1';
    goTo() {
        return browser.url('/static/dispatch.html');
    }
    get fields() {
        return {
            email: () => $('[value="Email"]'),
            push: () => $('[value="Push"]'),
            event: () => $('#event'),
            message: () => $('#message'),
            urgent: () => $('[name="urgent"]'),
        };
    }
    get run() {
        return $('#run');
    }
    get notice() {
        return $('#notice');
    }
    get save() {
        return $('#save');
    }
    get reset() {
        return $('[type="reset"]');
    }
    async getRecords() {
        const headers = await this.getElementsText($$('thead th'));
        if (new Set(headers).size !== headers.length) throw new Error('Повтор заголовка');
        const records = [];
        for (const row of await this.rows) {
            const values = await this.getElementsText(row.$$('td'));
            if (values.length !== headers.length) throw new Error('Неполная строка');
            records.push(Object.fromEntries(headers.map((key, i) => [key, values[i]])));
        }
        return records;
    }
    findByRole$(role) {
        return $('[role="' + role + '"]');
    }
    async getElementFromAriaDescribedBy(field) {
        const id = await field.getAttribute('aria-describedby');
        if (!id) throw new Error('Нет связанной подсказки');
        return $('#' + id);
    }
    layout() {
        return browser.execute(() => {
            const [editor, history] = document.querySelectorAll('main section');
            return {
                stacked:
                    history.getBoundingClientRect().top >= editor.getBoundingClientRect().bottom,
                overflow: document.documentElement.scrollWidth > innerWidth,
            };
        });
    }
    async snapshot() {
        await browser.execute(async () => {
            await document.fonts.ready;
            document.activeElement.blur();
        });
        await $('h1').moveTo();
        const editor = await $('#editor');
        await editor.waitForPositionStop();
        return browser.takeElementScreenshot(editor.elementId);
    }
    async checkSnapshot(original, stage) {
        return difference(original, await this.snapshot(), stage);
    }
    get columns() {
        return $$('thead th');
    }
    get headings() {
        return $$('#cards strong');
    }
    get cards() {
        return $$('#cards article');
    }
    get rows() {
        return $$('tbody tr');
    }
    getTaskCard(name) {
        const card = () => this.findDataTitle(name);
        return {
            card,
            status: () => card().$('span'),
            dateTime: () => card().$('time'),
            output: () => card().$('button'),
            details: () => card().$('.output'),
            markup: () => card().$('.output b'),
        };
    }
    async waitForMaskToDisappear() {
        await browser.waitUntil(
            async () => (await $('#editor').getAttribute('aria-busy')) === 'false',
            { timeoutMsg: 'Обработка формы не завершилась' },
        );
    }
}
export default new Dispatch();
