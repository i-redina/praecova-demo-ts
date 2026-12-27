import { randomUUID } from 'node:crypto';
import { test as base, type APIRequestContext, type APIResponse } from '@playwright/test';
import { settings } from '../settings.ts';

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
};

export type Customer = { token: string; bid: number }; // bid is the basket id

type TestFixtures = {
  customer: Customer;
};

type WorkerFixtures = {
  api: APIRequestContext;
  products: Product[];
  productInStock: Product;
};

// Test data must be there before a test starts, so a bad answer stops it here.
async function json<T>(response: APIResponse): Promise<T> {
  if (!response.ok()) throw new Error(`${response.url()}: ${response.status()}`);
  return (await response.json()) as T;
}

// Worker-scoped: one API client and one catalogue per worker, like a pytest session fixture.
export const test = base.extend<TestFixtures, WorkerFixtures>({
  api: [
    async ({ playwright }, use) => {
      const api = await playwright.request.newContext({ baseURL: settings.baseUrl });
      await use(api);
      await api.dispose();
    },
    { scope: 'worker' },
  ],

  // The whole catalogue. An empty search returns every product.
  products: [
    async ({ api }, use) => {
      const response = await api.get('/rest/products/search', { params: { q: '' } });
      const { data } = await json<{ data: Product[] }>(response);
      await use(data);
    },
    { scope: 'worker' },
  ],

  // Test data comes from the API, not from IDs hard-coded in the tests.
  productInStock: [
    async ({ api, products }, use) => {
      type Stock = { ProductId: number; quantity: number };
      const { data } = await json<{ data: Stock[] }>(await api.get('/api/Quantitys'));
      const stock = new Map(data.map((row) => [row.ProductId, row.quantity]));
      const product = products.find((p) => (stock.get(p.id) ?? 0) > 1);
      if (!product) throw new Error('No product in stock: test data changed');
      await use(product); // the UI keeps the API order, so this one is on the first page
    },
    { scope: 'worker' },
  ],

  // A new customer for each test, so tests never share a basket.
  customer: async ({ api }, use) => {
    const credentials = { email: `qa-${randomUUID()}@example.com`, password: randomUUID() };
    await json(
      await api.post('/api/Users', {
        data: { ...credentials, passwordRepeat: credentials.password },
      }),
    );
    const login = await api.post('/rest/user/login', { data: credentials });
    const { authentication } = await json<{ authentication: Customer }>(login);
    await use(authentication);
  },
});
