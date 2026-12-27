import { BasketPage } from '../pages/BasketPage.ts';
import { CatalogPage } from '../pages/CatalogPage.ts';
import { settings } from '../settings.ts';
import { test as apiTest, type Customer } from './apiFixtures.ts';

type PageFixtures = {
  signedIn: Customer;
  catalog: CatalogPage;
  basket: BasketPage;
};

export const test = apiTest.extend<PageFixtures>({
  // Hide the welcome and cookie banners: they are not what these tests check.
  page: async ({ page }, use) => {
    await page.context().addCookies(
      ['welcomebanner_status', 'cookieconsent_status'].map((name) => ({
        name,
        value: 'dismiss',
        url: settings.baseUrl,
      })),
    );
    await use(page);
  },

  // Sign in through the API. The login form is not repeated in every UI test.
  signedIn: async ({ page, customer }, use) => {
    await page
      .context()
      .addCookies([{ name: 'token', value: customer.token, url: settings.baseUrl }]);
    await page.addInitScript(({ token, bid }) => {
      localStorage.setItem('token', token);
      sessionStorage.setItem('bid', String(bid));
    }, customer);
    await use(customer);
  },

  catalog: async ({ page }, use) => {
    await use(new CatalogPage(page));
  },

  basket: async ({ page }, use) => {
    await use(new BasketPage(page));
  },
});

export { expect } from '@playwright/test';
