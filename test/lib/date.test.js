/* eslint-env jest */

const { differenceInDays, formatDistanceToNow } = require('../../src/lib/date');

it('should return the number of full days between two dates.', () => {
  const later = new Date('2024-02-01T00:00:00.000Z');
  const earlier = new Date('2024-01-01T00:00:00.000Z');

  expect(differenceInDays(later, earlier)).toBe(31);
});

it('should format a past date as a relative time string.', () => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date('2024-01-01T00:00:00.000Z'));

  expect(formatDistanceToNow(new Date('2020-01-01T00:00:00.000Z'))).toBe(
    '4 years ago'
  );
  expect(formatDistanceToNow(new Date('2023-06-01T00:00:00.000Z'))).toBe(
    '7 months ago'
  );
  expect(formatDistanceToNow(new Date('2023-12-20T00:00:00.000Z'))).toBe(
    '12 days ago'
  );

  jest.useRealTimers();
});
