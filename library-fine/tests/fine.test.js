
// Unit tests: each function is checked in isolation
const { daysLate, calculateFine } = require('../fine');

describe('calculateFine', () => {
  test.each([[0, 0], [1, 2], [5, 10], [6, 15], [15, 60], [16, 70]])(
    '%i days late gives Rs %i',
    (days, fine) => {
      expect(calculateFine(days)).toBe(fine);
    }
  );

  test.each([-1, 2.5, '3'])(
    'rejects invalid input %p',
    (days) => {
      expect(() => calculateFine(days)).toThrow('non-negative integer');
    }
  );
});

describe('daysLate', () => {
  test('counts days across a month end', () => {
    expect(daysLate('2026-11-28', '2026-12-03')).toBe(5);
  });

  test('returns 0 for an early return', () => {
    expect(daysLate('2026-12-10', '2026-12-01')).toBe(0);
  });

  test('rejects a date that does not exist', () => {
    expect(() => daysLate('2026-02-30', '2026-03-05'))
      .toThrow('Invalid calendar date');
  });
});
