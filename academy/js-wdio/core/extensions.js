import { browser } from '@wdio/globals';
import { installMatchers } from '../wdio/expect/index.js';
import { installCommands } from '../wdio/commands/index.js';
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
    installCommands();
    installMatchers();
}
