import { browser, $, $$ } from '@wdio/globals';
import { Key } from 'webdriverio';

export default function withCart(Base) {
    return class Cart extends Base {
        get checkoutButton() {
            return $('#checkout');
        }
        get promo() {
            return $('#promo-code');
        }
        get cartRows() {
            return $$('[data-testid="cart-row"]');
        }
        get cartCount() {
            return $('#cart-count');
        }
        get cartSection() {
            return $('#cart');
        }
        get cartButton() {
            return $('[data-view="cart"]');
        }
        get cartTotal() {
            return $('[data-testid="cart-total"]');
        }
        get emptyCart() {
            return $('[data-testid="empty-cart"]');
        }
        get couponInput() {
            return $('#coupon');
        }
        get applyCouponButton() {
            return $('#apply-coupon');
        }
        get discountTotal() {
            return $('[data-testid="discount-total"]');
        }
        get addressInput() {
            return $('#address');
        }
        get addressError() {
            return $('#address-error');
        }
        cartRow(id) {
            return $(`[data-testid="cart-row"][data-id="${id}"]`);
        }
        quantityInput(id) {
            return this.cartRow(id).$('input[type="number"]');
        }
        removeFromCartButton(id) {
            return this.cartRow(id).$('button=Удалить');
        }
        async enterCoupon(code) {
            await this.couponInput.setValue(code);
        }
        async enterAddress(address) {
            await this.addressInput.setValue(address);
        }
        async openCart() {
            await this.cartButton.click();
        }
        async applyCoupon() {
            await this.applyCouponButton.click();
        }
        async submitOrder() {
            await this.checkoutButton.click();
        }
        async removeFromCart(id) {
            await this.removeFromCartButton(id).click();
        }
        async changeQuantity(id, quantity) {
            await this.quantityInput(id).click();
            await browser.keys([Key.Ctrl, 'a']);
            await browser.keys(String(quantity));
            await browser.keys('Tab');
        }
    };
}
