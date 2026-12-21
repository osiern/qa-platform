import { readAttributes } from './collection.js';
import { isDeepStrictEqual } from 'node:util';
import { browser, expect } from '@wdio/globals';

// XPath не поддерживает экранирование кавычек обратным слешем.
export function literal(text) {
    const parts = String(text).split("'");
    return parts.length === 1
        ? "'" + text + "'"
        : 'concat(' + parts.map((part) => "'" + part + "'").join(`,"'",`) + ')';
}
export function textQuery(tag, text, match = '') {
    const value = literal(text);
    return (
        './/' +
        tag +
        '[' +
        (match === '*'
            ? 'contains(normalize-space(.),' + value + ')'
            : 'normalize-space(.)=' + value) +
        ']'
    );
}

function matcher(read, compare = (actual, expected) => actual === expected) {
    return async function (received, expected, { wait = true } = {}) {
        let actual;
        const sample = async () => {
            actual = await read(await received);
            return compare(actual, expected) !== this.isNot;
        };
        const describe = () =>
            this.utils.matcherHint(this.name || 'check') +
            '\nОжидалось ' +
            (this.isNot ? 'не ' : '') +
            this.utils.printExpected(expected ?? true) +
            ', получено ' +
            this.utils.printReceived(actual);
        if (wait) {
            await browser.waitUntil(sample, { timeout: 5000, interval: 100 }).catch((error) => {
                throw new Error(describe() + '\n' + error.message, { cause: error });
            });
        } else await sample();
        return { pass: compare(actual, expected), message: describe };
    };
}
export function installExtensions() {
    for (const tag of 'span div p a button label td th dt li strong b small dd legend summary option h1 h2'.split(
        ' ',
    )) {
        for (const suffix of ['$', '$$']) {
            browser.addCommand(
                tag + 'Text' + suffix,
                function (text, match) {
                    return this[suffix](textQuery(tag, text, match));
                },
                { attachToElement: true },
            );
        }
    }
    const includes = (actual, expected) => actual?.includes(expected) ?? false;
    const starts = (s, v) => s?.startsWith(v) ?? false;
    const ends = (s, v) => s?.endsWith(v) ?? false;
    const matches = (s, re) => typeof s === 'string' && new RegExp(re).test(s);
    const above = (n, min) => n > min;
    const atLeast = (n, min) => n >= min;
    const between = (n, [min, max]) => n >= min && n <= max;
    const each = (values, expected) => expected.every((item) => values.includes(item));
    const substring = (values, text) => values.some((s) => includes(s, text));
    const number = (s) => (String(s).trim() === '' ? NaN : Number(s));
    const text = (el) => el.getText();
    const value = (el) => el.getValue();
    const url = (b) => b.getUrl();
    const attr = (el, key) => el.getAttribute(key);
    const prop = (el, key) => el.getProperty(key);
    const location = (el, axis) => el.getLocation(axis);
    const param = async (b, key) => new URL(await b.getUrl()).searchParams.get(key);
    const fresh = (els) => (els.selector ? els.parent.$$(els.selector) : els);
    const list = (read) => async (els) => {
        const values = [];
        for (const el of await fresh(els)) values.push(await read(el));
        return values;
    };
    const texts = list(text);
    const length = async (els) => (await fresh(els)).length;
    // Матчеры с отдельным именем атрибута, свойства, параметра или координаты.
    function named(read, compare) {
        return function (el, key, expected, opts) {
            return matcher((item) => read(item, key), compare).call(this, el, expected, opts);
        };
    }
    const attributes = readAttributes;
    expect.extend({
        toHaveElemVisible: matcher((el) => el.isDisplayed(), Boolean),
        toHaveElemClickable: matcher((el) => el.isClickable(), Boolean),
        toHaveElemSelected: matcher((el) => el.isSelected(), Boolean),
        toHaveElemExist: matcher((el) => el.isExisting(), Boolean),
        toHaveElemEnabled: matcher((el) => el.isEnabled(), Boolean),
        toHaveElemArrayLengthEqual: matcher(length),
        toHaveElemArrayLengthAbove: matcher(length, above),
        toHaveElemArrayLengthAboveOrEqual: matcher(length, atLeast),
        toHaveTextEqual: matcher(text),
        toHaveTextIncludes: matcher(text, includes),
        toHaveTextMatch: matcher(text, matches),
        toHaveTextStartsWith: matcher(text, starts),
        toHaveTextEmpty: matcher(text, (s) => s === ''),
        toHaveTextNumberAboveOrEqual: matcher(async (el) => number(await text(el)), atLeast),
        toHaveTextArrayEqual: matcher(texts, isDeepStrictEqual),
        toHaveTextArrayIncludes: matcher(texts, includes),
        toHaveTextArrayIncludesEach: matcher(texts, each),
        toHaveTextArrayIncludesString: matcher(texts, substring),
        toHaveTextArrayIncludesMatch: matcher(texts, (values, re) =>
            values.some((s) => matches(s, re)),
        ),
        toHaveValueEqual: matcher(value),
        toHaveValueEmpty: matcher(value, (s) => s === ''),
        toHaveValueStartsWith: matcher(value, starts),
        toHaveValueIncludes: matcher(value, includes),
        toHaveValueMatch: matcher(value, matches),
        toHaveValueArrayEqual: matcher(list(value), isDeepStrictEqual),
        toHaveValueNumberEqual: matcher(async (el) => number(await value(el))),
        toHaveValueNumberBetweenOrEqual: matcher(async (el) => number(await value(el)), between),
        toHaveAttributeEqual: named(attr),
        toHaveAttributeIncludes: named(attr, includes),
        toHaveAttributeStartsWith: named(attr, starts),
        toHaveAttributeEndsWith: named(attr, ends),
        toHaveAttributeMatch: named(attr, matches),
        toHaveAttributeArrayEqual: named(attributes, isDeepStrictEqual),
        toHaveAttributeArrayIncludesEach: named(attributes, each),
        toHaveAttributeArrayIncludesString: named(attributes, substring),
        toHavePropertyEqual: named(prop),
        toHavePropertyNumberAbove: named(prop, above),
        toHaveCssPropertyEqual: named(async (el, key) => (await el.getCSSProperty(key)).value),
        toHaveLocationAbove: named(location, above),
        toHaveLocationAboveOrEqual: named(location, atLeast),
        toHaveLocationBetweenOrEqual: named(location, between),
        toHaveUrlEqual: matcher(url),
        toHaveUrlStartsWith: matcher(url, starts),
        toHaveUrlEndsWith: matcher(url, ends),
        toHaveUrlIncludes: matcher(url, includes),
        toHaveUrlMatch: matcher(url, matches),
        toHaveUrlParamEqual: named(param),
        toHaveUrlParamExist: matcher(url, (s, key) => new URL(s).searchParams.has(key)),
        toHaveUrlParamArrayIncludes: named(
            async (b, key) => new URL(await url(b)).searchParams.getAll(key),
            includes,
        ),
        toHaveClipboardEqual: matcher((b) => b.execute(() => window.practiceClipboard)),
    });
}
