// Environment settings. Override with environment variables in CI or locally.
export const settings = {
  // Juice Shop serves the UI and the REST API from the same address.
  baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
};
