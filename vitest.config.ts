import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.test.{ts,tsx}', 'src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      include: ['src/**'],
      exclude: ['tests/**', 'src/test/**', 'src/vite-env.d.ts'],
      thresholds: {
        // Coverage is a signal, not a target (TESTING.md §6)
        lines: 0,
        functions: 0,
        branches: 0,
        statements: 0,
      },
    },
  },
});
