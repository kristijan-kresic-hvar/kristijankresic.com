import { describe, expect, it } from 'vitest';
import { cameBack } from './arrival';

describe('cameBack', () => {
  it('is true after Back or Forward and false again after the next click', () => {
    expect(cameBack()).toBe(false);
    dispatchEvent(new PopStateEvent('popstate'));
    expect(cameBack()).toBe(true);
    document.body.click();
    expect(cameBack()).toBe(false);
  });
});
