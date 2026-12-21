import { browser } from '@wdio/globals';

export function installCommands() {
    browser.addCommand('waitForDisplayedAny', async function (selectors, timeout = 10000) {
        if (!selectors.length) throw new Error('Нужны селекторы');
        return this.waitUntil(
            async () => {
                for (const selector of selectors)
                    if (await this.$(selector).isDisplayed()) return selector;
                return false;
            },
            { timeout, timeoutMsg: 'Не появились элементы ' + selectors.join(', ') },
        );
    });
    browser.addCommand(
        'waitForPositionStop',
        async function (timeout = 5000) {
            await this.waitForDisplayed({ timeout });
            let previous;
            await browser.waitUntil(
                async () => {
                    const position = await browser.execute((el) => {
                        const { x, y, width, height } = el.getBoundingClientRect();
                        return [x, y, width, height].join(',');
                    }, this);
                    const stable = previous === position;
                    previous = position;
                    return stable;
                },
                { timeout, interval: 100, timeoutMsg: 'Элемент продолжает двигаться' },
            );
        },
        { attachToElement: true },
    );
    browser.addCommand('mockDate', async function (value) {
        const now = value === null ? null : new Date(value).getTime();
        if (now !== null && !Number.isFinite(now)) throw new Error('Некорректная дата');
        await this.execute((timestamp) => {
            const key = Symbol.for('academy.originalDate');
            const Original = window[key] ?? Date;
            if (timestamp === null) {
                window.Date = Original;
                delete window[key];
                return;
            }
            window[key] = Original;
            window.Date = new Proxy(Original, {
                construct(target, args, ctor) {
                    return Reflect.construct(target, args.length ? args : [timestamp], ctor);
                },
                apply() {
                    return new Original(timestamp).toString();
                },
                get(target, prop) {
                    return prop === 'now' ? () => timestamp : Reflect.get(target, prop);
                },
            });
        }, now);
    });
    for (const name of ['click', 'setValue', 'scrollIntoView']) {
        browser.overwriteCommand(
            name,
            async function (original, ...args) {
                try {
                    return await original(...args);
                } catch (error) {
                    if (error instanceof Error) error.message = '[' + name + '] ' + error.message;
                    throw error;
                }
            },
            true,
        );
    }
}
