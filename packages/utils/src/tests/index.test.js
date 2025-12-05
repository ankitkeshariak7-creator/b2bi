import { ObjectUtil, DateUtil, FileUtil } from '../index';

describe('Index Exports', () => {
  test('should export ObjectUtil', () => {
    expect(ObjectUtil).toBeDefined();
    expect(typeof ObjectUtil).toBe('function');
  });

  test('should export DateUtil', () => {
    expect(DateUtil).toBeDefined();
    expect(typeof DateUtil).toBe('function');
  });

  test('should export FileUtil', () => {
    expect(FileUtil).toBeDefined();
    expect(typeof FileUtil).toBe('function');
  });

  test('should have ObjectUtil methods available', () => {
    expect(typeof ObjectUtil.isBlob).toBe('function');
    expect(typeof ObjectUtil.deepClone).toBe('function');
    expect(typeof ObjectUtil.arrayToObject).toBe('function');
    expect(typeof ObjectUtil.objectToArray).toBe('function');
    expect(typeof ObjectUtil.removeEmptyAttributes).toBe('function');
    expect(typeof ObjectUtil.isEmpty).toBe('function');
    expect(typeof ObjectUtil.arraysEqual).toBe('function');
    expect(typeof ObjectUtil.deepCompare).toBe('function');
  });

  test('should have DateUtil methods available', () => {
    expect(typeof DateUtil.formatDate).toBe('function');
    expect(typeof DateUtil.generateTimestampForDTInput).toBe('function');
    expect(typeof DateUtil.parseTimestampForDTInput).toBe('function');
    expect(typeof DateUtil.getFilterDateRange).toBe('function');
  });

  test('should have FileUtil methods available', () => {
    expect(typeof FileUtil.readFileContent).toBe('function');
  });

  test('should be able to use ObjectUtil methods', () => {
    const testObj = { a: 1, b: 2 };
    const cloned = ObjectUtil.deepClone(testObj);
    expect(cloned).toEqual(testObj);
    expect(cloned).not.toBe(testObj);
  });

  test('should be able to use DateUtil methods', () => {
    const result = DateUtil.formatDate('2023-12-25T15:30:45.000Z', false);
    expect(result).toBe('25/12/2023 | 15:30:45');
  });

  test('should be able to use FileUtil methods', async () => {
    const result = await FileUtil.readFileContent('test string');
    expect(result).toBe('test string');
  });

  test('should maintain class structure', () => {
    // Verify that the exported classes maintain their structure
    expect(ObjectUtil.prototype).toBeDefined();
    expect(DateUtil.prototype).toBeDefined();
    expect(FileUtil.prototype).toBeDefined();
  });

  test('should export classes that can be instantiated', () => {
    // Note: These are utility classes with static methods,
    // but they should still be constructable if needed
    expect(() => new ObjectUtil()).not.toThrow();
    expect(() => new DateUtil()).not.toThrow();
    expect(() => new FileUtil()).not.toThrow();
  });
});
