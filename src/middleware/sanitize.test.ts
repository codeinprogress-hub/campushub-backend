import { sanitizeValue } from './sanitize';

describe('sanitizeValue', () => {
  it('strips Mongo operator keys and prototype pollution keys', () => {
    const cleaned = sanitizeValue({
      userId: 'user-456',
      $gt: '',
      nested: { ok: true, $ne: null, __proto__: { polluted: true } },
    });

    expect(cleaned).toEqual({
      userId: 'user-456',
      nested: { ok: true },
    });
  });
});
