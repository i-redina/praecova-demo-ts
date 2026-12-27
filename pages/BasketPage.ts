import type { Locator, Page } from '@playwright/test';

// The customer's basket: one row per product, and the total price.
export class BasketPage {
  readonly rows: Locator;
  readonly total: Locator;

  constructor(readonly page: Page) {
    this.rows = page.locator('app-purchase-basket mat-row');
    this.total = page.locator('app-purchase-basket #price');
  }

  quantity(productName: string) {
    return this.rows
      .filter({ hasText: productName })
      .locator('.mat-column-quantity span.cell-initial-font');
  }
}
