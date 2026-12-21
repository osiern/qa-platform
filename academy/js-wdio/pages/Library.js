import { browser, $, $$ } from '@wdio/globals';
import CommonPO from '../core/CommonPO.js';

class Library extends CommonPO {
    get panel() {
        return $('#library summary');
    }
    get sheet() {
        return $('#sheet');
    }
    get download() {
        return $('#export');
    }
    get result() {
        return $('#result');
    }
    get options() {
        return $$('#choices button');
    }
    get copy() {
        return $('#copy');
    }
    get chip() {
        return $('status-chip').shadow$('button');
    }
    lookupField() {
        return $('#lookup');
    }
    option(name) {
        return $('#choices').buttonText$(name);
    }
    async uploadFile(file) {
        await this.sheet.setValue(file);
    }
    openById(id) {
        return browser.url('/static/dispatch.html?set=' + id + '&view=editor&view=library');
    }
    async isolateClipboard() {
        await browser.execute(() => {
            Object.defineProperty(navigator, 'clipboard', {
                configurable: true,
                value: {
                    writeText: async (text) => {
                        window.practiceClipboard = text;
                    },
                },
            });
        });
    }
}

export default new Library();
