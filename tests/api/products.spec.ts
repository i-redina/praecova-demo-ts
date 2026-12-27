// API layer: fast, no browser. These run first and catch most data bugs.
import { expect } from '@playwright/test';
import { test, type Product } from '../../fixtures/apiFixtures.ts';

const PRODUCT_FIELDS = ['id', 'name', 'description', 'price', 'image'];

const names = (products: Product[]) => products.map((p) => p.name).sort();

test.describe('products API', { tag: '@api' }, () => {
  test('catalogue has products with unique ids', { tag: '@smoke' }, ({ products }) => {
    const ids = products.map((p) => p.id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('every product has the fields the shop needs', ({ products }) => {
    for (const product of products) {
      const missing = PRODUCT_FIELDS.filter((field) => !(field in product));
      expect(missing, `${product.name}: missing fields`).toEqual([]);
      expect(product.price, `${product.name}: price`).toBeGreaterThan(0);
    }
  });

  for (const term of ['apple', 'lemon', 'sticker']) {
    test(`search returns exactly the matching products [${term}]`, async ({ api, products }) => {
      const response = await api.get('/rest/products/search', { params: { q: term } });
      const { data: found } = (await response.json()) as { data: Product[] };

      // The shop searches in the name and in the description.
      const expected = products.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().includes(term),
      );
      expect(expected.length, `products matching "${term}"`).toBeGreaterThan(0);
      expect(names(found)).toEqual(names(expected));
    });
  }

  test('search with no match returns empty list', async ({ api }) => {
    const response = await api.get('/rest/products/search', { params: { q: 'no-such-juice-xyz' } });

    expect(response.status()).toBe(200);
    expect(((await response.json()) as { data: Product[] }).data).toEqual([]);
  });

  test('unknown product returns 404', async ({ api }) => {
    const response = await api.get('/api/Products/999999');

    expect(response.status()).toBe(404);
  });

  test('basket is closed without login', async ({ api, customer }) => {
    const path = `/rest/basket/${customer.bid}`;

    const stranger = await api.get(path);
    expect(stranger.status()).toBe(401);

    const owner = await api.get(path, { headers: { Authorization: `Bearer ${customer.token}` } });
    expect(owner.status()).toBe(200);
    expect(((await owner.json()) as { data: { Products: unknown[] } }).data.Products).toEqual([]);
  });
});
