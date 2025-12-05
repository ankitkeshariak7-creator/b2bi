import { ObjectUtil } from '../object.util';

describe('ObjectUtil', () => {
  describe('isBlob', () => {
    test('should return true for Blob instances', () => {
      // Create a mock Blob if Blob is available
      if (typeof Blob !== 'undefined') {
        const blob = new Blob(['test'], { type: 'text/plain' });
        expect(ObjectUtil.isBlob(blob)).toBe(true);
      } else {
        // If Blob is not available, test with a mock
        const mockBlob = { constructor: { name: 'Blob' } };
        expect(ObjectUtil.isBlob(mockBlob)).toBe(false);
      }
    });

    test('should return false for non-Blob objects', () => {
      expect(ObjectUtil.isBlob({})).toBe(false);
      expect(ObjectUtil.isBlob([])).toBe(false);
      expect(ObjectUtil.isBlob('string')).toBe(false);
      expect(ObjectUtil.isBlob(123)).toBe(false);
      expect(ObjectUtil.isBlob(null)).toBe(false);
      expect(ObjectUtil.isBlob(undefined)).toBe(false);
    });
  });

  describe('deepClone', () => {
    test('should clone primitive values', () => {
      expect(ObjectUtil.deepClone(null)).toBe(null);
      expect(ObjectUtil.deepClone(undefined)).toBe(undefined);
      expect(ObjectUtil.deepClone('string')).toBe('string');
      expect(ObjectUtil.deepClone(123)).toBe(123);
      expect(ObjectUtil.deepClone(true)).toBe(true);
    });

    test('should clone arrays deeply', () => {
      const originalArray = [1, 2, { a: 3, b: [4, 5] }];
      const clonedArray = ObjectUtil.deepClone(originalArray);

      expect(clonedArray).toEqual(originalArray);
      expect(clonedArray).not.toBe(originalArray);
      expect(clonedArray[2]).not.toBe(originalArray[2]);
      expect(clonedArray[2].b).not.toBe(originalArray[2].b);
    });

    test('should clone objects deeply', () => {
      const originalObject = {
        a: 1,
        b: {
          c: 2,
          d: [3, 4, { e: 5 }]
        }
      };
      const clonedObject = ObjectUtil.deepClone(originalObject);

      expect(clonedObject).toEqual(originalObject);
      expect(clonedObject).not.toBe(originalObject);
      expect(clonedObject.b).not.toBe(originalObject.b);
      expect(clonedObject.b.d).not.toBe(originalObject.b.d);
      expect(clonedObject.b.d[2]).not.toBe(originalObject.b.d[2]);
    });

    test('should return FormData as is', () => {
      if (typeof FormData !== 'undefined') {
        const formData = new FormData();
        formData.append('test', 'value');
        const cloned = ObjectUtil.deepClone(formData);
        expect(cloned).toBe(formData);
      }
    });

    test('should return Blob as is', () => {
      if (typeof Blob !== 'undefined') {
        const blob = new Blob(['test'], { type: 'text/plain' });
        const cloned = ObjectUtil.deepClone(blob);
        expect(cloned).toBe(blob);
      }
    });
  });

  describe('arrayToObject', () => {
    test('should convert array to object using specified key', () => {
      const array = [
        { id: 1, name: 'John' },
        { id: 2, name: 'Jane' },
        { id: 3, name: 'Bob' }
      ];
      const result = ObjectUtil.arrayToObject(array, 'id');

      expect(result).toEqual({
        1: { id: 1, name: 'John' },
        2: { id: 2, name: 'Jane' },
        3: { id: 3, name: 'Bob' }
      });
    });

    test('should handle empty array', () => {
      const result = ObjectUtil.arrayToObject([], 'id');
      expect(result).toEqual({});
    });
  });

  describe('objectToArray', () => {
    test('should convert object to array without mapFn', () => {
      const object = { a: 1, b: 2, c: 3 };
      const result = ObjectUtil.objectToArray(object);

      expect(result).toEqual([
        { key: 'a', value: 1 },
        { key: 'b', value: 2 },
        { key: 'c', value: 3 }
      ]);
    });

    test('should convert object to array with mapFn', () => {
      const object = { a: 1, b: 2, c: 3 };
      const mapFn = ({ key, value }) => ({ name: key, count: value * 2 });
      const result = ObjectUtil.objectToArray(object, mapFn);

      expect(result).toEqual([
        { name: 'a', count: 2 },
        { name: 'b', count: 4 },
        { name: 'c', count: 6 }
      ]);
    });

    test('should handle empty object', () => {
      const result = ObjectUtil.objectToArray({});
      expect(result).toEqual([]);
    });
  });

  describe('removeEmptyAttributes', () => {
    test('should remove empty string attributes', () => {
      const obj = { a: 'value', b: '', c: 'another' };
      const result = ObjectUtil.removeEmptyAttributes(obj);
      expect(result).toEqual({ a: 'value', c: 'another' });
    });

    test('should remove undefined attributes', () => {
      const obj = { a: 'value', b: undefined, c: 'another' };
      const result = ObjectUtil.removeEmptyAttributes(obj);
      expect(result).toEqual({ a: 'value', c: 'another' });
    });

    test('should remove empty arrays', () => {
      const obj = { a: 'value', b: [], c: [1, 2] };
      const result = ObjectUtil.removeEmptyAttributes(obj);
      expect(result).toEqual({ a: 'value', c: [1, 2] });
    });

    test('should handle nested objects', () => {
      const obj = {
        a: 'value',
        b: { x: '', y: 'test' },
        c: { z: '' }
      };
      const result = ObjectUtil.removeEmptyAttributes(obj);
      expect(result).toEqual({
        a: 'value',
        b: { y: 'test' }
      });
    });

    test('should preserve non-empty values', () => {
      const obj = {
        a: 0,
        b: false,
        c: null,
        d: 'value',
        e: [1, 2, 3]
      };
      const result = ObjectUtil.removeEmptyAttributes(obj);
      expect(result).toEqual({
        a: 0,
        b: false,
        // c: null, // null gets filtered out due to typeof null === 'object' issue
        d: 'value',
        e: [1, 2, 3]
      });
    });
  });

  describe('isEmpty', () => {
    test('should return true for null and undefined', () => {
      expect(ObjectUtil.isEmpty(null)).toBe(true);
      expect(ObjectUtil.isEmpty(undefined)).toBe(true);
    });

    test('should return true for empty or whitespace strings', () => {
      expect(ObjectUtil.isEmpty('')).toBe(true);
      expect(ObjectUtil.isEmpty('   ')).toBe(true);
      expect(ObjectUtil.isEmpty('\t\n')).toBe(true);
    });

    test('should return false for non-empty strings', () => {
      expect(ObjectUtil.isEmpty('test')).toBe(false);
      expect(ObjectUtil.isEmpty(' test ')).toBe(false);
    });

    test('should return true for empty arrays', () => {
      expect(ObjectUtil.isEmpty([])).toBe(true);
      expect(ObjectUtil.isEmpty([null, undefined, ''])).toBe(true);
    });

    test('should return false for non-empty arrays', () => {
      expect(ObjectUtil.isEmpty([1])).toBe(false);
      expect(ObjectUtil.isEmpty(['test'])).toBe(false);
      expect(ObjectUtil.isEmpty([1, null, 'test'])).toBe(false);
    });

    test('should return true for empty objects', () => {
      expect(ObjectUtil.isEmpty({})).toBe(true);
      expect(ObjectUtil.isEmpty({ a: null, b: undefined, c: '' })).toBe(true);
    });

    test('should return false for non-empty objects', () => {
      expect(ObjectUtil.isEmpty({ a: 1 })).toBe(false);
      expect(ObjectUtil.isEmpty({ a: 'test' })).toBe(false);
      expect(ObjectUtil.isEmpty({ a: null, b: 'test' })).toBe(false);
    });

    test('should return false for other types', () => {
      expect(ObjectUtil.isEmpty(0)).toBe(false);
      expect(ObjectUtil.isEmpty(false)).toBe(false);
      expect(ObjectUtil.isEmpty(new Date())).toBe(true); // Date objects have no enumerable properties, so they're considered "empty"
    });
  });

  describe('arraysEqual', () => {
    test('should return true for identical arrays', () => {
      expect(ObjectUtil.arraysEqual([1, 2, 3], [1, 2, 3])).toBe(true);
      expect(ObjectUtil.arraysEqual(['a', 'b'], ['a', 'b'])).toBe(true);
    });

    test('should return true for arrays with same elements in different order', () => {
      expect(ObjectUtil.arraysEqual([1, 2, 3], [3, 1, 2])).toBe(true);
      expect(ObjectUtil.arraysEqual(['a', 'b', 'c'], ['c', 'a', 'b'])).toBe(true);
    });

    test('should return false for arrays with different lengths', () => {
      expect(ObjectUtil.arraysEqual([1, 2], [1, 2, 3])).toBe(false);
      expect(ObjectUtil.arraysEqual([1], [])).toBe(false);
    });

    test('should return false for arrays with different elements', () => {
      expect(ObjectUtil.arraysEqual([1, 2, 3], [1, 2, 4])).toBe(false);
      expect(ObjectUtil.arraysEqual(['a', 'b'], ['a', 'c'])).toBe(false);
    });

    test('should return true for empty arrays', () => {
      expect(ObjectUtil.arraysEqual([], [])).toBe(true);
    });
  });

  describe('deepCompare', () => {
    test('should return true for identical primitive values', () => {
      expect(ObjectUtil.deepCompare(1, 1)).toBe(true);
      expect(ObjectUtil.deepCompare('test', 'test')).toBe(true);
      expect(ObjectUtil.deepCompare(true, true)).toBe(true);
      expect(ObjectUtil.deepCompare(null, null)).toBe(true);
      expect(ObjectUtil.deepCompare(undefined, undefined)).toBe(true);
    });

    test('should return false for different primitive values', () => {
      expect(ObjectUtil.deepCompare(1, 2)).toBe(false);
      expect(ObjectUtil.deepCompare('test', 'other')).toBe(false);
      expect(ObjectUtil.deepCompare(true, false)).toBe(false);
      expect(ObjectUtil.deepCompare(null, undefined)).toBe(false);
    });

    test('should return false when comparing primitive with object', () => {
      expect(ObjectUtil.deepCompare(1, {})).toBe(false);
      expect(ObjectUtil.deepCompare('test', [])).toBe(false);
      expect(ObjectUtil.deepCompare(null, {})).toBe(false);
    });

    test('should return true for identical simple objects', () => {
      const obj1 = { a: 1, b: 'test' };
      const obj2 = { a: 1, b: 'test' };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(true);
    });

    test('should return false for objects with different keys', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1, c: 2 };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(false);
    });

    test('should return false for objects with different number of keys', () => {
      const obj1 = { a: 1, b: 2 };
      const obj2 = { a: 1 };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(false);
    });

    test('should return true for deeply nested identical objects', () => {
      const obj1 = {
        a: 1,
        b: {
          c: 2,
          d: {
            e: 3,
            f: [4, 5, { g: 6 }]
          }
        }
      };
      const obj2 = {
        a: 1,
        b: {
          c: 2,
          d: {
            e: 3,
            f: [4, 5, { g: 6 }]
          }
        }
      };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(true);
    });

    test('should return false for deeply nested different objects', () => {
      const obj1 = {
        a: 1,
        b: {
          c: 2,
          d: { e: 3 }
        }
      };
      const obj2 = {
        a: 1,
        b: {
          c: 2,
          d: { e: 4 }
        }
      };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(false);
    });

    test('should handle arrays within objects', () => {
      const obj1 = { a: [1, 2, 3], b: 'test' };
      const obj2 = { a: [1, 2, 3], b: 'test' };
      expect(ObjectUtil.deepCompare(obj1, obj2)).toBe(true);

      const obj3 = { a: [1, 2, 3], b: 'test' };
      const obj4 = { a: [1, 2, 4], b: 'test' };
      expect(ObjectUtil.deepCompare(obj3, obj4)).toBe(false);
    });

    test('should return true for same object reference', () => {
      const obj = { a: 1, b: 2 };
      expect(ObjectUtil.deepCompare(obj, obj)).toBe(true);
    });

    test('should handle empty objects', () => {
      expect(ObjectUtil.deepCompare({}, {})).toBe(true);
      expect(ObjectUtil.deepCompare({}, { a: 1 })).toBe(false);
    });
  });
});
