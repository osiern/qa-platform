import { browser } from '@wdio/globals';

// Считываем CSS-коллекцию в одном обращении к DOM. При смене фильтра
// старые WebElement могут исчезнуть между двумя вызовами getAttribute.
export async function readAttributes(collection, attribute) {
    const { selector, parent } = await collection;
    if (typeof selector === 'string' && /^[.#\[]/.test(selector) && parent && !parent.elementId) {
        return browser.execute(
            (css, name) =>
                Array.from(document.querySelectorAll(css), (node) => node.getAttribute(name)),
            selector,
            attribute,
        );
    }
    const items = selector ? await parent.$$(selector) : await collection;
    return Promise.all(Array.from(items, (item) => item.getAttribute(attribute)));
}
