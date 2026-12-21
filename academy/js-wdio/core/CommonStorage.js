import { browser } from '@wdio/globals';

export default class CommonStorage {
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
