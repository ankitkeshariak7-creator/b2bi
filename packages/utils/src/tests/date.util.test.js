import { DateUtil } from '../date.util';

describe('DateUtil', () => {
  describe('formatDate', () => {
    test('should return "-" for null or undefined input', () => {
      expect(DateUtil.formatDate(null)).toBe('-');
      expect(DateUtil.formatDate(undefined)).toBe('-');
      expect(DateUtil.formatDate('')).toBe('-');
    });

    test('should return "-" for invalid date strings', () => {
      expect(DateUtil.formatDate('invalid-date')).toBe('-');
      expect(DateUtil.formatDate('not-a-date')).toBe('-');
    });

    test('should format valid ISO date string with local time', () => {
      const isoDate = '2023-12-25T15:30:45.000Z';
      const result = DateUtil.formatDate(isoDate, true);

      // Create expected date to account for timezone differences in tests
      const date = new Date(isoDate);
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      const expected = `${day}/${month}/${year} | ${hours}:${minutes}:${seconds}`;

      expect(result).toBe(expected);
    });

    test('should format valid ISO date string with UTC time', () => {
      const isoDate = '2023-12-25T15:30:45.000Z';
      const result = DateUtil.formatDate(isoDate, false);
      expect(result).toBe('25/12/2023 | 15:30:45');
    });

    test('should handle Date object input', () => {
      const date = new Date('2023-12-25T15:30:45.000Z');
      const result = DateUtil.formatDate(date.toISOString(), false);
      expect(result).toBe('25/12/2023 | 15:30:45');
    });

    test('should default to local time when useLocal parameter is not provided', () => {
      const isoDate = '2023-12-25T15:30:45.000Z';
      const resultWithDefault = DateUtil.formatDate(isoDate);
      const resultWithTrue = DateUtil.formatDate(isoDate, true);
      expect(resultWithDefault).toBe(resultWithTrue);
    });
  });

  describe('generateTimestampForDTInput', () => {
    test('should return empty string when date or time is missing', () => {
      expect(DateUtil.generateTimestampForDTInput({ date: '', time: '10:30' })).toBe('');
      expect(DateUtil.generateTimestampForDTInput({ date: '2023-12-25', time: '' })).toBe('');
      expect(DateUtil.generateTimestampForDTInput({ date: null, time: '10:30' })).toBe('');
      expect(DateUtil.generateTimestampForDTInput({ date: '2023-12-25', time: null })).toBe('');
    });

    test('should generate timestamp for AM time with local timezone', () => {
      const input = {
        date: '2023-12-25',
        time: '10:30',
        meridiemIndicator: 'AM'
      };
      const result = DateUtil.generateTimestampForDTInput(input, true);
      const expectedDate = new Date(2023, 11, 25, 10, 30, 0);
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should generate timestamp for PM time with local timezone', () => {
      const input = {
        date: '2023-12-25',
        time: '10:30',
        meridiemIndicator: 'PM'
      };
      const result = DateUtil.generateTimestampForDTInput(input, true);
      const expectedDate = new Date(2023, 11, 25, 22, 30, 0);
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should handle 12 AM (midnight)', () => {
      const input = {
        date: '2023-12-25',
        time: '12:00',
        meridiemIndicator: 'AM'
      };
      const result = DateUtil.generateTimestampForDTInput(input, true);
      const expectedDate = new Date(2023, 11, 25, 0, 0, 0);
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should handle 12 PM (noon)', () => {
      const input = {
        date: '2023-12-25',
        time: '12:00',
        meridiemIndicator: 'PM'
      };
      const result = DateUtil.generateTimestampForDTInput(input, true);
      const expectedDate = new Date(2023, 11, 25, 12, 0, 0);
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should generate timestamp with UTC timezone', () => {
      const input = {
        date: '2023-12-25',
        time: '10:30',
        meridiemIndicator: 'AM'
      };
      const result = DateUtil.generateTimestampForDTInput(input, false);
      const expectedDate = new Date(Date.UTC(2023, 11, 25, 10, 30, 0));
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should default meridiemIndicator to AM', () => {
      const input = {
        date: '2023-12-25',
        time: '10:30'
      };
      const result = DateUtil.generateTimestampForDTInput(input, true);
      const expectedDate = new Date(2023, 11, 25, 10, 30, 0);
      expect(result).toBe(expectedDate.toISOString());
    });

    test('should default useLocal to true', () => {
      const input = {
        date: '2023-12-25',
        time: '10:30',
        meridiemIndicator: 'AM'
      };
      const resultWithDefault = DateUtil.generateTimestampForDTInput(input);
      const resultWithTrue = DateUtil.generateTimestampForDTInput(input, true);
      expect(resultWithDefault).toBe(resultWithTrue);
    });
  });

  describe('parseTimestampForDTInput', () => {
    test('should return default object for null or undefined input', () => {
      const defaultResult = {
        date: '',
        time: '',
        meridiemIndicator: 'AM'
      };

      expect(DateUtil.parseTimestampForDTInput(null)).toEqual(defaultResult);
      expect(DateUtil.parseTimestampForDTInput(undefined)).toEqual(defaultResult);
      expect(DateUtil.parseTimestampForDTInput('')).toEqual(defaultResult);
    });

    test('should parse ISO string with local time', () => {
      const isoString = '2023-12-25T15:30:45.000Z';
      const date = new Date(isoString);
      const result = DateUtil.parseTimestampForDTInput(isoString, true);

      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      let hours = date.getHours();
      const minutes = String(date.getMinutes()).padStart(2, '0');
      let meridiemIndicator = 'AM';

      if (hours >= 12) {
        meridiemIndicator = 'PM';
        if (hours > 12) {
          hours -= 12;
        }
      } else if (hours === 0) {
        hours = 12;
      }

      const time = `${String(hours).padStart(2, '0')}:${minutes}`;

      expect(result).toEqual({
        date: `${year}-${month}-${day}`,
        time: time,
        meridiemIndicator: meridiemIndicator
      });
    });

    test('should parse ISO string with UTC time', () => {
      const isoString = '2023-12-25T15:30:45.000Z';
      const result = DateUtil.parseTimestampForDTInput(isoString, false);

      expect(result).toEqual({
        date: '2023-12-25',
        time: '03:30',
        meridiemIndicator: 'PM'
      });
    });

    test('should handle midnight (00:00) correctly', () => {
      const isoString = '2023-12-25T00:00:00.000Z';
      const result = DateUtil.parseTimestampForDTInput(isoString, false);

      expect(result).toEqual({
        date: '2023-12-25',
        time: '12:00',
        meridiemIndicator: 'AM'
      });
    });

    test('should handle noon (12:00) correctly', () => {
      const isoString = '2023-12-25T12:00:00.000Z';
      const result = DateUtil.parseTimestampForDTInput(isoString, false);

      expect(result).toEqual({
        date: '2023-12-25',
        time: '12:00',
        meridiemIndicator: 'PM'
      });
    });

    test('should default useLocal to true', () => {
      const isoString = '2023-12-25T15:30:45.000Z';
      const resultWithDefault = DateUtil.parseTimestampForDTInput(isoString);
      const resultWithTrue = DateUtil.parseTimestampForDTInput(isoString, true);
      expect(resultWithDefault).toEqual(resultWithTrue);
    });
  });

  describe('getFilterDateRange', () => {
    beforeEach(() => {
      // Mock the current date to make tests predictable
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2023-12-25T12:00:00.000Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    test('should return empty object when timeRangeSelection is not provided', () => {
      const result = DateUtil.getFilterDateRange(null, 'fromField', 'toField');
      expect(result).toEqual({});

      const result2 = DateUtil.getFilterDateRange(undefined, 'fromField', 'toField');
      expect(result2).toEqual({});

      const result3 = DateUtil.getFilterDateRange('', 'fromField', 'toField');
      expect(result3).toEqual({});
    });

    test('should return date range for lastHour', () => {
      const result = DateUtil.getFilterDateRange('lastHour', 'startDate', 'endDate');

      const now = new Date('2023-12-25T12:00:00.000Z');
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      const expectedFrom = DateUtil.parseTimestampForDTInput(oneHourAgo.toISOString());
      const expectedTo = DateUtil.parseTimestampForDTInput(now.toISOString());

      expect(result).toEqual({
        startDate: expectedFrom,
        endDate: expectedTo
      });
    });

    test('should return date range for lastDay', () => {
      const result = DateUtil.getFilterDateRange('lastDay', 'startDate', 'endDate');

      const now = new Date('2023-12-25T12:00:00.000Z');
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

      const expectedFrom = DateUtil.parseTimestampForDTInput(oneDayAgo.toISOString());
      const expectedTo = DateUtil.parseTimestampForDTInput(now.toISOString());

      expect(result).toEqual({
        startDate: expectedFrom,
        endDate: expectedTo
      });
    });

    test('should return date range for lastWeek', () => {
      const result = DateUtil.getFilterDateRange('lastWeek', 'startDate', 'endDate');

      const now = new Date('2023-12-25T12:00:00.000Z');
      const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const expectedFrom = DateUtil.parseTimestampForDTInput(oneWeekAgo.toISOString());
      const expectedTo = DateUtil.parseTimestampForDTInput(now.toISOString());

      expect(result).toEqual({
        startDate: expectedFrom,
        endDate: expectedTo
      });
    });

    test('should use custom field names', () => {
      const result = DateUtil.getFilterDateRange('lastHour', 'customFrom', 'customTo');

      expect(result).toHaveProperty('customFrom');
      expect(result).toHaveProperty('customTo');
      expect(result).not.toHaveProperty('startDate');
      expect(result).not.toHaveProperty('endDate');
    });

    test('should handle invalid timeRangeSelection', () => {
      // Invalid timeRangeSelection should throw an error because it results in invalid Date
      expect(() => {
        DateUtil.getFilterDateRange('invalidRange', 'startDate', 'endDate');
      }).toThrow('Invalid time value');
    });
  });
});
