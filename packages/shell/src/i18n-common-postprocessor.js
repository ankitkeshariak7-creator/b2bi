export const resolveCommonPostProcessor = {
  type: 'postProcessor',
  name: 'resolveCommon',
  process(value, key, options, translator) {
    const lng = translator.language;
    const rawKey = Array.isArray(key) ? key[0] : key;

    if (!rawKey.includes(':') || typeof value !== 'string') return value;

    const [ns] = rawKey.split(':');
    const commonRoot = translator.resourceStore?.data?.[lng]?.[ns]?.common;

    if (!value.includes('{{common:')) return value;

    const resolveNestedKey = (obj, path) => {
      return path.split('.').reduce((acc, part) => acc?.[part], obj);
    };

    // Helper to interpolate variables in a string using options
    const interpolate = (str, opts) => str.replace(/{{(.*?)}}/g, (_, k) => (opts && opts[k] !== undefined ? opts[k] : `{{${k}}}`));

    const exactMatch = value.match(/^{{common:(.+?)}}$/);
    if (exactMatch) {
      const matchKey = exactMatch[1];
      const resolved = resolveNestedKey(commonRoot, matchKey);
      // Interpolate variables in the resolved value
      return typeof resolved === 'string' ? interpolate(resolved, options) : value;
    }

    // Replace inline references and interpolate variables
    return value.replace(/{{common:(.+?)}}/g, (_, match) => {
      const resolved = resolveNestedKey(commonRoot, match);
      return typeof resolved === 'string' ? interpolate(resolved, options) : `{{common:${match}}}`;
    });
  }
};
