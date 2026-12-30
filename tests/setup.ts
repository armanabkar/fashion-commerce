// Global test setup for Vitest.
// - Adds jest-dom matchers (toBeInTheDocument, toHaveClass, ...) to expect.
// - Tests run in jsdom (see vitest.config.js) and CSS is not processed.
// - Mocks are cleared before each test via `clearMocks: true` in the config;
//   env changes made with vi.stubEnv are restored automatically.
import "@testing-library/jest-dom/vitest";
