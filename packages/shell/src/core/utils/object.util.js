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
}

export default ObjectUtil;
export { ObjectUtil };
