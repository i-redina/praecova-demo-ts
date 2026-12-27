import type { Locator, Page } from '@playwright/test';

// Product grid with search, and the basket counter from the top bar.
export class CatalogPage {
  readonly products: Locator;
  readonly productNames: Locator;
  readonly openSearchButton: Locator;
  readonly searchInput: Locator;
  readonly searchedText: Locator;
  readonly noResults: Locator;
  readonly basketButton: Locator;
  readonly basketCount: Locator;

  constructor(readonly page: Page) {
    this.products = page.locator('app-product');
    this.productNames = this.products.locator('.name');
    this.openSearchButton = page.getByRole('button', { name: 'Open search' });
    this.searchInput = page.locator('#searchQuery input');
    this.searchedText = page.locator('#searchValue');
    this.noResults = page.getByText('No results found', { exact: true });
    this.basketButton = page.getByRole('button', { name: 'Show the shopping cart' });
    this.basketCount = this.basketButton.locator('.fa-layers-counter');
  }

  async open() {
    await this.page.goto('/#/search');
    await this.products.first().waitFor();
  }

  async search(text: string) {
    await this.openSearchButton.click();
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  product(name: string) {
    return this.products.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  async addToBasket(name: string) {
    await this.product(name).getByRole('button', { name: 'Add to Basket' }).click();
  }

  async goToBasket() {
    await this.basketButton.click();
  }
}
