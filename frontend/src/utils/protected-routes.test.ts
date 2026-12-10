import { describe, expect, it } from 'vitest';

import { isProtectedPath } from './protected-routes';

describe('isProtectedPath', () => {
  it('protects a prefix and everything under it', () => {
    expect(isProtectedPath('/formular', '/formular')).toBe(true);
    expect(isProtectedPath('/formular/lop_sick_leave', '/formular')).toBe(true);
  });

  it('does not protect a path that only starts with the same letters', () => {
    expect(isProtectedPath('/formular-exempel', '/formular')).toBe(false);
  });

  it('reads a comma-separated list with spaces and trailing slashes', () => {
    expect(isProtectedPath('/kvitto/123', '/formular, /kvitto/')).toBe(true);
    expect(isProtectedPath('/example', '/formular, /kvitto/')).toBe(false);
  });

  it('protects nothing when the setting is empty, and everything with /', () => {
    expect(isProtectedPath('/formular/lop_sick_leave', '')).toBe(false);
    expect(isProtectedPath('/formular/lop_sick_leave', '""')).toBe(false);
    expect(isProtectedPath('/anything', '/')).toBe(true);
  });
});
