// UI layer: only the flows a customer would notice first if they broke.
import type { Product } from '../../fixtures/apiFixtures.ts';
import { expect, test } from '../../fixtures/pageFixtures.ts';

test.describe('catalog', { tag: '@ui' }, () => {
  test('search shows the products the API returns', { tag: '@smoke' }, async ({ catalog, api }) => {
    const response = await api.get('/rest/products/search', { params: { q: 'lemon' } });
    const { data: found } = (await response.json()) as { data: Product[] };
    await catalog.open();

    await catalog.search('lemon');

    await expect(catalog.searchedText).toHaveText('lemon');
    await expect(catalog.productNames).toHaveText(found.map((p) => p.name));
  });

  test('search with no match shows a message', async ({ catalog }) => {
    await catalog.open();

    await catalog.search('no-such-juice-xyz');

    await expect(catalog.noResults).toBeVisible();
    await expect(catalog.products).toHaveCount(0);
  });
});
