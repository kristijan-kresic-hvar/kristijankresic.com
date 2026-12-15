import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';

// Returning visitors of the old site depend on this file to get rid of its worker.
it('public/service-worker.js removes the old worker and cache and never caches', () => {
  const source = readFileSync(join(process.cwd(), 'public/service-worker.js'), 'utf8');
  expect(source).toContain('registration.unregister');
  expect(source).toContain('caches.delete');
  expect(source).not.toMatch(/addEventListener\(\s*['"]fetch['"]/);
});
