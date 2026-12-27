# Praecova demo framework — TypeScript

A small, real test framework in **Playwright + TypeScript**, written the way Praecova sets one up for a client. It tests [OWASP Juice Shop](https://github.com/juice-shop/juice-shop), an open-source practice shop (MIT license). The shop runs in Docker, so every run gets its own clean copy.

The same framework in Python + pytest: [praecova-demo](https://github.com/i-redina/praecova-demo). Same tests, same names, same practices; see [Same thing in Python and TypeScript](#same-thing-in-python-and-typescript).

11 tests, about 3 seconds locally. Small on purpose: this is the skeleton a team grows, not a coverage number.

## What it shows

| Practice                                                                                                   | Where                                         |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Test pyramid.** Most checks hit the API; the browser only checks flows a customer would notice           | `tests/api/`, `tests/ui/`                     |
| **API before UI in CI.** If the API is broken, no browser time is spent                                    | `.github/workflows/tests.yml`                 |
| **Test data from the API**, not IDs hard-coded in tests                                                    | `productInStock` in `fixtures/apiFixtures.ts` |
| **Page objects** that hold locators and actions, never assertions                                          | `pages/` (ESLint rejects `expect` there)      |
| **Locators in one place.** Roles and visible names first, short CSS only where the shop has nothing better | `pages/`                                      |
| **An isolated customer for each test**, created and signed in through the API                              | `customer`, `signedIn` in `fixtures/`         |
| **UI checked against the API**: the page must show the products the API returns                            | `tests/ui/catalog.spec.ts`                    |
| **The shop runs inside CI**, pinned to one version, so a public test site cannot break the build           | `services` in `.github/workflows/tests.yml`   |
| **No sleeps, no retries.** Tests use web-first assertions. A flaky test gets fixed, not re-run             | `retries: 0`, ESLint `no-wait-for-timeout`    |
| **A smoke set** that must pass before a merge                                                              | `{ tag: '@smoke' }`, `npm run test:smoke`     |
| **Traces and screenshots** kept only for failures                                                          | `playwright.config.ts`, CI `ui` job           |
| **One place for environments**                                                                             | `settings.ts`, `BASE_URL`                     |

## Run it

Start the shop (Docker), then the tests:

```bash
docker run --rm -d -p 127.0.0.1:3000:3000 --name juice-shop bkimminich/juice-shop:v20.5.0

npm ci
npx playwright install chromium

npx playwright test                       # everything
npx playwright test --project=api         # API only, no browser
npx playwright test --grep @smoke         # the merge gate
npx playwright test --project=ui --headed # watch the browser
npm run lint && npm run typecheck
```

## Layout

```
playwright.config.ts  projects (api, ui), traces
settings.ts           shop address
fixtures/             API client, test data, customer; page objects as fixtures
pages/                page objects (catalog, basket)
tests/api/            REST API checks
tests/ui/             critical user flows in the browser
.github/workflows/    CI: lint + API job, then UI job
```

## Same thing in Python and TypeScript

The same 11 tests, with the same names, live in two versions: [Python + pytest](https://github.com/i-redina/praecova-demo) and [TypeScript + Playwright Test](https://github.com/i-redina/praecova-demo-ts). Pick the stack your team already writes; the practices do not change.

| Practice                          | Python + pytest (`praecova-demo`)                          | TypeScript (`praecova-demo-ts`)                                               |
| --------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Environments in one place         | `settings.py`                                              | `settings.ts`                                                                 |
| API client                        | `api` fixture, `scope="session"`, `conftest.py`            | `api` fixture, `scope: 'worker'`, `fixtures/apiFixtures.ts`                   |
| Test data from the API            | `product_in_stock` fixture                                 | `productInStock` fixture                                                      |
| A new signed-in customer per test | `customer`, `signed_in` fixtures                           | `customer`, `signedIn` fixtures                                               |
| Page objects, no assertions       | `pages/catalog_page.py`, `pages/basket_page.py`            | `pages/CatalogPage.ts`, `pages/BasketPage.ts` (ESLint forbids `expect` there) |
| Layers                            | markers `api`, `ui`                                        | projects `api`, `ui` + tags `@api`, `@ui`                                     |
| Smoke set                         | `@pytest.mark.smoke`, `pytest -m smoke`                    | `{ tag: '@smoke' }`, `--grep @smoke`                                          |
| No sleeps, no retries             | web-first `expect`                                         | web-first `expect`, `retries: 0`, ESLint `no-wait-for-timeout`                |
| Traces and screenshots on failure | `--tracing retain-on-failure --screenshot only-on-failure` | `trace: 'retain-on-failure'`, `screenshot: 'only-on-failure'`                 |
| CI: API job, then UI job          | `.github/workflows/tests.yml`                              | `.github/workflows/tests.yml` (+ lint, typecheck, browser cache)              |

| Test        | Python                                                           | TypeScript                                                  |
| ----------- | ---------------------------------------------------------------- | ----------------------------------------------------------- |
| API (smoke) | `test_catalogue_has_products_with_unique_ids`                    | `catalogue has products with unique ids`                    |
| API         | `test_every_product_has_the_fields_the_shop_needs`               | `every product has the fields the shop needs`               |
| API ×3      | `test_search_returns_exactly_the_matching_products`              | `search returns exactly the matching products`              |
| API         | `test_search_with_no_match_returns_empty_list`                   | `search with no match returns empty list`                   |
| API         | `test_unknown_product_returns_404`                               | `unknown product returns 404`                               |
| API         | `test_basket_is_closed_without_login`                            | `basket is closed without login`                            |
| UI (smoke)  | `test_search_shows_the_products_the_api_returns`                 | `search shows the products the API returns`                 |
| UI          | `test_search_with_no_match_shows_a_message`                      | `search with no match shows a message`                      |
| UI (smoke)  | `test_product_added_twice_is_in_the_basket_with_the_right_total` | `product added twice is in the basket with the right total` |

---

Praecova: preventive quality engineering. Every engagement starts with a paid diagnostic; this is what stage 02, Framework Setup, looks like on day one.
