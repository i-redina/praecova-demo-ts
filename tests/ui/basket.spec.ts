import { expect, test } from '../../fixtures/pageFixtures.ts';

test.describe('basket', { tag: '@ui' }, () => {
  // The browser is signed in before the page opens.
  test.beforeEach(({ signedIn }) => void signedIn);

  test(
    'product added twice is in the basket with the right total',
    { tag: '@smoke' },
    async ({ catalog, basket, productInStock }) => {
      const { name, price } = productInStock;
      await catalog.open();

      await catalog.addToBasket(name);
      await expect(catalog.basketCount).toHaveText('1');
      await catalog.addToBasket(name);
      await expect(catalog.basketCount).toHaveText('2');
      await catalog.goToBasket();

      await expect(basket.rows).toHaveCount(1);
      await expect(basket.quantity(name)).toHaveText('2');
      await expect(basket.total).toContainText((2 * price).toFixed(2));
    },
  );
});
