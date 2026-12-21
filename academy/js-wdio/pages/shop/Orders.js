import { browser, $, $$ } from '@wdio/globals';

export default function withOrders(Base) {
    return class Orders extends Base {
        get orderCards() {
            return $$('[data-testid="order-card"]');
        }
        get ordersSection() {
            return $('#orders');
        }
        get orderAddress() {
            return this.orderCard.$('[data-testid="order-address"]');
        }
        get previewDialog() {
            return $('#preview');
        }
        get previewFrame() {
            return this.previewDialog.$('iframe');
        }
        get previewAddress() {
            return $('#delivery-address');
        }
        get previewTotal() {
            return $('#total');
        }
        async openPreview() {
            await this.orderCard.$('button=Предпросмотр').click();
        }
        async enterPreview() {
            await this.previewFrame.waitForDisplayed();
            await browser.switchFrame(this.previewFrame);
        }
        async leavePreview() {
            await browser.switchFrame(null);
        }
        async closePreview() {
            await this.previewDialog.$('button=Закрыть').click();
        }
        get ordersButton() {
            return $('[data-view="orders"]');
        }
        get orderFilterSelect() {
            return $('#order-filter');
        }
        get refreshOrdersButton() {
            return $('#refresh-orders');
        }
        get emptyOrders() {
            return $('[data-testid="empty-orders"]');
        }
        get emptyFilteredOrders() {
            return $('[data-testid="empty-filtered-orders"]');
        }
        orderByAddress(address) {
            return this.ordersSection.pText$(address).parentElement();
        }
        get orderCard() {
            return $('[data-testid="order-card"]');
        }
        get orderStatus() {
            return $('[data-testid="order-status"]');
        }
        get orderTotal() {
            return $('[data-testid="order-total"]');
        }
        get cancelDialog() {
            return $('#cancel-dialog');
        }
        get keepOrderButton() {
            return $('#keep-order');
        }
        get confirmCancelButton() {
            return $('#confirm-cancel');
        }
        orderById(id) {
            return $(`[data-testid="order-card"][data-id="${id}"]`);
        }
        orderStatusFor(id) {
            return this.orderById(id).$('[data-testid="order-status"]');
        }
        orderTotalFor(id) {
            return this.orderById(id).$('[data-testid="order-total"]');
        }
        cancelOrderButton(orderId) {
            return (orderId === undefined ? this.orderCard : this.orderById(orderId)).$(
                'button=Отменить заказ',
            );
        }
        payOrderButton(orderId) {
            return (orderId === undefined ? this.orderCard : this.orderById(orderId)).$(
                'button=Оплатить',
            );
        }
        async openOrders() {
            await this.ordersButton.click();
        }
        async keepOrder() {
            await this.keepOrderButton.click();
        }
        async confirmCancellation() {
            await this.confirmCancelButton.click();
        }
        async refreshOrders() {
            await this.refreshOrdersButton.click();
        }
        async requestCancellation(orderId) {
            await this.cancelOrderButton(orderId).click();
        }
        async payOrder(orderId) {
            await this.payOrderButton(orderId).click();
        }
        async filterOrdersByStatus(value) {
            await this.orderFilterSelect.selectByAttribute('value', String(value));
        }
        async waitForOrderStatus(status) {
            // Оплата асинхронная: перезапрашиваем список, пока worker не обработает событие.
            await browser.waitUntil(
                async () => {
                    await this.refreshOrders();
                    const current = await this.orderStatus;
                    return (await current.isExisting()) && (await current.getText()) === status;
                },
                { timeout: 20000, interval: 500, timeoutMsg: `Заказ не получил статус ${status}` },
            );
        }
    };
}
