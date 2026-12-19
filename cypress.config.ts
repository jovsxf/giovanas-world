import { defineConfig } from 'cypress';
export default defineConfig({ e2e: { baseUrl: 'http://127.0.0.1:4180', supportFile: false, specPattern: 'cypress/e2e/**/*.cy.ts' }, viewportWidth: 1366, viewportHeight: 768, video: false, screenshotOnRunFailure: true, defaultCommandTimeout: 10000 });
