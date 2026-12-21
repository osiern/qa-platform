import { readAttributes } from '../../core/collection.js';
import { browser, $, $$ } from '@wdio/globals';
import { Key } from 'webdriverio';

export default function withCatalog(Base) {
    return class Catalog extends Base {
        get closeDetailsButton() {
            return $('#close-details');
        }
        get mobileFilters() {
            return $('a.jump');
        }
        get favoriteShortcut() {
            return $('#favorites');
        }
        get applyFilters() {
            return $('#apply');
        }
        get ranges() {
            return $$('#min-price, #max-price');
        }
        shortcut(category) {
            return $('.shortcuts [data-category="' + category + '"]');
        }
        async waitForCategory(category) {
            await browser.waitUntil(
                () =>
                    browser.execute((value) => {
                        const cards = Array.from(
                            document.querySelectorAll('[data-testid="product-card"]'),
                        );
                        return (
                            cards.length > 0 &&
                            cards.every((card) => card.dataset.category === value)
                        );
                    }, category),
                { timeoutMsg: 'Не обновилась категория ' + category },
            );
        }
        async submitSearchByEnter() {
            await browser.keys(Key.Enter);
        }
        async waitForDetailsImage() {
            await browser.waitUntil(
                async () =>
                    browser.execute(
                        (image) => image.complete && image.naturalWidth > 0,
                        await this.detailsImage.getElement(),
                    ),
                { timeoutMsg: 'Изображение товара не загрузилось' },
            );
        }
        get catalogButton() {
            return $('[data-view="catalog"]');
        }
        get searchInput() {
            return $('#search');
        }
        get categorySelect() {
            return $('#category');
        }
        get sortSelect() {
            return $('#sort');
        }
        get minPriceInput() {
            return $('#min-price');
        }
        get maxPriceInput() {
            return $('#max-price');
        }
        get inStockCheckbox() {
            return $('#in-stock');
        }
        get favoritesOnlyCheckbox() {
            return $('#only-favorites');
        }
        get findButton() {
            return $('#find');
        }
        get resetFiltersButton() {
            return $('#reset-filters');
        }
        get filterError() {
            return $('#filter-error');
        }
        get catalogCount() {
            return $('[data-testid="result-count"]');
        }
        get pageSizeSelect() {
            return $('#page-size');
        }
        get previousPageButton() {
            return $('#previous-page');
        }
        get nextPageButton() {
            return $('#next-page');
        }
        get pageInfo() {
            return $('[data-testid="page-info"]');
        }
        get emptyCatalog() {
            return $('[data-testid="empty-catalog"]');
        }
        get cards() {
            return $$('[data-testid="product-card"]');
        }
        get detailsDialog() {
            return $('#details');
        }
        get detailsImage() {
            return $('#details-image');
        }
        get detailsName() {
            return $('#details-name');
        }
        get detailsDescription() {
            return $('#details-description');
        }
        get detailsPrice() {
            return $('#details-price');
        }
        product(id) {
            return $(`[data-testid="product-card"][data-id="${id}"]`);
        }
        productName(id) {
            return this.product(id).$('h2');
        }
        productImage(id) {
            return this.product(id).$('img');
        }
        productStock(id) {
            return this.product(id).$('[data-testid="product-stock"]');
        }
        productDetailsButton(id) {
            return this.product(id).$('button=Подробнее');
        }
        addToCartButton(id) {
            return this.product(id).$('button=В корзину');
        }
        addFavoriteButton(id) {
            return this.product(id).$('button=В избранное');
        }
        removeFavoriteButton(id) {
            return this.product(id).$('button=Убрать из избранного');
        }
        async enterSearch(name) {
            await this.searchInput.setValue(name);
        }
        async enterMinPrice(price) {
            await this.minPriceInput.setValue(price);
        }
        async enterMaxPrice(price) {
            await this.maxPriceInput.setValue(price);
        }
        async submitSearch() {
            await this.findButton.click();
        }
        async openCatalog() {
            await this.catalogButton.click();
        }
        async nextPage() {
            await this.nextPageButton.click();
        }
        async previousPage() {
            await this.previousPageButton.click();
        }
        async resetFilters() {
            await this.resetFiltersButton.click();
        }
        async closeProductDetails() {
            await this.closeDetailsButton.click();
        }
        async addToCart(id) {
            await this.addToCartButton(id).click();
        }
        async openProductDetails(id) {
            await this.productDetailsButton(id).click();
        }
        async addToFavorites(id) {
            await this.addFavoriteButton(id).click();
        }
        async removeFromFavorites(id) {
            await this.removeFavoriteButton(id).click();
        }
        async selectCategory(value) {
            await this.categorySelect.selectByAttribute('value', String(value));
        }
        async selectPageSize(value) {
            await this.pageSizeSelect.selectByAttribute('value', String(value));
        }
        async sortProductsByPriceAscending() {
            await this.sortSelect.selectByAttribute('value', 'price_asc');
        }
        async sortProductsByPriceDescending() {
            await this.sortSelect.selectByAttribute('value', 'price_desc');
        }
        async setOnlyInStock(enabled) {
            if ((await this.inStockCheckbox.isSelected()) !== enabled)
                await this.inStockCheckbox.click();
        }
        async setOnlyFavorites(enabled) {
            if ((await this.favoritesOnlyCheckbox.isSelected()) !== enabled)
                await this.favoritesOnlyCheckbox.click();
        }
        async closeProductDetailsWithEscape() {
            await browser.keys('Escape');
        }
        async productIds() {
            return (await readAttributes(this.cards, 'data-id')).map(Number);
        }
        async productPrices() {
            return (await readAttributes(this.cards, 'data-price')).map(Number);
        }
        async waitForProductIds(ids) {
            await browser.waitUntil(
                async () => {
                    const actual = await this.productIds();
                    return (
                        actual.length === ids.length &&
                        actual.every((id, index) => id === ids[index])
                    );
                },
                { timeoutMsg: 'Каталог не показал ожидаемый набор товаров' },
            );
        }
    };
}
