class ObjectUtil {
  static isBlob(obj) {
    return typeof Blob !== 'undefined' && obj instanceof Blob;
  }

  static deepClone(obj) {
    if (obj === null || typeof obj !== 'object') {
      return obj;
    }
    if (obj !== null && obj !== undefined && obj instanceof FormData) {
      return obj;
    }

    if (ObjectUtil.isBlob(obj)) {
      return obj;
    }

    if (Array.isArray(obj)) {
      const arrCopy = [];
      for (let i = 0; i < obj.length; i++) {
        arrCopy[i] = ObjectUtil.deepClone(obj[i]);
      }
      return arrCopy;
    }

    const objCopy = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        objCopy[key] = ObjectUtil.deepClone(obj[key]);
      }
    }
    return objCopy;
  }

  static arrayToObject(array, objectKey) {
    return Object.fromEntries(array.map((obj) => [obj[objectKey], obj]));
  }

  static objectToArray(object, mapFn) {
    return Object.entries(object).map(([key, value]) => {
      if (mapFn) {
        return mapFn({ key, value });
      } else {
        return { key, value };
      }
    });
  }

  static removeEmptyAttributes(obj) {
    const newObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
          const nestedObj = ObjectUtil.removeEmptyAttributes(obj[key]);
          if (Object.keys(nestedObj).length !== 0) {
            newObj[key] = nestedObj;
          }
        } else if (Array.isArray(obj[key]) && obj[key].length > 0) {
          newObj[key] = obj[key];
        } else if (obj[key] !== '' && obj[key] !== undefined && !Array.isArray(obj[key])) {
          newObj[key] = obj[key];
        }
      }
    }
    return newObj;
  }

  static isEmpty(value) {
    if (value === null || value === undefined) return true;
    if (typeof value === 'string' && value.trim() === '') return true;
    if (Array.isArray(value)) {
      return value.length === 0 || value.every(ObjectUtil.isEmpty);
    }
    if (typeof value === 'object') {
      return Object.keys(value).length === 0 || Object.values(value).every(ObjectUtil.isEmpty);
    }
    return false;
  }

  static arraysEqual(arr1, arr2) {
    if (arr1.length !== arr2.length) return false;

    const sorted1 = [...arr1].sort();
    const sorted2 = [...arr2].sort();

    return sorted1.every((value, index) => value === sorted2[index]);
  }

  static deepCompare(obj1, obj2) {
    // Check for strict equality first (e.g., if they are the same object or primitive values)
    if (obj1 === obj2) {
      return true;
    }

    // Check if both are objects and not null
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object' || obj1 === null || obj2 === null) {
      return false;
    }

    // Get the keys of both objects
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    // Check if they have the same number of keys
    if (keys1.length !== keys2.length) {
      return false;
    }

    // Iterate over the keys of the first object
    for (const key of keys1) {
      // Check if the second object has the same key
      if (!keys2.includes(key)) {
        return false;
      }

      // Recursively call deepCompare for the values of each key
      // This handles nested objects and arrays
      if (!this.deepCompare(obj1[key], obj2[key])) {
        return false;
      }
    }

    // If all checks pass, the objects are deeply equal
    return true;
  }
}

export default ObjectUtil;
export { ObjectUtil };
