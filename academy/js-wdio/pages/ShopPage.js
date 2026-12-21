import { browser, $ } from '@wdio/globals';
import CommonPO from '../core/CommonPO.js';
import withAuth from './shop/Auth.js';
import withCatalog from './shop/Catalog.js';
import withCart from './shop/Cart.js';
import withOrders from './shop/Orders.js';

class ShopPage extends withOrders(withCart(withCatalog(withAuth(CommonPO)))) {
    get redirect() {
        return $('.utility').aText$('Что проверить', '*');
    }
    async currentTab() {
        return browser.getWindowHandle();
    }
    async openNewTab() {
        await browser.newWindow(await browser.getUrl(), { type: 'tab' });
        await this.readyBody.waitForExist();
    }
    async closeTab() {
        await browser.closeWindow();
    }
    async switchToTab(handle) {
        await browser.switchToWindow(handle);
    }
    get readyBody() {
        return $('body[data-ready="true"]');
    }
    get message() {
        return $('#status');
    }
    async open() {
        await browser.url('/');
        await this.readyBody.waitForExist();
    }
    async refresh() {
        await browser.refresh();
        await this.readyBody.waitForExist();
    }
}

export default new ShopPage();
